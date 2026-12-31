'use strict';
// Browser-local hue/contrast analysis. No AI API; conservative confidence gate.
const AutoMotif=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function hsv(r,g,b){const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let h=0;if(d){h=max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return [h,max?d/max:0,max/255,d]}
 function analyse(data,w,h){
  // Exclude outer scene edges and the top (face/hair on typical catalogue photos).
  const region=[Math.floor(w*.24),Math.floor(h*.16),Math.ceil(w*.84),Math.ceil(h*.64)];
  const bins=Array.from({length:24},()=>({n:0,s:0,edge:0,c:0,x:0,y:0}));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(data[i+3]<100)continue;const [hu,s,v,d]=hsv(data[i],data[i+1],data[i+2]);if(s<.24||d<32||v<.27)continue;const k=Math.round(hu/15)%24,b=bins[k];const border=x<w*.13||x>w*.9||y<h*.12||y>h*.94;if(border)b.edge++;if(x<region[0]||x>=region[2]||y<region[1]||y>=region[3])continue;b.n++;b.s+=s;b.x+=x;b.y+=y;
   if(x>1&&x<w-2&&y>1&&y<h-2){const j=i+8,k2=i+w*8;const diff=Math.max(Math.hypot(data[i]-data[j],data[i+1]-data[j+1],data[i+2]-data[j+2]),Math.hypot(data[i]-data[k2],data[i+1]-data[k2+1],data[i+2]-data[k2+2]));if(diff>50)b.c++}
  }
  const area=(region[2]-region[0])*(region[3]-region[1]),min=Math.max(12,area*.004);let choices=bins.map((b,i)=>{const b0=bins[(i+23)%24],b1=bins[(i+1)%24],n=b.n+.55*(b0.n+b1.n),s=b.s+.55*(b0.s+b1.s),e=b.edge+.55*(b0.edge+b1.edge),c=b.c+.55*(b0.c+b1.c),cy=(b.y+.55*(b0.y+b1.y))/Math.max(n,1)/h;const fraction=n/area;
   // Prefer compact high-saturation contrasting ink, reject scene-edge colours and dominant cloth.
   const score=(s/Math.max(n,1))**2*(c/Math.max(n,1)+.17)*Math.min(1,n/(area*.018))*Math.max(.05,1-fraction*3)*Math.exp(-e/Math.max(n,1)*2.6)*(cy>.16&&cy<.61?1:.25);
   return {hue:i*15,n,score,fraction}
  }).filter(b=>b.n>=min&&b.fraction<.34).sort((a,b)=>b.score-a.score);
  if(!choices.length||choices[0].score<.035)return null;
  const best=choices[0],mask=new Uint8ClampedArray(data.length);let l=w,r=-1,t=h,b=-1,count=0;const rows=new Uint32Array(h);
  for(let y=region[1];y<region[3];y++)for(let x=region[0];x<region[2];x++){const i=(y*w+x)*4,[hu,s,v,d]=hsv(data[i],data[i+1],data[i+2]);const diff=Math.min(Math.abs(hu-best.hue),360-Math.abs(hu-best.hue));const alpha=clamp((32-diff)/12,0,1)*clamp((s-.25)/.13,0,1)*clamp((d-30)/30,0,1);if(alpha>.25){mask[i]=data[i];mask[i+1]=data[i+1];mask[i+2]=data[i+2];mask[i+3]=Math.round(data[i+3]*alpha);if(alpha>.5){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++;rows[y]++}}}
  // Separate the main motif cluster from isolated face/accessory/pants pixels.
  const runs=[];let start=-1,last=-1,total=0;for(let y=0;y<h;y++){if(rows[y]<Math.max(2,w*.004))continue;if(start>=0&&y-last>Math.max(4,h*.028)){runs.push([start,last,total]);start=-1;total=0}if(start<0)start=y;last=y;total+=rows[y]}if(start>=0)runs.push([start,last,total]);runs.sort((a,b)=>b[2]-a[2]);const run=runs[0];if(run&&run[2]>=count*.35){l=w;r=-1;t=h;b=-1;count=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=(y*w+x)*4;if(y<run[0]-2||y>run[1]+2){mask[i+3]=0;continue}if(mask[i+3]>125){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++}}}
  if(count<min||r-l<4||b-t<4||(r-l)*(b-t)>area*.75)return null;
  return {mask,bounds:[Math.max(0,l-2),Math.max(0,t-2),Math.min(w-1,r+2),Math.min(h-1,b+2)],hue:best.hue,score:best.score,count};
 }
 function extract(canvas){const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d',{willReadFrequently:true}),im=ctx.getImageData(0,0,w,h),r=analyse(im.data,w,h);if(!r)return null;const temp=document.createElement('canvas');temp.width=w;temp.height=h;temp.getContext('2d').putImageData(new ImageData(r.mask,w,h),0,0);const [l,t,x,y]=r.bounds,out=document.createElement('canvas');out.width=x-l+1;out.height=y-t+1;out.getContext('2d').drawImage(temp,l,t,out.width,out.height,0,0,out.width,out.height);return {canvas:out,crop:[l/w,t/h,out.width/w,out.height/h],score:r.score,hue:r.hue}}
 return {analyse,extract};
})();
if(typeof module!=='undefined')module.exports=AutoMotif;
