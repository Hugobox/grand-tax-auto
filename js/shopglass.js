import*as o from"three";const c=.06;function a(t){const e=new o.PlaneGeometry(1.04,2.02).translate(0,1.16,c);return e.setAttribute("aShop",new o.InstancedBufferAttribute(new Float32Array(t*2),2)),e.setAttribute("aRoom",new o.InstancedBufferAttribute(new Float32Array(t*4),4)),e}function r(){const t=new o.MeshBasicMaterial({color:16777215});return t.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aShop;
attribute vec4 aRoom;
varying vec3 vLocal, vCamL;
varying vec2 vShop;
varying vec4 vRoom;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vLocal = position; vShop = aShop; vRoom = aRoom;
  {
    mat4 M = modelMatrix;
    #ifdef USE_INSTANCING
      M = modelMatrix * instanceMatrix;
    #endif
    vCamL = transpose(mat3(M)) * (cameraPosition - M[3].xyz);   // (turned and moved only: its inverse)
  }`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLocal, vCamL;
varying vec2 vShop;
varying vec4 vRoom;
float shopHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 bright(float r) { return 0.5 + 0.45 * cos(6.2832 * (r + vec3(0.0, 0.33, 0.67))); }
// each restaurant, each caf\xE9 its own style (from its seed): restaurant 0 classic (white cloths, warm paint), 1 bistro
// (checked cloths, bottle green, black chairs), 2 modern (bare dark wood, grey, concrete, globe lamps); caf\xE9 0
// industrial (brick, bare bulbs), 1 Scandinavian (white, pale wood, plants, white shades), 2 colourful (a painted
// wall, a mosaic floor); and its paint's own shade
float shopStyle(float seed) { return floor(fract(seed * 0.7319) * 3.0); }
vec3 shopPaint(int k, float seed) {
  float st = shopStyle(seed), h = fract(seed * 0.413);
  if (k == 2) return st < 0.5 ? mix(vec3(0.62, 0.38, 0.22), vec3(0.7, 0.55, 0.3), h) : st < 1.5 ? mix(vec3(0.12, 0.3, 0.2), vec3(0.45, 0.12, 0.1), step(0.6, h)) : mix(vec3(0.16, 0.17, 0.18), vec3(0.55, 0.36, 0.22), step(0.5, h));
  return st < 1.5 ? vec3(0.9, 0.89, 0.86) : bright(h) * 0.8 + 0.1;
}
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
  if (k == 7) {   // a caf\xE9: exposed brick on the sides; the back white tiles, the chalkboard menu, a shelf of mugs
    float st = shopStyle(seed - (back ? 0.0 : 3.0));
    if (!back && st > 0.5) {   // (the Scandinavian's white walls with shelves of plants; the colourful one's paint)
      vec3 c = shopPaint(7, seed - 3.0);
      if (st < 1.5 && abs(q.y - 1.6) < 0.02) return vec3(0.75, 0.6, 0.42);
      if (st < 1.5 && q.y > 1.62 && q.y < 1.9 && fract(q.x / 0.7) < 0.35) {
        float u = fract(q.x / 0.7) / 0.35;
        return q.y < 1.75 ? vec3(0.85, 0.8, 0.72) : vec3(0.2, 0.45, 0.2) * (0.7 + 0.6 * shopHash(floor(q * 30.0)));   // (a pot, its leaves)
      }
      if (st > 1.5 && q.y < 1.1) c = mix(c, vec3(0.95), 0.5);
      return c;
    }
    if (!back) {
      vec2 b = q / vec2(0.23, 0.075); b.x += 0.5 * mod(floor(b.y), 2.0);
      vec2 f = fract(b);
      if (f.x < 0.06 || f.y < 0.12) return vec3(0.62, 0.58, 0.52);   // (the mortar)
      return vec3(0.52, 0.25, 0.16) * (0.75 + 0.4 * shopHash(floor(b) + seed));
    }
    vec3 c = st > 1.5 ? shopPaint(7, seed) : vec3(0.88, 0.87, 0.83);
    vec2 t = fract(q / vec2(0.15, 0.075) + vec2(0.5 * mod(floor(q.y / 0.075), 2.0), 0.0));
    if (t.x < 0.05 || t.y < 0.1) c = vec3(0.7);
    float mx = 0.5 * (seed - 5.0) * 0.12;
    if (q.y > 1.62 && q.y < 2.42 && abs(q.x - mx) < 0.85) {   // the chalkboard
      if (q.y < 1.66 || q.y > 2.38 || abs(q.x - mx) > 0.81) return vec3(0.3, 0.18, 0.09);
      c = vec3(0.07, 0.09, 0.08);
      float row = floor((q.y - 1.7) / 0.09), x = (q.x - mx + 0.75) / 1.5;
      if (fract((q.y - 1.7) / 0.09) < 0.35 && x < 0.45 + 0.4 * shopHash(vec2(row, seed)) && fract(x * 23.0 + row) > 0.25) c = vec3(0.82, 0.82, 0.78);
      if (x > 0.78 && fract((q.y - 1.7) / 0.09) < 0.35 && fract(x * 31.0) > 0.4) c = vec3(0.9, 0.75, 0.4);   // (the prices)
      return c;
    }
    if (q.y > 1.38 && q.y < 1.42) return vec3(0.35, 0.21, 0.1);   // the shelf
    if (q.y > 1.42 && q.y < 1.52 && fract(q.x / 0.16) < 0.55) return mix(vec3(0.92), bright(shopHash(vec2(floor(q.x / 0.16), seed))), 0.3);   // its mugs
    return c;
  }
  if (k == 2) {   // a restaurant: dark wood below, its paint above with framed pictures, the counter, the menu board
    vec3 c = shopPaint(2, seed - (back ? 0.0 : 3.0));
    if (q.y < 1.0 && shopStyle(seed - (back ? 0.0 : 3.0)) < 1.5) c = vec3(0.26, 0.14, 0.07) * (0.85 + 0.15 * step(0.5, fract(q.x * 3.0)));   // (the wainscot)
    else if (abs(q.y - 1.0) < 0.03) c = vec3(0.36, 0.2, 0.1);
    if (!back) {
      float fx = fract(q.x / 1.9), fy = (q.y - 1.45) / 0.6;
      if (fy > 0.0 && fy < 1.0 && fx > 0.3 && fx < 0.7) {   // a picture in its frame
        if (fy < 0.07 || fy > 0.93 || fx < 0.33 || fx > 0.67) return vec3(0.12, 0.08, 0.04);
        return mix(vec3(0.25, 0.4, 0.3), vec3(0.85, 0.6, 0.35), smoothstep(0.3, 0.7, fy + 0.2 * sin(fx * 20.0 + seed))) * 0.8;
      }
    }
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
}
// the rows of furniture (restaurant k 2, caf\xE9 k 7): row i at zi m behind the glass, its tables every sp m along it
// (shifted by the row's own amount); xc the nearest table's middle to x
float shopRowX(float x, float zi, float seed, float sp) { float off = shopHash(vec2(zi, seed)) * sp; return (floor((x + off) / sp) + 0.5) * sp - off; }
// what's at q (x along, y up) on row i's plane: rgb and 1, or 0 (nothing: see on through). WL, WR the room's sides, H its height
vec4 shopProp(int k, vec2 q, float zi, float seed, float WL, float WR, float H) {
  bool cafe = k == 7;
  float st = shopStyle(seed), sp = cafe ? 1.35 : 1.6, xc = shopRowX(q.x, zi, seed, sp), dx = q.x - xc;
  // the lamp over the table: on its cord from the ceiling (a caf\xE9's bare bulbs, each its own height)
  float ly = cafe ? H - 0.55 - 0.45 * shopHash(vec2(xc, zi + seed)) : H - 0.85;
  if (abs(dx) < 0.007 && q.y > ly) return vec4(0.05, 0.05, 0.05, 1.0);
  if (cafe && st > 0.5 && st < 1.5) { if (q.y > ly && q.y < ly + 0.16 && abs(dx) < mix(0.17, 0.03, pow((q.y - ly) / 0.16, 0.5))) return vec4(q.y < ly + 0.02 ? vec3(2.2, 1.9, 1.5) : vec3(0.92), 1.0); }   // (a white shade)
  else if (cafe) { if (length(vec2(dx, q.y - ly + 0.04)) < 0.055) return vec4(2.4, 1.6, 0.7, 1.0); }
  else if (st > 1.5) { if (length(vec2(dx, q.y - ly + 0.1)) < 0.13) return vec4(1.9, 1.7, 1.4, 1.0); }   // (a globe)
  else if (q.y > ly && q.y < ly + 0.22 && abs(dx) < mix(0.18, 0.05, (q.y - ly) / 0.22)) return vec4(q.y < ly + 0.03 ? vec3(2.2, 1.6, 0.85) : vec3(0.2, 0.14, 0.07), 1.0);
  if (xc - (cafe ? 0.6 : 0.8) < -WL || xc + (cafe ? 0.6 : 0.8) > WR) return vec4(0.0);   // (no table against a wall)
  float hw = cafe ? 0.3 : 0.42, ty = cafe ? 0.74 : 0.76;
  vec3 top = cafe ? (st > 0.5 && st < 1.5 ? vec3(0.78, 0.64, 0.46) : vec3(0.9, 0.89, 0.86)) : st > 1.5 ? vec3(0.2, 0.11, 0.06) : vec3(0.93, 0.91, 0.85);
  vec3 leg = cafe ? (st > 0.5 && st < 1.5 ? vec3(0.7, 0.58, 0.42) : vec3(0.06)) : st > 0.5 ? vec3(0.05) : vec3(0.24, 0.13, 0.06);
  if (!cafe && st > 0.5 && st < 1.5) top = mix(vec3(0.85, 0.12, 0.1), vec3(0.95), mod(floor(dx / 0.07) + floor(q.y / 0.07), 2.0));   // (the bistro's checks)
  if (abs(dx) < hw && abs(q.y - ty) < 0.025) return vec4(top, 1.0);                                 // (the top)
  if (!cafe && st < 1.5 && abs(dx) < hw && q.y < ty && q.y > ty - 0.18 && abs(dx) > hw - 0.02) return vec4(top * 0.85, 1.0);   // (the cloth's hem)
  if (abs(dx) < 0.025 && q.y < ty) return vec4(leg, 1.0);                                           // (the pedestal)
  if (abs(dx) < 0.2 && q.y < 0.03) return vec4(leg, 1.0);
  // on it: a glass, a candle (a caf\xE9's cups)
  if (cafe) { if (abs(dx - 0.1) < 0.035 && q.y > ty && q.y < ty + 0.07) return vec4(0.95, 0.95, 0.93, 1.0); }
  else {
    if (abs(dx - 0.14) < 0.022 && q.y > ty && q.y < ty + 0.11) return vec4(0.75, 0.82, 0.88, 1.0);
    if (abs(dx + 0.12) < 0.016 && q.y > ty && q.y < ty + 0.06) return vec4(2.0, 1.4, 0.6, 1.0);
  }
  // the chairs either side: the seat, the back on the outer side, the legs (a caf\xE9's bistro chairs: thin, dark)
  float cx = abs(dx) - (cafe ? 0.48 : 0.6), cw = cafe ? 0.17 : 0.2;
  vec3 ch = cafe ? (st > 0.5 && st < 1.5 ? vec3(0.72, 0.6, 0.44) : st > 1.5 ? bright(fract(seed * 0.413) + 0.5) * 0.6 : vec3(0.05)) : st > 0.5 ? vec3(0.04) : vec3(0.2, 0.11, 0.05);
  if (abs(cx) < cw && abs(q.y - 0.46) < 0.022) return vec4(ch, 1.0);
  if (abs(cx - cw + 0.02) < (cafe ? 0.012 : 0.025) && q.y < (cafe ? 0.9 : 0.98)) return vec4(ch, 1.0);
  if (abs(cx + cw - 0.02) < (cafe ? 0.01 : 0.018) && q.y < 0.46) return vec4(ch, 1.0);
  return vec4(0.0);
}
// a caf\xE9's counter across the room, z behind the glass: its wooden front, the marble top, the espresso machine, the
// lit pastry case, the till
vec4 cafeCounter(vec2 q, float seed, float WL, float WR) {
  if (q.x < -WL + 0.5 || q.x > WR - 0.5) return vec4(0.0);
  if (q.y < 0.98) return vec4(vec3(0.38, 0.23, 0.12) * (0.8 + 0.2 * step(0.1, fract(q.x * 9.0))), 1.0);
  if (q.y < 1.04) return vec4(0.86, 0.85, 0.82, 1.0);
  float m0 = mix(-WL + 0.6, WR - 1.4, fract(seed * 0.37));   // (where along it the machine stands)
  if (q.x > m0 && q.x < m0 + 0.7 && q.y < 1.5) {
    if (q.y > 1.42) return vec4(0.85, 0.85, 0.85, 1.0);   // (the cups warming on top)
    if (q.y < 1.2 && q.y > 1.12 && fract((q.x - m0) / 0.23) > 0.4 && fract((q.x - m0) / 0.23) < 0.6) return vec4(0.1, 0.1, 0.1, 1.0);   // (the group heads)
    return vec4(vec3(0.72, 0.74, 0.77) * (0.8 + 0.3 * smoothstep(1.05, 1.45, q.y)), 1.0);
  }
  float c0 = m0 > 0.0 ? m0 - 1.15 : m0 + 0.95;
  if (q.x > c0 && q.x < c0 + 0.95 && q.y < 1.4) {   // the pastry case: its glass lit, the pastries in two rows
    if (q.y > 1.37 || abs(q.x - c0 - 0.475) > 0.45) return vec4(0.3, 0.3, 0.3, 1.0);
    float row = step(1.21, q.y), u = (q.x - c0) / 0.13 + row * 0.5, fy = fract((q.y - 1.06) / 0.155);
    if (fy < 0.55 && fract(u) > 0.15 && fract(u) < 0.85) return vec4(mix(vec3(0.85, 0.55, 0.25), bright(shopHash(vec2(floor(u), row + seed))), 0.35) * 1.3, 1.0);
    return vec4(1.25, 1.18, 1.0, 1.0);
  }
  if (q.x > c0 - 0.4 && q.x < c0 - 0.1 && q.y < 1.28) return vec4(0.12, 0.12, 0.13, 1.0);   // (the till)
  return vec4(0.0);
}`).replace("#include <color_fragment>",`#include <color_fragment>
  {
    // the room: measured in the building (poi.js roomDims), or the old box
    float WL = vRoom.z > 0.5 ? vRoom.x : 1.6, WR = vRoom.z > 0.5 ? vRoom.y : 1.6, D = vRoom.z > 0.5 ? vRoom.z : 5.5, H = vRoom.w > 0.5 ? vRoom.w : 2.75;
    const float Z0 = ${c.toFixed(3)};
    vec3 ro = vLocal, rd = normalize(vLocal - vCamL);
    int k = int(vShop.x + 0.5); float seed = vShop.y;
    bool rows = k == 2 || k == 7;
    vec3 col = vec3(0.04);
    if (rd.z < -1e-3) {
      float tz = (Z0 - D - ro.z) / rd.z;
      float tx = abs(rd.x) > 1e-4 ? ((rd.x > 0.0 ? WR : -WL) - ro.x) / rd.x : 1e9;
      float ty = abs(rd.y) > 1e-4 ? ((rd.y > 0.0 ? H : 0.0) - ro.y) / rd.y : 1e9;
      float t = min(tz, min(tx, ty));
      vec3 p = ro + rd * t;
      if (t == tz) col = shopWall(vec2(p.x, p.y), k, seed, true);
      else if (t == tx) col = shopWall(vec2(-p.z * sign(p.x) - 2.0, p.y), k, seed + 3.0, false) * 0.85;
      else if (rd.y < 0.0) {   // the floor
        vec2 f = floor(p.xz / 0.5);
        float sty = shopStyle(seed);
        col = k == 2 && sty > 1.5 ? vec3(0.3, 0.29, 0.28) * (0.9 + 0.1 * shopHash(floor(p.xz * 2.0)))   // (concrete)
          : k == 2 || k == 5 ? vec3(0.42, 0.27, 0.16) * (0.85 + 0.15 * shopHash(vec2(floor(p.x / 0.18), floor(p.z / 1.2))))
          : k == 7 && sty > 0.5 && sty < 1.5 ? vec3(0.78, 0.66, 0.5) * (0.88 + 0.12 * shopHash(vec2(floor(p.x / 0.2), floor(p.z / 1.4))))   // (pale wood)
          : k == 7 && sty > 1.5 ? bright(shopHash(floor(p.xz / 0.12) + seed)) * 0.35 + 0.45   // (mosaic)
          : k == 7 ? mix(vec3(0.82, 0.8, 0.75), vec3(0.12, 0.12, 0.13), step(0.5, fract((floor(p.x / 0.3) + floor(p.z / 0.3)) * 0.5)))
          : k == 3 ? vec3(0.09) : mix(vec3(0.74, 0.73, 0.69), vec3(0.62, 0.61, 0.58), mod(f.x + f.y, 2.0));
        if (rows) {   // (the pools of light under the lamps)
          float sp = k == 7 ? 1.35 : 1.6, z0 = k == 7 ? 1.3 : 1.4, st = k == 7 ? 1.3 : 1.25;
          float zz = Z0 - p.z, i = clamp(floor((zz - z0) / st + 0.5), 0.0, 7.0), zi = z0 + i * st;
          col *= 0.7 + 0.7 * smoothstep(1.1, 0.0, length(vec2(p.x - shopRowX(p.x, zi, seed, sp), zz - zi)));
        }
      } else if (rows) {   // a restaurant's, a caf\xE9's ceiling: dark, the cords going up into it
        float sty = shopStyle(seed);
        col = k == 7 ? (sty > 0.5 ? vec3(0.85, 0.84, 0.82) : vec3(0.16, 0.16, 0.17)) : sty > 1.5 ? vec3(0.2) : vec3(0.34, 0.22, 0.13);
      } else {   // the ceiling: light panels
        vec2 c = abs(fract(p.xz / vec2(1.2, 1.6)) - 0.5);
        col = c.x < 0.3 && c.y < 0.2 ? vec3(1.6, 1.55, 1.4) : vec3(0.7, 0.7, 0.68);
        if (k == 5) col *= 0.25;   // (a bar's dim ceiling)
      }
      // the furniture, row by row toward the back (the nearest in the way hides the rest); a caf\xE9's counter last
      if (rows) {
        float z0 = k == 7 ? 1.3 : 1.4, st = k == 7 ? 1.3 : 1.25, lim = D - (k == 7 ? 2.0 : 1.2);
        bool hit = false;
        for (int i = 0; i < 8; i++) {
          float zi = z0 + float(i) * st;
          if (zi > lim) break;
          float ti = (Z0 - zi - ro.z) / rd.z;
          if (ti >= t) break;
          vec3 pi = ro + rd * ti;
          if (pi.x < -WL || pi.x > WR || pi.y < 0.0 || pi.y > H) continue;
          vec4 f = shopProp(k, pi.xy, zi, seed, WL, WR, H);
          if (f.a > 0.5) { col = f.rgb; p = pi; hit = true; break; }
        }
        if (!hit && k == 7 && D > 2.6) {
          float ti = (Z0 - (D - 1.1) - ro.z) / rd.z;
          vec3 pi = ro + rd * ti;
          vec4 f = ti < t ? cafeCounter(pi.xy, seed, WL, WR) : vec4(0.0);
          if (f.a > 0.5) { col = f.rgb; p = pi; }
        }
      }
      col *= mix(1.0, 0.55, clamp((Z0 - p.z) / D, 0.0, 1.0));   // (darker toward the back)
      if (k == 2 || k == 5) col *= vec3(1.05, 0.92, 0.75);   // (a restaurant's, a bar's warm light)
      if (k == 7) col *= vec3(1.02, 0.95, 0.85);
    }
    float fres = 0.07 + 0.5 * pow(1.0 - abs(rd.z), 4.0);
    diffuseColor.rgb = mix(col * 0.72, vec3(0.58, 0.65, 0.72), fres);   // (the sky in the glass, at a slant)
  }`)},t.customProgramCacheKey=()=>"shop-glass-4",t}export{c as SHOP_GLASS_Z,a as shopGlassGeometry,r as shopGlassMaterial};
