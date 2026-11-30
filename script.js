const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];

// Data
const committees=[
 {n:'UNHRC',f:'United Nations Human Rights Council',img:'6. UNHRC.png',descImg:'6. UNHRC - desc.png'},
 {n:'DISEC',f:'Disarmament and International Security Committee',img:'4. DISEC.png',descImg:'4. DISEC - desc.png'},
 {n:'AIPPM',f:'All India Political Parties Meet',img:'3. AIPPM.png',descImg:'3. AIPPM - desc.png'},
 {n:'CSW',f:'United Nations Commission on the Status of Women',img:'5. UNCSW.png',descImg:'5. UNCSW - desc.png'},
 {n:'IP',f:'International Press',img:'1. IP.png',descImg:'1. IP - desc.png'}];
const days=[
 ['Meet your fellow delegates and get oriented','Opening ceremony and first committee session','Learn the rules of debate together','Begin building your bloc and sharing ideas'],
 ['Return to committee with fresh perspectives','Negotiate, collaborate, and write working papers','Respond to new developments in committee','Bring draft resolutions forward for discussion'],
 ['Refine proposals through final debate','Present resolutions and vote as a committee','Close the conference together','Celebrate the ideas and voices in the room']];

// Committee cards + select
const committeeStage=$('#cgrid'),committeeCards=[];
committeeStage.innerHTML=committees.map(c=>`<button class="card" type="button" aria-pressed="false" aria-current="false" aria-label="${c.n}: ${c.f}. Select to center, then activate to view details"><span class="front"><img src="images/${c.img}" alt="${c.n} committee poster" draggable="false"></span><span class="back"><img src="images/${c.descImg}" alt="${c.n} committee details poster" draggable="false"></span></button>`).join('');
committeeCards.push(...$$('.card',committeeStage));
$('#comSel').innerHTML=committees.map(c=>`<option>${c.n}</option>`).join('')+'<option>No preference</option>';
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

// Schedule tabs
function showDay(n){
 $('#timeline').innerHTML=days[n].map((event,i)=>`<li><b>0${i+1}</b><span>${event}</span></li>`).join('');
 $$('#timeline li').forEach((item,i)=>{item.style.setProperty('--item-index',i)});
 $$('#tabs button').forEach(b=>b.classList.toggle('on',+b.dataset.t===n));
}
$$('#tabs button').forEach(b=>b.onclick=()=>showDay(+b.dataset.t));showDay(0);

// FAQ answers slide open while staying out of keyboard navigation when closed.
$$('.faq-question').forEach(button=>{
 button.onclick=()=>{
  const expanded=button.getAttribute('aria-expanded')==='true';
  const answer=$(`#${button.getAttribute('aria-controls')}`);
  button.setAttribute('aria-expanded',String(!expanded));
  answer.setAttribute('aria-hidden',String(expanded));
  answer.inert=expanded;
  button.closest('.faq-item').classList.toggle('open',!expanded);
 };
});

// Reveal sections as they enter the viewport.
if('IntersectionObserver' in window){
 const sectionObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){
    entry.target.classList.add('in-view');
    sectionObserver.unobserve(entry.target);
   }
  });
 },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 $$('.sec > .wrap').forEach(section=>sectionObserver.observe(section));
 document.body.classList.add('motion-ready');
}

// Nav
const nav=$('#nav'),burger=$('#burger'),menu=$('#menu');
burger.onclick=()=>{burger.classList.toggle('open');menu.classList.toggle('open')};
let pendingReveal=null,revealFallback=null,revealAnimation=null;
function replaySectionReveal(section){
 if(revealAnimation)revealAnimation.cancel();
 section.classList.add('in-view');
 revealAnimation=section.animate(
  [{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}],
  {duration:650,easing:'cubic-bezier(.2, .75, .25, 1)'}
 );
}
document.addEventListener('scrollend',()=>{
 if(!pendingReveal)return;
 const section=pendingReveal;
 pendingReveal=null;
 clearTimeout(revealFallback);
 replaySectionReveal(section);
});
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{
 if(menu.contains(a)){
  burger.classList.remove('open');menu.classList.remove('open');
 }
 const href=a.getAttribute('href'),target=href&&href.startsWith('#')?$(href):null;
 if(!target)return;
 e.preventDefault();
 const section=target.matches('.sec')?target.querySelector(':scope > .wrap'):target.querySelector(':scope > .hero-in');
 if(section){
  const alreadyAligned=Math.abs(target.getBoundingClientRect().top-parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))<2;
  pendingReveal=null;
  clearTimeout(revealFallback);
  if(alreadyAligned){
   replaySectionReveal(section);
  }else{
  pendingReveal=section;
   revealFallback=setTimeout(()=>{
    if(pendingReveal===section){
     pendingReveal=null;
     replaySectionReveal(section);
    }
   },1500);
   target.scrollIntoView({behavior:'smooth',block:'start'});
  }
  if(location.hash!==href)history.pushState(null,'',href);
 }
});
addEventListener('keydown',e=>{if(e.key==='Escape'){burger.classList.remove('open');menu.classList.remove('open')}});

// Scroll effects
const topButton=$('#top');
topButton.onclick=()=>scrollTo({top:0});
addEventListener('scroll',()=>{
 if(pendingReveal){
  clearTimeout(revealFallback);
  revealFallback=setTimeout(()=>{
   if(pendingReveal){
    const section=pendingReveal;
    pendingReveal=null;
    replaySectionReveal(section);
   }
  },200);
 }
 const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
 $('#progress').style.width=(y/h*100)+'%';
 nav.classList.toggle('solid',y>60);topButton.classList.toggle('show',y>600);
},{passive:true});

// Form
$('#form').onsubmit=e=>{
 e.preventDefault();let ok=true;const f=e.target;
 ['name','email','inst'].forEach(k=>{const el=f[k],bad=!el.value.trim()||(k==='email'&&!/^\S+@\S+\.\S+$/.test(el.value));
  el.classList.toggle('bad',bad);if(bad)ok=false});
 const m=$('#msg');
 if(!ok){m.style.color='#e5a04b';m.textContent='Please fill in the highlighted fields.';return}
 m.style.color='#f3d58a';m.textContent=`Thanks, ${f.name.value.split(' ')[0]}. This preview form is not connected yet; please follow @cmritmun for updates.`;f.reset();
};

// Cursor spotlight
addEventListener('pointermove',e=>{
 document.body.style.setProperty('--mx',e.clientX+'px');
 document.body.style.setProperty('--my',e.clientY+'px');
},{passive:true});