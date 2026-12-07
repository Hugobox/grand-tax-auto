import*as n from"three";const I=1.2,E=60,o=4,x={p:Array.from({length:o},()=>new n.Vector4),q:Array.from({length:o},()=>new n.Vector4),r:Array.from({length:o},()=>new n.Vector4)};function T(y){const s=Object.keys(y.tiles),C=s.map(e=>+e.split("-")[0]),h=s.map(e=>+e.split("-")[1]),p=Math.min(...C),v=Math.min(...h),d=Math.max(...C)-p+1,m=Math.max(...h)-v+1,u=y.tiles[s[0]],[w,k]=s[0].split("-").map(Number),F=1e3/y.step,A=u.o[0]+(p-w)*u.u[0]*F+(v-k)*u.v[0]*F,G=u.o[1]+(p-w)*u.u[1]*F+(v-k)*u.v[1]*F,R=new Float32Array(d*m).fill(-1e4),f=new n.DataTexture(R,d,m,n.RedFormat,n.FloatType);f.minFilter=f.magFilter=n.NearestFilter,f.needsUpdate=!0;const N={uFadeTiles:{value:f},uFadeGrid:{value:new n.Vector4(A,G,d,m)},uFadeNow:{value:0},uCutP:{value:x.p},uCutQ:{value:x.q},uCutR:{value:x.r}},g={trees:{value:new n.Vector3(0,0,1e9)},cars:{value:new n.Vector3(0,0,1e9)}},_=()=>performance.now()/1e3,M=`
uniform sampler2D uFadeTiles;
uniform vec4 uFadeGrid;
uniform float uFadeNow;
#ifdef FADE_RING
uniform vec3 uFadeRing;
#else
uniform vec4 uCutP[${o}], uCutQ[${o}], uCutR[${o}];
#endif
varying vec2 vFadeXZ;
varying float vFadeY;
float fadeDither(vec2 p) {   // 4x4 Bayer: (0..15 + 0.5) / 16
  ivec2 i = ivec2(mod(p, 4.0));
  int k = i.x + i.y * 4;
  int b = k == 0 ? 0 : k == 1 ? 8 : k == 2 ? 2 : k == 3 ? 10 : k == 4 ? 12 : k == 5 ? 4 : k == 6 ? 14 : k == 7 ? 6 :
    k == 8 ? 3 : k == 9 ? 11 : k == 10 ? 1 : k == 11 ? 9 : k == 12 ? 15 : k == 13 ? 7 : k == 14 ? 13 : 5;
  return (float(b) + 0.5) / 16.0;
}`,S=`
  {
    float fadeK = 1.0;
#ifdef FADE_RING
    fadeK = clamp((uFadeRing.z - 15.0 - length(vFadeXZ - uFadeRing.xy)) / min(${E.toFixed(1)}, uFadeRing.z * 0.3), 0.0, 1.0);
#else
    ivec2 fc = ivec2(floor((vFadeXZ.x - uFadeGrid.x) / 1000.0), floor((uFadeGrid.y - vFadeXZ.y) / 1000.0));
    if (fc.x >= 0 && fc.y >= 0 && fc.x < int(uFadeGrid.z) && fc.y < int(uFadeGrid.w))
      fadeK = clamp((uFadeNow - texelFetch(uFadeTiles, fc, 0).r) / ${I.toFixed(2)}, 0.0, 1.0);
    for (int i = 0; i < ${o}; i++) {   // (a doorway cut through: garage.js)
      if (uCutP[i].w < 0.5) continue;
      vec2 cd = vFadeXZ - uCutP[i].xz;
      float cv = dot(cd, uCutQ[i].xy), cu = abs(dot(cd, vec2(uCutQ[i].y, -uCutQ[i].x))), cy = vFadeY - uCutP[i].y;
      if (cv > -0.8 && cv < 0.35 && cu < uCutQ[i].z && cy > 0.08 && cy < uCutQ[i].w) discard;
      if (cv <= -0.8 && cv > -uCutR[i].z && cu < uCutR[i].x && cy > -0.5 && cy < uCutR[i].y) discard;
    }
#endif
    if (fadeK < 1.0 && fadeK < fadeDither(gl_FragCoord.xy)) discard;
  }`,$=`
  {
    vec4 fadeP = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
    fadeP = instanceMatrix * fadeP;
#endif
    vec4 fadeW = modelMatrix * fadeP;
    vFadeXZ = fadeW.xz; vFadeY = fadeW.y;
  }`;function D(e,r){if(e.userData.fadeIn!==void 0||!e.isMaterial||e.isShaderMaterial)return;e.userData.fadeIn=r??"tile";const c=e.onBeforeCompile,t=Object.prototype.hasOwnProperty.call(e,"customProgramCacheKey")?e.customProgramCacheKey:null,i=function(a,l){c.call(this,a,l),!(!a.vertexShader.includes("#include <project_vertex>")||!a.fragmentShader.includes("#include <clipping_planes_fragment>"))&&(Object.assign(a.uniforms,N),r&&(a.uniforms.uFadeRing=g[r],a.defines={...a.defines,FADE_RING:""}),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vFadeXZ;
varying float vFadeY;`).replace("#include <project_vertex>",`#include <project_vertex>${$}`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>${M}`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>${S}`))};e.onBeforeCompile=i,e.customProgramCacheKey=function(){return this.onBeforeCompile!==i?t?t.call(this):this.onBeforeCompile.toString():`${t?t.call(this):c.toString()}|fade-${r??"tile"}`},e.needsUpdate=!0}const P=new Map;return{patch(e,r=null,c=!1){e.traverse(t=>{if(t.isMesh){if(c){const i=a=>{let l=P.get(a);return l||(l=a.clone(),P.set(a,l)),l};t.material=Array.isArray(t.material)?t.material.map(i):i(t.material)}for(const i of[t.material].flat())D(i,r)}})},tileIn(e){const[r,c]=e.split("-").map(Number),t=r-p,i=c-v;t<0||i<0||t>=d||i>=m||(R[i*d+t]=_(),f.needsUpdate=!0)},update(e,r,c,t){N.uFadeNow.value=_(),g.trees.value.set(e,r,c),g.cars.value.set(e,r,t)}}}export{o as CUTS,I as FADE,E as RING,T as createFadeIn,x as doorCuts};
