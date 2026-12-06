import*as c from"three";const o=.06;function t(r){const e=new c.PlaneGeometry(1.04,2.02).translate(0,1.16,o);return e.setAttribute("aShop",new c.InstancedBufferAttribute(new Float32Array(r*2),2)),e}function a(){const r=new c.MeshBasicMaterial({color:16777215});return r.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aShop;
varying vec3 vLocal, vCamL;
varying vec2 vShop;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vLocal = position; vShop = aShop;
  {
    mat4 M = modelMatrix;
    #ifdef USE_INSTANCING
      M = modelMatrix * instanceMatrix;
    #endif
    vCamL = transpose(mat3(M)) * (cameraPosition - M[3].xyz);   // (turned and moved only: its inverse)
  }`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLocal, vCamL;
varying vec2 vShop;
float shopHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 bright(float r) { return 0.5 + 0.45 * cos(6.2832 * (r + vec3(0.0, 0.33, 0.67))); }
// goods on shelves along a wall (q: along it, up), on a wall of colour wall
vec3 shelves(vec2 q, int k, float seed, vec3 wall) {
  if (q.y > 2.05 || q.y < 0.12) return wall;
  float row = floor((q.y - 0.12) / 0.47), fy = fract((q.y - 0.12) / 0.47);
  if (fy < 0.07) return vec3(0.72, 0.72, 0.7);   // the shelf's board
  float w = k == 4 ? 0.11 : 0.15, u = q.x / w + row * 0.37, cell = floor(u), fx = fract(u);
  float r = shopHash(vec2(cell, row + seed * 13.0)), top = 0.5 + 0.42 * shopHash(vec2(cell * 1.7, row + seed));
  if (fy > top || fx < 0.08) return wall * 0.55;   // the gap over and between the boxes
  vec3 c = bright(r);
  if (k == 1) c = mix(vec3(0.85, 0.25, 0.12), vec3(0.35, 0.65, 0.2), step(0.5, r)) * (0.8 + 0.4 * fract(r * 7.0));   // produce
  if (k == 4) c = mix(vec3(0.94), c, 0.35 * step(0.4, r));   // white boxes, a few coloured
  return c * (0.85 + 0.3 * shopHash(vec2(cell, row * 3.1)));
}
vec3 shopWall(vec2 q, int k, float seed, bool back) {
  if (k == 5) {   // a bar: dark wood, the bottles lit along the back over the counter
    vec3 c = vec3(0.16, 0.08, 0.04) * (0.85 + 0.15 * step(0.5, fract(q.x * 1.5)));
    if (back && q.y < 1.1) return vec3(0.24, 0.12, 0.06);   // the counter
    if (back && q.y > 1.3 && q.y < 2.3) {
      float row = floor((q.y - 1.3) / 0.33), fy = fract((q.y - 1.3) / 0.33), u = q.x / 0.09, cell = floor(u);
      float r = shopHash(vec2(cell, row + seed)), top = 0.55 + 0.35 * shopHash(vec2(cell, row * 2.3));
      if (fy < 0.06) return vec3(0.5, 0.42, 0.3);
      if (fy < top && fract(u) > 0.2 && fract(u) < 0.8) return mix(vec3(0.75, 0.42, 0.1), vec3(0.2, 0.45, 0.2), step(0.6, r)) * (1.2 + 0.4 * r);
      return vec3(0.35, 0.22, 0.1);   // (the lit back of the shelves)
    }
    return c;
  }
  if (k == 2) {   // a restaurant: warm walls, a wooden counter, the menu board over it
    vec3 c = vec3(0.62, 0.38, 0.22);
    if (back && q.y < 1.05) c = vec3(0.36, 0.2, 0.11) * (0.9 + 0.1 * step(0.5, fract(q.x * 2.0)));
    if (back && q.y > 1.6 && q.y < 2.25 && abs(q.x) < 1.1) {
      c = vec3(0.07);
      vec2 g = vec2(fract(q.x * 4.0), fract(q.y * 7.0));
      if (g.x > 0.15 && g.x < 0.75 && g.y > 0.3 && g.y < 0.6) c = vec3(0.9, 0.85, 0.6);   // its lines of text
    }
    return c;
  }
  if (k == 3) {   // a gym: dark walls, a red band, the mirror along the back
    vec3 c = vec3(0.16, 0.16, 0.17);
    if (abs(q.y - 2.2) < 0.08) c = vec3(0.75, 0.1, 0.08);
    if (back && q.y > 0.3 && q.y < 2.05) c = vec3(0.55, 0.6, 0.64) * (0.8 + 0.2 * step(0.5, fract(q.x * 0.6)));
    if (q.y < 1.25 && fract(q.x / 1.3) < 0.45) c = mix(vec3(0.05), vec3(0.75, 0.1, 0.08), step(1.15, q.y));   // the machines along it
    return c;
  }
  vec3 wall = k == 4 ? vec3(0.9, 0.92, 0.9) : k == 1 ? vec3(0.86, 0.84, 0.76) : vec3(0.82, 0.8, 0.74);
  if (k == 0 && !back && q.x < -1.2) {   // a d\xE9panneur: the fridges along one side, bright behind their doors
    vec2 g = vec2(fract(q.x / 0.9), q.y);
    if (q.y > 0.1 && q.y < 2.1) return g.x < 0.06 ? vec3(0.5) : vec3(0.75, 0.88, 1.0) * (0.9 + 0.2 * shopHash(vec2(floor(q.x / 0.9), floor(q.y / 0.35))));
  }
  return shelves(q, k, seed, wall);
}`).replace("#include <color_fragment>",`#include <color_fragment>
  {
    const float W = 1.6, H = 2.75, D = 5.5, Z0 = ${o.toFixed(3)};
    vec3 ro = vLocal, rd = normalize(vLocal - vCamL);
    int k = int(vShop.x + 0.5); float seed = vShop.y;
    vec3 col = vec3(0.04);
    if (rd.z < -1e-3) {
      float tz = (Z0 - D - ro.z) / rd.z;
      float tx = abs(rd.x) > 1e-4 ? ((rd.x > 0.0 ? W : -W) - ro.x) / rd.x : 1e9;
      float ty = abs(rd.y) > 1e-4 ? ((rd.y > 0.0 ? H : 0.0) - ro.y) / rd.y : 1e9;
      float t = min(tz, min(tx, ty));
      vec3 p = ro + rd * t;
      if (t == tz) col = shopWall(vec2(p.x, p.y), k, seed, true);
      else if (t == tx) col = shopWall(vec2(-p.z * sign(p.x) - 2.0, p.y), k, seed + 3.0, false) * 0.85;
      else if (rd.y < 0.0) {   // the floor
        vec2 f = floor(p.xz / 0.5);
        col = k == 2 || k == 5 ? vec3(0.42, 0.27, 0.16) * (0.85 + 0.15 * shopHash(vec2(floor(p.x / 0.18), floor(p.z / 1.2))))
          : k == 3 ? vec3(0.09) : mix(vec3(0.74, 0.73, 0.69), vec3(0.62, 0.61, 0.58), mod(f.x + f.y, 2.0));
      } else {   // the ceiling: light panels
        vec2 c = abs(fract(p.xz / vec2(1.2, 1.6)) - 0.5);
        col = c.x < 0.3 && c.y < 0.2 ? vec3(1.6, 1.55, 1.4) : vec3(0.7, 0.7, 0.68);
        if (k == 5) col *= 0.25;   // (a bar's dim ceiling)
      }
      col *= mix(1.0, 0.55, clamp((Z0 - p.z) / D, 0.0, 1.0));   // (darker toward the back)
      if (k == 2 || k == 5) col *= vec3(1.05, 0.92, 0.75);   // (a restaurant's, a bar's warm light)
    }
    float fres = 0.07 + 0.5 * pow(1.0 - abs(rd.z), 4.0);
    diffuseColor.rgb = mix(col * 0.72, vec3(0.58, 0.65, 0.72), fres);   // (the sky in the glass, at a slant)
  }`)},r.customProgramCacheKey=()=>"shop-glass-3",r}export{o as SHOP_GLASS_Z,t as shopGlassGeometry,a as shopGlassMaterial};
