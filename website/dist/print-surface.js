'use strict';
// Browser-local material compositing; source photo luminance supplies folds and
// illumination. The printed artwork itself is never baked into the source photo.
const PrintSurface=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 function composite(ctx,art,r,tile,mask,reference){
  const curved=[4,7,8,9].includes(tile),fabric=[0,1,2,3,4].includes(tile);
  const x=Math.max(0,Math.floor(r.x)),y=Math.max(0,Math.floor(r.y)),w=Math.min(ctx.canvas.width-x,Math.ceil(r.w)+2),h=Math.min(ctx.canvas.height-y,Math.ceil(r.h)+2);
  if(w<=0||h<=0)return;
  const layer=canvas(w,h),lc=layer.getContext('2d',{willReadFrequently:true});lc.translate(-x,-y);if(mask)mask(lc);
  if(curved){
    const theta=tile===4?.9:1.01,n=Math.ceil(r.w),inv=u=>(Math.asin(clamp((2*u-1)*Math.sin(theta),-1,1))/theta+1)/2;
    for(let i=0;i<n;i++){const u=inv(i/n),v=inv((i+1)/n),bow=(tile===4?8:3)*(1-Math.sqrt(Math.max(0,1-(2*i/n-1)**2)));lc.drawImage(art,u*art.width,0,Math.max(.1,(v-u)*art.width),art.height,r.x+i,r.y+bow,1.25,r.h-bow*2)}
  }else if(fabric){
    // Small smooth deformation makes the graphic follow the garment's drape.
    const n=Math.ceil(r.h/3);for(let i=0;i<n;i++){const f=i/n,g=(i+1)/n,dx=(Math.sin(f*7.4)+.6*Math.sin(f*15.1))*1.5;lc.drawImage(art,0,f*art.height,art.width,Math.max(1,(g-f)*art.height),r.x+dx,r.y+f*r.h,r.w,(g-f)*r.h+.7)}
  }else lc.drawImage(art,r.x,r.y,r.w,r.h);
  lc.setTransform(1,0,0,1,0,0);
  const ink=lc.getImageData(0,0,w,h),base=ctx.getImageData(x,y,w,h),ref=reference?.getContext('2d').getImageData(x,y,w,h)||base;
  const d=ink.data,b=base.data,s=ref.data;let total=0,count=0;
  for(let i=0;i<d.length;i+=64){if(d[i+3]>20){total+=.2126*s[i]+.7152*s[i+1]+.0722*s[i+2];count++}}
  const mean=count?Math.max(65,total/count):220;
  for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;if(a<.001)continue;
   const lum=.2126*s[i]+.7152*s[i+1]+.0722*s[i+2],ratio=clamp(lum/mean,.57,1.22),light=clamp(1+(ratio-1)*(fabric?.87:.94),.62,1.18);
   const grain=fabric?((i/4%w+Math.floor(i/4/w)*3)%5-2)*.75:0;
   for(let k=0;k<3;k++){const highlight=!fabric?Math.max(0,ratio-1)*28:0;const print=clamp(d[i+k]*light+highlight+grain,0,255);b[i+k]=Math.round(b[i+k]*(1-a*.98)+print*a*.98)}b[i+3]=255;
  }ctx.putImageData(base,x,y);
 }
 // Place the real independent print canvases in UV space. Curved cylindrical
 // materials wrap across the front seam, rather than repeating or clipping it.
 function texture(art,target,tile,allover){
  const side=768;target.width=target.height=side;const ctx=target.getContext('2d');ctx.clearRect(0,0,side,side);
  if(allover&&tile<=2){ctx.drawImage(art,0,0,side,side);return}
  const spec={0:[.48,.80,.14],1:[.42,.81,.13],2:[.50,.76,.15],3:[.35,.69,.14],4:[.24,.47,.30],5:[.68,.61,.30],6:[.68,.61,.30],7:[.40,.66,.17],8:[.39,.60,.20],9:[.39,.58,.22],10:[.73,.73,.135],11:[.74,.68,.16]}[tile]||[.7,.7,.15];
  let w=spec[0]*side,h=spec[1]*side,y=spec[2]*side;
  if([4,7,8,9].includes(tile)){ctx.drawImage(art,-w/2,y,w,h);ctx.drawImage(art,side-w/2,y,w,h)}
  else ctx.drawImage(art,(side-w)/2,y,w,h);
 }
 return {composite,texture};
})();
