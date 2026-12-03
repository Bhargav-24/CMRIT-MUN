const galleryRing=$('#gallery-ring');
if(galleryRing){
 const galleryImageCount=10;
 galleryRing.style.setProperty('--n',galleryImageCount);
 for(let i=0;i<galleryImageCount;i++){
  const card=document.createElement('div');
  card.className='gallery-card';
  card.style.setProperty('--i',i);
  const image=new Image();
  image.src=`images/g${i+1}.jpg`;
  image.alt=`CMRIT MUN highlight ${i+1}`;
  image.draggable=false;
  card.appendChild(image);
  galleryRing.appendChild(card);
 }
 const fitGalleryRadius=()=>{
  const cardWidth=galleryRing.firstElementChild.offsetWidth;
  const gap=parseFloat(getComputedStyle(galleryRing).getPropertyValue('--gallery-gap'))||1.03;
  galleryRing.style.setProperty('--r',(cardWidth*gap)/(2*Math.tan(Math.PI/galleryImageCount))+'px');
 };
 fitGalleryRadius();
 new ResizeObserver(fitGalleryRadius).observe(galleryRing);
 addEventListener('resize',fitGalleryRadius,{passive:true});
}

