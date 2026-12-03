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
