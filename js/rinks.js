import*as r from"three";import{mergeGeometries as V}from"three/addons/utils/BufferGeometryUtils.js";import{WOOD as _}from"./fences.js";const z=1.1,I=1.4;function P(c,s,e=6){const t=c/2,o=s/2,i=Math.min(8.5*c/61,o*.9,t*.5),a=[];for(const[p,v,w]of[[t-i,o-i,0],[-(t-i),o-i,Math.PI/2],[-(t-i),-(o-i),Math.PI],[t-i,-(o-i),Math.PI*1.5]])for(let u=0;u<=e;u++){const m=w+u/e*Math.PI/2;a.push([p+Math.cos(m)*i,v+Math.sin(m)*i])}return a}const L=(c,[s,e])=>{const t=Math.sin(c[3]),o=Math.cos(c[3]);return[c[1]+s*t+e*o,c[2]+s*o-e*t]};function O(c){const s=[];for(const e of c??[]){if(e[0]!=="h")continue;const t=P(e[4],e[5]),o=t.findIndex(([a,p])=>a<0&&p>0),i=[[I/2*-1,e[5]/2],...t.slice(o),...t.slice(0,o),[I/2,e[5]/2]];s.push([_,z,i.map(a=>L(e,a))])}return s}let A=null;function C(){if(A)return A;const c=new r.MeshStandardMaterial({color:16777215,roughness:.22,metalness:0,side:r.DoubleSide,polygonOffset:!0,polygonOffsetFactor:-1});c.onBeforeCompile=a=>{a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aRink;
attribute vec2 aLocal;
varying vec2 vRink;
varying vec2 vLocal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vRink = aRink; vLocal = aLocal;`),a.fragmentShader=a.fragmentShader.replace("void main() {",`varying vec2 vRink;
varying vec2 vLocal;
float rinkHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rinkNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(rinkHash(i), rinkHash(i + vec2(1.0, 0.0)), f.x), mix(rinkHash(i + vec2(0.0, 1.0)), rinkHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float rinkLine(float d, float w) { float px = max(fwidth(d), 1e-4); return 1.0 - smoothstep(w - px, w + px, abs(d)); }
void main() {`).replace("#include <color_fragment>",`#include <color_fragment>
  {
    vec2 p = vLocal;
    float scuff = rinkNoise(p * 1.3) * 0.6 + rinkNoise(p * 7.0) * 0.4;
    vec3 col = mix(vec3(0.3, 0.4, 0.47), vec3(0.5, 0.58, 0.64), smoothstep(0.3, 0.75, scuff));   // (greyer and bluer than the snow round it)
    if (vRink.x > 0.0) {
      float hl = vRink.x, s = clamp(hl / 30.5, 0.5, 1.0);
      float ax = abs(p.x);
      vec3 red = vec3(0.62, 0.08, 0.07), blue = vec3(0.08, 0.2, 0.55);
      float fade = 0.85 + 0.15 * rinkNoise(p * 3.0);   // (the paint under the ice, uneven)
      col = mix(col, blue, rinkLine(ax - 7.6 * s, 0.15 * s) * fade);
      col = mix(col, red, rinkLine(p.x, 0.15 * s) * fade);
      col = mix(col, red, rinkLine(ax - (hl - 3.4 * s), 0.025 + 0.02 * s) * fade);
      col = mix(col, blue, rinkLine(length(p) - 4.5 * s, 0.03 + 0.02 * s) * fade);
      vec2 g = vec2(ax - (hl - 3.4 * s), p.y);   // the crease: a half disc in front of each goal
      col = mix(col, vec3(0.45, 0.62, 0.82), (1.0 - smoothstep(1.75 * s, 1.8 * s, length(g))) * step(g.x, 0.0) * 0.7);
      // snow scraped to the boards: a white fringe along them
      float edge = min(hl - ax, vRink.y - abs(p.y));
      col = mix(col, vec3(0.86, 0.89, 0.94), (1.0 - smoothstep(0.1, 1.2, edge)) * (0.6 + 0.4 * scuff));
    }
    diffuseColor.rgb = col;
  }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor = mix(0.12, 0.45, rinkNoise(vLocal * 2.1));`)},c.customProgramCacheKey=()=>"rink-ice-2";const s=new r.MeshStandardMaterial({color:11540504,roughness:.5,metalness:.3}),e=document.createElement("canvas");e.width=e.height=32;const t=e.getContext("2d");t.fillStyle="rgba(255,255,255,0.25)",t.fillRect(0,0,32,32),t.strokeStyle="#fff",t.lineWidth=6,t.strokeRect(0,0,32,32);const o=new r.CanvasTexture(e);o.wrapS=o.wrapT=r.RepeatWrapping;const i=new r.MeshStandardMaterial({color:16777215,map:o,alphaTest:.2,transparent:!1,side:r.DoubleSide,roughness:.9});for(const a of[c,s,i])a.userData.shared=!0;return A={ice:c,frame:s,net:i},A}let B=null;function D(){if(B)return B;const c=[],s=(m,y,n,l,d,k)=>{const h=new r.Vector3(m,y,n),b=new r.Vector3(l,d,k),S=h.distanceTo(b),R=new r.CylinderGeometry(.03,.03,S,6).translate(0,S/2,0);return R.applyQuaternion(new r.Quaternion().setFromUnitVectors(new r.Vector3(0,1,0),b.clone().sub(h).normalize())).translate(h.x,h.y,h.z),R},e=.915,t=1.22,o=1;c.push(s(0,0,-e,0,t,-e),s(0,0,e,0,t,e),s(0,t,-e,0,t,e),s(0,0,-e,-o,0,-e*.8),s(0,0,e,-o,0,e*.8),s(-o,0,-e*.8,-o,0,e*.8),s(0,t,-e,-o*.4,0,-e*.9),s(0,t,e,-o*.4,0,e*.9));const i=V(c),a=new r.BufferGeometry,p=[[0,t,-e],[0,t,e],[-o,0,e*.8],[-o,0,-e*.8],[0,0,-e],[0,0,e]],v=[0,1,2,0,2,3,0,3,4,1,5,2],w=[],u=[];for(const m of v)w.push(...p[m]),u.push((p[m][2]+e)*8,(p[m][1]+p[m][0])*8);return a.setAttribute("position",new r.Float32BufferAttribute(w,3)),a.setAttribute("uv",new r.Float32BufferAttribute(u,2)),a.computeVertexNormals(),B={frame:i,net:a},B}function W(c,s){if(!c?.length)return null;const e=C(),t=new r.Group;t.name="rinks";const o=[],i=[],a=[],p=[],v=[],w=[];for(const n of c){let l=n[0]==="h"?P(n[4],n[5],6).map(f=>L(n,f)):n[6];if(l?.length>3&&l[0][0]===l.at(-1)[0]&&l[0][1]===l.at(-1)[1]&&(l=l.slice(0,-1)),!l?.length)continue;const d=[];for(const[f,g]of l){const x=s(f,g);x!==null&&d.push(x)}const k=s(n[1],n[2]);if(k!==null&&d.push(k),!d.length)continue;d.sort((f,g)=>f-g);const h=d[d.length>>1]+.06;n.y=h;const b=o.length/3,S=Math.sin(n[3]),R=Math.cos(n[3]),F=([f,g])=>{const x=f-n[1],M=g-n[2];return[x*S+M*R,x*R-M*S]};for(const f of l)o.push(f[0],h,f[1]),i.push(...F(f)),a.push(n[0]==="h"?n[4]/2:0,n[5]/2);const G=r.ShapeUtils.triangulateShape(l.map(([f,g])=>new r.Vector2(f,g)),[]);for(const[f,g,x]of G)p.push(b+f,b+x,b+g);if(n[0]==="h"){const f=Math.min(1,Math.max(.5,n[4]/61)),g=n[4]/2-3.4*f;for(const x of[1,-1]){const M=new r.Matrix4().makeRotationY(n[3]+(x>0?Math.PI/2:-Math.PI/2)),[H,N]=L(n,[x*g,0]);M.setPosition(H,h,N),v.push(M),w.push(M)}}}if(!p.length)return null;const u=new r.BufferGeometry;u.setAttribute("position",new r.Float32BufferAttribute(o,3)),u.setAttribute("aLocal",new r.Float32BufferAttribute(i,2)),u.setAttribute("aRink",new r.Float32BufferAttribute(a,2)),u.setIndex(p),u.computeVertexNormals();const m=u.attributes.normal;for(let n=0;n<m.count;n++)m.setXYZ(n,0,1,0);const y=new r.Mesh(u,e.ice);if(y.receiveShadow=!0,y.name="rink ice",t.add(y),v.length){const n=D(),l=new r.InstancedMesh(n.frame,e.frame,v.length);v.forEach((k,h)=>l.setMatrixAt(h,k)),l.computeBoundingSphere(),l.castShadow=!0,t.add(l);const d=new r.InstancedMesh(n.net,e.net,w.length);w.forEach((k,h)=>d.setMatrixAt(h,k)),d.computeBoundingSphere(),t.add(d)}return{group:t,ice:u,dispose(){u.dispose(),t.traverse(n=>{n.isInstancedMesh&&n.dispose()})}}}export{W as createRinks,O as rinkBoards};
