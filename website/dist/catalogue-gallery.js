'use strict';
/* High-resolution shared catalogue and photographic turntable. Every viewport
   uses the same source artwork. Angle views are illustrative, not a scan. */
const CatalogueGallery=(()=>{
 let cleanup=()=>{};
 const hangFrames=[[0,457],[457,423],[880,488],[1368,406]];
 const frontFile='hanging-garments.png';
 const separate=(name,view,w,h,mirror=1)=>({src:'hd/rack-'+name+'-'+view+'.webp',total:w,height:h,left:0,width:w,mirror});
 const newViews={
  12:[separate('rose','front',359,487),separate('rose','side',137,485),separate('rose','back',361,488),separate('rose','side',137,485,-1)],
  13:[separate('pine','front',397,488),separate('pine','side',133,486),separate('pine','back',397,487),separate('pine','side',133,486,-1)]
 };
 const clothing=tile=>[0,1,2,3,12,13].includes(tile);
 const count=tile=>newViews[tile]?4:8;
 const labelsFor=tile=>newViews[tile]?['Front','Right side','Back','Left side']:labels;

 const front=(tile)=>newViews[tile]?newViews[tile][0]:tile<2?{src:'hd/kurti-fronts.webp',total:1254,height:1254,left:tile*627,width:627,mirror:1}:{src:frontFile,total:1774,height:887,left:hangFrames[tile][0],width:hangFrames[tile][1],mirror:1};
 // Calibrated frame boxes keep the same hook/hem position as the reference.
 const turns={
  0:{src:'hd/bloom-angles.webp',frames:[[2,460],[463,360],[820,460],[1278,480]]},
  1:{src:'hd/ivory-angles.webp',frames:[[0,490],[477,382],[856,450],[1287,482]]}
 };
 const labels=['Front','Front right','Right side','Back right','Back','Back left','Left side','Front left'];
 const angles=(tile,i)=>{if(newViews[tile])return newViews[tile][i];if(i===0)return front(tile);const f=turns[tile],k=i>4?8-i:i,[left,width]=f.frames[k-1];return {src:f.src,total:1774,height:887,left,width,mirror:i>4?-1:1}};
 const frameStyle=f=>'--art:url("'+f.src+'");--art-position:'+(f.total===f.width?50:f.left/(f.total-f.width)*100)+'%;--art-size:'+(f.total/f.width*100)+'%;--art-ratio:'+f.width+'/'+f.height+';--art-mirror:'+f.mirror;
 function photo(tile,extra=''){
  tile=Number.isInteger(tile)&&tile>=0&&tile<14?tile:0;
  if(clothing(tile))return '<div class="photo hd-photo hd-clothing hd-tile-'+tile+' '+extra+'" role="img" aria-label="Full-length illustrative product photo"><span class="hd-garment" style=\''+frameStyle(front(tile))+'\'></span></div>';
  const col=tile%2,row=Math.floor((tile%4)/2),asset=tile<8?'accessories':'gifts';
  return '<div class="photo hd-photo hd-accessory '+extra+'" role="img" aria-label="Illustrative product photo"><span class="hd-square" style="--art:url(\'hd/'+asset+'.webp\');--art-x:'+(col*100)+'%;--art-y:'+(row*100)+'%"></span></div>';
 }
 function markup(p){
  const tile=p.tile;if(!turns[tile]&&!newViews[tile])return modelMarkup(p);
  const labels=labelsFor(tile),n=count(tile);
  const f=angles(tile,0);
  return '<div class="kurti-gallery" data-tile="'+tile+'" data-view-count="'+n+'"><div class="kurti-stage" tabindex="0" role="group" aria-label="Rotate '+esc(p.name)+' using horizontal drag or left and right arrow keys"><div class="kurti-stage-badge">360° view</div><button type="button" class="kurti-zoom" aria-pressed="false">Zoom in</button><div class="kurti-artboard" role="img" aria-label="'+esc(p.name)+' — full-length front view"><span class="kurti-angle current" style=\''+frameStyle(f)+'\'></span><span class="kurti-angle" style=\''+frameStyle(f)+'\'></span></div><span class="kurti-angle-label" aria-live="polite">Front · 0°</span></div><div class="kurti-control-row"><button type="button" class="outline kurti-prev" aria-label="Previous angle">Previous</button><button type="button" class="outline kurti-play" aria-pressed="false">Play 360°</button><button type="button" class="outline kurti-next" aria-label="Next angle">Next</button></div><div class="kurti-range"><label for="kurtiAngle">Rotate garment</label><input id="kurtiAngle" type="range" min="0" max="'+(n-1)+'" step="1" value="0" aria-valuetext="Front, 0 degrees"></div><div class="kurti-thumbnails" aria-label="Choose a garment view">'+(n===8?[0,2,4,6]:[0,1,2,3]).map(i=>'<button type="button" class="kurti-thumb" data-angle="'+i+'" aria-pressed="'+(i===0)+'"><span class="kurti-thumb-art" style=\''+frameStyle(angles(tile,i))+'\' aria-hidden="true"></span><span>'+labels[i]+'</span></button>').join('')+'</div><p class="kurti-instructions">Drag left or right on the image, or choose a view. Illustrative angle previews; final fabric and print may vary.</p></div>';
 }
 function modelMarkup(p){
  return '<div class="catalogue-model-gallery" data-product="'+esc(p.id)+'"><div id="photoPreviewShell">'+photo(p.tile)+'</div>'+Product360.markup()+'<button type="button" id="inspectMotion" class="outline catalogue-model-toggle" aria-pressed="false">360° preview</button><p class="kurti-instructions">View the product photo or rotate the interactive sample model. Exact shape, print and colour may differ from the final product.</p></div>';
 }
 function bindModelGallery(){
  const root=document.querySelector('.catalogue-model-gallery');if(!root)return;
  const p=products.find(x=>x.id===root.dataset.product);if(!p)return;
  const toggle=root.querySelector('#inspectMotion'),frontTex=document.createElement('canvas');frontTex.width=frontTex.height=768;
  const ctx=frontTex.getContext('2d');
  const colour={2:'#eee6d5',3:'#535346',4:'#27483d',5:'#ded3be',6:'#dedbd1',7:'#f1e9db',8:'#bbc1c0',9:'#294b3b',10:'#ded1be',11:'#d4b69b'};
  const img=new Image();
  if([2,5,6,7].includes(p.tile)){
   img.onload=()=>{
    if(!root.isConnected)return;
    // Sample artwork from the existing catalogue photography, projected onto the generic model.
    if(p.tile===2)ctx.drawImage(img,1025,270,204,170,225,232,318,265);
    else {const w=img.width/2,h=img.height/2,col=p.tile%2,row=Math.floor((p.tile%4)/2);const crops={5:[.38,.28,.24,.43],6:[.38,.28,.24,.43],7:[.29,.33,.29,.30]},[cx,cy,cw,ch]=crops[p.tile];ctx.drawImage(img,(col+cx)*w,(row+cy)*h,cw*w,ch*h,p.tile===7?180:90,p.tile===7?190:210,p.tile===7?410:588,p.tile===7?390:465);}
    Product360.refresh();
   };
   img.src=p.tile===2?'hanging-garments.png':'hd/accessories.webp';
  }
  toggle.onclick=()=>{
   Product360.mount({...p,originalColor:colour[p.tile]},frontTex);
   root.querySelector('#printBoth').closest('label').hidden=true;
   toggle.click();
  };
 }
 function bind(){
  cleanup();cleanup=()=>{};
  const root=document.querySelector('.kurti-gallery');if(!root){bindModelGallery();return;}
  const tile=Number(root.dataset.tile),stage=root.querySelector('.kurti-stage'),board=root.querySelector('.kurti-artboard'),layers=[...root.querySelectorAll('.kurti-angle')],label=root.querySelector('.kurti-angle-label'),slider=root.querySelector('#kurtiAngle'),play=root.querySelector('.kurti-play'),zoom=root.querySelector('.kurti-zoom'),thumbs=[...root.querySelectorAll('.kurti-thumb')];
  const n=count(tile),labels=labelsFor(tile),angleStep=360/n;
  let ix=0,layer=0,timer=null,drag=null,zoomed=false;
  function zoomTo(value){
   zoomed=value;stage.classList.toggle('is-zoomed',value);zoom.setAttribute('aria-pressed',String(value));zoom.textContent=value?'Zoom out':'Zoom in';
  }
  function stop(){clearInterval(timer);timer=null;play.setAttribute('aria-pressed','false');play.textContent='Play 360°'}
  function paint(next,{auto=false}={}){
   next=((next%n)+n)%n;if(!auto)stop();if(next===ix)return;ix=next;
   if(zoomed)zoomTo(false);
   const f=angles(tile,ix),target=layers[1-layer];target.setAttribute('style',frameStyle(f));target.classList.add('current');layers[layer].classList.remove('current');layer=1-layer;
   label.textContent=labels[ix]+' · '+(ix*angleStep)+'°';board.setAttribute('aria-label','Full-length '+labels[ix].toLowerCase()+' view of the garment');
   slider.value=ix;slider.setAttribute('aria-valuetext',labels[ix]+', '+(ix*angleStep)+' degrees');
   for(const t of thumbs)t.setAttribute('aria-pressed',String(Number(t.dataset.angle)===ix));
  }
  root.querySelector('.kurti-prev').onclick=()=>paint(ix-1);
  root.querySelector('.kurti-next').onclick=()=>paint(ix+1);
  slider.oninput=()=>paint(Number(slider.value));
  thumbs.forEach(t=>t.onclick=()=>paint(Number(t.dataset.angle)));
  play.onclick=()=>{if(timer){stop();return}zoomTo(false);play.textContent='Pause';play.setAttribute('aria-pressed','true');timer=setInterval(()=>{if(!root.isConnected){stop();return}paint(ix+1,{auto:true})},620)};
  zoom.onclick=()=>{stop();zoomTo(!zoomed)};
  stage.addEventListener('pointerdown',e=>{
   if(e.target.closest('button')||e.button!==0||zoomed)return;
   stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:ix,horizontal:false};
  });
  stage.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.horizontal){if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){drag=null;return}if(Math.abs(dx)<13)return;drag.horizontal=true;stage.setPointerCapture?.(e.pointerId);stage.classList.add('dragging')}
   const step=Math.max(25,Math.min(62,stage.clientWidth/n));paint(drag.angle-Math.round(dx/step));
  });
  const end=()=>{drag=null;stage.classList.remove('dragging')};
  stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('lostpointercapture',end);
  stage.addEventListener('keydown',e=>{if(e.target!==stage)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();paint(ix+(e.key==='ArrowRight'?1:-1))}else if(e.key==='Escape'){stop();zoomTo(false)}});
  const onHidden=()=>{if(document.hidden)stop()};document.addEventListener('visibilitychange',onHidden);
  cleanup=()=>{stop();document.removeEventListener('visibilitychange',onHidden)};
 }
 const sizes=['XS','S','M','L','XL','XXL','3XL','4XL','5XL'];
 function fitData(p){
  if(!p)return null;
  const tile=p.tile,range=(a,b)=>a+'–'+b;
  if(tile===4)return {primary:'Head circumference',columns:['Head circumference'],rows:[{size:'Adjustable',min:21,max:24,vals:['21–24']},{size:'Kids',min:19,max:21,vals:['19–21']},{size:'Adult S/M',min:21,max:22.5,vals:['21–22.5']},{size:'Adult L/XL',min:22.5,max:24,vals:['22.5–24']}],custom:'Other size',note:'Measure around your head just above your ears.'};
  if(!clothing(tile))return null;
  const lower=tile===3,tee=tile===2||tile===13,short=tile===12;
  const columns=lower?['Waistband range','Hip','Front rise','Inseam','Outer length']:tee?['Chest','Shoulder','Sleeve','Body length']:['Bust','Waist','Hip','Shoulder','Sleeve','Kurti length'];
  return {primary:lower?'Waist':tee?'Chest':'Bust',hip:!tee&&!lower,columns,custom:'Custom size',note:lower?'Measure around your natural waist. Waistband range is for the sample garment.':tee?'Measure around the fullest part of your chest. Shoulder, sleeve and length are flat garment lengths.':'Measure around the fullest part of your bust and hips. Shoulder, sleeve and length are straight garment lengths.',rows:sizes.map((size,i)=>{
   const x=i-1,min=(lower?28:34)+2*x,max=min+2,hip=42+2*x;
   let vals=lower?[range(27+2*x,32+2*x),40+2*x,11.5+.25*x,29,40+.25*x]:tee?[40+2*x+(tile===13?2:0),17.5+.5*x,8+.25*x,27+.5*x]:[38+2*x,35+2*x,hip,14.5+.5*x,16+.25*x,(short?32:44)+.5*x];
   return {size,min,max,hip,vals};
  })};
 }
 const valueText=v=>Number.isFinite(v)?String(Math.round(v*100)/100):v;
 function selectedMeasurements(d,r){
  if(!r)return '<p class="small">Custom measurements can be requested in the specification field below.</p>';
  return '<div class="fit-body"><strong>Body '+esc(d.primary.toLowerCase())+': '+r.min+'–'+r.max+' in</strong><span>'+(d.hip?'Body hip up to '+(r.hip-3)+' in · ':'')+'Recommended sample fit</span></div><div class="fit-measurements">'+d.columns.map((col,i)=>'<div><span>'+esc(col)+'</span><strong>'+valueText(r.vals[i])+'<small> in</small></strong></div>').join('')+'</div>';
 }
 function sizeGuide(p){
  const d=fitData(p);if(!d)return '';
  return '<section class="fit-guide" id="fitGuide" aria-label="Size and fit guide"><div class="fit-guide-head"><strong>Size &amp; fit</strong><span>Inches · sample guide</span></div><div id="fitSelected" aria-live="polite"></div><p class="fit-note">'+esc(d.note)+' Measurements are illustrative, not verified supplier specs.</p><details class="fit-disclosure"><summary>See full size chart</summary><div class="fit-table-wrap"><table class="fit-table"><thead><tr><th>Size</th><th>Body '+esc(d.primary.toLowerCase())+'</th>'+d.columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+d.rows.map(r=>'<tr data-size-row="'+r.size+'"><th><button type="button" data-fit-size="'+r.size+'">'+r.size+'</button></th><td>'+r.min+'–'+r.max+'</td>'+r.vals.map(v=>'<td>'+valueText(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="fit-note">Body range is for your measurements. Other columns are finished garment dimensions (inches).</p></details><details class="fit-disclosure"><summary>Find my size</summary><div class="fit-finder"><label>Your '+esc(d.primary.toLowerCase())+' (inches)<input type="number" id="fitBody" min="10" max="100" step=".25" placeholder="e.g. '+d.rows[1].min+'"></label>'+(d.hip?'<label>Your hips (inches)<input type="number" id="fitHip" min="10" max="100" step=".25" placeholder="e.g. 38"></label>':'')+'<button type="button" id="fitRecommend" class="outline">Recommend size</button></div><p class="fit-note" id="fitResult" aria-live="polite">Compare your body measurements with the sample fit.</p></details></section>';
 }
 function bindSizeGuide(p){
  const d=fitData(p),root=document.querySelector('#fitGuide'),select=document.querySelector('#variant');if(!d||!root||!select)return;
  const paint=()=>{const row=d.rows.find(r=>r.size===select.value);root.querySelector('#fitSelected').innerHTML=selectedMeasurements(d,row);root.querySelectorAll('[data-size-row]').forEach(tr=>tr.classList.toggle('selected',tr.dataset.sizeRow===select.value))};
  select.addEventListener('change',()=>{paint();root.querySelector('#fitResult').textContent='Compare your body measurements with the sample fit.'});
  root.querySelectorAll('[data-fit-size]').forEach(b=>b.onclick=()=>{select.value=b.dataset.fitSize;select.dispatchEvent(new Event('change',{bubbles:true}))});
  root.querySelector('#fitRecommend').onclick=()=>{
   const body=root.querySelector('#fitBody'),hip=root.querySelector('#fitHip'),v=Number(body.value),h=Number(hip?.value||0),result=root.querySelector('#fitResult');
   if(!body.value||!body.checkValidity()||(hip&&(!hip.value||!hip.checkValidity()))){result.textContent='Enter valid body measurements in inches.';return}
   const row=d.rows.find(r=>v>=r.min&&v<=r.max&&(!d.hip||h<=r.hip-3))||d.rows.find(r=>d.hip&&v<=r.max&&v>=d.rows[0].min&&h<=r.hip-3);
   select.value=row?row.size:d.custom;select.dispatchEvent(new Event('change',{bubbles:true}));
   result.textContent=row?'Suggested sample size: '+row.size+'. Confirm final sizing with us before ordering.':'No exact sample fit. Request custom sizing using the specification field.';
  };
  paint();
 }
 return {photo,markup,bind,sizeGuide,bindSizeGuide};
})();
