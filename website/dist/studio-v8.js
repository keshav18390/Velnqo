'use strict';
// Interactive product-specific visualisation and variant enquiry options.
const StudioV8=(()=>{
 const zones=[[16,17,69,73],[27,12,46,82],[12,17,75,75],[25,7,50,89],[17,18,69,40],[29,6,43,85],[28,6,44,85],[19,18,49,62],[36,27,28,65],[35,29,30,62],[24,41,52,53],[15,46,70,41]];
 const silhouettes=[[[16,16],[29,10],[44,19],[61,19],[75,10],[85,17],[85,90],[16,90]],[[36,16],[47,12],[55,12],[64,16],[73,45],[65,49],[68,94],[31,94],[35,49],[27,45]],[[27,24],[40,17],[61,17],[73,24],[87,45],[75,54],[72,43],[72,93],[27,93],[27,43],[24,54],[12,45]],[[33,4],[68,4],[74,13],[74,91],[65,97],[55,97],[48,39],[42,97],[30,97],[25,88],[25,28]],[[14,56],[18,33],[30,20],[49,14],[68,20],[81,33],[85,58],[75,66],[82,83],[74,91],[50,75],[27,91],[17,88]],[[31,6],[67,6],[72,12],[72,86],[68,92],[32,92],[28,86],[28,12]],[[31,6],[67,6],[72,12],[72,86],[68,92],[32,92],[28,86],[28,12]],[[18,18],[68,18],[70,78],[64,82],[23,82],[18,78]],[[41,17],[59,17],[61,28],[64,44],[64,89],[60,95],[40,95],[36,89],[36,44],[39,28]],[[35,29],[68,29],[64,91],[61,94],[43,94],[39,91]],[[32,44],[49,40],[66,44],[76,58],[75,77],[64,91],[49,96],[34,91],[24,77],[24,58]],[[13,46],[87,46],[86,87],[13,87]]];
 const colours=['Original','White','Ivory','Black','Charcoal','Forest green','Sage green','Navy','Royal blue','Maroon','Pink','Lavender','Beige','Mustard','Red','Custom colour'];
 const shade={'White':'#fff','Ivory':'#f3eade','Black':'#252525','Charcoal':'#424344','Forest green':'#18483a','Sage green':'#929d7b','Navy':'#203653','Royal blue':'#375caa','Maroon':'#713b4a','Pink':'#dda0ac','Lavender':'#aca2ca','Beige':'#d5b690','Mustard':'#c9a039','Red':'#a63e3e'};
 const models=['Type exact phone model','iPhone 11','iPhone 12','iPhone 13','iPhone 14','iPhone 15','iPhone 16','iPhone 17','iPhone SE','Samsung Galaxy S series','Samsung Galaxy A series','Samsung Galaxy M series','Samsung Galaxy Z series','OnePlus Nord','OnePlus flagship','Google Pixel','Vivo V series','Vivo Y series','Oppo Reno','Oppo A series','Realme','Redmi / Xiaomi','Poco','Motorola','Nothing','Honor','Other / not listed'];
 const opts=arr=>arr.map(v=>'<option>'+esc(v)+'</option>').join('');
 function options(p){
   let label='Variant',arr=['Standard','Other specification'];
   if(p.category==='Tech'){label='Phone brand / series';arr=models}
   else if(p.category==='Fashion'||p.category==='Apparel'&&p.tile!==4){label='Requested size';arr=['XS','S','M','L','XL','XXL','3XL','4XL','5XL','Custom size']}
   else if(p.tile===4){label='Cap size';arr=['Adjustable','Kids','Adult S/M','Adult L/XL','Other size']}
   else if(p.tile===7){label='Mug volume';arr=['250 ml','300 ml','325 ml','350 ml','450 ml','500 ml','Other volume']}
   else if([8,9].includes(p.tile)){label='Capacity';arr=['350 ml','500 ml','600 ml','750 ml','1 L','1.2 L','Other capacity']}
   else if(p.tile===10){label='Keychain style';arr=['Round','Square','Rectangle','Heart','Custom shape']}
   else if(p.tile===11){label='Gift box size';arr=['Small','Medium','Large','Custom dimensions']}
   return '<label>'+label+'<select id="variant">'+opts(arr)+'</select></label><label id="exactVariantLabel">'+(p.category==='Tech'?'Exact model (required, including Pro/Plus/5G)':'Exact measurements or special specification (optional)')+'<input id="exactVariant" maxlength="100" placeholder="'+(p.category==='Tech'?'e.g. Vivo V80 5G':'e.g. chest 42 inches')+'" '+(p.category==='Tech'?'required':'')+'></label><label>Requested colour<select id="colour">'+opts(colours)+'</select></label><div id="swatches" class="colour-swatches" role="group" aria-label="Requested colour">'+colours.filter(x=>shade[x]).map(x=>'<button type="button" class="colour-dot" style="background:'+shade[x]+'" data-colour="'+esc(x)+'" aria-label="'+esc(x)+'" title="'+esc(x)+'"></button>').join('')+'</div><label id="customColourLabel" hidden>Exact colour<input id="customColour" maxlength="40" placeholder="Colour name or reference"></label><p class="small">These are options to request, not verified stock. Our team confirms availability.</p>';
 }
 function getVariant(p){
    let exact=$('#exactVariant')?.value.trim()||'',selected=$('#variant')?.value||'Standard',colour=$('#colour')?.value||'Original';
    if(p.category==='Tech'&&!exact){toast('Enter the exact phone model first.');$('#exactVariant')?.focus();return null}
    if(colour==='Custom colour'){const v=$('#customColour')?.value.trim();if(!v){toast('Enter your preferred custom colour.');return null}colour=v}
    return {variant:(selected+(exact?' · '+exact:'')).slice(0,160),colour};
 }
 function bindOptions(){
   const clr=$('#colour');if(!clr)return;
   const change=()=>{const value=clr.value;$('#customColourLabel').hidden=value!=='Custom colour';document.querySelectorAll('[data-colour]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.colour===value)));const chip=$('#requestedColourPreview');if(chip){chip.style.background=shade[value]||'#e9e1d6';chip.setAttribute('aria-label',value)}refresh()};
   document.querySelectorAll('[data-colour]').forEach(el=>el.onclick=()=>{clr.value=el.dataset.colour;change()});clr.addEventListener('change',change);change();
 }
 // Local material simulation. No remote image processing or AI API.
 let active=null,cleanMap=new WeakMap();
 const SIZE=720;
 const flat=(v)=>v*SIZE/100;
 function cleanBackground(image){
  if(cleanMap.has(image))return cleanMap.get(image);
  const c=document.createElement('canvas'),scale=Math.min(1,650/Math.max(image.width,image.height));c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,c.width,c.height);
  const W=c.width,H=c.height,im=ctx.getImageData(0,0,W,H),d=im.data,N=W*H,seen=new Uint8Array(N),queue=new Int32Array(N);
  const corners=[0,W-1,(H-1)*W,N-1].map(i=>Array.from(d.subarray(i*4,i*4+4)));
  const base=corners.find(x=>corners.filter(y=>Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])<48).length>=3);
  if(!base||base[3]<128){cleanMap.set(image,image);return image}
  let head=0,tail=0;const push=i=>{if(seen[i])return;seen[i]=1;const a=i*4;if(d[a+3]<15||Math.hypot(d[a]-base[0],d[a+1]-base[1],d[a+2]-base[2])<65)queue[tail++]=i};
  for(let x=0;x<W;x++){push(x);push((H-1)*W+x)}for(let y=0;y<H;y++){push(y*W);push(y*W+W-1)}
  while(head<tail){const i=queue[head++],x=i%W,y=Math.floor(i/W);d[i*4+3]=0;if(x>0)push(i-1);if(x<W-1)push(i+1);if(y>0)push(i-W);if(y<H-1)push(i+W)}
  // Refuse an obviously over-aggressive removal.
  if(tail>N*.98){cleanMap.set(image,image);return image}ctx.putImageData(im,0,0);cleanMap.set(image,c);return c
 }
 function renderProduct(p){
  const z=zones[p.tile]||zones[0],w=Math.round(flat(z[2])),h=Math.round(flat(z[3]));
  return '<div class="studio-mockup-wrap"><div id="photoPreviewShell"><div class="mockup studio-v8-mockup"><div id="studioBase" class="photo preview-base" style="background-image:url(studio-blanks.png);background-position:'+(p.tile%4*100/3)+'% '+(Math.floor(p.tile/4)*50)+'%"></div><canvas id="surfacePreview" width="720" height="720" aria-label="Live product print preview"></canvas><div class="design-area studio-v8-zone no-guide" id="designArea" style="left:'+z[0]+'%;top:'+z[1]+'%;width:'+z[2]+'%;height:'+z[3]+'%"><canvas id="canvas" width="'+w+'" height="'+h+'" aria-label="Drag artwork across the product print area"></canvas></div><span class="mockup-tag">Live surface preview</span></div></div>'+Product360.markup()+'<div class="studio-preview-controls"><button type="button" id="inspectMotion" class="outline" aria-pressed="false">360° preview</button><label class="check-row"><input type="checkbox" id="showGuide"> Show print guide</label><span class="small"><span id="requestedColourPreview" class="colour-chip"></span> Requested colour</span></div><p class="small">Design conforms to the surface, lighting and texture of this sample product. Actual print area, colour and camera cutouts are confirmed before printing.</p></div>';
 }
 function printMask(ctx,tile,x,y,w,h){
  ctx.beginPath();
  if(tile===1||tile===2){const points=tile===1?[[36,17],[42,12],[47,17],[53,17],[59,12],[64,17],[73,45],[65,49],[62,40],[68,94],[31,94],[37,40],[34,49],[28,45]]:[[27,24],[40,17],[44,24],[50,27],[57,24],[61,17],[73,24],[87,45],[75,54],[72,43],[72,92],[27,92],[27,43],[24,54],[12,45]];points.forEach((v,i)=>i?ctx.lineTo(flat(v[0]),flat(v[1])):ctx.moveTo(flat(v[0]),flat(v[1])));ctx.closePath()}else if(tile===3){let pts=[[33,5],[68,5],[74,15],[74,92],[65,96],[55,96],[48,39],[42,96],[30,96],[25,88],[25,28]];pts.forEach((p,i)=>i?ctx.lineTo(flat(p[0]),flat(p[1])):ctx.moveTo(flat(p[0]),flat(p[1])));ctx.closePath()}else if(tile===10){ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2)}
  else if(tile===5||tile===6){
   ctx.roundRect(x,y,w,h,[w*.12]); // keep the sample camera area clear
   ctx.roundRect(x+w*.035,y+h*.018,w*.48,h*.278,[w*.09]);
  }else if(tile===4){ctx.moveTo(x,y+h);ctx.quadraticCurveTo(x+w*.03,y+h*.11,x+w*.5,y);ctx.quadraticCurveTo(x+w*.97,y+h*.1,x+w,y+h);ctx.closePath()}
  else if(tile===8){ctx.moveTo(x+w*.17,y);ctx.lineTo(x+w*.83,y);ctx.quadraticCurveTo(x+w,y+h*.2,x+w,y+h*.35);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.lineTo(x,y+h*.35);ctx.quadraticCurveTo(x,y+h*.2,x+w*.17,y);ctx.closePath()}
  else if(tile===9){ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w*.88,y+h);ctx.lineTo(x+w*.12,y+h);ctx.closePath()}
  else ctx.rect(x,y,w,h);
  ctx.clip(tile===5||tile===6?'evenodd':'nonzero')
 }
 function paint(a){
  if(!a?.img?.complete||!a.cv.isConnected)return;
  const {p,cv,output,img,ink}=a,t=p.tile,z=zones[t]||zones[0],x=flat(z[0]),y=flat(z[1]),w=flat(z[2]),h=flat(z[3]),ctx=output.getContext('2d',{willReadFrequently:true}),ic=ink.getContext('2d',{willReadFrequently:true});
  const sw=img.naturalWidth/4,sh=img.naturalHeight/3;ctx.clearRect(0,0,SIZE,SIZE);ctx.drawImage(img,(t%4)*sw,Math.floor(t/4)*sh,sw,sh,0,0,SIZE,SIZE);
  const col=$('#colour')?.value;if(shade[col]){const points=silhouettes[t]||silhouettes[0];ctx.save();ctx.beginPath();points.forEach((q,i)=>i?ctx.lineTo(flat(q[0]),flat(q[1])):ctx.moveTo(flat(q[0]),flat(q[1])));ctx.closePath();ctx.clip();ctx.globalCompositeOperation=(col==='White'||col==='Ivory')?'screen':'multiply';ctx.globalAlpha=(col==='White'||col==='Ivory')?.34:.62;ctx.fillStyle=shade[col];ctx.fillRect(0,0,SIZE,SIZE);ctx.restore()}
  ic.clearRect(0,0,SIZE,SIZE);ic.save();printMask(ic,t,x,y,w,h);
  const curved=[4,7,8,9].includes(t),theta=t===4?.76:1.04;
  // Project strips onto a cylindrical surface. Text/photo share the same perspective mapping.
  if(curved){for(let j=0;j<Math.ceil(w);j++){const u=j/w,v=(j+1)/w,unwarp=k=>(Math.asin(Math.max(-1,Math.min(1,(2*k-1)*Math.sin(theta))))/theta+1)/2;
      const s0=unwarp(u),s1=unwarp(Math.min(1,v)),bow=(1-Math.sqrt(Math.max(0,1-(2*u-1)**2)))*(t===4?6:3);
      ic.drawImage(cv,s0*cv.width,0,Math.max(.1,(s1-s0)*cv.width),cv.height,x+j,y+bow,1.15,h-bow*1.5);
   }}else ic.drawImage(cv,x,y,w,h);
  ic.restore();
  // Use material luminance to retain real folds, gloss and shadows in the printed ink.
  const l=Math.max(0,Math.floor(x)),top=Math.max(0,Math.floor(y)),ww=Math.min(SIZE-l,Math.ceil(w)+1),hh=Math.min(SIZE-top,Math.ceil(h)+1);
  const photo=ctx.getImageData(l,top,ww,hh),art=ic.getImageData(l,top,ww,hh),pd=photo.data,ad=art.data;
  let sum=0,number=0;for(let i=0;i<pd.length;i+=16){sum+=.2126*pd[i]+.7152*pd[i+1]+.0722*pd[i+2];number++}
  const avg=Math.max(45,sum/number),strength=curved?.78:.9;
  for(let i=0;i<ad.length;i+=4){if(!ad[i+3])continue;const lum=.2126*pd[i]+.7152*pd[i+1]+.0722*pd[i+2],gain=Math.max(.52,Math.min(1.25,1+(lum/avg-1)*strength));for(let k=0;k<3;k++)ad[i+k]=Math.min(255,ad[i+k]*gain);ad[i+3]*=.96}
  ic.putImageData(art,l,top);ctx.drawImage(ink,0,0);
 }
 function refresh(){Product360.refresh();const a=active;if(!a||!a.cv.isConnected||a.frame)return;a.frame=requestAnimationFrame(()=>{a.frame=0;paint(a)})}
 function bindPreview(p){
  const cv=$('#canvas'),output=$('#surfacePreview'),img=new Image(),ink=document.createElement('canvas');ink.width=ink.height=SIZE;
  active={p,cv,output,img,ink,frame:0};const a=active;Product360.mount(p,cv);img.onload=()=>paint(a);img.src='studio-blanks.png';
  $('#showGuide').onchange=e=>$('#designArea').classList.toggle('no-guide',!e.target.checked);
  const composite=()=>{if(!img.complete||!img.naturalWidth)throw Error('Preview loading');paint(a);return output.toDataURL('image/jpeg',.86)};
  $('#downloadMockup').onclick=()=>{try{download('VELNQO-'+p.id+'-preview.jpg',composite())}catch{toast('Preview is still loading. Try again.')}};
  $('#studioAdd').onclick=()=>{const spec=getVariant(p);if(!spec)return;try{const preview=composite();const placement=studioState.fit==='repeat'?'All-over repeat requested':$('#printBoth')?.checked?'Both sides requested':'Front print requested';const added=add({...p,price:p.price+49},{...spec,variant:(spec.variant+' · '+placement).slice(0,160),design:cv.toDataURL('image/webp',.82),mockup:preview,designText:studioState.text});if(added)go('cart')}catch{toast('Preview could not be saved. Please try again.')}};
 }
 return {options,bindOptions,getVariant,renderProduct,bindPreview,refresh,cleanBackground};
})();
