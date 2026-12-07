import*as x from"three";import{audio as Oo}from"./sfx.js";import{CUTS as lo,doorCuts as K}from"./fadein.js";const O=3.3,T=2.75,N=1.7,To=2.6,J=3.4,io=.8,fo=260,Z=8,So=3.3,Ro=1.38,Co=2.6,Io=2.7,_o=3.4,Ao=7.5,oo=.38;function Go(){const M=document.createElement("canvas");M.width=128,M.height=256;const v=M.getContext("2d");v.fillStyle="#c3c7cc",v.fillRect(0,0,128,256);for(let _=0;_<256;_+=21)v.fillStyle="#8d9298",v.fillRect(0,_,128,3),v.fillStyle="#dde0e3",v.fillRect(0,_+3,128,2);v.fillStyle="#5b6066",v.fillRect(52,236,24,6);const w=new x.CanvasTexture(M);return w.colorSpace=x.SRGBColorSpace,w.anisotropy=4,w}const uo=`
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
}`;function Bo(){const M=new x.MeshBasicMaterial({color:16777215});return M.onBeforeCompile=v=>{v.vertexShader=v.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vLocal, vCamL;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vLocal = position;
  vCamL = transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz);   // (turned and moved only: its inverse)`),v.fragmentShader=v.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLocal, vCamL;
${uo}`).replace("#include <color_fragment>",`#include <color_fragment>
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
  }`)},M.customProgramCacheKey=()=>"garage-workshop-3",M}function Ho(){const M=new x.MeshBasicMaterial({color:16777215,side:x.BackSide});return M.onBeforeCompile=v=>{v.vertexShader=v.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vRoom, vRN;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vRoom = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));   // (metres)
  vRN = normal;`),v.fragmentShader=v.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vRoom, vRN;
