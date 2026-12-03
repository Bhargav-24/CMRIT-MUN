// Team washing line
(function(){
 var root=document.querySelector("#team .tw");
 if(!root)return;

 var team=[
  {src:null,name:"Team Member 01",role:"Designation"},
  {src:null,name:"Team Member 02",role:"Designation"},
  {src:null,name:"Team Member 03",role:"Designation"},
  {src:null,name:"Team Member 04",role:"Designation"},
  {src:null,name:"Team Member 05",role:"Designation"},
  {src:null,name:"Team Member 06",role:"Designation"},
  {src:null,name:"Team Member 07",role:"Designation"},
  {src:null,name:"Team Member 08",role:"Designation"},
  {src:null,name:"Team Member 09",role:"Designation"},
  {src:null,name:"Team Member 10",role:"Designation"},
  {src:null,name:"Team Member 11",role:"Designation"},
  {src:null,name:"Team Member 12",role:"Designation"},
  {src:null,name:"Team Member 13",role:"Designation"},
  {src:null,name:"Team Member 14",role:"Designation"},
  {src:null,name:"Team Member 15",role:"Designation"},
  {src:null,name:"Team Member 16",role:"Designation"},
  {src:null,name:"Team Member 17",role:"Designation"},
  {src:null,name:"Team Member 18",role:"Designation"},
  {src:null,name:"Team Member 19",role:"Designation"},
  {src:null,name:"Team Member 20",role:"Designation"},
  {src:null,name:"Team Member 21",role:"Designation"},
  {src:null,name:"Team Member 22",role:"Designation"},
  {src:null,name:"Team Member 23",role:"Designation"}
 ];
 var SPEED=30,SAG=0,DROP=28,WEIGHT=1,DELAY=.03;
 var stage=root.querySelector(".tw-stage");
 var path=root.querySelector(".tw-line path");
 var N=team.length;
 var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
 var auto=reduce?0:SPEED;

 function avatar(i){
  var h=(i*47+20)%360;
  var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">'+
   '<rect width="300" height="400" fill="hsl('+h+' 42% 80%)"/>'+
   '<circle cx="150" cy="158" r="54" fill="hsl('+h+' 28% 42%)"/>'+
   '<path d="M45 400C45 305 98 252 150 252S255 305 255 400Z" fill="hsl('+h+' 28% 42%)"/></svg>';
  return "data:image/svg+xml;utf8,"+encodeURIComponent(svg);
 }
 function jitter(i){var x=Math.sin(i*12.9898+4.1)*43758.5453;return (x-Math.floor(x))-.5}
 function clamp(v,a,b){return Math.max(a,Math.min(b,v))}

 var items=[],cardEls=[];
 team.forEach(function(m,i){
  var it=document.createElement("div");
  it.className="tw-item";
  it.innerHTML='<div class="tw-card" data-i="'+i+'">'+
   '<div class="tw-photo"><img alt=""></div><div class="tw-name"></div><div class="tw-role"></div></div>';
  var im=it.querySelector("img");
  im.alt=m.name;im.draggable=false;
  im.onerror=function(){im.onerror=null;im.src=avatar(i)};
  im.src=m.src||avatar(i);
  it.querySelector(".tw-name").textContent=m.name;
  it.querySelector(".tw-role").textContent=m.role;
  stage.appendChild(it);
  items.push(it);cardEls.push(it.querySelector(".tw-card"));
 });

 var W,cw,ch,pitch,total,depth,top,SIG;
 var xs=new Float32Array(N);
 var d=new Float32Array(N),vd=new Float32Array(N);
 var th=new Float32Array(N),om=new Float32Array(N);
 var shown=new Uint8Array(N),activeIndices=new Uint8Array(N);
 var jitterOffsets=new Float32Array(N);
 for(var j=0;j<N;j++)jitterOffsets[j]=jitter(j);
 var offset=0,vel=auto,prevVel=auto,accel=0;
 var dragging=false,running=false;
 var px=0,py=0,inside=false,pressed=-1;
 var cand=-1,candT=0,hover=-1;
 var wireReady=false,wireDynamic=false;
 var SUB=4;
 var KD=95/WEIGHT,CDMP=15/Math.sqrt(WEIGHT);
 var KS=50,CS=4;

 function yLine(x){var q=(x-W/2)/(W/2);return top+depth*(1-q*q)}
 function layout(){
  W=stage.clientWidth;
  cw=clamp(W*.17,132,228);
  stage.style.setProperty("--cw",cw+"px");
  pitch=cw*1.22;total=N*pitch;
  depth=SAG*W;
  top=Math.max(50,cw*.32);
  ch=cardEls[0].offsetHeight;
  stage.style.height=(top+depth+ch+DROP+cw*.22)+"px";
  SIG=pitch*.65;
  wireReady=false;
  draw(performance.now(),.016);
 }
 function wireY(x,activeCount){
  var y=yLine(x),a,j,z;
  for(a=0;a<activeCount;a++){j=activeIndices[a];z=(x-xs[j])/SIG;y+=d[j]*Math.exp(-z*z)}
  return y;
 }
 function draw(t,dt){
  var i,k,a,h2=dt/SUB,activeCount=0;
  for(i=0;i<N;i++){
   var x=(((i*pitch-offset)%total)+total)%total-pitch*1.5;
   xs[i]=x;
   if(x< -cw||x>W+cw){shown[i]=0;d[i]=0;vd[i]=0;th[i]=0;om[i]=0;continue}
   shown[i]=1;
   var tgt=i===hover ? DROP : 0;
   for(k=0;k<SUB;k++){
    a=-KD*(d[i]-tgt)-CDMP*vd[i];
    vd[i]+=a*h2;d[i]+=vd[i]*h2;
   }
   if(Math.abs(d[i])>.05||Math.abs(vd[i])>.5)activeIndices[activeCount++]=i;
  }
  for(i=0;i<N;i++){
   var it=items[i];
   if(!shown[i]){it.style.visibility="hidden";continue}
   it.style.visibility="visible";
   var xx=xs[i],y=wireY(xx,activeCount);
   var slope=(wireY(xx+8,activeCount)-wireY(xx-8,activeCount))/16;
   var calm=i===hover ? .25 : 1;
   var target=(Math.atan(slope)*.75+jitterOffsets[i]*.13+Math.sin(t/1600+i*1.7)*.02)*calm;
   for(k=0;k<SUB;k++){
    var al=-KS*(th[i]-target)-CS*om[i]+accel/ch*.8;
    om[i]+=al*h2;th[i]+=om[i]*h2;
   }
   th[i]=clamp(th[i],-.5,.5);
   it.style.transform="translate3d("+(xx-cw/2).toFixed(2)+"px,"+y.toFixed(2)+"px,0) rotate("+th[i].toFixed(5)+"rad)";
  }
  if(activeCount||wireDynamic||!wireReady){
   var s="M-60 "+wireY(-60,activeCount).toFixed(1);
   for(var px2=-48;px2<=W+60;px2+=8)s+="L"+px2+" "+wireY(px2,activeCount).toFixed(1);
   path.setAttribute("d",s);
   wireDynamic=activeCount>0;
   wireReady=true;
  }
 }
 function pickCard(){
  if(pressed>=0)return pressed;
  if(!inside)return -1;
  var el=document.elementFromPoint(px,py);
  var c=el&&el.closest?el.closest(".tw-card"):null;
  if(c&&root.contains(c))return +c.dataset.i;
  var r=stage.getBoundingClientRect(),lx=px-r.left,ly=py-r.top;
  if(ly<top-24||ly>top+ch+DROP)return -1;
  var best=-1,bd=cw*.62;
  for(var i=0;i<N;i++){var dd=Math.abs(xs[i]-lx);if(dd<bd){bd=dd;best=i}}
  return best;
 }
 var last=0,sm=.016;
 function frame(t){
  if(!running)return;
  var dt=Math.min(.05,(t-last)/1000||.016);last=t;
  sm+=(dt-sm)*.15;
  if(!dragging){vel+=(auto-vel)*Math.min(1,dt*2);offset+=vel*dt}
  var a=-(vel-prevVel)/dt;prevVel=vel;
  accel+=(clamp(a,-3000,3000)-accel)*Math.min(1,dt*6);
  var idx=pickCard();
  if(idx!==cand){cand=idx;candT=0}else{candT+=dt}
  var nh=idx<0 ? -1 : (candT>=DELAY ? idx : hover);
  if(nh!==hover){
   if(hover>=0)items[hover].classList.remove("heavy");
   hover=nh;
   if(hover>=0)items[hover].classList.add("heavy");
  }
  draw(t,sm);
  requestAnimationFrame(frame);
 }
 var lastX=0,lastT=0;
 stage.addEventListener("pointerenter",function(e){inside=true;px=e.clientX;py=e.clientY});
 stage.addEventListener("pointerleave",function(){inside=false});
 stage.addEventListener("pointerdown",function(e){
  dragging=true;lastX=e.clientX;lastT=performance.now();vel=0;prevVel=0;
  px=e.clientX;py=e.clientY;inside=true;
  var c=e.target.closest?e.target.closest(".tw-card"):null;
  if(c&&e.pointerType!=="mouse")pressed=+c.dataset.i;
  stage.classList.add("drag");stage.setPointerCapture(e.pointerId);
 });
 stage.addEventListener("pointermove",function(e){
  px=e.clientX;py=e.clientY;inside=true;
  if(!dragging)return;
  var now=performance.now(),dx=e.clientX-lastX,dt=Math.max(1,now-lastT)/1000;
  offset-=dx;
  vel=vel*.6+(-dx/dt)*.4;
  lastX=e.clientX;lastT=now;
 });
 function end(e){
  dragging=false;pressed=-1;stage.classList.remove("drag");
  vel=clamp(vel,-1600,1600);
  if(e&&e.pointerType&&e.pointerType!=="mouse")inside=false;
 }
 stage.addEventListener("pointerup",end);
 stage.addEventListener("pointercancel",end);
 new IntersectionObserver(function(en){
  var vis=en[0].isIntersecting;
  if(vis&&!running){running=true;last=performance.now();requestAnimationFrame(frame)}
  if(!vis)running=false;
 }).observe(stage);
 new ResizeObserver(layout).observe(stage);
 layout();
})();

