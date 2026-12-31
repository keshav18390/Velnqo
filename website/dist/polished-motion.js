'use strict';
/* Scroll reveal once, with a short product/category stagger. */
(()=>{
 const app=document.getElementById('app');if(!app||!('IntersectionObserver'in window))return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let observer;
 const setup=()=>{
  observer?.disconnect();
  if(reduced.matches||!app.querySelector('.cinematic'))return;
  const groups=[
    ['.hanging-edit__head',false],
    ['.categories .category,.cards .product',true]
  ];
  observer=new IntersectionObserver(entries=>{
   for(const entry of entries){if(!entry.isIntersecting)continue;entry.target.classList.add('v-motion-in');observer.unobserve(entry.target)}
  },{threshold:.12});
  for(const [selector,stagger] of groups){
    const els=app.querySelectorAll(selector);
    els.forEach((el,i)=>{if(stagger)el.style.setProperty('--v-motion-delay',Math.min(i%4,3)*70+'ms');observer.observe(el)});
  }
 };
 new MutationObserver(setup).observe(app,{childList:true});
 reduced.addEventListener?.('change',setup);
 setup();
})();