${uo}`).replace("#include <color_fragment>",`#include <color_fragment>
  {
    vec3 p = vRoom, col;
    if (vRN.z < -0.5) col = backWall(p.xy);
    else if (abs(vRN.x) > 0.5) col = sideWall(vec2(-p.z, p.y), sign(vRN.x) * 5.0) * 0.85;
    else if (vRN.y < -0.5) col = floorCol(p.xz);
    else col = ceilCol(p.xz);
    col *= mix(1.0, 0.45, clamp(-p.z / 7.5, 0.0, 1.0));
    diffuseColor.rgb = col * 0.8;
  }`)},M.customProgramCacheKey=()=>"garage-room-1",M}function ho(M,v,w,_){const B=new x.BoxGeometry(M,v,w).translate(0,v/2,-w/2),I=Array.from(B.index.array);return B.setIndex(I.filter((D,H)=>!_.includes(Math.floor(H/6)))),B}function Lo({scene:M,poi:v,wall:w,floorAt:_,roofAt:B=null,drive:I}){const D=new x.Group;D.name="garage doors",M.add(D);const H=new x.MeshStandardMaterial({color:3817285,roughness:.6,metalness:.4}),mo=Bo(),po=Ho(),xo=ho(1,1,1,[4]),yo=ho(O+.02,T+.1,.4,[3,4,5]).translate(0,0,.02),vo=new x.MeshStandardMaterial({color:5593180,roughness:.9,side:x.BackSide}),go=Go(),to=new x.BoxGeometry(.2,T+.25,.22),Mo=new x.BoxGeometry(O+.4,.25,.22),zo=new x.BoxGeometry(O+.2,.42,.42),bo=new x.BoxGeometry(O,1,.05).translate(0,.5,0),eo=Array.from({length:Z},()=>{const o=new x.Group;o.visible=!1,D.add(o);const a=(f,l,m,g,i)=>{const u=new x.Mesh(f,l);return u.position.set(m,g,i),u.castShadow=!0,o.add(u),u};a(to,H,-(O/2+.1),(T+.25)/2,.11),a(to,H,O/2+.1,(T+.25)/2,.11),a(Mo,H,0,T+.125,.11),a(zo,H,0,T+.46,.21);const s=a(new x.PlaneGeometry(O,T).translate(0,T/2,.02),mo,0,0,0),n=a(xo,po,0,0,-oo),e=a(yo,vo,0,0,0);n.castShadow=e.castShadow=!1,n.visible=e.visible=!1;const t=go.clone();t.needsUpdate=!0;const r=a(bo,new x.MeshStandardMaterial({map:t,roughness:.55,metalness:.35}),0,0,.07);return{g:o,panel:r,fake:s,room:n,reveal:e,e:null}});function X(o){if(o.gdoor||!o.snapped||!w)return o.gdoor??null;const a=performance.now();if(o.gdoorT&&a-o.gdoorT<8e3)return null;o.gdoorT=a;let s=o.x0-o.x,n=o.z0-o.z;const e=Math.hypot(s,n);if(e<.5)return null;s/=e,n/=e;const t=w(o.x,o.y+1.5,o.z,s,n,e+15);if(!t)return null;let r=t.nx,f=t.nz;r*s+f*n>0&&(r=-r,f=-f);const l=o.x+s*t.d,m=o.z+n*t.d,g=f,i=-r;for(const u of[0,2,-2,4,-4,6,-6]){const p=l+r*3+g*u,h=m+f*3+i*u,d=w(p,o.y+1.5,h,-r,-f,8);if(!d)continue;const q=p-r*d.d,b=h-f*d.d,y=d.nx*Math.sign(d.nx*r+d.nz*f||1),z=d.nz*Math.sign(d.nx*r+d.nz*f||1),k=o.x-q,R=o.z-b,G=Math.hypot(k,R)||1;if((k*y+R*z)/G<.55)continue;const C=_(q+y*.8,o.y+1.5,b+z*.8),j=C!=null&&Math.abs(C-o.y)<1.2?C:o.y;let L=!0;for(const F of[-O/2-.2,-O/4,0,O/4,O/2+.2])for(const Y of[.5,1.4,2.3,T+.3]){if(!L)break;const S=w(q+y*3+z*F,j+Y,b+z*3-y*F,-y,-z,6);L=!!S&&Math.abs(S.d-3)<.25&&Math.abs(S.nx*y+S.nz*z)>.96}if(!L)continue;const A={x:q+y*.02,y:j,z:b+z*.02,nx:y,nz:z,u:0,to:0};return A.room=wo(A),o.gdoor=A}return null}function wo(o){if(!B)return null;const a=[o.nx,o.nz],s=[o.nz,-o.nx],n=o.x-a[0]*.6,e=o.z-a[1]*.6,t=Math.min(...[1,2].map(i=>w(n,o.y+i,e,-a[0],-a[1],30)?.d??30))+.6,r=Math.min(Ao,t-.3);if(r<4.5)return null;let f=1/0,l=1/0;for(const i of[1.2,r/2,r-.4]){const u=o.x-a[0]*i,p=o.z-a[1]*i;for(const h of[1,-1])f=Math.min(f,w(u,o.y+1.5,p,s[0]*h,s[1]*h,20)?.d??20);for(const h of[-1,0,1]){const d=B(u+s[0]*h,o.y,p+s[1]*h);l=Math.min(l,d==null||d<o.y+.5?-1/0:d-o.y)}}const m=Math.min(Io,f-.3),g=Math.min(_o,l-.3);return m>=O/2+.4&&g>=T+.3?{w:m,h:g,d:r}:null}let W=[],$=0;function qo(o,a){if(($-=a)<=0){$=1,W=(v?.list("garages")??[]).filter(e=>e.snapped&&Math.abs(e.x-o.x)<fo&&Math.abs(e.z-o.z)<fo).sort((e,t)=>Math.hypot(e.x-o.x,e.z-o.z)-Math.hypot(t.x-o.x,t.z-o.z)).slice(0,Z);for(const e of W)X(e);c&&!W.includes(c.e)&&(W[W.length-1]=c.e)}let s=0,n=0;for(const e of W){const t=e.gdoor;if(!t||s>=Z)continue;t.u=x.MathUtils.clamp(t.u+Math.sign(t.to-t.u)*a/N,Math.min(t.u,t.to),Math.max(t.u,t.to));const r=eo[s++];r.e=e,r.g.visible=!0,r.g.position.set(t.x,t.y,t.z),r.g.rotation.set(0,Math.atan2(t.nx,t.nz),0);const f=t.u*t.u*(3-2*t.u),l=1-f;r.panel.visible=l>.005,r.panel.position.y=T*f,r.panel.scale.y=Math.max(.001,T*l),r.panel.material.map.repeat.set(1,l);const m=!!t.room&&t.u>.001;r.fake.visible=!t.room,r.room.visible=r.reveal.visible=m,t.room&&r.room.scale.set(2*t.room.w,t.room.h,t.room.d-oo),m&&n<lo&&(K.p[n].set(t.x,t.y,t.z,1),K.q[n].set(t.nx,t.nz,O/2+.05,T+.1),K.r[n++].set(t.room.w,t.room.h,t.room.d))}for(;s<Z;s++)eo[s].g.visible=!1;for(;n<lo;n++)K.p[n].w=0}function E(o,a,s){const n=Oo();if(!n)return;const{ctx:e}=n,t=e.currentTime+a,r=e.createBiquadFilter();r.type="lowpass",r.frequency.value=o==="motor"?2200:2600;const f=e.createGain();f.gain.value=.55,r.connect(f),f.connect(n.out);const l=(i,u,p,h,d,q,b=0)=>{const y=e.createBufferSource();y.buffer=n.noise,y.loop=!0;const z=e.createBiquadFilter();z.type=p,z.frequency.value=h,z.Q.value=d;const k=e.createGain();if(k.gain.setValueAtTime(1e-4,i),k.gain.exponentialRampToValueAtTime(q,i+.04),k.gain.setValueAtTime(q,i+u-.06),k.gain.exponentialRampToValueAtTime(1e-4,i+u),y.connect(z),z.connect(k),b){const R=e.createOscillator(),G=e.createGain(),C=e.createGain();R.frequency.value=b,G.gain.value=.5,C.gain.value=.5,R.connect(G),G.connect(C.gain),k.connect(C),C.connect(r),R.start(i),R.stop(i+u+.05)}else k.connect(r);y.start(i,Math.random()),y.stop(i+u+.05)},m=(i,u,p,h,d,q=1)=>{const b=e.createOscillator();b.type=p,b.frequency.setValueAtTime(h,i),b.frequency.linearRampToValueAtTime(h*q,i+u);const y=e.createGain();y.gain.setValueAtTime(1e-4,i),y.gain.exponentialRampToValueAtTime(d,i+.03),y.gain.setValueAtTime(d,i+u-.05),y.gain.exponentialRampToValueAtTime(1e-4,i+u),b.connect(y),y.connect(r),b.start(i),b.stop(i+u+.05)},g=(i,u)=>{[610,1490,2380,3420].forEach((p,h)=>m(i,.35-h*.06,"sine",p,u/(1+h))),l(i,.06,"lowpass",500,.7,u*.8)};if(o==="motor")m(t,s,"sawtooth",52,.05,1.05),l(t,s,"bandpass",420,1.2,.07,17),g(t+s-.08,.12);else if(o==="repair"){for(const[i,u]of[[.15,.55],[.95,.4],[2.3,.7]])m(t+i,u,"sawtooth",118,.07,.92),l(t+i,u,"bandpass",1500,2,.16,38);for(let i=0;i<9;i++)l(t+1.55+i*.075,.025,"highpass",3200,.8,.25);for(const i of[.6,1.95,3.15])g(t+i,.22)}else if(o==="paint"){m(t,s,"sawtooth",58,.05),m(t,s,"square",116,.015);for(const[i,u]of[[.3,.9],[1.35,.8],[2.3,.9]])l(t+i,u,"bandpass",5200,.9,.22);l(t+.1,.12,"highpass",2500,.7,.12)}}let c=null;function no(o){const a=o.rig,s=a.rotation.y;a.rotation.y=0,a.updateMatrixWorld(!0);const n=new x.Box3().setFromObject(o.body);return a.rotation.y=s,a.updateMatrixWorld(!0),n.isEmpty()?null:{half:(n.max.z-n.min.z)/2,side:(n.max.x-n.min.x)/2,tall:n.max.y-n.min.y}}function U(o,a,s,n){const e=Math.hypot(s[0]-o[0],s[1]-o[1]),t=Math.max(1.5,e*.45),r=[o[0]+Math.sin(a)*t,o[1]+Math.cos(a)*t],f=[s[0]-Math.sin(n)*t,s[1]-Math.cos(n)*t],l=p=>{const h=1-p;return[0,1].map(d=>h*h*h*o[d]+3*h*h*p*r[d]+3*h*p*p*f[d]+p*p*p*s[d])},m=[],g=Math.max(8,Math.ceil(e*6));let i=0,u=l(0);for(let p=0;p<=g;p++){const h=l(p/g);i+=Math.hypot(h[0]-u[0],h[1]-u[1]),m.push([h[0],h[1],0,i]),u=h}return m.forEach((p,h)=>{const d=m[Math.max(0,h-1)],q=m[Math.min(g,h+1)];p[2]=Math.atan2(q[0]-d[0],q[1]-d[1])}),m[0][2]=a,m[g][2]=n,m}const ao=(o,a)=>{const s=o[o.length-1][3];return[...o,...a.slice(1).map(([n,e,t,r])=>[n,e,t,r+s])]};function ko(o,a){let s=1;for(;s<o.length-1&&o[s][3]<a;)s++;const n=o[s-1],e=o[s],t=x.MathUtils.clamp((a-n[3])/Math.max(1e-6,e[3]-n[3]),0,1),r=Math.atan2(Math.sin(e[2]-n[2]),Math.cos(e[2]-n[2]));return[n[0]+(e[0]-n[0])*t,n[1]+(e[1]-n[1])*t,n[2]+r*t]}const co=o=>o*o*(3-2*o);function V(o,a,s){const n=o[o.length-1][3],[e,t,r]=ko(o,n*co(x.MathUtils.clamp(a/s,0,1))),f=I(),l=c.door;f.moveTo(e,t,r,l.y+.3),(e-l.x)*l.nx+(t-l.z)*l.nz<0&&(f.rig.position.y=l.y)}const Q=o=>o[o.length-1][3]/To+.8;function P(o){c.phase=o,c.t=0}function so(){const o=I();o.rig.visible=!0,c.door.to=0,E("motor",0,N),c=null}return{group:D,get active(){return!!c},get phase(){return c?.phase??null},doorOf:o=>X(o),fits(){const o=I(),a=o?.body&&no(o);return!!a&&a.half<=So&&a.side<=Ro&&a.tall<=Co},start(o,a,s){const n=I();if(c||!n?.active||!a.length||!this.fits())return!1;const e=X(o);if(!e)return!1;const{half:t}=no(n),r=n.rig.position,f=n.rig.rotation.y,l=[e.nx,e.nz],m=[e.nz,-e.nx],g=[e.x+l[0]*(t+2.2),e.z+l[1]*(t+2.2)],i=[e.x-l[0]*(t+.7),e.z-l[1]*(t+.7)],u=Math.atan2(-l[0],-l[1]),p=Math.atan2(l[0],l[1]),h=ao(U([r.x,r.z],f,g,u),U(g,u,i,u)),d=o.yaw??f,q=S=>Math.sin(S)*l[0]+Math.cos(S)*l[1],y=[d,d+Math.PI].filter(S=>q(S)>-.3).sort((S,ro)=>Math.sin(ro)*Math.sin(f)+Math.cos(ro)*Math.cos(f)-(Math.sin(S)*Math.sin(f)+Math.cos(S)*Math.cos(f)))[0]??p,z=(o.x-e.x)*l[0]+(o.z-e.z)*l[1],k=Math.max(0,t+2.2-z),R=[o.x+l[0]*k,o.z+l[1]*k],G=[R[0]+Math.sin(y)*(t+6),R[1]+Math.cos(y)*(t+6)],C=ao(U(i,p,g,p),U(g,p,G,y)),j=w(e.x+l[0]*.5,e.y+2.5,e.z+l[1]*.5,l[0],l[1],18),L=Math.min(13,(j?.d??18)-1.2),A=Math.sign((r.x-e.x)*m[0]+(r.z-e.z)*m[1])||1,F={pos:new x.Vector3(e.x+l[0]*L+m[0]*A*4.5,e.y+3.6,e.z+l[1]*L+m[1]*A*4.5),look:new x.Vector3(e.x+l[0]*2.5+m[0]*A*1,e.y+1.3,e.z+l[1]*2.5+m[1]*A*1)},Y=!!e.room&&e.room.d-oo>=2*t+1;return c={e:o,door:e,jobs:a,work:s,phase:"open",t:0,pathIn:h,pathOut:C,shot:F,w:0,body:n.body,real:Y},$=0,e.to=1,E("motor",0,N),!0},step(o){if(!c)return;const a=I();if(!a?.active||a.body!==c.body){c.door.to=0,a&&(a.rig.visible=!0),c=null;return}c.t+=o,a.speed=0;const s=c.door;if(c.phase==="open")V(c.pathIn,0,1),s.u>=1&&P("in");else if(c.phase==="in"){const n=Q(c.pathIn);V(c.pathIn,c.t,n),c.t>=n&&(P("close"),s.to=0,E("motor",0,N))}else if(c.phase==="close")V(c.pathIn,1,1),c.real||(a.rig.visible=!1),s.u<=0&&(P("work"),c.work?.(),c.work=null,c.jobs.forEach((n,e)=>E(n,e*J,J)));else if(c.phase==="work")V(c.pathOut,0,1),c.t>=J*c.jobs.length+.4&&(P("open2"),s.to=1,E("motor",0,N));else if(c.phase==="open2")V(c.pathOut,0,1),a.rig.visible=!0,s.u>=1&&P("out");else if(c.phase==="out"){const n=Q(c.pathOut);V(c.pathOut,c.t,n),c.t>=n&&so()}},skip(o){if(!c||o!=="Space")return!1;c.work?.(),c.work=null;const a=c.pathOut[c.pathOut.length-1];return I().moveTo(a[0],a[1],a[2],c.door.y+.3),c.door.u=0,so(),!0},camera(o,a){if(!c)return;const s=c.phase==="out"&&c.t>Q(c.pathOut)-io;c.w=x.MathUtils.clamp(c.w+(s?-a:a)/io,0,1);const n=co(c.w),e=new x.Vector3;o.getWorldDirection(e);const t=o.position.clone(),r=t.clone().add(e.multiplyScalar(10)),f=c.shot.look.clone();(c.phase==="in"||c.phase==="out")&&f.lerp(I().rig.position.clone().setY(c.door.y+1.2),.35),o.position.lerpVectors(t,c.shot.pos,n),o.lookAt(r.lerp(f,n))},update(o,a){qo(a,o)}}}export{Lo as createGarage};
