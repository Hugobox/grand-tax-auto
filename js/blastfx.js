import*as h from"three";const A=9.8,d=(n,t)=>n+Math.random()*(t-n),g=new h.Vector3;function w(n){const t=Math.random()*2-1,e=Math.random()*Math.PI*2,s=Math.sqrt(1-t*t);return n.set(s*Math.cos(e),t,s*Math.sin(e))}const R={light:1},M={value:1};function E(n,t=64){const e=document.createElement("canvas");e.width=e.height=t;const s=t/2,i=e.getContext("2d"),r=i.createRadialGradient(s,s,1,s,s,s-1);n?(r.addColorStop(0,"rgba(255,255,255,1)"),r.addColorStop(.35,"rgba(255,255,255,0.6)"),r.addColorStop(1,"rgba(255,255,255,0)")):(r.addColorStop(0,"rgba(255,255,255,0.8)"),r.addColorStop(.5,"rgba(255,255,255,0.35)"),r.addColorStop(1,"rgba(255,255,255,0)")),i.fillStyle=r,i.fillRect(0,0,t,t);const m=t/64;for(let l=0;l<12;l++){const o=(16+Math.random()*32)*m,c=(16+Math.random()*32)*m,v=(5+Math.random()*10)*m,u=i.createRadialGradient(o,c,0,o,c,v);u.addColorStop(0,`rgba(255,255,255,${n?.35:.25})`),u.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=u,i.fillRect(0,0,t,t)}const a=new h.CanvasTexture(e);return a.colorSpace=h.SRGBColorSpace,a}function B(n=128){const t=document.createElement("canvas");t.width=t.height=n;const e=t.getContext("2d"),s=n/2;for(let r=0;r<22;r++){const m=Math.random()*Math.PI*2,a=Math.random()*s*.42,l=s+Math.cos(m)*a,o=s+Math.sin(m)*a,c=s*(.25+Math.random()*.3),v=e.createRadialGradient(l,o,0,l,o,c);v.addColorStop(0,"rgba(255,255,255,0.5)"),v.addColorStop(.6,"rgba(255,255,255,0.22)"),v.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=v,e.fillRect(0,0,n,n)}const i=new h.CanvasTexture(t);return i.colorSpace=h.NoColorSpace,i}function D(n=256){const t=document.createElement("canvas");t.width=t.height=n;const e=t.getContext("2d"),s=n/2;e.fillStyle="#000",e.fillRect(0,0,n,n);const i=e.createRadialGradient(s,s,0,s,s,s);for(const[m,a]of[[0,0],[.35,0],[.62,.18],[.8,.7],[.87,1],[.93,.45],[1,0]])i.addColorStop(m,`rgba(255,255,255,${a})`);e.fillStyle=i,e.fillRect(0,0,n,n);const r=new h.CanvasTexture(t);return r.colorSpace=h.NoColorSpace,r}function G(n=128){const t=document.createElement("canvas");t.width=t.height=n;const e=t.getContext("2d"),s=n/2;for(let r=0;r<40;r++){const m=Math.random()*Math.PI*2,a=Math.random()*s*.5,l=s+Math.cos(m)*a,o=s+Math.sin(m)*a,c=s*(.15+Math.random()*.35),v=e.createRadialGradient(l,o,0,l,o,c);v.addColorStop(0,"rgba(0,0,0,0.35)"),v.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=v,e.fillRect(0,0,n,n)}const i=new h.CanvasTexture(t);return i.colorSpace=h.NoColorSpace,i}const I=`
attribute vec3 aPos; attribute float aSize; attribute vec4 aColor; attribute float aRot;
varying vec2 vUv; varying vec4 vColor;
void main() {
  vUv = uv; vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(aPos, 1.0);
  float c = cos(aRot), s = sin(aRot);
  mv.xy += mat2(c, s, -s, c) * position.xy * aSize;
  gl_Position = aColor.a <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
}`,j=`
uniform sampler2D map; uniform float uExpo;
varying vec2 vUv; varying vec4 vColor;
void main() {
  float a = texture2D(map, vUv).a * vColor.a;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor.rgb * uExpo, a);
}`;class S{constructor(t,e,{map:s,additive:i=!1,name:r="billboards",hot:m=!1}){const a=new h.PlaneGeometry(1,1),l=new h.InstancedBufferGeometry;l.index=a.index,l.setAttribute("position",a.attributes.position),l.setAttribute("uv",a.attributes.uv);const o=(c,v)=>{const u=new h.InstancedBufferAttribute(new Float32Array(e*v),v);return u.setUsage(h.DynamicDrawUsage),l.setAttribute(c,u),u};this.aPos=o("aPos",3),this.aSize=o("aSize",1),this.aColor=o("aColor",4),this.aRot=o("aRot",1),l.instanceCount=0,this.mesh=new h.Mesh(l,new h.ShaderMaterial({uniforms:{map:{value:s},uExpo:m?M:{value:1}},vertexShader:I,fragmentShader:j,transparent:!0,depthWrite:!1,blending:i?h.AdditiveBlending:h.NormalBlending})),this.mesh.frustumCulled=!1,this.mesh.name=r,this.mesh.renderOrder=i?2:1,t.add(this.mesh),this.sorted=!i,this.p=Array.from({length:e},()=>({live:!1,life:0,max:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:1,grow:0,shrink:0,drag:0,rise:0,grav:0,rot:0,spin:0,paint:null,r:1,g:1,b:1,a:0,depth:0,data:0})),this.next=0,this.order=[]}emit(t){const e=this.p[this.next++%this.p.length];return Object.assign(e,{live:!0,life:0,vx:0,vy:0,vz:0,grow:0,shrink:0,drag:0,rise:0,grav:0,spin:0,rot:Math.random()*6.283,data:Math.random()},t),e}get live(){let t=0;for(const e of this.p)e.live&&t++;return t}update(t,e){const s=this.order;s.length=0;const i=e.matrixWorldInverse.elements;for(const o of this.p){if(!o.live)continue;o.life+=t;const c=o.life/o.max;if(c>=1){o.live=!1;continue}const v=Math.exp(-o.drag*t);o.vx*=v,o.vz*=v,o.vy=o.vy*v+(o.rise-o.grav)*t,o.x+=o.vx*t,o.y+=o.vy*t,o.z+=o.vz*t,o.rot+=o.spin*t,o.paint(o,c),o.depth=i[2]*o.x+i[6]*o.y+i[10]*o.z,s.push(o)}this.sorted&&s.sort((o,c)=>o.depth-c.depth);const r=this.aPos.array,m=this.aSize.array,a=this.aColor.array,l=this.aRot.array;for(let o=0;o<s.length;o++){const c=s[o],v=c.life/c.max;r[o*3]=c.x,r[o*3+1]=c.y,r[o*3+2]=c.z,m[o]=c.size*(1+c.grow*v)*(1-c.shrink*v),a[o*4]=c.r,a[o*4+1]=c.g,a[o*4+2]=c.b,a[o*4+3]=c.a,l[o]=c.rot}this.mesh.geometry.instanceCount=s.length;for(const o of[this.aPos,this.aSize,this.aColor,this.aRot])o.clearUpdateRanges(),o.addUpdateRange(0,s.length*o.itemSize),o.needsUpdate=!0}}const z=(n,t,e)=>n+(t-n)*e;function T(n,t,e){let s=0;for(;s<t.length-2&&e>t[s+1][0];)s++;const i=t[s],r=t[s+1],m=Math.min(1,Math.max(0,(e-i[0])/(r[0]-i[0])));n.r=z(i[1],r[1],m),n.g=z(i[2],r[2],m),n.b=z(i[3],r[3],m)}const _=[[0,3,1.8,.6],[.15,1.9,.55,.07],[.5,.7,.12,.02],[1,.1,.04,.025]],U=(n,t)=>{T(n,_,t),n.a=Math.pow(1-t,1.4)*.9},O=(n,t)=>{T(n,[[0,12,9,4],[.4,8,2.4,.4],[1,2,.2,.02]],t),n.a=1-t*t},L=(n,t)=>{const e=n.shade*R.light*(1+3*Math.max(0,.15-t));n.r=e,n.g=e*.96,n.b=e*.92,n.a=Math.sin(Math.PI*Math.min(1,t*1.25+.05))*n.op},N=(n,t)=>{const e=n.lit*R.light;n.r=.32*e,n.g=.27*e,n.b=.21*e,n.a=Math.sin(Math.PI*Math.min(1,t*1.6+.05))*.4};class W{constructor(t,e,{geometry:s,material:i,name:r,light:m=[.06,.16],ground:a=null}){this.mesh=new h.InstancedMesh(s,i,e),this.mesh.instanceMatrix.setUsage(h.DynamicDrawUsage),this.mesh.castShadow=!0,this.mesh.frustumCulled=!1,this.mesh.name=r,this.mesh.count=0;const l=new h.Color;for(let o=0;o<e;o++)this.mesh.setColorAt(o,l.setHSL(.07,.12,d(...m)));t.add(this.mesh),this.c=Array.from({length:e},()=>({live:!1,p:new h.Vector3,v:new h.Vector3,q:new h.Quaternion,w:new h.Vector3,s:1,life:0,rest:0,floor:0})),this.next=0,this.o=new h.Object3D,this.dq=new h.Quaternion,this.e=new h.Euler,this.ground=a,this.probe=0,s.computeBoundingBox(),this.half=s.boundingBox.getSize(new h.Vector3).multiplyScalar(.5),this.m=new h.Matrix4,this.ax=[new h.Vector3,new h.Vector3,new h.Vector3]}halfUp(t){const e=this.m.makeRotationFromQuaternion(t.q).elements,s=this.half;return t.s*(Math.abs(e[1])*s.x+Math.abs(e[5])*s.y+Math.abs(e[9])*s.z)}lieFlat(t){this.m.makeRotationFromQuaternion(t.q).extractBasis(...this.ax);let e=0,s=0;this.ax.forEach((r,m)=>{const a=Math.abs(r.y)*(m===1?1.6:1);a>s&&(s=a,e=m)});const i=this.ax[e];this.dq.setFromUnitVectors(i,g.set(0,Math.sign(i.y)||1,0)),t.q.premultiply(this.dq)}throw(t,e,s,{speed:i=[6,16],up:r=[6,14],size:m=[.12,.45],spin:a=12}={}){const l=Math.sqrt(e);for(let o=0;o<s;o++){const c=this.c[this.next++%this.c.length],v=Math.random()*Math.PI*2,u=d(...i)*l;c.live=!0,c.life=0,c.rest=0,c.s=d(...m)*e*(Math.random()<.12?2:1),c.floor=t.y,c.p.set(t.x+Math.cos(v)*.4*e,t.y+.6*e,t.z+Math.sin(v)*.4*e),c.v.set(Math.cos(v)*u,d(...r)*l,Math.sin(v)*u),c.q.setFromEuler(this.e.set(d(0,6),d(0,6),d(0,6))),c.w.set(d(-1,1),d(-1,1),d(-1,1)).multiplyScalar(a)}}get live(){let t=0;for(const e of this.c)e.live&&t++;return t}update(t,e=3,s=null,i=120){let r=0;const m=this.o;for(const a of this.c){if(!a.live)continue;a.life+=t;const l=a.s;if(a.rest>0){if(a.rest+=t,a.rest>e&&(!s||s.position.distanceTo(a.p)>i)){a.live=!1;continue}}else{a.v.y-=A*t,a.p.addScaledVector(a.v,t);const o=a.w.length();o>.001&&(this.dq.setFromAxisAngle(g.copy(a.w).divideScalar(o),o*t),a.q.premultiply(this.dq)),this.ground&&(this.probe++%3===0||a.v.y<0&&a.p.y<a.floor+2)&&(a.floor=this.ground(a.p.x,a.p.y+.5,a.p.z)??a.floor);const c=a.floor+this.halfUp(a);a.p.y<c&&(a.p.y=c,Math.abs(a.v.y)<1.5?(a.rest=1e-6,a.v.set(0,0,0),this.lieFlat(a),a.p.y=a.floor+this.halfUp(a)):(a.v.y*=-.38,a.v.x*=.55,a.v.z*=.55,a.w.multiplyScalar(.55)))}m.position.copy(a.p),m.quaternion.copy(a.q),m.scale.setScalar(l),m.updateMatrix(),this.mesh.setMatrixAt(r++,m.matrix)}this.mesh.count=r,this.mesh.instanceMatrix.needsUpdate=!0}}const C=`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-(7.0*7.0)*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){ return snoise(p)*0.55 + snoise(p*2.03)*0.3 + snoise(p*4.1)*0.15; }`,$=`
uniform float uTime, uProgress, uSeed, uAmp;
varying vec3 vPosV, vObj; varying float vDisp;
${C}
void main() {
  vec3 n = normalize(position);
  float d = fbm(n * 1.5 + vec3(uSeed, uSeed * 0.7 - uTime * 1.4, 0.0));
  vDisp = d;
  vec3 p = position * (1.0 + d * uAmp * (0.7 + 0.6 * uProgress));
  vObj = n * 2.2 + vec3(0.0, -uTime * 1.1, uSeed);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vPosV = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`,Q=`
uniform float uTime, uProgress, uExpo;
varying vec3 vPosV, vObj; varying float vDisp;
${C}
void main() {
  vec3 n = normalize(cross(dFdx(vPosV), dFdy(vPosV)));   // the displaced surface's own normal (faceted)
  vec3 v = normalize(-vPosV);
  float fres = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.0);
  float nz = fbm(vObj * 1.4) * 0.5 + 0.5;
  // dissolving from the inside out: the middle (facing us) goes first, the rim last
  float keep = mix(nz, fres, 0.45);
  float cut = uProgress * 1.15 - 0.08;
  if (keep < cut) discard;
  float edge = 1.0 - smoothstep(0.0, 0.07, keep - cut);
  float heat = clamp(0.92 - uProgress * 1.35 + vDisp * 0.55 - fres * 0.35 + (nz - 0.5) * 0.5, 0.0, 1.0);
  // fire as it is: white, yellow-orange, deep red, soot
  vec3 white = vec3(3.2, 1.9, 0.6), yellow = vec3(1.9, 0.55, 0.07), red = vec3(0.55, 0.07, 0.012), soot = vec3(0.03, 0.026, 0.024);
  vec3 col = heat > 0.66 ? mix(yellow, white, smoothstep(0.8, 1.0, heat))
      : heat > 0.33 ? mix(red, yellow, smoothstep(0.33, 0.66, heat))
      : mix(soot, red, smoothstep(0.08, 0.33, heat));
  col += edge * vec3(1.6, 0.45, 0.06) * smoothstep(0.1, 0.35, heat + 0.2);
  gl_FragColor = vec4(col * uExpo, 1.0);
}`,X=(()=>{let n=null;return()=>n??=new h.IcosahedronGeometry(1,24)})(),H=()=>new h.ShaderMaterial({uniforms:{uTime:{value:0},uProgress:{value:0},uSeed:{value:0},uAmp:{value:.45},uExpo:M},vertexShader:$,fragmentShader:Q});class st{constructor(t,{ground:e=null}={}){this.balls=Array.from({length:9},()=>{const r=new h.Mesh(X(),H());return r.visible=!1,r.name="blast fireball",r.frustumCulled=!1,t.add(r),{m:r,t:99,delay:0,dur:1,size:1,rise:0,base:new h.Vector3}}),this.bi=0,this.debris=new W(t,120,{geometry:new h.BoxGeometry(1,.25,.7),material:new h.MeshStandardMaterial({color:16777215,roughness:.6,metalness:.4}),name:"blast debris",light:[.025,.07],ground:e}),this.smoke=new S(t,360,{map:B(),name:"blast smoke"}),this.flames=new S(t,260,{map:E(!0),name:"blast flames",hot:!0}),this.sparks=new S(t,160,{map:E(!0,32),additive:!0,name:"blast sparks",hot:!0});const s=new h.MeshBasicMaterial({color:16769720,alphaMap:D(),transparent:!0,opacity:0,depthWrite:!1,side:h.DoubleSide});this.rings=Array.from({length:3},()=>{const r=new h.Mesh(new h.PlaneGeometry(2,2),s.clone());return r.rotation.x=-Math.PI/2,r.visible=!1,r.name="blast ring",t.add(r),{r,t:1,k:1}});const i=new h.MeshBasicMaterial({alphaMap:G(),color:0,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2});this.scorch=Array.from({length:6},()=>{const r=new h.Mesh(new h.PlaneGeometry(1,1),i.clone());return r.rotation.x=-Math.PI/2,r.visible=!1,r.name="blast scorch",t.add(r),{m:r,t:0}}),this.ri=0,this.si=0}get objects(){return[...this.balls.map(t=>t.m),this.debris.mesh,this.smoke.mesh,this.flames.mesh,this.sparks.mesh,...this.rings.map(t=>t.r),...this.scorch.map(t=>t.m)]}trigger(t,e){const s=[[0,0,0,1,1.3],[1.4,.4,.09,.7,1],[-1.2,.9,.18,.6,.9]],i=Math.random()*Math.PI*2;s.forEach(([a,l,o,c,v],u)=>{const f=this.balls[this.bi++%this.balls.length],p=i+u*2.1;f.base.set(t.x+Math.cos(p)*a*e,t.y+(1.1+l)*e,t.z+Math.sin(p)*a*e),f.t=0,f.delay=o,f.dur=v,f.size=c*e*2.6,f.rise=2.2*e,f.m.material.uniforms.uSeed.value=Math.random()*50,f.m.visible=!1}),this.debris.throw(t,e,34,{speed:[2.5,8],up:[4,10],size:[.12,.45],spin:10});for(let a=0;a<14;a++){const l=w(g);l.y=Math.abs(l.y)*.8+.2;const o=d(5,12)*e;this.flames.emit({x:t.x,y:t.y+1.2*e,z:t.z,vx:l.x*o,vy:l.y*o,vz:l.z*o,drag:4,rise:3*e,size:d(1.2,2.4)*e,grow:1.2,shrink:.5,max:d(.4,.8),paint:U})}for(let a=0;a<50;a++){const l=w(g);l.y=Math.abs(l.y)*.9+.1;const o=d(12,30)*Math.sqrt(e);this.sparks.emit({x:t.x,y:t.y+1*e,z:t.z,vx:l.x*o,vy:l.y*o,vz:l.z*o,drag:1.2,grav:A,size:d(.08,.16)*e,max:d(.6,1.4),paint:O,rot:0})}for(let a=0;a<36;a++){const l=w(g);l.y=Math.abs(l.y)*.5;const o=d(1,4)*e,c=d(.15,.6);this.smoke.emit({x:t.x+l.x*e,y:t.y+d(1.5,3.5)*e,z:t.z+l.z*e,vx:l.x*o,vy:d(2,5)*e,vz:l.z*o,drag:.5,rise:.6*e,size:d(2,3.4)*e,grow:d(2,3),max:d(5,9)+c,paint:(v,u)=>{const f=v.life<c?-1:(v.life-c)/(v.max-c);if(f<0){v.a=0;return}L(v,f)},shade:d(.015,.04),op:.95,spin:d(-.25,.25)})}for(let a=0;a<20;a++){const l=a/20*Math.PI*2+d(0,.3),o=d(10,16)*e;this.smoke.emit({x:t.x+Math.cos(l)*e,y:t.y+.5*e,z:t.z+Math.sin(l)*e,vx:Math.cos(l)*o,vy:d(.5,1.5),vz:Math.sin(l)*o,drag:2.2,size:d(.8,1.3)*e,grow:1.6,max:d(1.8,3),paint:N,lit:d(.8,1.2),spin:d(-.4,.4)})}const r=this.rings[this.ri++%this.rings.length];r.r.position.set(t.x,t.y+.08,t.z),r.t=0,r.k=e,r.r.visible=!0;const m=this.scorch[this.si++%this.scorch.length];m.m.position.set(t.x,t.y+.03,t.z),m.m.scale.setScalar(d(5,6.5)*e),m.m.rotation.z=d(0,6.28),m.t=0,m.m.visible=!0}shockDelay(t,e){const s=1+16*e;return t<=s?.45*Math.pow(Math.max(0,t-1)/(16*e),2):.45+(t-s)/340}update(t,e){for(const s of this.balls){if(s.t>s.delay+s.dur){s.m.visible=!1;continue}s.t+=t;const i=s.t-s.delay;if(i<0)continue;const r=Math.min(1,i/s.dur),m=s.m.material.uniforms;s.m.visible=r<1,m.uProgress.value=r,m.uTime.value=i,s.m.scale.setScalar(s.size*(.25+.75*(1-Math.pow(1-Math.min(1,r*1.6),3)))),s.m.position.copy(s.base),s.m.position.y+=s.rise*r*r}this.debris.update(t,60,e),this.flames.update(t,e),this.smoke.update(t,e),this.sparks.update(t,e);for(const s of this.rings){if(!s.r.visible)continue;s.t+=t;const i=s.t/.45;if(i>=1){s.r.visible=!1;continue}s.r.scale.setScalar(1+16*s.k*Math.sqrt(i)),s.r.material.opacity=(1-i)*(1-i)*.55}for(const s of this.scorch)s.m.visible&&(s.t+=t,s.m.material.opacity=Math.min(1,s.t*4)*(1-Math.max(0,(s.t-25)/5)),s.t>30&&(s.m.visible=!1))}}function J(n=64,t=128){const e=document.createElement("canvas");e.width=n,e.height=t;const s=e.getContext("2d"),i=s.createImageData(n,t),r=i.data,m=(l,o,c)=>{const v=Math.min(1,Math.max(0,(c-l)/(o-l)));return v*v*(3-2*v)};for(let l=0;l<t;l++){const o=1-(l+.5)/t;for(let c=0;c<n;c++){const v=(c+.5)/n,u=.92*Math.pow(1-o,.55)+.03,f=v/u,p=(l*n+c)*4;if(f>=1){r[p+3]=0;continue}const x=Math.min(1,Math.pow(1-f,1.1)*Math.pow(1-o,.7)*1.5),b=m(1,.55,f)*Math.pow(1-o,.45)*m(0,.07,o),F=x<.5?.55+.9*x:1,V=x<.5?.06+.7*x:.41+.55*(x-.5)*2,q=x<.6?.02+.1*x:.08+1.2*(x-.6);r[p]=255*Math.min(1,F*b),r[p+1]=255*Math.min(1,V*b),r[p+2]=255*Math.min(1,q*b),r[p+3]=255*b}}s.putImageData(i,0,0);const a=new h.CanvasTexture(e);return a.colorSpace=h.SRGBColorSpace,a.wrapS=a.wrapT=h.ClampToEdgeWrapping,a}const K=`
attribute vec3 iOffset; attribute vec3 iScale; attribute float iSeed; attribute float iAlpha;
varying vec3 vWorld, vCenter, vScale; varying float vSeed, vAlpha;
void main() {
  vScale = iScale; vCenter = iOffset; vSeed = iSeed; vAlpha = iAlpha;
  vec3 w = position * iScale + iOffset;
  vWorld = w;
  gl_Position = iAlpha <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(w, 1.0);
}`,Y=`
#define MAXSTEPS 24
uniform float uMaxSteps;
uniform vec3 uCam; uniform float uTime, uGain, uNear, uFar, uExpo; uniform sampler2D fireTex;
varying vec3 vWorld, vCenter, vScale; varying float vSeed, vAlpha;
${C}
float turbulence(vec3 p) {
  float sum = 0.0, f = 1.0, a = 1.0;
  for (int i = 0; i < 3; i++) { sum += abs(snoise(p * f)) * a; f *= 2.0; a *= 0.5; }
  return sum;
}
vec4 sampleFire(vec3 p) {   // p: in the unit volume, y 0..1 up, xz -1..1 across
  vec2 st = vec2(length(p.xz), p.y);
  if (st.x >= 1.0 || st.y <= 0.0 || st.y >= 1.0) return vec4(0.0);
  vec3 q = p; q.y -= (vSeed * 10.0 + uTime * (1.7 + vSeed * 0.3)) * 0.3;
  st.y += sqrt(st.y) * 1.0 * turbulence(q * vec3(1.0, 2.0, 1.0) * (1.0 + vSeed * 0.2));
  if (st.y >= 1.0) return vec4(0.0);
  return texture2D(fireTex, st);
}
void main() {
  vec3 dir = normalize(vWorld - uCam);
  float dist = length(vCenter - uCam);
  int steps = int(mix(uMaxSteps, 6.0, smoothstep(uNear, uFar, dist)));   // fewer steps far away
  vec3 ro = (vWorld - vCenter) / vScale, rd = normalize(dir / vScale);
  vec3 t1 = (vec3(0.5) - ro) / rd, t2 = (vec3(-0.5) - ro) / rd, tm = max(t1, t2);
  float tExit = max(0.0, min(min(tm.x, tm.y), tm.z));   // through the box, entry to exit
  float dt = tExit / float(steps);
  vec3 p = ro + rd * dt * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);   // (jittered start: no banding)
  vec3 sum = vec3(0.0);
  for (int i = 0; i < MAXSTEPS; i++) {
    if (i >= steps) break;
    vec3 lp = p; lp.y += 0.5; lp.xz *= 2.0;
    sum += sampleFire(lp).rgb;
    p += rd * dt;
  }
  vec3 col = sum * dt * uGain * vAlpha * uExpo * vec3(1.0, 0.72, 0.45);   // (warmer: summed along the ray, it burned out to white)   // (per unit of length: the same brightness whatever the steps)
  if (max(col.r, max(col.g, col.b)) < 0.004) discard;
  gl_FragColor = vec4(col, 1.0);
}`;class Z{constructor(t,e){const s=new h.BoxGeometry(1,1,1),i=new h.InstancedBufferGeometry;i.index=s.index,i.setAttribute("position",s.attributes.position);const r=(m,a)=>{const l=new h.InstancedBufferAttribute(new Float32Array(e*a),a);return l.setUsage(h.DynamicDrawUsage),i.setAttribute(m,l),l};this.off=r("iOffset",3),this.scale=r("iScale",3),this.seed=r("iSeed",1),this.alpha=r("iAlpha",1);for(let m=0;m<e;m++)this.seed.array[m]=Math.random();i.instanceCount=e,this.uniforms={uCam:{value:new h.Vector3},uTime:{value:0},uGain:{value:5},uMaxSteps:{value:14},uNear:{value:12},uFar:{value:50},uExpo:M,fireTex:{value:J()}},this.mesh=new h.Mesh(i,new h.ShaderMaterial({uniforms:this.uniforms,vertexShader:K,fragmentShader:Y,transparent:!0,depthWrite:!1,blending:h.AdditiveBlending,side:h.FrontSide})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=3,this.mesh.name="volumetric fire",t.add(this.mesh),this.n=e}set(t,e,s,i,r,m,a,l){const o=this.off.array,c=this.scale.array;o[t*3]=e,o[t*3+1]=s,o[t*3+2]=i,c[t*3]=r,c[t*3+1]=m,c[t*3+2]=a,this.alpha.array[t]=l}update(t,e){this.uniforms.uTime.value+=t,this.uniforms.uCam.value.copy(e.position);for(const s of[this.off,this.scale,this.alpha])s.needsUpdate=!0}}const P=3,y=6,k=220;class tt{constructor(t){this.vol=new Z(t,P*y),this.light=new h.PointLight(16742958,0,0,2),this.light.name="fire light",t.add(this.light),this.req=[],this.won=new Set,this.t=0}ask(t,e,s,i,r,m=1){return this.req.push({id:t,d:this.cam?Math.hypot(e-this.cam.x,s-this.cam.y,i-this.cam.z):0,x:e,y:s,z:i,boxes:r,glow:m}),this.won.has(t)}update(t,e){this.t+=t,this.cam=e.position;const s=this.req.sort((a,l)=>a.d-l.d);this.won.clear();let i=0;for(const a of s){if(i>=P||a.d>k)break;this.won.add(a.id);for(let l=0;l<y;l++){const o=a.boxes[l];o?this.vol.set(i*y+l,o[0],o[1]+o[4]*.5,o[2],o[3],o[4],o[5],o[6]):this.vol.alpha.array[i*y+l]=0}i++}for(;i<P;i++)for(let a=0;a<y;a++)this.vol.alpha.array[i*y+a]=0;const r=s[0],m=this.t;if(r&&r.d<400&&r.glow>0){const a=.75+.15*Math.sin(m*17)+.1*Math.sin(m*41+1.3);this.light.position.set(r.x,r.y,r.z),this.light.intensity=160*r.glow*a}else this.light.intensity=0;s.length=0,this.vol.update(t,e)}}let et=null;const ot=n=>et??=new tt(n),at=(n,t)=>n<0?0:n<.6?n/.6:n<10?1:n<t?1-.65*(n-10)/(t-10):0;export{S as Billboards,M as EXPO,k as FAR,st as Hybrid,C as NOISE,y as PER,P as SITES,B as cloudTexture,R as env,at as fireStrength,ot as fireVolumes,U as paintFire,L as paintSmoke,E as puffTexture,d as rnd};
