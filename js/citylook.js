import*as i from"three";const d={uWin:{value:0},uWinGlow:{value:0},uSnow:{value:0},uPhotoLight:{value:new i.Color(1,1,1)},uHeadPos:{value:[new i.Vector3,new i.Vector3]},uHeadDir:{value:new i.Vector3(0,0,1)},uHeadOn:{value:0}},P=`
uniform float uWin, uWinGlow, uSnow;
uniform vec3 uPhotoLight;
uniform vec3 uHeadPos[2], uHeadDir;
uniform float uHeadOn;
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
// the light of the player's two headlamps on a wall at p (normal N, either side): a cone of ~20 degrees, softening
// out to ~32, fading with the distance (gone past ~60 m); no shadows (two lamps cost next to nothing)
vec3 headLight(vec3 p, vec3 N) {
  if (uHeadOn < 0.001) return vec3(0.0);
  float sum = 0.0;
  for (int i = 0; i < 2; i++) {
    vec3 L = p - uHeadPos[i]; float d = max(length(L), 0.5); L /= d;
    float cone = smoothstep(0.85, 0.94, dot(L, uHeadDir));
    float facing = abs(dot(N, L));
    sum += cone * facing * (1.0 / (1.0 + d * d / 180.0)) * smoothstep(65.0, 40.0, d);
  }
  return vec3(1.0, 0.93, 0.8) * sum * 1.6 * uHeadOn;
}
`;function N(t){t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vCityPos, vCityRel;`).replace("#include <project_vertex>",`#include <project_vertex>
  {
    vec4 cp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      cp = instanceMatrix * cp;
    #endif
    vCityPos = (modelMatrix * cp).xyz;
    vCityRel = vCityPos - cameraPosition;
  }`)}function v(t,e,o){t.onBeforeCompile=a=>{Object.assign(a.uniforms,d),N(a),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
${P}`),o(a)},t.customProgramCacheKey=()=>e,t.needsUpdate=!0}function L(t){t.userData.cityLook||(t.userData.cityLook=!0,v(t,"city-photo-5",e=>{e.fragmentShader=e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  {
    vec3 N = cityNormal();
    float up = smoothstep(0.55, 0.85, abs(N.y));
    diffuseColor.rgb = mix(diffuseColor.rgb, SNOW * (0.9 + 0.1 * cityNoise(vCityPos.xz * 0.8)), uSnow * up * 0.92);
    vec3 lit = diffuseColor.rgb;
    diffuseColor.rgb *= uPhotoLight;
    diffuseColor.rgb += lit * headLight(vCityPos, N);   // (the photo's own colours, in the headlights)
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
  }`)}))}function _(t,e=!1){t.userData.cityLook||(t.userData.cityLook=!0,v(t,e?"city-roof-5":"city-facade-5",o=>{o.fragmentShader=o.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  {
    vec3 N = cityNormal();
    diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, uSnow * smoothstep(0.55, 0.85, abs(N.y)) * 0.95);
  }`),o.fragmentShader=o.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * headLight(vCityPos, cityNormal());   // the player's headlights`),e||(o.fragmentShader=o.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  #ifdef USE_MAP
  if (uWinGlow > 0.001) {
    vec2 f = fract(vMapUv), id = floor(vMapUv) + floor(vCityPos.xz / 37.0) * 13.0;
    float px = max(fwidth(vMapUv.x), fwidth(vMapUv.y)), e = clamp(px * 1.5, 0.005, 0.15), near = smoothstep(0.3, 0.12, px);   // as on the photos: no speckles from afar
    float rect = smoothstep(0.273, 0.273 + e, f.x) * smoothstep(0.727, 0.727 - e, f.x) * smoothstep(0.32, 0.32 + e, f.y) * smoothstep(0.76, 0.76 - e, f.y);
    float glow = mix(uWin * 0.2, rect * step(cityHash(id), uWin), near);
    totalEmissiveRadiance += windowColor(near > 0.5 ? id : vec2(3.0)) * glow * 2.2 * uWinGlow;
  }
  #endif`))}))}function A(t,e=1,o="ground"){t.userData.cityLook||(t.userData.cityLook=!0,v(t,`city-${o}-2`,a=>{a.fragmentShader=a.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  {
    float n = cityNoise(vCityPos.xz * 0.35) * 0.6 + cityNoise(vCityPos.xz * 2.3) * 0.4;
    float cover = clamp(${e.toFixed(2)} + (n - 0.5) * 0.7, 0.0, 1.0);
    vec3 snow = ${e<.5?"mix(vec3(0.42, 0.4, 0.38), SNOW, smoothstep(0.35, 0.75, n))":"SNOW * (0.92 + 0.08 * n)"};
    diffuseColor.rgb = mix(diffuseColor.rgb, snow, uSnow * cover);
  }`)}))}const x=new Set;function B(t,e){x.add([t,e,t.color.clone()]),y()}let u=!1;function y(){for(const[t,e,o]of x)e?t.color.copy(o).lerp(new i.Color(14673646),u?.45:0):t.visible=!u}function M(t){const e=[[0,.3],[1,.2],[2,.11],[4,.06],[5.5,.12],[6.5,.28],[8,.2],[12,.08],[16,.12],[18,.32],[20,.5],[22,.48],[24,.3]];for(let o=1;o<e.length;o++)if(t<=e[o][0]){const[a,l]=e[o-1],[r,n]=e[o];return l+(n-l)*(t-a)/(r-a)}return .3}function k(){const e=new Float32Array(27e3);for(let n=0;n<9e3*3;n++)e[n]=Math.random();const o=new i.BufferGeometry;o.setAttribute("position",new i.BufferAttribute(e,3));const a={uTime:{value:0},uCam:{value:new i.Vector3},uBox:{value:70},uAlpha:{value:0},uScale:{value:600}},l=new i.ShaderMaterial({uniforms:a,transparent:!0,depthWrite:!1,vertexShader:`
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
      }`}),r=new i.Points(o,l);return r.frustumCulled=!1,r.name="snowfall",r.visible=!1,{pts:r,uniforms:a}}function W(){const e=new Float32Array(72e3),o=new Float32Array(12e3*2);for(let s=0;s<12e3;s++){const c=Math.random(),p=Math.random(),f=Math.random();e.set([c,p,f,c,p,f],s*6),o[s*2+1]=1}const a=new i.BufferGeometry;a.setAttribute("position",new i.BufferAttribute(e,3)),a.setAttribute("tail",new i.BufferAttribute(o,1));const l={uTime:{value:0},uCam:{value:new i.Vector3},uBox:{value:40},uAlpha:{value:0}},r=new i.ShaderMaterial({uniforms:l,transparent:!0,depthWrite:!1,vertexShader:`
      uniform float uTime, uBox; uniform vec3 uCam; attribute float tail;
      varying float vFade;
      void main() {
        vec3 vel = vec3(-1.6, -13.0 - position.x * 4.0, 0.6);
        vec3 p = position * uBox + vel * uTime;
        p = mod(p - uCam, uBox) - uBox * 0.5;
        p -= vel * 0.07 * tail;
        vec4 mv = viewMatrix * vec4(uCam + p, 1.0);
        gl_Position = projectionMatrix * mv;
        vFade = (1.0 - smoothstep(uBox * 0.25, uBox * 0.5, length(p))) * (0.55 + 0.45 * tail);
      }`,fragmentShader:`
      uniform float uAlpha; varying float vFade;
      void main() { gl_FragColor = vec4(0.8, 0.85, 0.92, uAlpha * vFade); }`}),n=new i.LineSegments(a,r);return n.frustumCulled=!1,n.name="rainfall",n.visible=!1,{lines:n,uniforms:l}}function H(t){const e=k(),o=W();t.add(e.pts,o.lines);let a=0;const l=new i.Color(.11,.12,.18),r=new i.Color(1,.78,.62),n=new i.Color(1,1,1);let s=0;return{objects:[e.pts,o.lines],get rain(){return a},get winter(){return u},setWinter(c){u=c,d.uSnow.value=c?1:0,y()},update(c,p,f,h,g,C){s+=c;const m=f?.day??1,b=f?.dusk??0;d.uPhotoLight.value.copy(l).lerp(n,m).lerp(r,b*.35*m),d.uWin.value=M(p),d.uWinGlow.value=Math.pow(1-m,1.5);const w=u?i.MathUtils.clamp((g-.35)/.3,0,1):0;e.pts.visible=w>.01,e.pts.visible&&(e.uniforms.uTime.value=s,h.getWorldPosition(e.uniforms.uCam.value),e.uniforms.uAlpha.value=w*(.35+.65*Math.max(m,.35)),e.uniforms.uScale.value=C.domElement.height*.7);const S=u?0:i.MathUtils.clamp((g-.68)/.12,0,1);a+=(S-a)*Math.min(1,c*.5),o.lines.visible=a>.02,o.lines.visible&&(o.uniforms.uTime.value=s,h.getWorldPosition(o.uniforms.uCam.value),o.uniforms.uAlpha.value=a*(.45+.4*Math.max(m,.3)))}}}export{d as U,H as createCityLook,_ as patchFacade,A as patchGround,L as patchPhoto,B as registerLeaves};
