import*as i from"three";const u={uWin:{value:0},uWinGlow:{value:0},uSnow:{value:0},uFall:{value:0},uSpring:{value:0},uPhotoLight:{value:new i.Color(1,1,1)},uCobbles:{value:Object.assign(new i.DataTexture(new Uint8Array(4),1,1),{needsUpdate:!0})},uCobbleBox:{value:new i.Vector4(0,0,0,0)},uFlood:{value:new i.Vector4(0,0,0,0)},uFlood2:{value:new i.Vector4(0,0,0,0)},uND:{value:new i.Vector4(0,0,1,0)},uNDSize:{value:new i.Vector4(0,0,0,0)},uHeadPos:{value:[new i.Vector3,new i.Vector3]},uHeadDir:{value:new i.Vector3(0,0,1)},uHeadOn:{value:0},uChurch:{value:Array.from({length:8},()=>new i.Vector4)},uChurchSize:{value:Array.from({length:8},()=>new i.Vector2)}},M=`
uniform float uWin, uWinGlow, uSnow, uFall, uSpring;
uniform vec3 uPhotoLight;
uniform vec4 uFlood, uFlood2, uND, uNDSize;
uniform vec3 uHeadPos[2], uHeadDir;
uniform float uHeadOn;
uniform vec4 uChurch[8];
uniform vec2 uChurchSize[8];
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
// 1 inside a church's footprint (and a few metres around it: the photo models and OpenStreetMap don't quite agree)
float churchMask(vec2 p) {
  float m = 0.0;
  for (int i = 0; i < 8; i++) {
    vec2 s = uChurchSize[i];
    if (s.x <= 0.0) continue;
    vec4 c = uChurch[i];
    vec2 d = p - c.xy;
    float a = abs(dot(d, c.zw)), b = abs(dot(d, vec2(-c.w, c.z)));
    m = max(m, smoothstep(s.x + 4.0, s.x + 2.0, a) * smoothstep(s.y + 4.0, s.y + 2.0, b));
  }
  return m;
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
`;function _(t){t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vCityPos, vCityRel;`).replace("#include <project_vertex>",`#include <project_vertex>
  {
    vec4 cp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      cp = instanceMatrix * cp;
    #endif
    vCityPos = (modelMatrix * cp).xyz;
    vCityRel = vCityPos - cameraPosition;
  }`)}function y(t,o,a){t.onBeforeCompile=e=>{Object.assign(e.uniforms,u),_(e),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
${M}`),a(e)},t.customProgramCacheKey=()=>o,t.needsUpdate=!0}function j(t){t.userData.cityLook||(t.userData.cityLook=!0,y(t,"city-photo-17",o=>{o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aRun;
varying vec4 vRun;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vRun = aRun;`),o.fragmentShader=o.fragmentShader.replace("void main() {",`varying vec4 vRun;
void main() {`),o.fragmentShader=o.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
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
    if (uWinGlow > 0.001 && abs(N.y) < 0.35) flood = max(flood, churchMask(vCityPos.xz));   // (a church: no window grid)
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
      // no window across an edge: the whole window on its stretch of wall (vRun.xy: its ends along the grid's line taken
      // one way round, k and k + 8 face each other; vRun.zw: the wall's foot and top there), clear of the corners, of the
      // roof line and of the ground (none known: anywhere)
      if (vRun.y > vRun.x) {
        float s = mod(k + 16.0, 16.0) < 8.0 ? 1.0 : -1.0, c = floor(cell.x), r = floor(cell.y);
        float a = s * (c + 0.2) * 3.4, b = s * (c + 0.8) * 3.4;
        float sill = (r + 0.26) * 3.1 - 0.6, lintel = (r + 0.84) * 3.1 - 0.6;
        on *= step(vRun.x + 0.15, min(a, b)) * step(max(a, b), vRun.y - 0.15) * step(vRun.z + 0.3, sill) * step(lintel, vRun.w - 0.45);
      }
      // the real windows: dark in the photo, judged on a blurred sample (texel by texel it would sparkle)
      float glass = 0.7;
      #ifdef USE_MAP
        vec3 soft = texture2D(map, vMapUv, 3.0).rgb;
        glass = mix(0.45, 1.0, smoothstep(0.22, 0.08, dot(soft, vec3(0.2126, 0.7152, 0.0722))));
      #endif
      // too small to draw as rectangles, the windows go on reading as windows: each cell a lit or a dark dot (its glow
      // spread over the cell: the window's share of it); farther, blocks of 3 x 2 cells (a few rooms on a floor or
      // two); only past that, where even those would alias, a faint even glow. (The average glow smeared on every wall
      // read as a flat tan paint, unlit, from ~400 m out.)
      float near = smoothstep(0.3, 0.12, px), cells = smoothstep(0.85, 0.5, px), wash = smoothstep(1.6, 2.6, px);
      vec2 bid = floor(cell / vec2(3.0, 2.0)) + k * 31.0 + 7.0;
      float block = step(cityHash(bid), uWin * 0.85);
      float e2 = clamp(px * 1.2, 0.05, 0.42);
      float spot = smoothstep(0.2, 0.2 + e2, f.x) * smoothstep(0.8, 0.8 - e2, f.x) * smoothstep(0.26, 0.26 + e2, f.y) * smoothstep(0.84, 0.84 - e2, f.y);
      float dots = mix(mix(block * 0.28, on * min(1.0, spot * 1.7), cells), uWin * 0.1, wash);
      float glow = mix(dots, on * rect, near) * glass;
      diffuseColor.rgb += windowColor(near > 0.5 || cells > 0.5 ? id : wash < 0.5 ? bid : vec2(3.0)) * glow * 1.1 * uWinGlow * (1.0 - flood);
    }
  }`)}))}const W=`
varying float vSeed, vTop;
varying vec2 vSpan;   // the wall's two ends in its UVs (world.js facadeSeeds: aSpan)
// the wall's seed snapped back to its 1/4096 step (world.js facadeSeeds): interpolated over a long wall's triangle the
// varying drifts a little, and the hash below magnifies that into a different window size from one pixel to the next
float facadeSeed() { return floor(vSeed * 4096.0 + 0.5) / 4096.0; }
float fh(float k) { return fract(sin(facadeSeed() * 91.7 + k * 17.31) * 43758.5453); }
vec3 pick4(float r, vec3 a, vec3 b, vec3 c, vec3 d) { return r < 0.25 ? a : r < 0.5 ? b : r < 0.75 ? c : d; }
// the facade at uv (3 m units; px: uv per pixel): its colour; win: the glass (0..1); cell: the window's id
vec2 facadeF = vec2(0.5);   // where in its window cell the pixel is (facadeLook): the far windows' spots
vec3 facadeLook(vec2 uv, float px, out float win, out vec2 cell) {
  bool modern = FAMILY == 2;
  vec2 sc = vec2(3.0 / mix(2.5, 3.7, fh(1.0)), 3.0 / mix(2.9, 3.5, fh(2.0)));
  if (modern && fh(11.0) < 0.4) sc.x *= 1.6;   // (narrow modules: an office block)
  vec2 q = uv * sc, f = fract(q); cell = floor(q); facadeF = f;
  float storeys = vTop * sc.y, fromTop = storeys - q.y;
  vec3 wall, frame;
  float r = fh(3.0);
#if FAMILY == 0
  wall = r < 0.3 ? vec3(0.53, 0.24, 0.17) : r < 0.48 ? vec3(0.42, 0.2, 0.15) : r < 0.64 ? vec3(0.64, 0.35, 0.22)
    : r < 0.8 ? vec3(0.74, 0.62, 0.44) : r < 0.92 ? vec3(0.47, 0.31, 0.23) : vec3(0.82, 0.8, 0.76);
#elif FAMILY == 1
  wall = pick4(r, vec3(0.72, 0.67, 0.59), vec3(0.61, 0.59, 0.55), vec3(0.79, 0.75, 0.67), vec3(0.69, 0.56, 0.49));
#else
  wall = r < 0.3 ? vec3(0.75, 0.74, 0.71) : r < 0.5 ? vec3(0.87, 0.86, 0.83) : r < 0.68 ? vec3(0.37, 0.39, 0.41)
    : r < 0.85 ? vec3(0.8, 0.75, 0.65) : vec3(0.29, 0.4, 0.48);
#endif
  wall *= 0.9 + 0.2 * fh(4.0);
  float fr = fh(5.0);
  frame = fr < 0.35 ? vec3(0.9, 0.89, 0.85) : fr < 0.55 ? vec3(0.08, 0.08, 0.09) : fr < 0.68 ? vec3(0.12, 0.25, 0.17)
    : fr < 0.8 ? vec3(0.82, 0.74, 0.58) : fr < 0.9 ? vec3(0.32, 0.2, 0.13) : vec3(0.55, 0.57, 0.6);
#if FAMILY == 0
  // brick courses (7.5 cm) and the mortar between, faded out before they shimmer
  float rows = uv.y * 40.0, bx = uv.x * 13.3 + 0.5 * floor(rows);
  float mortar = max(smoothstep(0.12, 0.0, fract(rows)), smoothstep(0.06, 0.0, fract(bx)));
  wall *= 1.0 - 0.13 * mortar * smoothstep(0.012, 0.004, px) - 0.05 * cityHash(floor(vec2(bx, rows)));
#endif
  vec3 col = wall;
  // the window: its size (big panes on modern blocks), single or paired
  vec2 w = modern ? vec2(mix(0.62, 0.9, fh(6.0)), mix(0.6, 0.8, fh(7.0))) : vec2(mix(0.34, 0.58, fh(6.0)), mix(0.5, 0.66, fh(7.0)));
  float x0 = 0.5 - w.x * 0.5, x1 = 0.5 + w.x * 0.5, y0 = 0.24, y1 = y0 + w.y;
  bool shop = q.y < 1.0 && storeys > 1.8 && fh(8.0) < (FAMILY == 1 ? 0.15 : 0.4);
  if (shop) { x0 = 0.05; x1 = 0.95; y0 = 0.06; y1 = 0.8; }
  float e = clamp(px * sc.x * 1.5, 0.004, 0.2), fw = 0.035;   // (fw: the frame's width)
  float box = smoothstep(x0, x0 + e, f.x) * smoothstep(x1, x1 - e, f.x) * smoothstep(y0, y0 + e, f.y) * smoothstep(y1, y1 - e, f.y);
  float glass = smoothstep(x0 + fw, x0 + fw + e, f.x) * smoothstep(x1 - fw, x1 - fw - e, f.x) * smoothstep(y0 + fw, y0 + fw + e, f.y) * smoothstep(y1 - fw, y1 - fw - e, f.y);
  if (!shop && fh(9.0) < 0.55) glass *= smoothstep(0.012, 0.012 + e, abs(f.x - 0.5));   // paired: a mullion
  if (fromTop < 0.35 && !shop) { box = 0.0; glass = 0.0; }   // (no window cut by the roof line)
  if (vSpan.y > vSpan.x && (step(vSpan.x + 0.05, (cell.x + x0) / sc.x) * step((cell.x + x1) / sc.x, vSpan.y - 0.05)) < 0.5) { box = 0.0; glass = 0.0; }   // (nor by a corner)
#if FAMILY == 0
  // stone lintel and sill
  if (!shop && fh(10.0) < 0.65) {
    float lin = step(x0 - 0.04, f.x) * step(f.x, x1 + 0.04) * step(y1, f.y) * step(f.y, y1 + 0.07);
    float sill = step(x0 - 0.03, f.x) * step(f.x, x1 + 0.03) * step(y0 - 0.045, f.y) * step(f.y, y0);
    col = mix(col, vec3(0.8, 0.76, 0.68), max(lin, sill) * step(0.35, fromTop));
  }
#endif
  if (shop) {   // the sign over a shop
    float sgn = step(0.84, f.y) * step(f.y, 0.97);
    col = mix(col, pick4(fh(12.0), vec3(0.6, 0.08, 0.08), vec3(0.08, 0.2, 0.42), vec3(0.1, 0.1, 0.1), vec3(0.12, 0.35, 0.2)), sgn);
    frame = vec3(0.1);
  }
  vec3 glassCol = mix(vec3(0.1, 0.13, 0.17), vec3(0.24, 0.3, 0.36), smoothstep(y0, y1, f.y));
  col = mix(col, frame, box);
  col = mix(col, glassCol, glass);
#if FAMILY != 2
  // a cornice along the top, its shadow under it
  if (fh(13.0) < 0.75) {
    float cor = smoothstep(0.2, 0.19, fromTop) * step(0.0, fromTop);
    col = mix(col, fh(14.0) < 0.5 ? frame * 0.85 : wall * 0.7, cor);
    col *= 1.0 - 0.35 * smoothstep(0.26, 0.2, fromTop) * smoothstep(0.17, 0.2, fromTop);
  }
#endif
#if FAMILY == 0
  // the triplexes' balconies: an iron railing at each upper floor
  if (storeys > 2.2 && storeys < 4.6 && fh(15.0) < 0.6 && q.y > 0.9 && fromTop > 0.6) {
    float rail = step(f.y, 0.17);
    float bars = max(step(0.145, f.y), step(fract(uv.x * 21.0), 0.22)) * rail * smoothstep(0.03, 0.01, px * sc.x);
    col *= 1.0 - 0.25 * rail;   // the balcony's shade on the wall
    col = mix(col, vec3(0.06, 0.06, 0.07), max(bars, rail * step(0.145, f.y)));
  }
#endif
  // weathering: soft streaks down from the top
  col *= 0.94 + 0.08 * cityNoise(vec2(uv.x * 6.0, uv.y * 0.6 + facadeSeed() * 50.0));
  win = shop ? 0.0 : glass;
  // far off: the average (no shimmer)
  vec3 avg = mix(wall, glassCol, modern ? 0.45 : 0.22);
  return mix(col, avg, smoothstep(0.12, 0.35, px * sc.x));
}
`;function R(t,o=!1,a=0){t.userData.cityLook||(t.userData.cityLook=!0,y(t,o?"city-roof-8":`city-facade-11-${a}`,e=>{o||(e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute float aSeed, aTop;
attribute vec2 aSpan;
varying float vSeed, vTop;
varying vec2 vSpan;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vSeed = aSeed; vTop = aTop; vSpan = aSpan;`),e.fragmentShader=e.fragmentShader.replace("void main() {",`#define FAMILY ${a}
${W}
void main() {`));const n=o?"":`#ifdef USE_MAP
  { float px = max(fwidth(vMapUv.x), fwidth(vMapUv.y)); diffuseColor.rgb = facadeLook(vMapUv, px, facadeWin, facadeCell); }
  #endif`;e.fragmentShader=e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  float facadeWin = 0.0; vec2 facadeCell = vec2(0.0);
  ${n}
  {
    vec3 N = cityNormal();
    diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, uSnow * smoothstep(0.55, 0.85, abs(N.y)) * 0.95);
    // at night, as dark as the photo models beside them (uPhotoLight: white by day): lit by the moon, the sky and the
    // warm bounce off the ground, under the night's exposure, their pale walls came out twice as bright, a flat cream
    diffuseColor.rgb *= mix(vec3(1.0), uPhotoLight, 0.75);
  }`),e.fragmentShader=e.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * headLight(vCityPos, cityNormal());   // the player's headlights`),o||(e.fragmentShader=e.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  #ifdef USE_MAP
  if (uWinGlow > 0.001) {
    vec2 id = facadeCell + vec2(facadeSeed() * 517.0, facadeSeed() * 131.0);
    float px = max(fwidth(vMapUv.x), fwidth(vMapUv.y)), near = smoothstep(0.3, 0.12, px);   // as on the photos: no speckles from afar
    // farther: each window cell a lit or dark dot, then blocks of 3 x 2 cells, only at the end a faint even glow (as
    // on the photos: the average glow smeared on every wall read as a flat cream paint)
    float cells = smoothstep(0.85, 0.5, px), wash = smoothstep(1.6, 2.6, px), lit = step(cityHash(id), uWin);
    vec2 bid = floor(facadeCell / vec2(3.0, 2.0)) + vec2(facadeSeed() * 517.0 + 7.0, facadeSeed() * 131.0);
    float block = step(cityHash(bid), uWin * 0.85);
    float e2 = clamp(px * 1.2, 0.05, 0.42);
    float spot = smoothstep(0.2, 0.2 + e2, facadeF.x) * smoothstep(0.8, 0.8 - e2, facadeF.x) * smoothstep(0.25, 0.25 + e2, facadeF.y) * smoothstep(0.8, 0.8 - e2, facadeF.y);
    float dots = mix(mix(block * 0.2, lit * min(1.0, spot * 1.7) * 0.7, cells), uWin * 0.06, wash);
    float glow = mix(dots, facadeWin * lit, near) * (1.0 - churchMask(vCityPos.xz));
    totalEmissiveRadiance += windowColor(near > 0.5 || cells > 0.5 ? id : wash < 0.5 ? bid : vec2(3.0)) * glow * 2.2 * uWinGlow;
  }
  #endif`))}))}function U(t,o=1,a="ground",e=null,n=!1,l=!1){if(t.userData.cityLook)return;t.userData.cityLook=!0;const c=e?`vec3(${e.r.toFixed(4)}, ${e.g.toFixed(4)}, ${e.b.toFixed(4)})`:"";y(t,`city-${a}-3${e?"-cob5":""}${n?"-slab1":""}${l?"-shore2":""}`,s=>{s.fragmentShader=s.fragmentShader.replace("void main() {",`void main() {
  float groundSnow = 1.0, shoreWet = 0.0;`),l&&(s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aShore;
varying vec2 vShore;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vShore = aShore;`),s.fragmentShader=s.fragmentShader.replace("void main() {",`varying vec2 vShore;
void main() {`).replace("#include <map_fragment>",`#include <map_fragment>
  if (vShore.y < 30.0) {
    float h = vShore.x, dd = vShore.y;
    float nz = cityNoise(vCityPos.xz * 0.45) * 0.65 + cityNoise(vCityPos.xz * 2.7) * 0.35;
    // the strip: a few metres wide (wider where the noise says), up to ~1 m over the water; in spring (the thaw's high
    // water just gone down) wider, muddier, wet higher up
    float sp = 1.0 + 0.6 * uSpring;
    float band = (1.0 - smoothstep((1.0 + 4.5 * nz) * sp, (3.0 + 6.0 * nz) * sp, dd)) * (1.0 - smoothstep((0.35 + 0.6 * nz) * sp, (0.9 + 1.0 * nz) * sp, h));
    float g = cityNoise(vCityPos.xz * 1.9);
    vec3 earth = mix(vec3(0.13, 0.095, 0.06), vec3(0.24, 0.21, 0.165), smoothstep(0.35, 0.75, g));   // earth, gravel
    earth *= 0.8 + 0.4 * cityNoise(vCityPos.xz * 11.0);   // (pebbles)
    float wet = 1.0 - smoothstep(0.02, 0.18 + 0.25 * nz + 0.35 * uSpring, h);   // the last few cm over the water: soaked
    earth *= (1.0 - 0.45 * wet) * (1.0 - 0.15 * uSpring);
    float under = smoothstep(0.0, 0.12, -h);
    vec3 bed = mix(vec3(0.11, 0.095, 0.06), vec3(0.035, 0.045, 0.035), smoothstep(0.15, 1.8, -h)) * (0.85 + 0.3 * g);
    diffuseColor.rgb = mix(mix(diffuseColor.rgb, earth, max(band, wet)), bed, under * (1.0 - uSnow));
    shoreWet = max(wet, under) * (1.0 - uSnow);   // (in winter: frozen, snowed over)
    groundSnow = 1.0 - under * (1.0 - uSnow);   // (no leaves on the bed under the water; in winter snow over all, the shallows frozen)
  }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.32, shoreWet);`)),n&&(s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aSlab;
varying vec2 vSlab;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vSlab = aSlab;`),s.fragmentShader=s.fragmentShader.replace("void main() {",`varying vec2 vSlab;
void main() {`).replace("#include <map_fragment>",`#include <map_fragment>
  if (dot(vSlab, vSlab) > 0.25) {
    const float SLAB = 1.5;   // m between joints
    float s = dot(vCityPos.xz, normalize(vSlab)) / SLAB;
    float px = max(length(dFdx(vCityPos.xz)), length(dFdy(vCityPos.xz)));   // m a pixel
    float f = abs(fract(s + 0.5) - 0.5) * SLAB;   // m to the nearest joint
    float near = 1.0 - smoothstep(0.03, 0.06, px);
    float joint = (1.0 - smoothstep(0.008, 0.008 + px, f)) * near;
    float shade = fract(sin(floor(s) * 12.9898 + 4.1) * 43758.5453) - 0.5;
    diffuseColor.rgb *= (1.0 + shade * 0.07 * (1.0 - smoothstep(0.15, 0.4, px))) * (1.0 - 0.42 * joint);
  }`)),e&&(s.fragmentShader=s.fragmentShader.replace("void main() {",`uniform sampler2D uCobbles;
uniform vec4 uCobbleBox;
void main() {
  vec2 cobN = vec2(0.0);`).replace("#include <map_fragment>",`#include <map_fragment>
  if (uCobbleBox.z > 0.0) {
    vec2 cu = (vCityPos.xz - uCobbleBox.xy) * uCobbleBox.zw;
    if (cu.x > 0.0 && cu.y > 0.0 && cu.x < 1.0 && cu.y < 1.0) {
      vec4 cm = texture2D(uCobbles, cu);
      if (cm.r > 0.4) {   // (0.5: the street's edge; from 0.6 m outside it: a stone there may still have its middle in)
        // the direction snapped to 64 steps of the half turn (where two streets meet it blends across a texel: unsnapped,
        // the rows swung metres a pixel there, ~1 km from the origin, and the stones went to their flat far colour in a
        // band along the seam; snapped, a few crisp bands of rows); +90 and -90 degrees the same rows
        float a = mod(floor(atan(cm.b * 2.0 - 1.0, cm.g * 2.0 - 1.0) * 0.5 / 0.049087385 + 0.5) + 32.0, 64.0) * 0.049087385 - 1.5707963;
        vec2 al = vec2(cos(a), sin(a)), ac = vec2(-al.y, al.x);   // along the street, across it
        vec2 w = vec2(dot(vCityPos.xz, ac), dot(vCityPos.xz, al));   // m: across, along
        const vec2 S = vec2(0.24, 0.14);   // a stone and its joint: long across the street, in rows along it
        vec2 q = w / S;
        q.x += 0.5 * mod(floor(q.y), 2.0);   // (running bond)
        vec2 id = floor(q), e = (fract(q) - 0.5) * S;   // m from the stone's middle
        // on the street or not by the stone's middle (whole stones at the edge, not the mask's blur); far off, the mask's
        vec2 wc = vec2(id.x + 0.5 - 0.5 * mod(id.y, 2.0), id.y + 0.5) * S;
        float ks = step(0.5, texture2D(uCobbles, (wc.x * ac + wc.y * al - uCobbleBox.xy) * uCobbleBox.zw).r);
        float h1 = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), h2 = fract(sin(dot(id, vec2(39.347, 11.135))) * 24634.634);
        vec2 hs = S * 0.5 - vec2(0.012 + 0.012 * h2, 0.011 + 0.008 * h1);
        vec2 dq = abs(e) - (hs - 0.03);
        float d = length(max(dq, 0.0)) + min(max(dq.x, dq.y), 0.0) - 0.03;   // < 0 inside the stone
        vec2 g = max(dq, 0.0); g = (dot(g, g) > 1e-9 ? normalize(g) : vec2(0.0)) * sign(e);
        float px = max(length(dFdx(vCityPos.xz)), length(dFdy(vCityPos.xz)));   // m a pixel (not of w: it jumps where the direction steps)
        // fading off in two steps (else, from a few metres ahead along the street, a flat colour much like the asphalt):
        // the joints and bevels first (2-3 cm: they shimmer from 3 cm a pixel), each stone's own shade much further
        float stone = 1.0 - smoothstep(-px, px, d), farJ = smoothstep(0.03, 0.09, px), farS = smoothstep(0.14, 0.4, px);
        float k = mix(ks, smoothstep(0.45, 0.55, cm.r), farJ);
        vec3 rock = mix(vec3(0.2, 0.17, 0.14), vec3(0.33, 0.27, 0.21), h1) * (0.85 + 0.3 * cityNoise(vCityPos.xz * 7.0 + id * 0.37));
        vec3 col = mix(mix(vec3(0.075, 0.07, 0.065), rock, stone), rock * 0.8, farJ);   // (the joints' dark averaged in)
        col = mix(col, vec3(0.2, 0.165, 0.13), farS);
        diffuseColor.rgb = mix(diffuseColor.rgb, col * (diffuse / ${c}), k);
        vec2 b = g * stone * smoothstep(-0.04, 0.0, d) * (1.0 - farJ) * 0.9;   // the bevel: the top slopes down to the joint
        cobN = (b.x * ac + b.y * al) * k;
      }
    }
  }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
  normal = normalize(normal + (viewMatrix * vec4(cobN.x, 0.0, cobN.y, 0.0)).xyz);`));const m=e||n?"#include <color_fragment>":"#include <map_fragment>";s.fragmentShader=s.fragmentShader.replace(m,`${m}
  {
    float n = cityNoise(vCityPos.xz * 0.35) * 0.6 + cityNoise(vCityPos.xz * 2.3) * 0.4;
    float cover = clamp(${o.toFixed(2)} + (n - 0.5) * 0.7, 0.0, 1.0);
    vec3 snow = ${o<.5?"mix(vec3(0.42, 0.4, 0.38), SNOW, smoothstep(0.35, 0.75, n))":"SNOW * (0.92 + 0.08 * n)"};
    diffuseColor.rgb = mix(diffuseColor.rgb, snow, uSnow * cover * groundSnow);
    ${o>=.6?`
    // the fall: leaves fallen in drifts (thick on the lawns, a few along the sidewalks), the lawns a touch browner;
    // spring: the lawns a fresher green
    float lawn = ${o>=.9?"1.0":"0.0"};
    float drift = smoothstep(0.5, 0.75, cityNoise(vCityPos.xz * 0.9)) * smoothstep(0.45, 0.6, cityNoise(vCityPos.xz * 6.0 + 3.1));
    vec3 leaf = mix(vec3(0.72, 0.3, 0.07), vec3(0.86, 0.62, 0.14), cityNoise(vCityPos.xz * 3.7));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(1.04, 0.95, 0.78), uFall * lawn);
    diffuseColor.rgb = mix(diffuseColor.rgb, leaf, uFall * drift * groundSnow * (lawn > 0.5 ? 0.85 : 0.35));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.94, 1.1, 0.86), uSpring * lawn);`:""}
  }`)})}const k=new Set;function H(t,o){const a={uLeafTint:{value:new i.Color(1,1,1)},uLeafAmt:{value:0}};o||(t.onBeforeCompile=e=>{Object.assign(e.uniforms,a),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 uLeafTint;
uniform float uLeafAmt;`).replace("#include <color_fragment>",`#include <color_fragment>
  { float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb = mix(diffuseColor.rgb, uLeafTint * (0.45 + 1.1 * l), uLeafAmt); }`)},t.customProgramCacheKey=()=>"leaves-season",t.needsUpdate=!0),k.add([t,o,t.color.clone(),a]),N()}let h="ete",p=!1;const z=[[.98,.45,.08],[.82,.16,.08],[.98,.72,.15],[.9,.32,.06],[.7,.12,.1]];function N(){let t=0;for(const[o,a,e,n]of k){if(a){o.color.copy(e).lerp(new i.Color(14673646),p?.45:0);continue}o.visible=!p;const l=t++;h==="automne"?(n.uLeafTint.value.setRGB(...z[l%z.length]),n.uLeafAmt.value=.92):h==="printemps"?l%3===1?(n.uLeafTint.value.setRGB(1,.55,.72),n.uLeafAmt.value=.8):l%5===3?(n.uLeafTint.value.setRGB(.96,.95,.9),n.uLeafAmt.value=.65):(n.uLeafTint.value.setRGB(.55,.82,.3),n.uLeafAmt.value=.35):n.uLeafAmt.value=0}}function T(t){const o=[[0,.3],[1,.2],[2,.11],[4,.06],[5.5,.12],[6.5,.28],[8,.2],[12,.08],[16,.12],[18,.32],[20,.5],[22,.48],[24,.3]];for(let a=1;a<o.length;a++)if(t<=o[a][0]){const[e,n]=o[a-1],[l,c]=o[a];return n+(c-n)*(t-e)/(l-e)}return .3}function B(){const o=new Float32Array(27e3);for(let c=0;c<9e3*3;c++)o[c]=Math.random();const a=new i.BufferGeometry;a.setAttribute("position",new i.BufferAttribute(o,3));const e={uTime:{value:0},uCam:{value:new i.Vector3},uBox:{value:70},uAlpha:{value:0},uScale:{value:600}},n=new i.ShaderMaterial({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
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
      }`}),l=new i.Points(a,n);return l.frustumCulled=!1,l.name="snowfall",l.visible=!1,{pts:l,uniforms:e}}function D(){const o=new Float32Array(72e3),a=new Float32Array(12e3*2);for(let s=0;s<12e3;s++){const m=Math.random(),v=Math.random(),x=Math.random();o.set([m,v,x,m,v,x],s*6),a[s*2+1]=1}const e=new i.BufferGeometry;e.setAttribute("position",new i.BufferAttribute(o,3)),e.setAttribute("tail",new i.BufferAttribute(a,1));const n={uTime:{value:0},uCam:{value:new i.Vector3},uBox:{value:40},uAlpha:{value:0}},l=new i.ShaderMaterial({uniforms:n,transparent:!0,depthWrite:!1,vertexShader:`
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
      void main() { gl_FragColor = vec4(0.8, 0.85, 0.92, uAlpha * vFade); }`}),c=new i.LineSegments(e,l);return c.frustumCulled=!1,c.name="rainfall",c.visible=!1,{lines:c,uniforms:n}}function G(t){const o=B(),a=D();t.add(o.pts,a.lines);let e=0;const n=new i.Color(.25,.27,.37),l=new i.Color(1,.78,.62),c=new i.Color(1,1,1);let s=0,m=[],v=0;fetch("world/churches.json",{cache:"no-cache"}).then(r=>r.ok?r.json():[]).then(r=>{m=r,v=1}).catch(()=>{});const x=new i.Vector3;function P(){const r=m.map(f=>[(f[0]-x.x)**2+(f[1]-x.z)**2,f]).sort((f,d)=>f[0]-d[0]).slice(0,8);for(let f=0;f<8;f++){const d=r[f]?.[1];d?(u.uChurch.value[f].set(d[0],d[1],d[2],d[3]),u.uChurchSize.value[f].set(d[4],d[5])):u.uChurchSize.value[f].set(0,0)}}return{objects:[o.pts,a.lines],get rain(){return e},get winter(){return p},get season(){return h},setSeason(r){h=["printemps","ete","automne","hiver"].includes(r)?r:"ete",p=h==="hiver",u.uSnow.value=p?1:0,u.uFall.value=h==="automne"?1:0,u.uSpring.value=h==="printemps"?1:0,N()},setWinter(r){this.setSeason(r?"hiver":"ete")},update(r,f,d,g,b,F){s+=r;const w=d?.day??1,L=d?.dusk??0;u.uPhotoLight.value.copy(n).lerp(c,w).lerp(l,L*.35*w),u.uWin.value=T(f),u.uWinGlow.value=Math.pow(1-w,1.5),v+=r,v>.5&&m.length&&u.uWinGlow.value>.001&&(v=0,g.getWorldPosition(x),P());const S=p?i.MathUtils.clamp((b-.35)/.3,0,1):0;o.pts.visible=S>.01,o.pts.visible&&(o.uniforms.uTime.value=s,g.getWorldPosition(o.uniforms.uCam.value),o.uniforms.uAlpha.value=S*(.35+.65*Math.max(w,.35)),o.uniforms.uScale.value=F.domElement.height*.7);const C=h==="printemps"||h==="automne",A=p?0:i.MathUtils.clamp((b-(C?.62:.68))/(C?.18:.12),0,1);e+=(A-e)*Math.min(1,r*.5),a.lines.visible=e>.02,a.lines.visible&&(a.uniforms.uTime.value=s,g.getWorldPosition(a.uniforms.uCam.value),a.uniforms.uAlpha.value=e*(.45+.4*Math.max(w,.3)))}}}export{u as U,G as createCityLook,R as patchFacade,U as patchGround,j as patchPhoto,H as registerLeaves};
