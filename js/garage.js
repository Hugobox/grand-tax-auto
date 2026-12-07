import*as d from"three";import{audio as At}from"./sfx.js";import{CUTS as ft,doorCuts as K}from"./fadein.js";const R=3.3,S=2.75,P=1.7,Ct=2.6,J=3.4,ut=.8,ht=260,Z=8,Bt=3.3,Gt=1.38,It=2.6,_t=2.7,Wt=3.4,Ht=7.5,tt=.38,mt=3.9,et=.72;function Et(){const g=document.createElement("canvas");g.width=1024,g.height=Math.round(1024*et/mt);const f=g.getContext("2d"),M=g.width,q=g.height;f.fillStyle="#1b1f24",f.fillRect(0,0,M,q),f.strokeStyle="#ff9a1a",f.lineWidth=10,f.strokeRect(9,9,M-18,q-18),f.fillStyle="#ff9a1a",f.textAlign="center",f.textBaseline="middle",f.font='900 128px "Arial Black", Arial, sans-serif',f.fillText("GARAGE",M/2,q/2+6),f.font="110px sans-serif",f.fillText("\u{1F527}",115,q/2+4),f.fillText("\u{1F527}",M-115,q/2+4);const A=new d.CanvasTexture(g);return A.colorSpace=d.SRGBColorSpace,A.anisotropy=8,A}function Vt(){const g=document.createElement("canvas");g.width=128,g.height=256;const f=g.getContext("2d");f.fillStyle="#c3c7cc",f.fillRect(0,0,128,256);for(let q=0;q<256;q+=21)f.fillStyle="#8d9298",f.fillRect(0,q,128,3),f.fillStyle="#dde0e3",f.fillRect(0,q+3,128,2);f.fillStyle="#5b6066",f.fillRect(52,236,24,6);const M=new d.CanvasTexture(g);return M.colorSpace=d.SRGBColorSpace,M.anisotropy=4,M}const pt=`
float gHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 blocks(vec2 q) {   // painted concrete blocks, a darker band at the bottom
  vec2 b = vec2(q.x / 0.4 + 0.5 * step(1.0, mod(q.y / 0.2, 2.0)), q.y / 0.2);
  vec3 c = q.y < 1.0 ? vec3(0.13, 0.14, 0.15) : vec3(0.3, 0.31, 0.3);
  return (fract(b.x) < 0.04 || fract(b.y) < 0.08) ? c * 0.72 : c * (0.94 + 0.08 * gHash(floor(b)));
}
vec3 backWall(vec2 q) {
  vec3 c = blocks(q);
  if (abs(abs(q.x) - 1.55) < 0.13 && q.y < 2.9) return vec3(0.72, 0.46, 0.02) * (0.85 + 0.15 * step(0.5, fract(q.y * 2.5)));   // the lift's posts
  if (q.x > -1.25 && q.x < 0.3 && q.y > 1.05 && q.y < 2.05) {   // the pegboard, its tools hung on it
    c = vec3(0.36, 0.24, 0.12);
    float u = (q.x + 1.25) / 0.12, cell = floor(u), r = gHash(vec2(cell, 3.0));
    float top = 1.95 - 0.05 * r, len = 0.25 + 0.4 * gHash(vec2(cell, 7.0)), row2 = step(0.55, r);
    if (fract(u) > 0.35 && fract(u) < 0.6 && q.y < top && q.y > top - len) c = mix(vec3(0.14, 0.15, 0.17), vec3(0.75, 0.12, 0.08), row2 * step(q.y, top - len + 0.1));
    if (fract(u * 4.0) < 0.12 && fract(q.y * 8.0) < 0.12) c *= 0.7;   // (its holes)
  }
  if (q.x > 0.55 && q.x < 1.3 && q.y < 1.15) {   // the tool chest: red, its drawers
    c = vec3(0.62, 0.07, 0.06);
    if (fract(q.y / 0.19) < 0.08 || abs(q.x - 0.925) > 0.34) c *= 0.55;
    if (abs(fract(q.y / 0.19) - 0.55) < 0.05 && abs(q.x - 0.925) < 0.12) c = vec3(0.75);   // (the handles)
  }
  return c;
}
vec3 sideWall(vec2 q, float s) {   // tyres stacked along the bottom, a shelf of oil cans over them
  vec3 c = blocks(q + vec2(s, 0.0));
  float u = q.x / 0.72, cell = floor(u), h = 0.7 + 0.55 * gHash(vec2(cell, s));
  if (q.y < h && gHash(vec2(cell, s + 1.0)) > 0.3) {
    float ring = fract(q.y / 0.22);
    c = vec3(0.035) * (ring < 0.15 ? 0.6 : 1.0 + 0.4 * step(0.4, abs(fract(u) - 0.5)));
  }
  if (q.y > 1.6 && q.y < 1.66) c = vec3(0.22, 0.23, 0.25);   // the shelf
  if (q.y > 1.66 && q.y < 1.95) {
    float v = q.x / 0.2, k = floor(v);
    if (fract(v) > 0.2 && fract(v) < 0.8 && q.y < 1.8 + 0.12 * gHash(vec2(k, s))) c = 0.32 + 0.3 * cos(6.2832 * (gHash(vec2(k, s + 2.0)) + vec3(0.0, 0.33, 0.67)));
  }
  return c;
}
vec3 floorCol(vec2 q) {   // the floor: concrete, oil stains, the yellow lines of the bay
  vec3 c = vec3(0.2, 0.2, 0.19) * (0.9 + 0.1 * gHash(floor(q / 0.6)));
  float stain = smoothstep(0.9, 0.3, length((q - vec2(0.2, -3.2)) * vec2(1.4, 0.8)));
  c = mix(c, vec3(0.05, 0.045, 0.04), 0.7 * stain);
  if (abs(abs(q.x) - 1.9) < 0.06) c = vec3(0.6, 0.42, 0.03);
  return c;
}
vec3 ceilCol(vec2 q) {   // the ceiling: two strip lights along the bay
  return abs(abs(q.x) - 1.0) < 0.09 && fract(-q.y / 2.4) < 0.8 ? vec3(1.6, 1.6, 1.5) : vec3(0.12);
}`;function Lt(){const g=new d.MeshBasicMaterial({color:16777215});return g.onBeforeCompile=f=>{f.vertexShader=f.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vLocal, vCamL;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vLocal = position;
  vCamL = transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz);   // (turned and moved only: its inverse)`),f.fragmentShader=f.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLocal, vCamL;
${pt}`).replace("#include <color_fragment>",`#include <color_fragment>
  {
    const float WI = 2.7, HI = 3.4, DI = 7.5, Z0 = 0.02;
    vec3 ro = vLocal, rd = normalize(vLocal - vCamL), col = vec3(0.05);
    if (rd.z < -1e-3) {
      float tz = (Z0 - DI - ro.z) / rd.z;
      float tx = abs(rd.x) > 1e-4 ? ((rd.x > 0.0 ? WI : -WI) - ro.x) / rd.x : 1e9;
      float ty = abs(rd.y) > 1e-4 ? ((rd.y > 0.0 ? HI : 0.0) - ro.y) / rd.y : 1e9;
      float t = min(tz, min(tx, ty));
      vec3 p = ro + rd * t;
      if (t == tz) col = backWall(p.xy);
      else if (t == tx) col = sideWall(vec2(-p.z, p.y), sign(p.x) * 5.0) * 0.85;
      else if (rd.y < 0.0) col = floorCol(p.xz);
      else col = ceilCol(p.xz);
      col *= mix(1.0, 0.4, clamp((Z0 - p.z) / DI, 0.0, 1.0));   // (darker toward the back)
    }
    diffuseColor.rgb = col * 0.8;
  }`)},g.customProgramCacheKey=()=>"garage-workshop-3",g}function Nt(){const g=new d.MeshBasicMaterial({color:16777215,side:d.BackSide});return g.onBeforeCompile=f=>{f.vertexShader=f.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vRoom, vRN;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vRoom = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));   // (metres)
  vRN = normal;`),f.fragmentShader=f.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vRoom, vRN;
