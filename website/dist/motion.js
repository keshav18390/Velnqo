'use strict';
// No frameworks, external scripts, paid services or tracking.
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let cleanup=()=>{};
 function carousel(){
  const stage=document.getElementById('collectionCarousel'),track=document.getElementById('carouselTrack'),label=document.getElementById('carouselLabel');
  if(!stage||!track)return ()=>{};
  const list=[0,2,4,6,7,8,11].map(tile=>products.find(p=>p.tile===tile)).filter(Boolean);if(!list.length)return ()=>{};
  let ix=0,start=null,dragged=false,paused=false,timer;
  list.forEach((p,i)=>{const a=document.createElement('a');a.className='motion-card';a.href='#product/'+p.id;a.setAttribute('aria-label',p.name+' — sample product');a.innerHTML=photo(p.tile);a.addEventListener('click',e=>{if(dragged){e.preventDefault();return}if(ix!==i){e.preventDefault();ix=i;paint()}});track.append(a)});
  function paint(){
   const step=Math.min(stage.clientWidth*.25,305);
   Array.from(track.children).forEach((a,i)=>{let d=(i-ix+list.length)%list.length;if(d>list.length/2)d-=list.length;const abs=Math.abs(d);a.style.transform='translate(-50%,-50%) translateX('+(step*d*.82)+'px) translateZ('+(-abs*120)+'px) rotateY('+(-d*20)+'deg) scale('+(1-abs*.055)+')';a.style.zIndex=String(20-abs);a.style.opacity=abs>2?'0':String(1-abs*.16);a.style.pointerEvents=abs>2?'none':'auto';a.tabIndex=abs===0?0:-1;a.classList.toggle('current',abs===0)});
   const p=list[ix];label.replaceChildren(document.createTextNode(p.name+' · '+money(p.price)));const a=document.createElement('a');a.href='#product/'+p.id;a.textContent='View sample product ↗';label.append(a)
  }
  function move(n){ix=(ix+n+list.length)%list.length;paint()}
  document.getElementById('prevProduct').onclick=()=>{move(-1);restart()};
  document.getElementById('nextProduct').onclick=()=>{move(1);restart()};
  stage.addEventListener('pointerdown',e=>{start=e.clientX;dragged=false;paused=true});
  stage.addEventListener('pointermove',e=>{if(start!==null&&Math.abs(e.clientX-start)>30)dragged=true});
  stage.addEventListener('pointerup',e=>{if(start!==null&&Math.abs(e.clientX-start)>35)move(e.clientX<start?1:-1);start=null;paused=false;setTimeout(()=>dragged=false,100);restart()});
  stage.addEventListener('pointercancel',()=>{start=null;paused=false;dragged=false});
  stage.addEventListener('mouseenter',()=>paused=true);stage.addEventListener('mouseleave',()=>paused=false);
  stage.addEventListener('focusin',()=>paused=true);stage.addEventListener('focusout',()=>paused=false);
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}});
  function restart(){clearInterval(timer);if(!reduced)timer=setInterval(()=>{if(!paused&&!document.hidden&&stage.getBoundingClientRect().bottom>0&&stage.getBoundingClientRect().top<innerHeight)move(1)},4000)}
  window.addEventListener('resize',paint);paint();restart();return()=>{clearInterval(timer);window.removeEventListener('resize',paint)}
 }
 // A lightweight, perspective-projected 3D gift box. Model consists of actual
 // three-dimensional cuboids and ribbon segments, rendered with depth sorting.
 function giftModel(){
  const c=document.getElementById('gift3d');if(!c)return ()=>{};
  const ctx=c.getContext('2d');if(!ctx){c.hidden=true;document.getElementById('giftFallback').hidden=false;return ()=>{}}
  const faces=[];
  function box(x,y,z,w,h,d,col){
   const v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(p=>[x+p[0]*w/2,y+p[1]*h/2,z+p[2]*d/2]);
   const polys=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]];
   polys.forEach((ids,i)=>faces.push({v:ids.map(j=>v[j]),col,i,kind:'box'}))
  }
  box(0,-.15,0,2.65,1.55,2.02,'#245e43');box(0,.72,0,2.81,.38,2.17,'#387452');
  // Gold ribbon tracks on each side, top and underside.
  box(0,-.15,1.016,.30,1.56,.035,'#d4ae62');box(0,-.15,-1.016,.30,1.56,.035,'#d4ae62');
  box(1.328,-.15,0,.035,1.56,.30,'#d4ae62');box(-1.328,-.15,0,.035,1.56,.30,'#d4ae62');
  box(0,.72,1.09,.30,.39,.035,'#d4ae62');box(0,.72,-1.09,.30,.39,.035,'#d4ae62');
  box(1.415,.72,0,.035,.39,.30,'#d4ae62');box(-1.415,.72,0,.035,.39,.30,'#d4ae62');
  box(0,.927,0,.30,.028,2.18,'#e2c078');box(0,.95,0,2.82,.028,.30,'#e2c078');box(0,-.94,0,.30,.025,2.02,'#a47a3d');
  // Bow as two continuously curved ribbon surfaces, with folded inner edges.
  for(const side of [-1,1]){
   for(let j=0;j<40;j++){
    const f=t=>[side*(.06+.96*Math.sin(Math.PI*t)),.96+.53*Math.sin(Math.PI*t)+.22*Math.sin(2*Math.PI*t),.12*Math.sin(2*Math.PI*t)];
    const a=f(j/40),b=f((j+1)/40),w=.13;
    faces.push({v:[[a[0],a[1],a[2]-w],[b[0],b[1],b[2]-w],[b[0],b[1],b[2]+w],[a[0],a[1],a[2]+w]],col:'#e7c37b',i:j,kind:'ribbon'})
   }
  }
  box(0,1.0,0,.27,.17,.44,'#d7ae65');
  let yaw=.55,pitch=.31,drag=null,raf=0,last=0,inView=true;
  const io=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView){last=0;start()}else{cancelAnimationFrame(raf);raf=0}},{threshold:.05});io.observe(c);
  const rot=p=>{let [x,y,z]=p;let a=x*Math.cos(yaw)+z*Math.sin(yaw),b=-x*Math.sin(yaw)+z*Math.cos(yaw);return [a,y*Math.cos(pitch)-b*Math.sin(pitch),y*Math.sin(pitch)+b*Math.cos(pitch)]};
  const proj=p=>{const k=6/(6-p[2]);return [360+p[0]*120*k,275-p[1]*120*k]};
  function shade(hex,k){const n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+')'}
  function frame(t){
   raf=0;if(!c.isConnected||!inView)return;if(!reduced&&!drag&&last)yaw+=Math.min(40,t-last)*.00036;last=t;
   ctx.clearRect(0,0,720,540);const g=ctx.createRadialGradient(360,425,15,360,425,180);g.addColorStop(0,'#03150ed0');g.addColorStop(1,'#03150e00');ctx.save();ctx.scale(1,.24);ctx.fillStyle=g;ctx.restore();ctx.save();ctx.translate(360,428);ctx.scale(1,.20);const shadow=ctx.createRadialGradient(0,0,5,0,0,190);shadow.addColorStop(0,'rgba(0,0,0,.45)');shadow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,190,0,Math.PI*2);ctx.fill();ctx.restore();
   const polys=faces.map(f=>({...f,r:f.v.map(rot)})).sort((a,b)=>a.r.reduce((s,p)=>s+p[2],0)/a.r.length-b.r.reduce((s,p)=>s+p[2],0)/b.r.length);
   for(const f of polys){const [a,b,d]=f.r;const u=b.map((n,i)=>n-a[i]),v=d.map((n,i)=>n-a[i]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const len=Math.hypot(...n)||1;if(f.kind==='box'&&n[2]<0)continue;const light=f.kind==='ribbon'?.86+.32*Math.abs(n[1]/len):.66+.36*Math.max(0,(n[0]*-.45+n[1]*.75+n[2]*.5)/len);const points=f.r.map(proj);ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=shade(f.col,light);ctx.fill();ctx.strokeStyle=shade(f.col,light*.95);ctx.lineWidth=.75;ctx.stroke()}
   if(!reduced||drag)start()
  }
  function start(){if(!raf&&inView&&c.isConnected)raf=requestAnimationFrame(frame)}
  c.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId);start()});
  c.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.012;pitch=Math.max(-.9,Math.min(.9,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY];start()});
  c.addEventListener('pointerup',()=>{drag=null;start()});c.addEventListener('pointercancel',()=>{drag=null;start()});c.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')yaw-=.2;if(e.key==='ArrowRight')yaw+=.2;if(e.key==='ArrowUp')pitch=Math.min(.9,pitch+.12);if(e.key==='ArrowDown')pitch=Math.max(-.9,pitch-.12);start()});
  start();return()=>{io.disconnect();cancelAnimationFrame(raf)}
 }
 function setup(){
  cleanup();const home=document.querySelector('.cinematic');let obs=null;const stopC=home?carousel():()=>{},stopG=home?giftModel():()=>{};
  if(home&&!reduced&&'IntersectionObserver'in window){obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('#app .wrap,#app .feature,#app .gift-motion').forEach(el=>{el.classList.add('reveal');obs.observe(el)})}
  cleanup=()=>{stopC();stopG();obs?.disconnect()}
 }
 // The existing app renders hash routes by replacing main content.
 new MutationObserver(setup).observe(document.getElementById('app'),{childList:true});setup();
})();
