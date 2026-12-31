'use strict';
// Independent front/back UV textures and curved surface lighting.
// Genuine rotatable, textured sample geometry; no external model or rendering service.
const Product360=(()=>{
 const palette={White:'#f4f4ed',Ivory:'#f3e5cf',Black:'#25282a',Charcoal:'#484b49','Forest green':'#244c3b','Sage green':'#9aa88c',Navy:'#24364a','Royal blue':'#3658a0',Maroon:'#773749',Pink:'#dca0aa',Lavender:'#b6a2d0',Beige:'#cfb58b',Mustard:'#ceaa45',Red:'#ab3833'};
 const color=(hex)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 const norm=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)};
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 let active=null;
 function mesh(tile,detail=7){const a=[];const push=(p,n,u,v,ink=0,metal=0)=>a.push(...p,...n,u,v,ink,metal);
  function tri(p,q,r,uv,ink=0,metal=0,ns=null){const n=norm(cross(sub(q,p),sub(r,p)));[p,q,r].forEach((v,i)=>push(v,ns?ns[i]:n,...uv[i],ink,metal))}
  function quad(p,q,r,s,uv,ink=0,metal=0,ns=null){tri(p,q,r,[uv[0],uv[1],uv[2]],ink,metal,ns&&[ns[0],ns[1],ns[2]]);tri(p,r,s,[uv[0],uv[2],uv[3]],ink,metal,ns&&[ns[0],ns[2],ns[3]])}
  const UV=[[0,0],[1,0],[1,1],[0,1]];
  // Extrude concave garment silhouette using horizontal inside spans; smooth front and back.
  function shape(poly,depth,ink=1,metal=0){
   const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),cloth=tile<=3;
   const uv=(x,y,back=false)=>{const u=(x-xmin)/(xmax-xmin);return [back?1-u:u,(y-ymin)/(ymax-ymin)]};
   // Drape the full garment into a volumetric surface. The seams follow
   // the same depth function, so the front and back remain connected.
   function height(x,y){if(!cloth)return depth;const nx=x/(Math.max(Math.abs(xmin),Math.abs(xmax))||1),ny=(y-ymin)/(ymax-ymin);return depth*.62+.125*(1-Math.min(1,nx*nx))+.027*Math.sin(x*8.5+y*3.1)*Math.sin(ny*Math.PI)+.014*Math.cos(x*16.0-y*2.5)}
   const pos=(q,back=false)=>[q[0],q[1],height(...q)*(back?-1:1)];
   const normal=(q,back=false)=>{if(!cloth)return [0,0,back?-1:1];const [x,y]=q,e=.002,dx=(height(x+e,y)-height(x-e,y))/(2*e),dy=(height(x,y+e)-height(x,y-e))/(2*e);return norm([-dx,-dy,back?-1:1])};
   let ps=poly.slice(),area=ps.reduce((z,p,i)=>z+p[0]*ps[(i+1)%ps.length][1]-ps[(i+1)%ps.length][0]*p[1],0);if(area<0)ps.reverse();
   const orient=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
   const inside=(p,x,y,z)=>orient(x,y,p)>=-1e-7&&orient(y,z,p)>=-1e-7&&orient(z,x,p)>=-1e-7;
   const n=cloth?detail:1;
   for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];for(let j=0;j<n;j++){const p=a.map((v,k)=>v+(b[k]-v)*j/n),q=a.map((v,k)=>v+(b[k]-v)*(j+1)/n);quad(pos(p),pos(p,true),pos(q,true),pos(q),[[...uv(...p)],[...uv(...p)],[...uv(...q)],[...uv(...q)]],0,metal)}}
   function patch(a,b,c){
    const at=(i,j)=>[a[0]+(b[0]-a[0])*i/n+(c[0]-a[0])*j/n,a[1]+(b[1]-a[1])*i/n+(c[1]-a[1])*j/n];
    function emit(u,v,w){tri(pos(u),pos(v),pos(w),[uv(...u),uv(...v),uv(...w)],ink,metal,[normal(u),normal(v),normal(w)]);tri(pos(w,true),pos(v,true),pos(u,true),[uv(...w,true),uv(...v,true),uv(...u,true)],ink===1?2:ink,metal,[normal(w,true),normal(v,true),normal(u,true)])}
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){const u=at(i,j),v=at(i+1,j),w=at(i,j+1);emit(u,v,w);if(i+j<n-1)emit(v,at(i+1,j+1),w)}
   }
   let limit=ps.length**2;while(ps.length>2&&limit--){let found=false;for(let i=0;i<ps.length;i++){let p=ps[(i+ps.length-1)%ps.length],q=ps[i],r=ps[(i+1)%ps.length];if(orient(p,q,r)<=1e-6||ps.some(v=>v!==p&&v!==q&&v!==r&&inside(v,p,q,r)))continue;patch(p,q,r);ps.splice(i,1);found=true;break}if(!found)break}
  }
  function lathe(rings,ink=1,metal=0){const N=36,minY=rings[0][0],maxY=rings.at(-1)[0];for(let k=0;k<rings.length-1;k++){let [y0,r0,z0=r0]=rings[k],[y1,r1,z1=r1]=rings[k+1];for(let j=0;j<N;j++){const b=2*Math.PI*j/N,c=2*Math.PI*(j+1)/N,pt=(y,r,z,t)=>[Math.sin(t)*r,y,Math.cos(t)*z],p=pt(y0,r0,z0,b),q=pt(y0,r0,z0,c),r=pt(y1,r1,z1,c),s=pt(y1,r1,z1,b);const nb=norm([Math.sin(b),-(r1-r0)/Math.max(.04,y1-y0),Math.cos(b)]),nc=norm([Math.sin(c),-(r1-r0)/Math.max(.04,y1-y0),Math.cos(c)]),v0=(y0-minY)/Math.max(.01,maxY-minY),v1=(y1-minY)/Math.max(.01,maxY-minY);quad(p,q,r,s,[[j/N,v0],[(j+1)/N,v0],[(j+1)/N,v1],[j/N,v1]],ink,metal,[nb,nc,nc,nb])}}
  }
  function torus(cx,cy,cz,R,r,ink=0,metal=1,plane='xy'){for(let i=0;i<24;i++)for(let j=0;j<8;j++){const f=(u,v)=>{u=u*2*Math.PI/24;v=v*2*Math.PI/8;let x=(R+r*Math.cos(v))*Math.cos(u),y=(R+r*Math.cos(v))*Math.sin(u),z=r*Math.sin(v);return plane==='xy'?[cx+x,cy+y,cz+z]:[cx+x,cy+z,cz+y]};quad(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),UV,ink,metal)}}
  function box(w,h,d,cx=0,cy=0,cz=0,ink=1,metal=0){let v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([x,y,z])=>[cx+x*w/2,cy+y*h/2,cz+z*d/2]);[[4,5,6,7],[1,0,3,2],[0,4,7,3],[5,1,2,6],[3,7,6,2],[0,1,5,4]].forEach((f,i)=>quad(...f.map(j=>v[j]),UV,i===0?ink:ink?2:0,metal))}
  if(tile===0||tile===1){shape([[-.72,-1.4],[.72,-1.4],[.49,.35],[.66,.02],[.94,.16],[.75,.82],[.48,1.16],[.22,1.25],[.12,1.04],[-.12,1.04],[-.22,1.25],[-.48,1.16],[-.75,.82],[-.94,.16],[-.66,.02],[-.49,.35]],.19)}
  else if(tile===2){shape([[-.63,-1.08],[.63,-1.08],[.63,.35],[.83,.14],[1.1,.43],[.87,.85],[.43,1.04],[.29,1.11],[.26,1.015],[.20,.955],[.11,.918],[0,.906],[-.11,.918],[-.20,.955],[-.26,1.015],[-.29,1.11],[-.43,1.04],[-.87,.85],[-1.1,.43],[-.83,.14],[-.63,.35]],.21)}
  else if(tile===3){shape([[-.66,-1.35],[-.25,-1.35],[0,.12],[.25,-1.35],[.66,-1.35],[.7,.97],[.61,1.25],[-.61,1.25],[-.7,.97]],.18)}
  else if(tile===4){lathe([[-.25,.71,.72],[.1,.78,.78],[.49,.67,.68],[.75,.32,.34],[.82,.035,.04]],1);box(1.35,.095,.8,0,-.28,.75,0)}
  else if(tile===5||tile===6){shape([[-.55,-1.18],[.55,-1.18],[.67,-1.05],[.67,1.04],[.55,1.18],[-.55,1.18],[-.67,1.04],[-.67,-1.05]],.095);box(.54,.55,.08,-.32,.78,.14,0,2);for(const [x,y] of [[-.45,.91],[-.18,.91],[-.45,.64]])torus(x,y,.2,.09,.022,0,2)}
  else if(tile===7){lathe([[-.9,.03],[-.89,.64],[-.73,.68],[.77,.68],[.9,.66]],3);lathe([[.9,.66],[.91,.56],[.78,.56],[.1,.55],[-.7,.55],[-.72,.03]],0);torus(.76,0,0,.48,.095,0,0)}
  else if(tile===8){lathe([[-1.26,.03],[-1.25,.42],[-1.13,.48],[.54,.48],[.78,.38],[.92,.23]],3);lathe([[.92,.24],[.99,.25],[1.24,.25],[1.28,.04]],0,1)}
  else if(tile===9){lathe([[-1.04,.03],[-1.03,.41],[.83,.64]],3);lathe([[.83,.65],[.98,.67],[1.01,.04]],0,1);lathe([[.98,.045],[1.42,.045],[1.44,.025]],0,1)}
  else if(tile===10){let pts=Array.from({length:48},(_,i)=>[.7*Math.cos(i*Math.PI/24),-.2+.7*Math.sin(i*Math.PI/24)]);shape(pts,.09);torus(0,.91,0,.28,.04,0,1)}
  else{box(1.85,1.55,1.55,0,-.1,0,1);box(1.96,.23,1.65,0,.77,0,0);box(.18,.025,1.67,0,.9,0,0,1);box(1.95,.025,.18,0,.9,0,0,1)}
  return new Float32Array(a);
 }
 function shader(gl,type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 function mount(p,source,backSource=null){const shell=$('#product360Panel');let canvas=$('#product360Canvas');if(!shell||!canvas)return;const toggle=$('#inspectMotion');let yaw=0,pitch=.10,viewZoom=1,drag=null,spin=false,frame=0,last=0,gl,program,tex,texBack,len=0;let ready=false,software=null,swmodel=null;
  try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false});if(!gl)throw Error('3D unsupported');program=gl.createProgram();
   gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,'attribute vec3 aPos;attribute vec3 aNormal;attribute vec2 aUV;attribute float aInk;attribute float aMetal;uniform float uYaw,uPitch,uZoom;varying vec3 vN;varying vec2 vUV;varying float vInk,vMetal;void main(){float a=cos(uYaw),b=sin(uYaw),c=cos(uPitch),d=sin(uPitch);mat3 ry=mat3(a,0.,-b,0.,1.,0.,b,0.,a);mat3 rx=mat3(1.,0.,0.,0.,c,d,0.,-d,c);vec3 q=rx*ry*aPos;vN=rx*ry*aNormal;vUV=aUV;vInk=aInk;vMetal=aMetal;float z=5.-q.z;gl_Position=vec4(q.x*3.0*uZoom,q.y*3.0*uZoom,0.5*z-1.35,z);}'));
   gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D uTex,uBack;uniform vec3 uColor;uniform float uBoth,uFabric,uHasBack;varying vec3 vN;varying vec2 vUV;varying float vInk,vMetal;void main(){vec3 n=normalize(vN);vec3 base=uColor;if(vMetal>1.5)base=vec3(.18,.20,.21);else if(vMetal>.5)base=mix(base,vec3(.78,.68,.43),.75);float print=step(.5,vInk);vec4 ink=texture2D(uTex,vUV);if(vInk>2.5&&uHasBack<.5)ink=texture2D(uTex,vec2(fract(vUV.x*2.),vUV.y));if(vInk>1.5&&vInk<2.5){if(uBoth>.5)ink=texture2D(uTex,vUV);else if(uHasBack>.5)ink=texture2D(uBack,vUV);else print=0.;}float weave=sin(vUV.x*650.)*sin(vUV.y*750.)*.018*uFabric;vec3 col=mix(base,ink.rgb,ink.a*print);float lit=.68+.32*max(0.,dot(n,normalize(vec3(-.42,.66,.83))))+.12*max(0.,dot(n,normalize(vec3(.72,.1,-.6))));float spec=pow(max(0.,dot(n,normalize(vec3(-.2,.35,1.)))),22.)*(1.-uFabric)*.14;gl_FragColor=vec4(clamp(col*(lit+weave)+spec,0.,1.),1.);}'));
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);const model=mesh(p.tile);len=model.length/10;const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,model,gl.STATIC_DRAW);[['aPos',3,0],['aNormal',3,3],['aUV',2,6],['aInk',1,8],['aMetal',1,9]].forEach(([name,n,off])=>{const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,40,off*4)});const initTex=(unit)=>{gl.activeTexture(gl.TEXTURE0+unit);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};tex=initTex(0);texBack=initTex(1);gl.uniform1i(gl.getUniformLocation(program,'uTex'),0);gl.uniform1i(gl.getUniformLocation(program,'uBack'),1);gl.uniform1f(gl.getUniformLocation(program,'uHasBack'),backSource?1:0);gl.uniform1f(gl.getUniformLocation(program,'uFabric'),p.tile<=4?1:0);gl.enable(gl.DEPTH_TEST);ready=true;
  }catch(e){console.warn('VELNQO switching to software 3D',e);try{const fallback=document.createElement('canvas');fallback.width=canvas.width;fallback.height=canvas.height;fallback.id='product360Software';fallback.tabIndex=0;fallback.setAttribute('aria-label','Drag to rotate software 3D sample');canvas.replaceWith(fallback);canvas=fallback;software=canvas.getContext('2d');swmodel=mesh(p.tile,6);ready=!!software;$('#view360Status').textContent='Interactive sample geometry · software rendering. Drag to rotate; exact product shape and print coverage require approval.'}catch{ready=false;$('#view360Status').textContent='3D preview unavailable; return to the photo preview.'}}
  function upload(){if(!ready)return;if(software){softFront=captureTexture(source);softBack=backSource?captureTexture(backSource):null;return;}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texBack);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,backSource||source)}
  // Perspective-correct software rasterizer with a depth buffer. Avoid Canvas
  // triangle seams and support the same material/UVs even without WebGL.
  let softFront=null,softBack=null,raster=null,zbuf=null;
  function captureTexture(c){const x=c.getContext('2d',{willReadFrequently:true});return {w:c.width,h:c.height,d:x.getImageData(0,0,c.width,c.height).data}}
  function softwareDraw(){
    const ctx=software,W=canvas.width,H=canvas.height,co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),rot=(x,y,z)=>{let a=x*co+z*si,b=-x*si+z*co;return [a,y*cp-b*sp,y*sp+b*cp]};
    const base=color(palette[$('#colour')?.value]||p.originalColor||'#f3e7d1'),both=$('#printBoth')?.checked||studioState?.fit==='repeat',fabric=p.tile<=4;
    if(!raster||raster.width!==W||raster.height!==H){raster=ctx.createImageData(W,H);zbuf=new Float32Array(W*H)}
    const out=raster.data;out.fill(0);zbuf.fill(-Infinity);
    if(!softFront){softFront=captureTexture(source);softBack=backSource?captureTexture(backSource):null}
    const vert=k=>{const q=rot(swmodel[k],swmodel[k+1],swmodel[k+2]),n=rot(swmodel[k+3],swmodel[k+4],swmodel[k+5]),iz=1/(5-q[2]),sc=W*1.5*viewZoom*iz,lit=.68+.32*Math.max(0,(-.42*n[0]+.66*n[1]+.83*n[2])*.89)+.12*Math.max(0,.72*n[0]+.1*n[1]-.6*n[2]),spec=fabric?0:Math.pow(Math.max(0,(-.2*n[0]+.35*n[1]+n[2])*.93),22)*.14;return {x:W/2+q[0]*sc,y:H/2-q[1]*sc,iz,u:swmodel[k+6],v:1-swmodel[k+7],lit,spec}};
    const lim=(a,b,c)=>Math.max(b,Math.min(c,a)),edge=(x,y,a,b)=>(x-a.x)*(b.y-a.y)-(y-a.y)*(b.x-a.x);
    for(let k=0;k<swmodel.length;k+=30){
      const a=vert(k),b=vert(k+10),c=vert(k+20),den=edge(c.x,c.y,a,b);if(Math.abs(den)<.001)continue;
      const metal=swmodel[k+9],ink=swmodel[k+8],colour=metal>1.5?[.18,.2,.21]:metal>.5?[.78,.68,.43]:base;
      const tex=ink===2?(both?softFront:softBack):ink>.5?softFront:null;
      const minX=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),maxX=Math.min(W-1,Math.ceil(Math.max(a.x,b.x,c.x))),minY=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),maxY=Math.min(H-1,Math.ceil(Math.max(a.y,b.y,c.y)));
      for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
        const px=x+.5,py=y+.5,wa=edge(px,py,b,c)/den,wb=edge(px,py,c,a)/den,wc=1-wa-wb;if(wa<-.00001||wb<-.00001||wc<-.00001)continue;
        const za=wa*a.iz,zb=wb*b.iz,zc=wc*c.iz,z=za+zb+zc,i=y*W+x;if(z<=zbuf[i])continue;zbuf[i]=z;
        const va=za/z,vb=zb/z,vc=zc/z,lit=va*a.lit+vb*b.lit+vc*c.lit,spec=va*a.spec+vb*b.spec+vc*c.spec;
        let r=colour[0],g=colour[1],bl=colour[2];let u=va*a.u+vb*b.u+vc*c.u,v=va*a.v+vb*b.v+vc*c.v;
        if(tex){if(ink>2.5&&!backSource)u=(u*2)%1;const tx=lim(u*(tex.w-1),0,tex.w-1),ty=lim(v*(tex.h-1),0,tex.h-1),ix=Math.floor(tx),iy=Math.floor(ty),fx=tx-ix,fy=ty-iy;
          const o=(iy*tex.w+ix)*4,ox=(iy*tex.w+Math.min(ix+1,tex.w-1))*4,oy=(Math.min(iy+1,tex.h-1)*tex.w+ix)*4,oxy=(Math.min(iy+1,tex.h-1)*tex.w+Math.min(ix+1,tex.w-1))*4,dd=tex.d;
          const sample=n=>((dd[o+n]*(1-fx)+dd[ox+n]*fx)*(1-fy)+(dd[oy+n]*(1-fx)+dd[oxy+n]*fx)*fy)/255,alpha=sample(3);if(alpha>.001){r=r*(1-alpha)+sample(0)*alpha;g=g*(1-alpha)+sample(1)*alpha;bl=bl*(1-alpha)+sample(2)*alpha}
        }
        const grain=fabric?Math.sin(u*650)*Math.sin(v*750)*.012:0,f=lit+grain,o=i*4;out[o]=lim((r*f+spec)*255,0,255);out[o+1]=lim((g*f+spec)*255,0,255);out[o+2]=lim((bl*f+spec)*255,0,255);out[o+3]=255;
      }
    }
    ctx.putImageData(raster,0,0);
  }
  function draw(){if(!ready||shell.hidden)return;if(software){softwareDraw();$('#angle360').textContent=Math.round((yaw*180/Math.PI%360+360)%360)+'°';return}gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const v=$('#colour')?.value,col=color(palette[v]||p.originalColor||'#f3e7d1');gl.uniform3fv(gl.getUniformLocation(program,'uColor'),col);gl.uniform1f(gl.getUniformLocation(program,'uYaw'),yaw);gl.uniform1f(gl.getUniformLocation(program,'uZoom'),viewZoom);gl.uniform1f(gl.getUniformLocation(program,'uPitch'),pitch);gl.uniform1f(gl.getUniformLocation(program,'uBoth'),$('#printBoth')?.checked||studioState?.fit==='repeat'?1:0);gl.drawArrays(gl.TRIANGLES,0,len);$('#angle360').textContent=Math.round((yaw*180/Math.PI%360+360)%360)+'°'}
  function tick(t){frame=0;if(!shell.isConnected||shell.hidden||!spin)return;if(last)yaw+=Math.min(40,t-last)*.00085;last=t;draw();frame=requestAnimationFrame(tick)}
  function open(){if(!ready){toast('3D preview unavailable on this device. Photo preview remains available.');return}shell.hidden=false;$('#photoPreviewShell').hidden=true;toggle.setAttribute('aria-pressed','true');toggle.textContent='Photo preview';upload();draw()}
  function close(){shell.hidden=true;$('#photoPreviewShell').hidden=false;toggle.setAttribute('aria-pressed','false');toggle.textContent='360° preview';spin=false;cancelAnimationFrame(frame);frame=0;$('#autoRotate360').textContent='Auto rotate'}
  toggle.onclick=()=>shell.hidden?open():close();shell.querySelectorAll('[data-model-zoom]').forEach(b=>b.onclick=()=>{viewZoom=Math.max(.7,Math.min(1.65,b.dataset.modelZoom==='reset'?1:viewZoom+Number(b.dataset.modelZoom)));draw()});canvas.addEventListener('wheel',e=>{e.preventDefault();viewZoom=Math.max(.7,Math.min(1.65,viewZoom+(e.deltaY<0?.07:-.07)));draw()},{passive:false});$('#autoRotate360').onclick=()=>{spin=!spin;$('#autoRotate360').textContent=spin?'Pause rotation':'Auto rotate';if(spin&&!frame){last=0;frame=requestAnimationFrame(tick)}else if(!spin){cancelAnimationFrame(frame);frame=0}};
  shell.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>{yaw=Number(b.dataset.angle)*Math.PI/180;pitch=.1;draw()});
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];spin=false;$('#autoRotate360').textContent='Auto rotate';canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.012;pitch=Math.max(-.70,Math.min(.70,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY];draw()};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')yaw-=.18;if(e.key==='ArrowRight')yaw+=.18;if(e.key==='ArrowUp')pitch=Math.min(.7,pitch+.12);if(e.key==='ArrowDown')pitch=Math.max(-.7,pitch-.12);draw()};$('#printBoth').onchange=draw;
  active={shell,update(){if(!shell.hidden){upload();draw()}},angle(deg){yaw=deg*Math.PI/180;pitch=.1;draw()}};
 }
 function markup(){return '<div id="product360Panel" class="product360-panel" hidden><div class="product360-stage"><canvas id="product360Canvas" width="650" height="650" tabindex="0" aria-label="Drag or use arrow keys to rotate the 3D sample model"></canvas><span id="angle360">0°</span></div><div class="product360-controls"><button class="outline" data-angle="0">Front</button><button class="outline" data-angle="90">Right</button><button class="outline" data-angle="180">Back</button><button class="outline" data-angle="270">Left</button><button class="button" id="autoRotate360">Auto rotate</button><button class="outline" data-model-zoom="-.15" aria-label="Zoom out 3D">−</button><button class="outline" data-model-zoom="reset" aria-label="Reset 3D zoom">100%</button><button class="outline" data-model-zoom=".15" aria-label="Zoom in 3D">+</button></div><label class="check-row"><input type="checkbox" id="printBoth"> Show artwork on both sides (all-over repeat already wraps)</label><p class="small" id="view360Status">Interactive sample geometry. Drag to rotate; supplier-specific shape, seams and exact print coverage require approval.</p></div>'}
 return {markup,mount,refresh(){if(active?.shell.isConnected)active.update()},angle(deg){if(active?.shell.isConnected)active.angle(deg)},mesh};
})();
if(typeof module!=='undefined')module.exports=Product360;