${pt}`).replace("#include <color_fragment>",`#include <color_fragment>
  {
    vec3 p = vRoom, col;
    if (vRN.z < -0.5) col = backWall(p.xy);
    else if (abs(vRN.x) > 0.5) col = sideWall(vec2(-p.z, p.y), sign(vRN.x) * 5.0) * 0.85;
    else if (vRN.y < -0.5) col = floorCol(p.xz);
    else col = ceilCol(p.xz);
    col *= mix(1.0, 0.45, clamp(-p.z / 7.5, 0.0, 1.0));
    diffuseColor.rgb = col * 0.8;
  }`)},g.customProgramCacheKey=()=>"garage-room-1",g}function xt(g,f,M,q){const A=new d.BoxGeometry(g,f,M).translate(0,f/2,-M/2),G=Array.from(A.index.array);return A.setIndex(G.filter((L,W)=>!q.includes(Math.floor(W/6)))),A}function Ut({scene:g,poi:f,wall:M,floorAt:q,roofAt:A=null,drive:G}){const L=new d.Group;L.name="garage doors",g.add(L);const W=new d.MeshStandardMaterial({color:3817285,roughness:.6,metalness:.4}),dt=Lt(),yt=Nt(),vt=xt(1,1,1,[4]),gt=xt(R+.02,S+.1,.4,[3,4,5]).translate(0,0,.02),Mt=new d.MeshStandardMaterial({color:5593180,roughness:.9,side:d.BackSide}),bt=Vt(),ot=Et(),zt=new d.BoxGeometry(mt,et,.08),wt=new d.MeshStandardMaterial({map:ot,emissiveMap:ot,emissive:16777215,emissiveIntensity:.45,roughness:.5}),nt=new d.BoxGeometry(.2,S+.25,.22),qt=new d.BoxGeometry(R+.4,.25,.22),kt=new d.BoxGeometry(R+.2,.42,.42),St=new d.BoxGeometry(R,1,.05).translate(0,.5,0),at=Array.from({length:Z},()=>{const t=new d.Group;t.visible=!1,L.add(t);const a=(u,l,p,b,i)=>{const h=new d.Mesh(u,l);return h.position.set(p,b,i),h.castShadow=!0,t.add(h),h};a(nt,W,-(R/2+.1),(S+.25)/2,.11),a(nt,W,R/2+.1,(S+.25)/2,.11),a(qt,W,0,S+.125,.11),a(kt,W,0,S+.46,.21),a(zt,wt,0,S+.25+et/2+.02,.47);const s=a(new d.PlaneGeometry(R,S).translate(0,S/2,.02),dt,0,0,0),n=a(vt,yt,0,0,-tt),o=a(gt,Mt,0,0,0);n.castShadow=o.castShadow=!1,n.visible=o.visible=!1;const e=bt.clone();e.needsUpdate=!0;const r=a(St,new d.MeshStandardMaterial({map:e,roughness:.55,metalness:.35}),0,0,.07);return{g:t,panel:r,fake:s,room:n,reveal:o,e:null}});function X(t){if(t.gdoor||!t.snapped||!M)return t.gdoor??null;const a=performance.now();if(t.gdoorT&&a-t.gdoorT<8e3)return null;t.gdoorT=a;let s=t.x0-t.x,n=t.z0-t.z;const o=Math.hypot(s,n);if(o<.5)return null;s/=o,n/=o;const e=M(t.x,t.y+1.5,t.z,s,n,o+15);if(!e)return null;let r=e.nx,u=e.nz;r*s+u*n>0&&(r=-r,u=-u);const l=t.x+s*e.d,p=t.z+n*e.d,b=u,i=-r;for(const h of[0,2,-2,4,-4,6,-6]){const x=l+r*3+b*h,m=p+u*3+i*h,y=M(x,t.y+1.5,m,-r,-u,8);if(!y)continue;const k=x-r*y.d,w=m-u*y.d,v=y.nx*Math.sign(y.nx*r+y.nz*u||1),z=y.nz*Math.sign(y.nx*r+y.nz*u||1),T=t.x-k,C=t.z-w,_=Math.hypot(T,C)||1;if((T*v+C*z)/_<.55)continue;const B=q(k+v*.8,t.y+1.5,w+z*.8),j=B!=null&&Math.abs(B-t.y)<1.2?B:t.y;let V=!0;for(const F of[-R/2-.2,-R/4,0,R/4,R/2+.2])for(const Y of[.5,1.4,2.3,S+.3]){if(!V)break;const O=M(k+v*3+z*F,j+Y,w+z*3-v*F,-v,-z,6);V=!!O&&Math.abs(O.d-3)<.25&&Math.abs(O.nx*v+O.nz*z)>.96}if(!V)continue;const I={x:k+v*.02,y:j,z:w+z*.02,nx:v,nz:z,u:0,to:0};return I.room=Tt(I),t.noPost=!0,f?.refresh(),t.gdoor=I}return null}function Tt(t){if(!A)return null;const a=[t.nx,t.nz],s=[t.nz,-t.nx],n=t.x-a[0]*.6,o=t.z-a[1]*.6,e=Math.min(...[1,2].map(i=>M(n,t.y+i,o,-a[0],-a[1],30)?.d??30))+.6,r=Math.min(Ht,e-.3);if(r<4.5)return null;let u=1/0,l=1/0;for(const i of[1.2,r/2,r-.4]){const h=t.x-a[0]*i,x=t.z-a[1]*i;for(const m of[1,-1])u=Math.min(u,M(h,t.y+1.5,x,s[0]*m,s[1]*m,20)?.d??20);for(const m of[-1,0,1]){const y=A(h+s[0]*m,t.y,x+s[1]*m);l=Math.min(l,y==null||y<t.y+.5?-1/0:y-t.y)}}const p=Math.min(_t,u-.3),b=Math.min(Wt,l-.3);return p>=R/2+.4&&b>=S+.3?{w:p,h:b,d:r}:null}let H=[],$=0;function Rt(t,a){if(($-=a)<=0){$=1,H=(f?.list("garages")??[]).filter(o=>o.snapped&&Math.abs(o.x-t.x)<ht&&Math.abs(o.z-t.z)<ht).sort((o,e)=>Math.hypot(o.x-t.x,o.z-t.z)-Math.hypot(e.x-t.x,e.z-t.z)).slice(0,Z);for(const o of H)X(o);c&&!H.includes(c.e)&&(H[H.length-1]=c.e)}let s=0,n=0;for(const o of H){const e=o.gdoor;if(!e||s>=Z)continue;e.u=d.MathUtils.clamp(e.u+Math.sign(e.to-e.u)*a/P,Math.min(e.u,e.to),Math.max(e.u,e.to));const r=at[s++];r.e=o,r.g.visible=!0,r.g.position.set(e.x,e.y,e.z),r.g.rotation.set(0,Math.atan2(e.nx,e.nz),0);const u=e.u*e.u*(3-2*e.u),l=1-u;r.panel.visible=l>.005,r.panel.position.y=S*u,r.panel.scale.y=Math.max(.001,S*l),r.panel.material.map.repeat.set(1,l);const p=!!e.room&&e.u>.001;r.fake.visible=!e.room,r.room.visible=r.reveal.visible=p,e.room&&r.room.scale.set(2*e.room.w,e.room.h,e.room.d-tt),p&&n<ft&&(K.p[n].set(e.x,e.y,e.z,1),K.q[n].set(e.nx,e.nz,R/2+.05,S+.1),K.r[n++].set(e.room.w,e.room.h,e.room.d))}for(;s<Z;s++)at[s].g.visible=!1;for(;n<ft;n++)K.p[n].w=0}function N(t,a,s){const n=At();if(!n)return;const{ctx:o}=n,e=o.currentTime+a,r=o.createBiquadFilter();r.type="lowpass",r.frequency.value=t==="motor"?2200:2600;const u=o.createGain();u.gain.value=.55,r.connect(u),u.connect(n.out);const l=(i,h,x,m,y,k,w=0)=>{const v=o.createBufferSource();v.buffer=n.noise,v.loop=!0;const z=o.createBiquadFilter();z.type=x,z.frequency.value=m,z.Q.value=y;const T=o.createGain();if(T.gain.setValueAtTime(1e-4,i),T.gain.exponentialRampToValueAtTime(k,i+.04),T.gain.setValueAtTime(k,i+h-.06),T.gain.exponentialRampToValueAtTime(1e-4,i+h),v.connect(z),z.connect(T),w){const C=o.createOscillator(),_=o.createGain(),B=o.createGain();C.frequency.value=w,_.gain.value=.5,B.gain.value=.5,C.connect(_),_.connect(B.gain),T.connect(B),B.connect(r),C.start(i),C.stop(i+h+.05)}else T.connect(r);v.start(i,Math.random()),v.stop(i+h+.05)},p=(i,h,x,m,y,k=1)=>{const w=o.createOscillator();w.type=x,w.frequency.setValueAtTime(m,i),w.frequency.linearRampToValueAtTime(m*k,i+h);const v=o.createGain();v.gain.setValueAtTime(1e-4,i),v.gain.exponentialRampToValueAtTime(y,i+.03),v.gain.setValueAtTime(y,i+h-.05),v.gain.exponentialRampToValueAtTime(1e-4,i+h),w.connect(v),v.connect(r),w.start(i),w.stop(i+h+.05)},b=(i,h)=>{[610,1490,2380,3420].forEach((x,m)=>p(i,.35-m*.06,"sine",x,h/(1+m))),l(i,.06,"lowpass",500,.7,h*.8)};if(t==="motor")p(e,s,"sawtooth",52,.05,1.05),l(e,s,"bandpass",420,1.2,.07,17),b(e+s-.08,.12);else if(t==="repair"){for(const[i,h]of[[.15,.55],[.95,.4],[2.3,.7]])p(e+i,h,"sawtooth",118,.07,.92),l(e+i,h,"bandpass",1500,2,.16,38);for(let i=0;i<9;i++)l(e+1.55+i*.075,.025,"highpass",3200,.8,.25);for(const i of[.6,1.95,3.15])b(e+i,.22)}else if(t==="paint"){p(e,s,"sawtooth",58,.05),p(e,s,"square",116,.015);for(const[i,h]of[[.3,.9],[1.35,.8],[2.3,.9]])l(e+i,h,"bandpass",5200,.9,.22);l(e+.1,.12,"highpass",2500,.7,.12)}}let c=null;function ct(t){const a=t.rig,s=a.rotation.y;a.rotation.y=0,a.updateMatrixWorld(!0);const n=new d.Box3().setFromObject(t.body);return a.rotation.y=s,a.updateMatrixWorld(!0),n.isEmpty()?null:{half:(n.max.z-n.min.z)/2,side:(n.max.x-n.min.x)/2,tall:n.max.y-n.min.y}}function U(t,a,s,n){const o=Math.hypot(s[0]-t[0],s[1]-t[1]),e=Math.max(1.5,o*.45),r=[t[0]+Math.sin(a)*e,t[1]+Math.cos(a)*e],u=[s[0]-Math.sin(n)*e,s[1]-Math.cos(n)*e],l=x=>{const m=1-x;return[0,1].map(y=>m*m*m*t[y]+3*m*m*x*r[y]+3*m*x*x*u[y]+x*x*x*s[y])},p=[],b=Math.max(8,Math.ceil(o*6));let i=0,h=l(0);for(let x=0;x<=b;x++){const m=l(x/b);i+=Math.hypot(m[0]-h[0],m[1]-h[1]),p.push([m[0],m[1],0,i]),h=m}return p.forEach((x,m)=>{const y=p[Math.max(0,m-1)],k=p[Math.min(b,m+1)];x[2]=Math.atan2(k[0]-y[0],k[1]-y[1])}),p[0][2]=a,p[b][2]=n,p}const st=(t,a)=>{const s=t[t.length-1][3];return[...t,...a.slice(1).map(([n,o,e,r])=>[n,o,e,r+s])]};function Ot(t,a){let s=1;for(;s<t.length-1&&t[s][3]<a;)s++;const n=t[s-1],o=t[s],e=d.MathUtils.clamp((a-n[3])/Math.max(1e-6,o[3]-n[3]),0,1),r=Math.atan2(Math.sin(o[2]-n[2]),Math.cos(o[2]-n[2]));return[n[0]+(o[0]-n[0])*e,n[1]+(o[1]-n[1])*e,n[2]+r*e]}const rt=t=>t*t*(3-2*t);function E(t,a,s){const n=t[t.length-1][3],[o,e,r]=Ot(t,n*rt(d.MathUtils.clamp(a/s,0,1))),u=G(),l=c.door;u.moveTo(o,e,r,l.y+.3),(o-l.x)*l.nx+(e-l.z)*l.nz<0&&(u.rig.position.y=l.y)}const Q=t=>t[t.length-1][3]/Ct+.8;function D(t){c.phase=t,c.t=0}function lt(){const t=G();t.rig.visible=!0,c.door.to=0,N("motor",0,P),c=null}return{group:L,get active(){return!!c},get phase(){return c?.phase??null},doorOf:t=>X(t),fits(){const t=G(),a=t?.body&&ct(t);return!!a&&a.half<=Bt&&a.side<=Gt&&a.tall<=It},start(t,a,s){const n=G();if(c||!n?.active||!a.length||!this.fits())return!1;const o=X(t);if(!o)return!1;const{half:e}=ct(n),r=n.rig.position,u=n.rig.rotation.y,l=[o.nx,o.nz],p=[o.nz,-o.nx],b=[o.x+l[0]*(e+2.2),o.z+l[1]*(e+2.2)],i=[o.x-l[0]*(e+.7),o.z-l[1]*(e+.7)],h=Math.atan2(-l[0],-l[1]),x=Math.atan2(l[0],l[1]),m=st(U([r.x,r.z],u,b,h),U(b,h,i,h)),y=t.yaw??u,k=O=>Math.sin(O)*l[0]+Math.cos(O)*l[1],v=[y,y+Math.PI].filter(O=>k(O)>-.3).sort((O,it)=>Math.sin(it)*Math.sin(u)+Math.cos(it)*Math.cos(u)-(Math.sin(O)*Math.sin(u)+Math.cos(O)*Math.cos(u)))[0]??x,z=(t.x-o.x)*l[0]+(t.z-o.z)*l[1],T=Math.max(0,e+2.2-z),C=[t.x+l[0]*T,t.z+l[1]*T],_=[C[0]+Math.sin(v)*(e+6),C[1]+Math.cos(v)*(e+6)],B=st(U(i,x,b,x),U(b,x,_,v)),j=M(o.x+l[0]*.5,o.y+2.5,o.z+l[1]*.5,l[0],l[1],18),V=Math.min(13,(j?.d??18)-1.2),I=Math.sign((r.x-o.x)*p[0]+(r.z-o.z)*p[1])||1,F={pos:new d.Vector3(o.x+l[0]*V+p[0]*I*4.5,o.y+3.6,o.z+l[1]*V+p[1]*I*4.5),look:new d.Vector3(o.x+l[0]*2.5+p[0]*I*1,o.y+1.3,o.z+l[1]*2.5+p[1]*I*1)},Y=!!o.room&&o.room.d-tt>=2*e+1;return c={e:t,door:o,jobs:a,work:s,phase:"open",t:0,pathIn:m,pathOut:B,shot:F,w:0,body:n.body,real:Y},$=0,o.to=1,N("motor",0,P),!0},step(t){if(!c)return;const a=G();if(!a?.active||a.body!==c.body){c.door.to=0,a&&(a.rig.visible=!0),c=null;return}c.t+=t,a.speed=0;const s=c.door;if(c.phase==="open")E(c.pathIn,0,1),s.u>=1&&D("in");else if(c.phase==="in"){const n=Q(c.pathIn);E(c.pathIn,c.t,n),c.t>=n&&(D("close"),s.to=0,N("motor",0,P))}else if(c.phase==="close")E(c.pathIn,1,1),c.real||(a.rig.visible=!1),s.u<=0&&(D("work"),c.work?.(),c.work=null,c.jobs.forEach((n,o)=>N(n,o*J,J)));else if(c.phase==="work")E(c.pathOut,0,1),c.t>=J*c.jobs.length+.4&&(D("open2"),s.to=1,N("motor",0,P));else if(c.phase==="open2")E(c.pathOut,0,1),a.rig.visible=!0,s.u>=1&&D("out");else if(c.phase==="out"){const n=Q(c.pathOut);E(c.pathOut,c.t,n),c.t>=n&&lt()}},skip(t){if(!c||t!=="Space")return!1;c.work?.(),c.work=null;const a=c.pathOut[c.pathOut.length-1];return G().moveTo(a[0],a[1],a[2],c.door.y+.3),c.door.u=0,lt(),!0},camera(t,a){if(!c)return;const s=c.phase==="out"&&c.t>Q(c.pathOut)-ut;c.w=d.MathUtils.clamp(c.w+(s?-a:a)/ut,0,1);const n=rt(c.w),o=new d.Vector3;t.getWorldDirection(o);const e=t.position.clone(),r=e.clone().add(o.multiplyScalar(10)),u=c.shot.look.clone();(c.phase==="in"||c.phase==="out")&&u.lerp(G().rig.position.clone().setY(c.door.y+1.2),.35),t.position.lerpVectors(e,c.shot.pos,n),t.lookAt(r.lerp(u,n))},update(t,a){Rt(a,t)}}}export{Ut as createGarage};
