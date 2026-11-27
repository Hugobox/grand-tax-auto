import*as a from"three";const l={uWin:{value:0},uWinGlow:{value:0},uSnow:{value:0},uPhotoLight:{value:new a.Color(1,1,1)}},C=`
uniform float uWin, uWinGlow, uSnow;
uniform vec3 uPhotoLight;
varying vec3 vCityPos, vCityRel;   // world position, and the same from the camera (small numbers: exact slopes)
float cityHash(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float cityNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(cityHash(i), cityHash(i + vec2(1, 0)), u.x), mix(cityHash(i + vec2(0, 1)), cityHash(i + vec2(1, 1)), u.x), u.y);
}
// the surface's normal from the screen-space slopes of the camera-relative position (of the world position, ~1 km
// out, they'd be too coarse: the normal would wobble from pixel to pixel)
// (where the slopes vanish, grazing or right against a wall, the cross product is zero: normalize would give NaN,
// which the bloom spreads into black blocks over the screen; then: facing up, no windows)
vec3 cityNormal() { vec3 c = cross(dFdx(vCityRel), dFdy(vCityRel)); float l = length(c); return l > 1e-20 ? c / l : vec3(0.0, 1.0, 0.0); }
// a lit window's colour: mostly warm, some cool (screens), a few dimmer
vec3 windowColor(vec2 id) {
  float k = cityHash(id + 7.13);
  vec3 c = k < 0.78 ? vec3(1.0, 0.7, 0.4) : k < 0.92 ? vec3(1.0, 0.86, 0.62) : vec3(0.62, 0.78, 1.0);
  return c * (0.55 + 0.45 * cityHash(id + 3.7));
}
const vec3 SNOW = vec3(0.86, 0.89, 0.94);
`;function b(o){o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vCityPos, vCityRel;`).replace("#include <project_vertex>",`#include <project_vertex>
  {
    vec4 cp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      cp = instanceMatrix * cp;
    #endif
    vCityPos = (modelMatrix * cp).xyz;
    vCityRel = vCityPos - cameraPosition;
  }`)}function u(o,e,t){o.onBeforeCompile=i=>{Object.assign(i.uniforms,l),b(i),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
${C}`),t(i)},o.customProgramCacheKey=()=>e,o.needsUpdate=!0}function N(o){o.userData.cityLook||(o.userData.cityLook=!0,u(o,"city-photo-4",e=>{e.fragmentShader=e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  {
    vec3 N = cityNormal();
    float up = smoothstep(0.55, 0.85, abs(N.y));
    diffuseColor.rgb = mix(diffuseColor.rgb, SNOW * (0.9 + 0.1 * cityNoise(vCityPos.xz * 0.8)), uSnow * up * 0.92);
    diffuseColor.rgb *= uPhotoLight;
    if (uWinGlow > 0.001 && abs(N.y) < 0.35) {
      // the window grid runs along the wall: its direction snapped to 16 steps, the same for every pixel of the wall
      // (taken straight from the normal, the slightest wobble moves the grid metres, ~1 km from the origin)
      float k = floor(atan(N.z, N.x) / 0.39269908 + 0.5), ta = k * 0.39269908 + 1.57079633;
      vec2 cell = vec2(dot(vCityPos.xz, vec2(cos(ta), sin(ta))) / 3.4, (vCityPos.y + 0.6) / 3.1);
      vec2 id = floor(cell) + k * 31.0, f = fract(cell);
      // how big a window is on screen: below ~4 pixels a cell's windows would alias into speckles, so they blend into
      // the average glow of a lit facade instead
      float px = max(fwidth(cell.x), fwidth(cell.y)), e = clamp(px * 1.5, 0.01, 0.2);
      float rect = smoothstep(0.2, 0.2 + e, f.x) * smoothstep(0.8, 0.8 - e, f.x) * smoothstep(0.26, 0.26 + e, f.y) * smoothstep(0.84, 0.84 - e, f.y);
      float on = step(cityHash(id), uWin);
      // the real windows: dark in the photo, judged on a blurred sample (texel by texel it would sparkle)
      float glass = 0.7;
      #ifdef USE_MAP
        vec3 soft = texture2D(map, vMapUv, 3.0).rgb;
        glass = mix(0.45, 1.0, smoothstep(0.22, 0.08, dot(soft, vec3(0.2126, 0.7152, 0.0722))));
      #endif
      float near = smoothstep(0.3, 0.12, px);
      float glow = mix(uWin * 0.3 * glass, on * rect * glass, near);
      diffuseColor.rgb += windowColor(near > 0.5 ? id : vec2(3.0)) * glow * 1.1 * uWinGlow;
    }
  }`)}))}function P(o,e=!1){o.userData.cityLook||(o.userData.cityLook=!0,u(o,e?"city-roof-4":"city-facade-4",t=>{t.fragmentShader=t.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  {
    vec3 N = cityNormal();
    diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, uSnow * smoothstep(0.55, 0.85, abs(N.y)) * 0.95);
  }`),e||(t.fragmentShader=t.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  #ifdef USE_MAP
  if (uWinGlow > 0.001) {
    vec2 f = fract(vMapUv), id = floor(vMapUv) + floor(vCityPos.xz / 37.0) * 13.0;
    float px = max(fwidth(vMapUv.x), fwidth(vMapUv.y)), e = clamp(px * 1.5, 0.005, 0.15), near = smoothstep(0.3, 0.12, px);   // as on the photos: no speckles from afar
    float rect = smoothstep(0.273, 0.273 + e, f.x) * smoothstep(0.727, 0.727 - e, f.x) * smoothstep(0.32, 0.32 + e, f.y) * smoothstep(0.76, 0.76 - e, f.y);
    float glow = mix(uWin * 0.2, rect * step(cityHash(id), uWin), near);
    totalEmissiveRadiance += windowColor(near > 0.5 ? id : vec2(3.0)) * glow * 2.2 * uWinGlow;
  }
  #endif`))}))}function W(o,e=1,t="ground"){o.userData.cityLook||(o.userData.cityLook=!0,u(o,`city-${t}-2`,i=>{i.fragmentShader=i.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  {
    float n = cityNoise(vCityPos.xz * 0.35) * 0.6 + cityNoise(vCityPos.xz * 2.3) * 0.4;
    float cover = clamp(${e.toFixed(2)} + (n - 0.5) * 0.7, 0.0, 1.0);
    vec3 snow = ${e<.5?"mix(vec3(0.42, 0.4, 0.38), SNOW, smoothstep(0.35, 0.75, n))":"SNOW * (0.92 + 0.08 * n)"};
    diffuseColor.rgb = mix(diffuseColor.rgb, snow, uSnow * cover);
  }`)}))}const d=new Set;function M(o,e){d.add([o,e,o.color.clone()]),v()}let c=!1;function v(){for(const[o,e,t]of d)e?o.color.copy(t).lerp(new a.Color(14673646),c?.45:0):o.visible=!c}function S(o){const e=[[0,.3],[1,.2],[2,.11],[4,.06],[5.5,.12],[6.5,.28],[8,.2],[12,.08],[16,.12],[18,.32],[20,.5],[22,.48],[24,.3]];for(let t=1;t<e.length;t++)if(o<=e[t][0]){const[i,s]=e[t-1],[r,n]=e[t];return s+(n-s)*(o-i)/(r-i)}return .3}function k(){const e=new Float32Array(27e3);for(let n=0;n<9e3*3;n++)e[n]=Math.random();const t=new a.BufferGeometry;t.setAttribute("position",new a.BufferAttribute(e,3));const i={uTime:{value:0},uCam:{value:new a.Vector3},uBox:{value:70},uAlpha:{value:0},uScale:{value:600}},s=new a.ShaderMaterial({uniforms:i,transparent:!0,depthWrite:!1,vertexShader:`
      uniform float uTime, uBox, uScale; uniform vec3 uCam;
      varying float vFade;
      void main() {
        vec3 p = position * uBox;
        p.y -= uTime * (0.9 + position.x * 0.6);
        p.x += sin(uTime * 0.6 + position.y * 40.0) * 0.8;
        p.z += cos(uTime * 0.5 + position.z * 40.0) * 0.8;
        p = mod(p - uCam, uBox) - uBox * 0.5;
        vec4 mv = viewMatrix * vec4(uCam + p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uScale * (0.035 + position.z * 0.03) / -mv.z;
        vFade = 1.0 - smoothstep(uBox * 0.3, uBox * 0.5, length(p));
      }`,fragmentShader:`
      uniform float uAlpha; varying float vFade;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(vec3(0.95), (1.0 - d * 2.0) * uAlpha * vFade);
      }`}),r=new a.Points(t,s);return r.frustumCulled=!1,r.name="snowfall",r.visible=!1,{pts:r,uniforms:i}}function _(o){const e=k();o.add(e.pts);const t=new a.Color(.11,.12,.18),i=new a.Color(1,.78,.62),s=new a.Color(1,1,1);let r=0;return{objects:[e.pts],get winter(){return c},setWinter(n){c=n,l.uSnow.value=n?1:0,v()},update(n,h,p,w,g,y){r+=n;const f=p?.day??1,x=p?.dusk??0;l.uPhotoLight.value.copy(t).lerp(s,f).lerp(i,x*.35*f),l.uWin.value=S(h),l.uWinGlow.value=Math.pow(1-f,1.5);const m=c?a.MathUtils.clamp((g-.35)/.3,0,1):0;e.pts.visible=m>.01,e.pts.visible&&(e.uniforms.uTime.value=r,w.getWorldPosition(e.uniforms.uCam.value),e.uniforms.uAlpha.value=m*(.35+.65*Math.max(f,.35)),e.uniforms.uScale.value=y.domElement.height*.7)}}}export{l as U,_ as createCityLook,P as patchFacade,W as patchGround,N as patchPhoto,M as registerLeaves};
