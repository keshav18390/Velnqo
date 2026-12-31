'use strict';
/* Connected to the existing catalogue; images are illustrative previews. */
const HangingRack=(()=>{
 let cleanup=()=>{};
 const tiles=[0,1,2,3,12,13];
 const newArt={12:['rose',359,487,137,485,'87%'],13:['pine',397,488,133,486,'72%']};
 const info={0:['Botanical print','Straight fit · long kurti'],1:['Canvas collection','Customisable · long kurti'],2:['Everyday graphic','Regular fit · crew neck'],3:['Urban essentials','Relaxed fit · full length'],12:['Rosewood floral','Straight fit · short kurti'],13:['Pine essentials','Relaxed fit · crew neck']};
 const frames=[[0,457],[457,439],[880,488],[1368,406]];
 const sideFrames=[[64,360],[489,360],[931,360],[1340,360]];
 const spriteStyle=i=>{
   if(newArt[i]){const [n,w,h,sw,sh,height]=newArt[i];return "--rack-front-image:url(hd/rack-"+n+"-front.webp);--rack-side-image:url(hd/rack-"+n+"-side.webp);--rack-position:50%;--rack-bg-size:100%;--rack-ratio:"+w+"/"+h+";--side-position:50%;--side-bg-size:100%;--side-ratio:"+sw+"/"+sh+";--rack-art-height:"+height;}
   const [left,width]=frames[i], [sideLeft,sideWidth]=sideFrames[i];
   return '--rack-position:'+(left/(1774-width)*100)+'%;--rack-bg-size:'+(1774/width*100)+'%;--rack-ratio:'+width+'/887;--side-position:'+(sideLeft/(1774-sideWidth)*100)+'%;--side-bg-size:'+(1774/sideWidth*100)+'%;--side-ratio:'+sideWidth+'/887';
 };
 function html(){
   const items=tiles.map((tile,i)=>({p:products.find(item=>item.tile===tile),i})).filter(({p})=>p);
   if(!items.length)return '';
   return '<section id="wardrobe" class="hanging-edit" aria-labelledby="rackHeading"><div class="hanging-edit__inner"><div class="hanging-edit__head"><div><span class="eyebrow">The VELNQO wardrobe</span><h2 id="rackHeading">Off the hanger. Into your style.</h2><p><span class="rack-desktop-instruction">Hover to reveal the garment, fit and details. Click to explore.</span><span class="rack-touch-instruction">Tap to reveal the garment and fit. Tap Details to explore.</span></p></div><div class="rack-browse"><a class="outline" href="#category/Fashion">Shop kurtis</a><a class="outline" href="#category/Apparel">Shop apparel</a></div></div><div class="rack-window"><div class="rack-scroll" id="rackScroll" tabindex="0" aria-label="Hanging clothing showcase"><div class="rack-lineup" style="--rack-count:'+items.length+'"><div class="rack-rope" aria-hidden="true"></div>'+items.map(({p,i})=>'<article class="rack-item'+(newArt[p.tile]?' new-rack':'')+'" style="'+spriteStyle(p.tile)+';--rack-delay:'+(-i*1.17)+'s'+'"><a class="rack-garment" href="#product/'+encodeURIComponent(p.id)+'" aria-label="View '+esc(p.name)+'"><span class="rack-garment__pivot"><span class="rack-garment__side" aria-hidden="true"></span><span class="rack-garment__sprite" role="img" aria-label="'+esc(p.name)+' on a hanger"></span></span></a><div class="rack-item__meta"><a href="#product/'+encodeURIComponent(p.id)+'">'+esc(p.name)+'</a><span class="price">'+money(p.price)+'</span></div><div class="rack-item__quick"><strong>'+info[p.tile][0]+'</strong><span>'+info[p.tile][1]+'</span><span>XS–5XL · sample sizes</span><a class="rack-detail-link" href="#product/'+encodeURIComponent(p.id)+'">Details &amp; 360° <span aria-hidden="true">→</span></a></div></article>').join('')+'</div></div></div><div class="rack-bottom"><span>Illustrative collection · Preview prices <span class="rack-swipe-hint" hidden>· Swipe to browse</span></span><div class="rack-scroll-controls" hidden><button type="button" data-rack-step="-1" aria-label="Previous hanging garment">‹</button><button type="button" data-rack-step="1" aria-label="Next hanging garment">›</button></div></div></div></section>';
 }
 function bind(){
   cleanup();cleanup=()=>{};
   const scroll=document.getElementById('rackScroll');if(!scroll)return;
   const root=scroll.closest('.hanging-edit'),controls=root.querySelector('.rack-scroll-controls'),hint=root.querySelector('.rack-swipe-hint'),prev=controls.firstElementChild,next=controls.lastElementChild;
   function update(){
     const max=scroll.scrollWidth-scroll.clientWidth,canScroll=max>4;
     controls.hidden=!canScroll;hint.hidden=!canScroll;prev.disabled=scroll.scrollLeft<=2;next.disabled=scroll.scrollLeft>=max-2;
   }
   // Touch: the first tap rotates the selected garment; the second follows its product link.
   // A keyboard activation or mouse click always navigates directly.
   let facing=null;
   const clearFacing=()=>{facing?.classList.remove('is-facing');facing=null;root.classList.remove('rack-has-facing')};
   const selectFacing=item=>{clearFacing();facing=item;item.classList.add('is-facing');root.classList.add('rack-has-facing')};
   for(const item of scroll.querySelectorAll('.rack-item')){
     const garment=item.querySelector('.rack-garment');
     garment.addEventListener('click',e=>{
       if(e.detail===0)return;
       const touch=e.pointerType==='touch'||matchMedia('(hover: none)').matches;
       if(!touch)return;
       if(facing!==item){e.preventDefault();selectFacing(item)}
     });
     item.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')clearFacing()});
   }
   root.addEventListener('keydown',e=>{if(e.key==='Escape'){clearFacing();scroll.focus({preventScroll:true})}});
   // Mouse leave and outside taps return the garment to rest.
   const outside=e=>{if(!e.target.closest('.rack-item'))clearFacing()};
   document.addEventListener('pointerdown',outside,true);
   const outsideFocus=e=>{if(!root.contains(e.target))clearFacing()};
   document.addEventListener('focusin',outsideFocus);
   const step=dir=>{clearFacing();const item=scroll.querySelector('.rack-item');scroll.scrollBy({left:dir*(item?.getBoundingClientRect().width||230),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
   prev.onclick=()=>step(-1);next.onclick=()=>step(1);scroll.addEventListener('scroll',update,{passive:true});
   scroll.addEventListener('keydown',e=>{if(e.target!==scroll||!['ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();step(e.key==='ArrowRight'?1:-1)});
   let ro;
   if('ResizeObserver'in window){ro=new ResizeObserver(()=>{if(!scroll.isConnected){ro.disconnect();return}update()});ro.observe(scroll);ro.observe(scroll.querySelector('.rack-lineup'))}
   cleanup=()=>{document.removeEventListener('pointerdown',outside,true);document.removeEventListener('focusin',outsideFocus);ro?.disconnect()};
   update();
 }
 return {html,bind};
})();
