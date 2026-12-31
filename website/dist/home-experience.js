'use strict';
/* VELNQO home navigation and a reversible, scroll-linked product story.
   No external animation libraries. The artwork represents an illustrative process. */
const HomeExperience=(()=>{
 const header=document.querySelector('header'),nav=document.getElementById('nav');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let cleanup=()=>{};
 const setHeader=()=>document.documentElement.style.setProperty('--velnqo-header',Math.ceil(header.getBoundingClientRect().height)+'px');
 if('ResizeObserver'in window)new ResizeObserver(setHeader).observe(header);
 setHeader();
 const stages=[
  {title:'Choose your canvas',body:'Start with a blank product.'},
  {title:'Make it yours',body:'Add your own artwork, name or photo.'},
  {title:'Ready to gift',body:'Imagine your finished creation, beautifully presented.'}
 ];
 function journey(){
  return '<section id="customise-journey" class="print-journey" aria-labelledby="journey-title"><div class="journey-sticky"><div class="journey-copy"><span class="eyebrow">Inside VELNQO Studio</span><h2 id="journey-title">From imagination <br>to <em>creation.</em></h2><p class="journey-intro">Scroll to see a plain mug become something personal.</p><div class="journey-steps" aria-label="Customisation stages">'+stages.map((s,i)=>'<button type="button" class="journey-step" data-stage="'+i+'" '+(i===0?'aria-current="step"':'')+'><span class="journey-step-dot" aria-hidden="true"></span><span><strong>'+s.title+'</strong><small>'+s.body+'</small></span></button>').join('')+'</div><div class="journey-progress" aria-hidden="true"><span></span></div><div class="story-actions"><a class="button journey-cta" href="#studio/p7">Design your own mug</a></div></div><div class="journey-visual" aria-hidden="true"><div class="journey-orbit"></div><div class="journey-shadow"></div><div class="journey-box journey-art journey-open"></div><div class="journey-mug"><div class="journey-art journey-blank"></div><div class="journey-art journey-printed"></div></div><div class="journey-design"><div class="journey-artwork"></div></div><div class="journey-box journey-art journey-closed"></div><span class="journey-visual-note">Illustrative customisation & gifting preview</span></div><div class="journey-static">'+stages.map((s,i)=>'<div><div class="journey-art '+['journey-blank','journey-printed','journey-closed'][i]+'" role="img" aria-label="'+['Blank ceramic mug','Personalised printed mug','VELNQO gift box'][i]+'"></div><strong>'+s.title+'</strong><p>'+s.body+'</p></div>').join('')+'</div></div></section>';
 }
 const clamp=v=>Math.min(1,Math.max(0,v)),smooth=(a,b,p)=>{const x=clamp((p-a)/(b-a));return x*x*(3-2*x)};
 const mix=(a,b,t)=>a+(b-a)*t;
 /* Restore the original native sticky scroll story. A measured correction
    is used only if a browser cannot keep the panel pinned. Phones stay tap-only. */
 function createScrollStory(root,panel,render,stops,buttons){
  let raf=0,range=1,correction=0,last=-1,lastSize='',phone=false,manualStage=0;
  const vv=window.visualViewport;
  const headHeight=()=>Math.max(0,Math.min(header.offsetHeight,header.getBoundingClientRect().bottom));
  function renderAt(p){
   p=clamp(p);
   // Direct scroll scrub remains continuous; no time-based autoplay.
   if(Math.abs(last-p)<.00005)return;last=p;render(p);
  }
  function layout(){
   const vh=Math.floor(Math.min(window.innerHeight||document.documentElement.clientHeight,vv?.height||Infinity));
   const w=root.clientWidth,available=Math.max(220,vh-header.offsetHeight);
   // A narrow viewport or a touch phone in landscape uses tap-only stories;
   // wider tablet and desktop viewports retain the existing scroll animation.
   const touch=matchMedia('(any-pointer:coarse)').matches;
   phone=(w<=600&&(touch||screen.width<=600))||(touch&&Math.min(screen.width,screen.height)<600);
   const mode=phone?'stack':w>=850?'wide':(w>=680&&available<630)||(w>=540&&available<475)?'wide':'stack';
   const sizeKey=[w,available,mode,phone].join(':');
   if(lastSize===sizeKey)return;lastSize=sizeKey;last=-1;correction=0;panel.style.transform='none';
   root.dataset.storyLayout=mode;
   root.classList.toggle('story-compact',!phone&&available<550);
   root.classList.toggle('story-short',!phone&&available<365);
   root.classList.toggle('story-phone',phone);
   root.classList.toggle('story-live',!phone);
   const intro=root.querySelector('.journey-intro');
   if(intro)intro.textContent=phone?'Tap a stage to see your mug take shape.':'Scroll to see a plain mug become something personal.';
   if(phone){panel.style.transform='none';renderAt(stops[manualStage]);return}
   const height=Math.max(mode==='wide'?220:260,available);
   root.style.setProperty('--story-height',height+'px');
   // Match the original longer scroll runway so each process is visible,
   // not skipped by a single wheel notch or trackpad gesture.
   root.style.setProperty('--story-runway',Math.max(850,Math.round(vh*(root.classList.contains('print-journey')?1.50:1.10))+header.offsetHeight)+'px');
   range=Math.max(1,root.offsetHeight-panel.offsetHeight);
  }
  function paint(){
   raf=0;if(!root.isConnected)return;layout();
   if(phone){renderAt(stops[manualStage]);return}
   const top=root.getBoundingClientRect().top,offset=Math.max(0,Math.min(range,headHeight()-top));
   // Native sticky pins synchronously with browser scrolling, preventing blank
   // frames. Only correct positioning on browsers where sticky actually fails.
   const baseTop=panel.getBoundingClientRect().top-correction,wanted=top+offset;
   let adjust=Math.max(0,Math.min(range,wanted-baseTop));
   if(adjust<2)adjust=0;
   if(Math.abs(adjust-correction)>.25){correction=adjust;panel.style.transform=adjust?'translate3d(0,'+adjust.toFixed(2)+'px,0)':'none'}
   renderAt(offset/range);
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(paint)}
  function goto(p,behavior=reduced.matches?'instant':'smooth'){
   const destination=window.scrollY+root.getBoundingClientRect().top-headHeight()+range*p;
   window.scrollTo({top:Math.max(0,destination),behavior});
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{
   if(phone){manualStage=i;last=-1;renderAt(stops[i]);return}
   goto(stops[i]);
  }));
  const preference=()=>{last=-1;schedule()};
  const resize=()=>{lastSize='';schedule()};
  const onScroll=()=>{if(!phone)schedule()};
  window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',resize,{passive:true});
  vv?.addEventListener('resize',resize,{passive:true});vv?.addEventListener('scroll',onScroll,{passive:true});
  reduced.addEventListener?.('change',preference);
  let observer;if('ResizeObserver'in window){observer=new ResizeObserver(schedule);observer.observe(header)}
  paint();
  return ()=>{window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',resize);vv?.removeEventListener('resize',resize);vv?.removeEventListener('scroll',onScroll);reduced.removeEventListener?.('change',preference);observer?.disconnect();if(raf)cancelAnimationFrame(raf)};
 }
 function bind(route,id){
  cleanup();cleanup=()=>{};
  const hash=route==='home'?'#home':'#'+route+(id?'/'+id:'');
  nav.querySelectorAll('a').forEach(a=>{if(a.getAttribute('href')===hash)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  const root=document.querySelector('.print-journey');if(!root)return;
  const sticky=root.querySelector('.journey-sticky'),visual=root.querySelector('.journey-visual'),mug=root.querySelector('.journey-mug'),blank=root.querySelector('.journey-mug .journey-blank'),printed=root.querySelector('.journey-mug .journey-printed'),design=root.querySelector('.journey-design'),open=root.querySelector('.journey-open'),closed=root.querySelector('.journey-closed'),bar=root.querySelector('.journey-progress span'),steps=[...root.querySelectorAll('.journey-step')];
  let stage=-1;
  function paint(p){
   const approach=smooth(.08,.27,p),print=smooth(.22,.48,p),pack=smooth(.56,.72,p),drop=smooth(.69,.85,p),seal=smooth(.84,.98,p);
   const artOpacity=smooth(.07,.16,p)*(1-smooth(.32,.49,p));
   const sceneScale=Math.max(.20,Math.min(1,visual.clientWidth/600,visual.clientHeight/530));
   visual.style.setProperty('--mug-size',Math.max(64,Math.min(400,visual.clientWidth*.76,visual.clientHeight*.80))+'px');
   mug.style.transform='translate(-50%,-50%) translateY('+((-72*pack+185*drop)*sceneScale)+'px) scale('+mix(1,.48,drop)+') rotate('+(-4*pack+4*drop)+'deg)';
   mug.style.opacity=String(1-smooth(.75,.855,p));
   printed.style.opacity=String(Math.min(1,print*3)); printed.style.clipPath='inset(0 '+((1-print)*100)+'% 0 0)';
   blank.style.opacity=String(1-smooth(.44,.50,p));
   design.style.opacity=String(artOpacity);
   design.style.transform='translate(-50%,-50%) translate('+mix(-155,-35,approach)*sceneScale+'px,'+mix(-185,-5,approach)*sceneScale+'px) rotate('+mix(-14,2,approach)+'deg) scale('+mix(.86,1,approach)+')';
   open.style.opacity=String(pack*(1-seal));open.style.transform='translate(-50%,-50%) translateY('+mix(220,75,pack)*sceneScale+'px) scale('+mix(.8,1,pack)+')';
   closed.style.opacity=String(seal);closed.style.transform='translate(-50%,-50%) translateY('+mix(75,0,seal)*sceneScale+'px) scale('+mix(.94,1.06,seal)+')';
   visual.style.setProperty('--journey-glow',String(.3+print*.22+seal*.3));
   bar.style.transform='scaleX('+p+')';
   const next=p<.2?0:p<.57?1:2;
   if(next!==stage){stage=next;steps.forEach((b,i)=>{if(i===stage)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})}
  }
  cleanup=createScrollStory(root,sticky,paint,[.02,.49,.998],steps);
 }
 function scrollRoute(){
  const target=location.hash==='#home/wardrobe'?document.getElementById('wardrobe'):location.hash==='#home/customise'?document.getElementById('customise-journey'):location.hash==='#home/fabric'?document.getElementById('fabric-story'):null;
  if(target){const top=window.scrollY+target.getBoundingClientRect().top-header.getBoundingClientRect().height;window.scrollTo({top:Math.max(0,top),behavior:'instant'})}
  else window.scrollTo({top:0,behavior:'instant'});
 }
 // Home remains useful even when already on the home route.
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href="#home"]');
  if(a&&location.hash==='#home'){e.preventDefault();scrollRoute()}
 });
 return {journey,bind,scrollRoute,createScrollStory};
})();
