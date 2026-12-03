import*as i from"three";const c={uWin:{value:0},uWinGlow:{value:0},uSnow:{value:0},uFall:{value:0},uSpring:{value:0},uPhotoLight:{value:new i.Color(1,1,1)},uFlood:{value:new i.Vector4(0,0,0,0)},uFlood2:{value:new i.Vector4(0,0,0,0)},uND:{value:new i.Vector4(0,0,1,0)},uNDSize:{value:new i.Vector4(0,0,0,0)},uHeadPos:{value:[new i.Vector3,new i.Vector3]},uHeadDir:{value:new i.Vector3(0,0,1)},uHeadOn:{value:0}},k=`
uniform float uWin, uWinGlow, uSnow, uFall, uSpring;
uniform vec3 uPhotoLight;
uniform vec4 uFlood, uFlood2, uND, uNDSize;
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
`;function L(t){t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vCityPos, vCityRel;`).replace("#include <project_vertex>",`#include <project_vertex>
  {
    vec4 cp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      cp = instanceMatrix * cp;
    #endif
    vCityPos = (modelMatrix * cp).xyz;
    vCityRel = vCityPos - cameraPosition;
  }`)}function h(t,e,o){t.onBeforeCompile=a=>{Object.assign(a.uniforms,c),L(a),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
${k}`),o(a)},t.customProgramCacheKey=()=>e,t.needsUpdate=!0}function D(t){t.userData.cityLook||(t.userData.cityLook=!0,h(t,"city-photo-12",e=>{e.fragmentShader=e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  {
    vec3 N = cityNormal();
    float up = smoothstep(0.55, 0.85, abs(N.y));
    diffuseColor.rgb = mix(diffuseColor.rgb, SNOW * (0.9 + 0.1 * cityNoise(vCityPos.xz * 0.8)), uSnow * up * 0.92);
    vec3 lit = diffuseColor.rgb;
    diffuseColor.rgb *= uPhotoLight;
    diffuseColor.rgb += lit * headLight(vCityPos, N);   // (the photo's own colours, in the headlights)
    // the floodlit landmark: at night its walls and dome in their own colours, brightest low down (the lamps at its
    // foot), a cool white; its dark openings warm, lit from inside
    float flood = uFlood.z > 0.0 ? smoothstep(uFlood.z, uFlood.z - 10.0, length(vCityPos.xz - uFlood.xy)) : 0.0;
    if (uFlood2.z > 0.0) flood = max(flood, smoothstep(uFlood2.z, uFlood2.z - 10.0, length(vCityPos.xz - uFlood2.xy)));
    if (flood > 0.0 && uWinGlow > 0.001) {
      float low = 1.0 - clamp((vCityPos.y - (uFlood.w - 150.0)) / 150.0, 0.0, 1.0);
      vec3 beam = vec3(0.82, 0.95, 1.0) * (0.6 + 0.45 * low);
      float lum = dot(lit, vec3(0.2126, 0.7152, 0.0722));
      float dark = 0.0;   // (judged on a blurred sample, in linear values: only the big dark openings, not the stone)
      #ifdef USE_MAP
        dark = smoothstep(0.04, 0.012, dot(texture2D(map, vMapUv, 3.0).rgb, vec3(0.2126, 0.7152, 0.0722))) * (1.0 - smoothstep(0.35, 0.6, abs(N.y))) * smoothstep(0.45, 0.7, low);   // (the portico, the arches at its foot)
      #endif
      vec3 stone = mix(lit, vec3(lum), 0.5);   // (the photo's beige, paler under the lamps)
      vec3 night = stone * beam + vec3(1.0, 0.55, 0.25) * dark * 0.4;
      diffuseColor.rgb = mix(diffuseColor.rgb, night, flood * uWinGlow);
    }
    // the Notre-Dame basilica: its stone floodlit from below, no windows
    if (uNDSize.x > 0.0 && uWinGlow > 0.001) {
      vec2 d = vCityPos.xz - uND.xy;
      float along = dot(d, uND.zw), across = abs(dot(d, vec2(-uND.w, uND.z))), h = vCityPos.y - uNDSize.z;
      float nd = smoothstep(-4.0, 0.0, along) * smoothstep(uNDSize.x + 4.0, uNDSize.x, along)
        * smoothstep(uNDSize.y + 4.0, uNDSize.y, across) * smoothstep(-3.0, 0.0, h);
      if (nd > 0.0) {
        // the photo's facade is in shade (dark overall): its stone evened out to one brightness (against a blurred
        // sample), the texture's detail kept
        vec3 L3 = vec3(0.2126, 0.7152, 0.0722);
        float lum = dot(lit, L3), wide = lum;
        #ifdef USE_MAP
          wide = dot(texture2D(map, vMapUv, 3.5).rgb, L3);   // (blurrier would bleed across the atlas' seams)
        #endif
        float up = smoothstep(0.55, 0.85, abs(N.y));
        // the facade and its towers (the first ~15 m) lit full; the nave's sides and the apse less; the roofs dim
        float fore = smoothstep(20.0, 10.0, along) * mix(0.8, 1.0, smoothstep(0.3, 0.7, dot(N.xz, -uND.zw)));
        float low = 1.0 - clamp(h / 72.0, 0.0, 1.0);
        vec3 beam = vec3(0.95, 0.86, 0.76) * (0.15 + 0.2 * low) * mix(0.6, 1.0, fore) * mix(1.0, 0.4, up);
        // (its contrast raised: the darker than its surroundings, the much darker - recesses, openings, the joints)
        float rel = lum / max(wide, 0.03);
        vec3 stone = clamp(mix(lit, vec3(lum), 0.4) / max(lum, 0.01) * pow(rel, 2.2) * 0.6, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, stone * beam, nd * uWinGlow);
        flood = max(flood, nd);   // (no window grid on it)
      }
    }
    if (uWinGlow > 0.001 && abs(N.y) < 0.35 && flood < 0.99) {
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
      diffuseColor.rgb += windowColor(near > 0.5 ? id : vec2(3.0)) * glow * 1.1 * uWinGlow * (1.0 - flood);
    }
  }`)}))}function W(t,e=!1){t.userData.cityLook||(t.userData.cityLook=!0,h(t,e?"city-roof-5":"city-facade-5",o=>{o.fragmentShader=o.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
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
  #endif`))}))}function B(t,e=1,o="ground"){t.userData.cityLook||(t.userData.cityLook=!0,h(t,`city-${o}-3`,a=>{a.fragmentShader=a.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  {
    float n = cityNoise(vCityPos.xz * 0.35) * 0.6 + cityNoise(vCityPos.xz * 2.3) * 0.4;
    float cover = clamp(${e.toFixed(2)} + (n - 0.5) * 0.7, 0.0, 1.0);
    vec3 snow = ${e<.5?"mix(vec3(0.42, 0.4, 0.38), SNOW, smoothstep(0.35, 0.75, n))":"SNOW * (0.92 + 0.08 * n)"};
    diffuseColor.rgb = mix(diffuseColor.rgb, snow, uSnow * cover);
    ${e>=.6?`
    // the fall: leaves fallen in drifts (thick on the lawns, a few along the sidewalks), the lawns a touch browner;
    // spring: the lawns a fresher green
    float lawn = ${e>=.9?"1.0":"0.0"};
    float drift = smoothstep(0.5, 0.75, cityNoise(vCityPos.xz * 0.9)) * smoothstep(0.45, 0.6, cityNoise(vCityPos.xz * 6.0 + 3.1));
    vec3 leaf = mix(vec3(0.72, 0.3, 0.07), vec3(0.86, 0.62, 0.14), cityNoise(vCityPos.xz * 3.7));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(1.04, 0.95, 0.78), uFall * lawn);
    diffuseColor.rgb = mix(diffuseColor.rgb, leaf, uFall * drift * (lawn > 0.5 ? 0.85 : 0.35));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.94, 1.1, 0.86), uSpring * lawn);`:""}
  }`)}))}const b=new Set;function _(t,e){const o={uLeafTint:{value:new i.Color(1,1,1)},uLeafAmt:{value:0}};e||(t.onBeforeCompile=a=>{Object.assign(a.uniforms,o),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 uLeafTint;
uniform float uLeafAmt;`).replace("#include <color_fragment>",`#include <color_fragment>
  { float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb = mix(diffuseColor.rgb, uLeafTint * (0.45 + 1.1 * l), uLeafAmt); }`)},t.customProgramCacheKey=()=>"leaves-season",t.needsUpdate=!0),b.add([t,e,t.color.clone(),o]),S()}let u="ete",m=!1;const C=[[.98,.45,.08],[.82,.16,.08],[.98,.72,.15],[.9,.32,.06],[.7,.12,.1]];function S(){let t=0;for(const[e,o,a,l]of b){if(o){e.color.copy(a).lerp(new i.Color(14673646),m?.45:0);continue}e.visible=!m;const n=t++;u==="automne"?(l.uLeafTint.value.setRGB(...C[n%C.length]),l.uLeafAmt.value=.92):u==="printemps"?n%3===1?(l.uLeafTint.value.setRGB(1,.55,.72),l.uLeafAmt.value=.8):n%5===3?(l.uLeafTint.value.setRGB(.96,.95,.9),l.uLeafAmt.value=.65):(l.uLeafTint.value.setRGB(.55,.82,.3),l.uLeafAmt.value=.35):l.uLeafAmt.value=0}}function F(t){const e=[[0,.3],[1,.2],[2,.11],[4,.06],[5.5,.12],[6.5,.28],[8,.2],[12,.08],[16,.12],[18,.32],[20,.5],[22,.48],[24,.3]];for(let o=1;o<e.length;o++)if(t<=e[o][0]){const[a,l]=e[o-1],[n,s]=e[o];return l+(s-l)*(t-a)/(n-a)}return .3}function M(){const e=new Float32Array(27e3);for(let s=0;s<9e3*3;s++)e[s]=Math.random();const o=new i.BufferGeometry;o.setAttribute("position",new i.BufferAttribute(e,3));const a={uTime:{value:0},uCam:{value:new i.Vector3},uBox:{value:70},uAlpha:{value:0},uScale:{value:600}},l=new i.ShaderMaterial({uniforms:a,transparent:!0,depthWrite:!1,vertexShader:`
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
      }`}),n=new i.Points(o,l);return n.frustumCulled=!1,n.name="snowfall",n.visible=!1,{pts:n,uniforms:a}}function A(){const e=new Float32Array(72e3),o=new Float32Array(12e3*2);for(let f=0;f<12e3;f++){const r=Math.random(),p=Math.random(),d=Math.random();e.set([r,p,d,r,p,d],f*6),o[f*2+1]=1}const a=new i.BufferGeometry;a.setAttribute("position",new i.BufferAttribute(e,3)),a.setAttribute("tail",new i.BufferAttribute(o,1));const l={uTime:{value:0},uCam:{value:new i.Vector3},uBox:{value:40},uAlpha:{value:0}},n=new i.ShaderMaterial({uniforms:l,transparent:!0,depthWrite:!1,vertexShader:`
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
      void main() { gl_FragColor = vec4(0.8, 0.85, 0.92, uAlpha * vFade); }`}),s=new i.LineSegments(a,n);return s.frustumCulled=!1,s.name="rainfall",s.visible=!1,{lines:s,uniforms:l}}function T(t){const e=M(),o=A();t.add(e.pts,o.lines);let a=0;const l=new i.Color(.25,.27,.37),n=new i.Color(1,.78,.62),s=new i.Color(1,1,1);let f=0;return{objects:[e.pts,o.lines],get rain(){return a},get winter(){return m},get season(){return u},setSeason(r){u=["printemps","ete","automne","hiver"].includes(r)?r:"ete",m=u==="hiver",c.uSnow.value=m?1:0,c.uFall.value=u==="automne"?1:0,c.uSpring.value=u==="printemps"?1:0,S()},setWinter(r){this.setSeason(r?"hiver":"ete")},update(r,p,d,g,w,N){f+=r;const v=d?.day??1,P=d?.dusk??0;c.uPhotoLight.value.copy(l).lerp(s,v).lerp(n,P*.35*v),c.uWin.value=F(p),c.uWinGlow.value=Math.pow(1-v,1.5);const x=m?i.MathUtils.clamp((w-.35)/.3,0,1):0;e.pts.visible=x>.01,e.pts.visible&&(e.uniforms.uTime.value=f,g.getWorldPosition(e.uniforms.uCam.value),e.uniforms.uAlpha.value=x*(.35+.65*Math.max(v,.35)),e.uniforms.uScale.value=N.domElement.height*.7);const y=u==="printemps"||u==="automne",z=m?0:i.MathUtils.clamp((w-(y?.62:.68))/(y?.18:.12),0,1);a+=(z-a)*Math.min(1,r*.5),o.lines.visible=a>.02,o.lines.visible&&(o.uniforms.uTime.value=f,g.getWorldPosition(o.uniforms.uCam.value),o.uniforms.uAlpha.value=a*(.45+.4*Math.max(v,.3)))}}}export{c as U,T as createCityLook,W as patchFacade,B as patchGround,D as patchPhoto,_ as registerLeaves};
