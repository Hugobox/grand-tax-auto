import*as o from"three";const A=1.2,E=60;function K(v){const u=Object.keys(v.tiles),x=u.map(e=>+e.split("-")[0]),y=u.map(e=>+e.split("-")[1]),s=Math.min(...x),p=Math.min(...y),d=Math.max(...x)-s+1,m=Math.max(...y)-p+1,c=v.tiles[u[0]],[k,h]=u[0].split("-").map(Number),F=1e3/v.step,G=c.o[0]+(s-k)*c.u[0]*F+(p-h)*c.v[0]*F,M=c.o[1]+(s-k)*c.u[1]*F+(p-h)*c.v[1]*F,w=new Float32Array(d*m).fill(-1e4),f=new o.DataTexture(w,d,m,o.RedFormat,o.FloatType);f.minFilter=f.magFilter=o.NearestFilter,f.needsUpdate=!0;const N={uFadeTiles:{value:f},uFadeGrid:{value:new o.Vector4(G,M,d,m)},uFadeNow:{value:0}},g={trees:{value:new o.Vector3(0,0,1e9)},cars:{value:new o.Vector3(0,0,1e9)}},_=()=>performance.now()/1e3,S=`
uniform sampler2D uFadeTiles;
uniform vec4 uFadeGrid;
uniform float uFadeNow;
#ifdef FADE_RING
uniform vec3 uFadeRing;
#endif
varying vec2 vFadeXZ;
float fadeDither(vec2 p) {   // 4x4 Bayer: (0..15 + 0.5) / 16
  ivec2 i = ivec2(mod(p, 4.0));
  int k = i.x + i.y * 4;
  int b = k == 0 ? 0 : k == 1 ? 8 : k == 2 ? 2 : k == 3 ? 10 : k == 4 ? 12 : k == 5 ? 4 : k == 6 ? 14 : k == 7 ? 6 :
    k == 8 ? 3 : k == 9 ? 11 : k == 10 ? 1 : k == 11 ? 9 : k == 12 ? 15 : k == 13 ? 7 : k == 14 ? 13 : 5;
  return (float(b) + 0.5) / 16.0;
}`,C=`
  {
    float fadeK = 1.0;
#ifdef FADE_RING
    fadeK = clamp((uFadeRing.z - 15.0 - length(vFadeXZ - uFadeRing.xy)) / min(${E.toFixed(1)}, uFadeRing.z * 0.3), 0.0, 1.0);
#else
    ivec2 fc = ivec2(floor((vFadeXZ.x - uFadeGrid.x) / 1000.0), floor((uFadeGrid.y - vFadeXZ.y) / 1000.0));
    if (fc.x >= 0 && fc.y >= 0 && fc.x < int(uFadeGrid.z) && fc.y < int(uFadeGrid.w))
      fadeK = clamp((uFadeNow - texelFetch(uFadeTiles, fc, 0).r) / ${A.toFixed(2)}, 0.0, 1.0);
#endif
    if (fadeK < 1.0 && fadeK < fadeDither(gl_FragCoord.xy)) discard;
  }`,D=`
  {
    vec4 fadeP = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
    fadeP = instanceMatrix * fadeP;
#endif
    vFadeXZ = (modelMatrix * fadeP).xz;
  }`;function I(e,n){if(e.userData.fadeIn!==void 0||!e.isMaterial||e.isShaderMaterial)return;e.userData.fadeIn=n??"tile";const i=e.onBeforeCompile,t=Object.prototype.hasOwnProperty.call(e,"customProgramCacheKey")?e.customProgramCacheKey:null,r=function(a,l){i.call(this,a,l),!(!a.vertexShader.includes("#include <project_vertex>")||!a.fragmentShader.includes("#include <clipping_planes_fragment>"))&&(Object.assign(a.uniforms,N),n&&(a.uniforms.uFadeRing=g[n],a.defines={...a.defines,FADE_RING:""}),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vFadeXZ;`).replace("#include <project_vertex>",`#include <project_vertex>${D}`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>${S}`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>${C}`))};e.onBeforeCompile=r,e.customProgramCacheKey=function(){return this.onBeforeCompile!==r?t?t.call(this):this.onBeforeCompile.toString():`${t?t.call(this):i.toString()}|fade-${n??"tile"}`},e.needsUpdate=!0}const R=new Map;return{patch(e,n=null,i=!1){e.traverse(t=>{if(t.isMesh){if(i){const r=a=>{let l=R.get(a);return l||(l=a.clone(),R.set(a,l)),l};t.material=Array.isArray(t.material)?t.material.map(r):r(t.material)}for(const r of[t.material].flat())I(r,n)}})},tileIn(e){const[n,i]=e.split("-").map(Number),t=n-s,r=i-p;t<0||r<0||t>=d||r>=m||(w[r*d+t]=_(),f.needsUpdate=!0)},update(e,n,i,t){N.uFadeNow.value=_(),g.trees.value.set(e,n,i),g.cars.value.set(e,n,t)}}}export{A as FADE,E as RING,K as createFadeIn};
