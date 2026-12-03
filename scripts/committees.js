// Committee cards + select
const committeeStage=$('#cgrid'),committeeCards=[];
committeeStage.innerHTML=committees.map(c=>`<button class="card" type="button" aria-pressed="false" aria-current="false" aria-label="${c.n}: ${c.f}. Select to center, then activate to view details"><span class="front"><img src="images/${c.img}" alt="${c.n} committee poster" draggable="false"></span><span class="back"><img src="images/${c.descImg}" alt="${c.n} committee details poster" draggable="false"></span></button>`).join('');
committeeCards.push(...$$('.card',committeeStage));
let activeCommittee=0,dragState=null,dragProgress=0,suppressCardClickUntil=0;
function getCommitteeMetrics(){
 const cardWidth=committeeCards[0].offsetWidth,stageWidth=committeeStage.clientWidth;
 return {cardWidth,stageWidth,sideStep:Math.min(cardWidth*.98,stageWidth*.37),farStep:Math.min(cardWidth*1.6,stageWidth*.47)};
}
function updateCommitteeCarousel(){
 const count=committeeCards.length,{stageWidth,sideStep,farStep}=getCommitteeMetrics();
 committeeCards.forEach((card,index)=>{
  let offset=index-activeCommittee-dragProgress;
  while(offset>count/2)offset-=count;
  while(offset< -count/2)offset+=count;
  const distance=Math.abs(offset),near=Math.min(distance,1),far=Math.min(Math.max(distance-1,0),1);
  const position=Math.sign(offset)*(distance<=1?distance*sideStep:sideStep+(distance-1)*(farStep-sideStep));
  const angle=34*near+28*far,scale=1-.12*near-.22*far;
  card.style.left=`calc(50% + ${position}px)`;
  card.style.transform=`translate(-50%,-50%) rotateY(${-offset*angle}deg) scale(${scale})`;
  card.style.opacity=String(1-.32*near-.41*far);
  card.style.filter=`blur(${.35*near+1.05*far}px)`;
  const compact=stageWidth<560,outer=distance>1.5;
  card.style.zIndex=String(distance<.5?10:compact&&outer?9:distance<1.5?8:7);
  card.dataset.offset=String(offset);
  card.setAttribute('aria-current',String(distance<.5));
  if(distance>=.05){
   card.classList.remove('flip');
   card.setAttribute('aria-pressed','false');
  }
 });
 $('#committee-status').textContent=`${committees[activeCommittee].n}, ${activeCommittee+1} of ${count}.`;
}
function moveCommittee(steps){
 activeCommittee=(activeCommittee+steps+committeeCards.length)%committeeCards.length;
 dragProgress=0;
 updateCommitteeCarousel();
}
committeeCards.forEach((card,index)=>card.addEventListener('click',()=>{
 if(index!==activeCommittee){activeCommittee=index;dragProgress=0;updateCommitteeCarousel();return}
 const flipped=card.classList.toggle('flip');
 card.setAttribute('aria-pressed',String(flipped));
}));
committeeStage.addEventListener('click',event=>{
 if(performance.now()<suppressCardClickUntil){event.preventDefault();event.stopImmediatePropagation()}
},true);
$('#committee-prev').onclick=()=>moveCommittee(-1);
$('#committee-next').onclick=()=>moveCommittee(1);
committeeStage.addEventListener('keydown',event=>{
 if(event.key==='ArrowLeft'){event.preventDefault();moveCommittee(-1)}
 if(event.key==='ArrowRight'){event.preventDefault();moveCommittee(1)}
});
committeeStage.addEventListener('pointerdown',event=>{
 if(event.pointerType==='mouse'&&event.button!==0)return;
 dragState={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
});
addEventListener('pointermove',event=>{
 if(!dragState||event.pointerId!==dragState.id)return;
 const dx=event.clientX-dragState.x,dy=event.clientY-dragState.y;
 if(!dragState.moved&&Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)*1.2){
  dragState.moved=true;
  committeeStage.classList.add('dragging');
 }
 if(dragState.moved){
  dragProgress=-dx/getCommitteeMetrics().sideStep;
  updateCommitteeCarousel();
 }
},{passive:true});
function finishCommitteeDrag(event){
 if(!dragState||event.pointerId!==dragState.id)return;
 if(dragState.moved){
  const steps=Math.round(dragProgress);
  activeCommittee=(activeCommittee+steps+committeeCards.length)%committeeCards.length;
  dragProgress-=steps;
  updateCommitteeCarousel();
  suppressCardClickUntil=performance.now()+500;
 }
 dragState=null;
 committeeStage.classList.remove('dragging');
 if(dragProgress!==0){
  dragProgress=0;
  requestAnimationFrame(updateCommitteeCarousel);
 }
}
addEventListener('pointerup',finishCommitteeDrag);
addEventListener('pointercancel',finishCommitteeDrag);
updateCommitteeCarousel();
addEventListener('resize',updateCommitteeCarousel);

