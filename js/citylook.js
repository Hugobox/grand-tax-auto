import*as t from"three";const x=64,g=256,V=new Uint16Array(x*x),U=Object.assign(new t.DataTexture(V,x,x,t.RedFormat,t.HalfFloatType),{magFilter:t.LinearFilter,minFilter:t.LinearFilter,needsUpdate:!0});let P=null;function re(a){P=a}const k=1024,F=128,O=new Float32Array(k*F*4),$=Object.assign(new t.DataTexture(O,k,F,t.RGBAFormat,t.FloatType),{magFilter:t.NearestFilter,minFilter:t.NearestFilter,needsUpdate:!0}),z=[],R=new Set,ne=()=>R;let H=!1;function ee(){H||(H=!0,new t.TextureLoader().load("img/party/dancers.webp",a=>{a.colorSpace=t.SRGBColorSpace,a.minFilter=t.LinearMipmapLinearFilter,a.generateMipmaps=!0,h.uDancers.value=a,h.uDancersOn.value=1},void 0,()=>{H=!1}))}function ce(a){if(!a)return null;z.sort((s,n)=>s[0]-n[0]);let e=0;for(const[s,n]of z){if(s-e>=a)break;e=Math.max(e,s+n)}if(e+a>k*F/2)return null;const i=[e,a];z.push(i);let o=0;const l=[];return{base:e,put(s,n,r,d,m,u,p,q=0,c=0){const f=(e+s)*8;O.set([n,r,d,m,u,p,q,c],f)},party(s,n,r,d=0){const m={x:s,y:n,z:r,kind:d};l.push(m),R.add(m),ee()},done(){$.needsUpdate=!0},hold(){o++},release(){if(--o>0)return;const s=z.indexOf(i);s>=0&&z.splice(s,1);for(const n of l)R.delete(n);l.length=0}}}const h={uWin:{value:0},uWinGlow:{value:0},uRooms:{value:1},uXmasTrees:{value:.12},uRoomTime:{value:0},uGroundTex:{value:U},uWinTab:{value:$},uRealWin:{value:1},uDancers:{value:new t.DataTexture(new Uint8Array(4),1,1)},uDancersOn:{value:0},uGroundBox:{value:new t.Vector4(0,0,0,0)},uSnow:{value:0},uFall:{value:0},uSpring:{value:0},uPhotoLight:{value:new t.Color(1,1,1)},uCobbles:{value:Object.assign(new t.DataTexture(new Uint8Array(4),1,1),{needsUpdate:!0})},uCobbleBox:{value:new t.Vector4(0,0,0,0)},uFlood:{value:new t.Vector4(0,0,0,0)},uFlood2:{value:new t.Vector4(0,0,0,0)},uND:{value:new t.Vector4(0,0,1,0)},uNDSize:{value:new t.Vector4(0,0,0,0)},uHeadPos:{value:[new t.Vector3,new t.Vector3]},uHeadDir:{value:new t.Vector3(0,0,1)},uHeadOn:{value:0},uChurch:{value:Array.from({length:8},()=>new t.Vector4)},uChurchSize:{value:Array.from({length:8},()=>new t.Vector2)}},oe=`
uniform float uWin, uWinGlow, uSnow, uFall, uSpring, uRoomTime, uRooms, uXmasTrees;
uniform sampler2D uGroundTex;
uniform vec4 uGroundBox;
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
// the room behind a lit window seen up close (interior mapping: no geometry, the view ray traced into a box behind the
// glass). o: the pixel on the glass in metres in its window cell (x along the wall, y up from the cell's floor, z 0);
// d: the view ray in the same frame, z into the building; cell: the cell's size (m); g: where in the glass (0..1);
// id: the window's hash; office: 0 a home, 1 an office; storey: 0 the street's level, 1 the next...; lamp: the
// window's light colour (windowColor).
// A home: painted walls, a wood or carpet floor, a ceiling lamp, a floor lamp or only the TV; a sofa or a table and
// chairs, a picture or a bookcase; curtains or a blind. An office: open plan, deep, ceiling panels, rows of desks with
// their screens, venetian blinds. At street level mostly drawn shut (only their glow). Now and then someone walking to
// and fro in the room, their shadow on the drawn curtains
vec3 roomPick6(float r, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e, vec3 f) { return r < 0.17 ? a : r < 0.33 ? b : r < 0.5 ? c : r < 0.67 ? d : r < 0.83 ? e : f; }
float roomLit(vec3 p, vec3 n, vec3 L) { vec3 l = L - p; float dd = dot(l, l); return max(dot(n, l * inversesqrt(dd)), 0.0) / (1.0 + dd * 0.12); }
float roomSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
// a person walking along the room, seen from the side: q (m, y up from the floor), the person at x, ph the stride's
// phase, soft the edge's width (m). 1 inside
float roomPerson(vec2 q, float x, float ph, float soft) {
  vec2 r = q - vec2(x, 0.025 * abs(cos(ph)));
  float sw = 0.2 * sin(ph);
  vec2 b = abs(r - vec2(0.0, 1.2)) - vec2(0.09, 0.26);
  float dd = min(length(r - vec2(0.0, 1.63)) - 0.11, length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - 0.07);
  dd = min(dd, min(roomSeg(r, vec2(0.0, 0.92), vec2(sw, 0.05)), roomSeg(r, vec2(0.0, 0.92), vec2(-sw, 0.05))) - 0.06);
  dd = min(dd, min(roomSeg(r, vec2(0.0, 1.42), vec2(-sw * 0.8, 0.96)), roomSeg(r, vec2(0.0, 1.42), vec2(sw * 0.8, 0.96))) - 0.04);
  return smoothstep(soft, -soft, dd);
}
// winter: a Christmas tree in some homes' windows, just behind the glass, its lights on from dusk whether the room is
// lit or not. 1 if this window has one
float roomTreeAt(vec2 id, float office, float storey) {
  return uSnow > 0.5 && office < 0.5 && storey < 3.5 && cityHash(id + 55.7) < uXmasTrees * (storey < 0.5 ? 0.8 : 1.2) ? 1.0 : 0.0;
}
// the tree along the ray (o, d, cell as roomLook's; pm: metres a pixel): rgb its colour where hit (a 1), lights its
// bulbs' and star's own light (glow around them too), tz the ray's distance to it. Three tiers in a pot, a bulb in
// most 13 cm cells of it, coloured or warm white, twinkling; by day the bulbs only beads
vec4 roomTree(vec3 o, vec3 d, vec2 cell, vec2 id, float pm, out vec3 lights, out float tz) {
  float h1 = cityHash(id + 61.3), h2 = cityHash(id + 67.9);
  float zt = 0.55 + 0.5 * h1, H = 1.85 + 0.45 * h2, cx = cell.x * 0.5 + (h1 - 0.5) * 0.6;
  tz = zt / max(d.z, 0.03);
  vec2 q = o.xy + d.xy * tz - vec2(cx, 0.0);
  float soft = max(pm, 0.008), ax = abs(q.x), on = smoothstep(0.05, 0.5, uWinGlow);
  float pot = smoothstep(soft, -soft, ax - (0.17 - 0.06 * q.y)) * step(q.y, 0.32) * step(0.0, q.y);
  float f = (q.y - 0.3) / (H - 0.3);
  float hw = (0.62 * (1.0 - f) + 0.06) * (0.72 + 0.28 * fract(f * 3.0));
  float leaf = step(0.0, f) * step(f, 1.0) * smoothstep(soft, -soft, ax - hw);
  vec2 sp = q - vec2(0.0, H + 0.03);
  float star = smoothstep(soft, -soft, length(sp) - 0.075 * (0.55 + 0.45 * cos(5.0 * atan(sp.y, sp.x) - 1.5708)));
  vec2 bc = floor(q / 0.13), bo = vec2(cityHash(bc + 2.3 + id), cityHash(bc + 4.7 + id)) - 0.5;
  vec2 bq = (bc + 0.5 + bo * 0.5) * 0.13;   // (the cell's bulb)
  float bf = (bq.y - 0.3) / (H - 0.3), bd = length(q - bq);
  float inB = step(cityHash(bc + id * 3.1), 0.62) * step(0.02, bf) * step(bf, 0.95) * step(abs(bq.x), (0.62 * (1.0 - bf) + 0.06) * 0.8);
  float r = max(0.02, soft * 1.2), core = smoothstep(r, r * 0.3, bd), halo = smoothstep(r * 3.0, 0.0, bd) * 0.4;
  vec3 bcol = h2 < 0.45 ? roomPick6(cityHash(bc + 9.1), vec3(1.0, 0.1, 0.05), vec3(0.1, 0.9, 0.2), vec3(0.15, 0.3, 1.0), vec3(1.0, 0.5, 0.05), vec3(1.0, 0.85, 0.2), vec3(0.9, 0.2, 0.8)) : vec3(1.0, 0.7, 0.35);
  float tw = 0.6 + 0.4 * sin(uRoomTime * (1.0 + 2.0 * cityHash(bc + 7.0)) + cityHash(bc + 1.1) * 30.0);
  lights = (bcol * (core + halo) * inB * tw * 2.6 + vec3(1.0, 0.85, 0.3) * star * 2.4) * on;
  vec3 alb = star > 0.5 ? vec3(0.9, 0.75, 0.2) : pot > 0.5 ? vec3(0.5, 0.12, 0.08) : vec3(0.06, 0.2, 0.08) * (0.75 + 0.5 * cityNoise(q * 14.0));
  alb = mix(alb, bcol * 0.7, core * inB * (1.0 - on));
  return vec4(alb, max(max(pot, leaf), star));
}
// the glow a window with a tree in a dark room gives off, seen from too far for its bulbs (its average)
vec3 roomTreeGlow(vec2 id) { return (cityHash(id + 67.9) < 0.45 ? vec3(0.75, 0.45, 0.4) : vec3(1.0, 0.68, 0.32)) * 0.22 * smoothstep(0.05, 0.5, uWinGlow); }
vec3 roomLook(vec3 o, vec3 d, vec2 cell, vec2 g, vec2 ws, float pm, float frames, vec2 id, float office, float storey, vec3 lamp) {
  float h1 = cityHash(id + 1.7), h2 = cityHash(id + 5.3), h3 = cityHash(id + 9.1), h4 = cityHash(id + 13.9), h5 = cityHash(id + 21.1), h6 = cityHash(id + 27.3), h7 = cityHash(id + 33.3), h8 = cityHash(id + 41.9), h9 = cityHash(id + 47.1);
  bool off = office > 0.5, tree = !off && roomTreeAt(id, office, storey) > 0.5;
  // the room's box (from the cell's floor; a slab's thickness under the ceiling): a home one or two cells wide, an office
  // open plan across several
  vec3 lo, hi;
  if (off) { lo = vec3(-2.0 * cell.x, 0.0, 0.0); hi = vec3(3.0 * cell.x, cell.y - 0.5, 8.0 + 7.0 * h1); }
  else { lo = vec3((h2 < 0.45 ? -cell.x : 0.0) + 0.1, 0.0, 0.0); hi = vec3((h6 < 0.35 ? 2.0 : 1.0) * cell.x - 0.1, cell.y - 0.3, 3.2 + 2.8 * h1); }
  float mx = 0.5 * (lo.x + hi.x);
  // the light: an office's ceiling panels (cool); a home's ceiling lamp, floor lamp in a corner, or only the TV
  // (flickering, blue)
  vec3 L = vec3(mx, hi.y - 0.3, 3.0); float k = 2.6;
  if (off) lamp = mix(lamp, vec3(0.92, 0.97, 1.0), 0.75);
  else if (h5 < 0.5) L = vec3(mx, hi.y - 0.4, hi.z * 0.5);
  else if (h5 < 0.85) { L = vec3(h3 < 0.5 ? hi.x - 0.45 : lo.x + 0.45, 1.45, hi.z - 0.5); k = 2.0; }
  else {
    L = vec3(mx + (h1 - 0.5), 0.75, hi.z - 0.35); k = 1.3;
    lamp = vec3(0.55, 0.7, 1.0) * (0.55 + 0.45 * cityNoise(vec2(uRoomTime * 4.0, h2 * 40.0)));
  }
  // the glass set back in the wall (12 cm): seen at an angle, the opening's side (the reveal) instead of the glass along
  // one edge; the room and the drapes from where the ray meets the glass. Then the window's frame on it (frames 1: the
  // photo models' made-up windows; the extruded buildings' draw their own): its edge, a mullion between two casements or
  // an office's bays, sometimes a transom (fading out under ~2 pixels: no shimmer)
  vec2 sh2 = d.xy / max(d.z, 0.05) * 0.12, gb = g * ws + sh2;
  if (gb.x < 0.0 || gb.y < 0.0 || gb.x > ws.x || gb.y > ws.y) return lamp * 0.05 * (gb.y > ws.y ? 0.6 : 1.0);
  o.xy += sh2; g = gb / ws;
  vec3 frameCol = vec3(0.0); float frame = 0.0;
  if (frames > 0.5) {
    float fe = min(min(gb.x, ws.x - gb.x), min(gb.y, ws.y - gb.y)) - 0.06;   // (the frame: 6 cm)
    if (off) { float b = ws.x / 3.0; fe = min(fe, abs(fract(gb.x / b + 0.5) - 0.5) * b - 0.025); }
    else {
      // (most a single pane; some two casements, a few of those with a transom)
      if (h6 > 0.65) fe = min(fe, abs(gb.x - ws.x * 0.5) - 0.035);
      if (h6 > 0.65 && h1 > 0.6) fe = min(fe, abs(gb.y - ws.y * 0.74) - 0.03);
    }
    frame = smoothstep(pm * 0.7, -pm * 0.7, fe) * smoothstep(0.08, 0.03, pm);
    frameCol = off ? vec3(0.22, 0.23, 0.25) : h4 < 0.65 ? vec3(0.85, 0.84, 0.8) : vec3(0.3, 0.2, 0.13);
  }
  // someone walking to and fro, deep in (an office: between the rows of desks), stopping at the ends
  bool who = h8 < (off ? 0.3 : 0.2);
  float zw = off ? 3.9 + 1.2 * h3 : hi.z * (0.68 + 0.12 * h2);
  float wx = mx + (off ? 2.5 * cell.x : max(0.4, 0.5 * (hi.x - lo.x) - 0.45)) * clamp(1.6 * sin(uRoomTime * (0.22 + 0.2 * h1) + h2 * 6.28), -1.0, 1.0);
  float ph = wx * 5.5;   // (the stride follows the steps: still when they stop)
  // in front, drapes, lit through from behind. At street level mostly drawn shut (curtains, sheers, a blind down, an
  // office's closed slats; sometimes a gap between the curtains); higher up, curtains drawn to the sides, a blind part
  // way down, an office's venetian blinds part way down
  vec3 dcol = vec3(0.0); float drape = 0.0;
  if (!tree && h9 < (storey < 0.5 ? 0.85 : storey < 1.5 ? 0.4 : 0.0)) {   // (the tree's: open, to show it)
    if (off) { drape = 1.0; dcol = vec3(0.75, 0.76, 0.76) * (fract(g.y * 26.0) < 0.75 ? 0.75 : 0.35); }
    else if (h3 < 0.55) { drape = step(h1 < 0.35 ? 0.02 + 0.05 * h2 : 0.0, abs(g.x - 0.5)); dcol = roomPick6(h4, vec3(0.9, 0.85, 0.7), vec3(0.75, 0.25, 0.2), vec3(0.85, 0.8, 0.75), vec3(0.35, 0.45, 0.6), vec3(0.95, 0.9, 0.85), vec3(0.6, 0.55, 0.35)) * (0.85 + 0.15 * sin(g.x * 70.0 + h2 * 9.0)); }
    else if (h3 < 0.8) { drape = 1.0; dcol = vec3(1.0, 0.97, 0.9) * (0.92 + 0.08 * sin(g.x * 110.0)); }
    else { drape = 1.0; dcol = vec3(0.92, 0.86, 0.72); }
  } else if (!off && h7 < 0.45) {
    float cw = 0.12 + 0.25 * h1;
    if (g.x < cw || g.x > 1.0 - cw) { drape = 1.0; dcol = roomPick6(h3, vec3(0.9, 0.85, 0.7), vec3(0.75, 0.25, 0.2), vec3(0.85, 0.8, 0.75), vec3(0.35, 0.45, 0.6), vec3(0.95, 0.9, 0.85), vec3(0.6, 0.55, 0.35)) * (0.85 + 0.15 * sin(g.x * 70.0 + h2 * 9.0)); }
  } else if (!off && h7 < 0.65 && g.y > 0.95 - 0.6 * h3) { drape = 1.0; dcol = vec3(0.92, 0.86, 0.72); }
  else if (off && h7 < 0.4 && g.y > 0.98 - 0.75 * h3 && fract(g.y * 26.0) < 0.62) { drape = 1.0; dcol = vec3(0.75, 0.76, 0.76) * 0.7; }
  if (drape > 0.5) {
    vec3 c = vec3(o.xy, 0.0) - L;
    float hot = 0.3 + 1.1 / (1.0 + dot(c, c) * 0.15);   // (brighter in front of the lamp)
    float sh = 0.0;   // the walker's shadow, cast by the lamp behind them onto the drape
    if (who && L.z > zw + 0.3) sh = roomPerson(o.xy + (L.xy - o.xy) * (zw / L.z), wx, ph, 0.03 + 0.1 * (1.0 - zw / L.z) * 4.0);
    return mix(dcol * lamp * 0.55 * hot * (1.0 - 0.6 * sh), frameCol * (0.1 + 0.15 * lamp), frame);
  }
  d.z = max(d.z, 0.03);
  if (abs(d.x) < 1e-4) d.x = 1e-4;
  if (abs(d.y) < 1e-4) d.y = 1e-4;
  vec3 tt = (mix(lo, hi, step(0.0, d)) - o) / d;
  float t = min(tt.x, min(tt.y, tt.z));
  vec3 p = o + d * t, n, alb;
  float face = tt.z <= t + 1e-4 ? 0.0 : tt.x <= t + 1e-4 ? 1.0 : d.y < 0.0 ? 2.0 : 3.0;   // back wall, side, floor, ceiling
  n = face == 0.0 ? vec3(0, 0, -1) : face == 1.0 ? vec3(-sign(d.x), 0, 0) : face == 2.0 ? vec3(0, 1, 0) : vec3(0, -1, 0);
  vec3 col, emit = vec3(0.0), own = vec3(0.0);
  vec3 clothes = roomPick6(h4, vec3(0.12, 0.14, 0.2), vec3(0.35, 0.1, 0.1), vec3(0.08), vec3(0.4, 0.38, 0.33), vec3(0.15, 0.25, 0.18), vec3(0.6, 0.58, 0.55));
  if (off) {
    vec3 wall = vec3(0.78, 0.78, 0.76) * (0.9 + 0.15 * h4);
    alb = face == 2.0 ? vec3(0.3, 0.32, 0.36) * (0.9 + 0.1 * cityHash(floor(p.xz / 0.5))) : face == 3.0 ? vec3(0.82) : wall;
    if (face == 0.0 && h4 > 0.6) alb = mix(alb, vec3(0.35, 0.45, 0.55), step(0.9, p.y) * step(p.y, 2.0) * step(0.5, fract(p.x / 6.0)));   // (a glass partition, a meeting room)
    // the light: the ceiling's panels, even; dimmer deep in
    float light = (face == 3.0 ? 0.55 : face == 2.0 ? 0.95 : 0.7 + 0.25 * p.y / hi.y) * (1.0 - 0.35 * p.z / hi.z);
    col = alb * light;
    if (face == 3.0) {
      vec2 q = fract(p.xz / 2.4);
      emit = vec3(1.6) * step(0.1, q.x) * step(q.x, 0.9) * step(0.35, q.y) * step(q.y, 0.65);
    }
    if (who) {
      float tw = zw / d.z;
      if (tw < t && roomPerson((o + d * tw).xy, wx, ph, 0.015) > 0.5) { col = clothes * 0.55; emit = vec3(0.0); t = tw; }
    }
    // rows of desks, their screens toward the window (some on), a chair's back here and there
    for (int r = 0; r < 2; r++) {
      float zc = 2.2 + 1.2 * h3 + float(r) * 3.4;
      float tc = zc / d.z;
      if (tc < t) {
        vec3 q = o + d * tc;
        float u = fract(q.x / 1.6), du = floor(q.x / 1.6);
        float on = step(0.45, cityHash(vec2(du, zc) + id.y));
        float scr = step(0.3, u) * step(u, 0.68) * step(0.86, q.y) * step(q.y, 1.22);
        float desk = step(q.y, 0.75) * step(0.04, u) * step(u, 0.96);
        float chair = step(0.12, abs(u - 0.5)) * step(abs(u - 0.5), 0.28) * step(q.y, 1.05) * step(0.45, q.y) * step(0.5, cityHash(vec2(du + 3.0, zc)));
        if (scr > 0.5) { col = on > 0.5 ? vec3(0.45, 0.62, 0.9) * 1.3 : vec3(0.05); emit = vec3(0.0); t = tc; break; }
        if (chair > 0.5) { col = vec3(0.06, 0.06, 0.07); emit = vec3(0.0); t = tc; break; }
        if (desk > 0.5) { col = (q.y > 0.71 ? vec3(0.75, 0.72, 0.66) : vec3(0.35, 0.36, 0.38)) * 0.75; emit = vec3(0.0); t = tc; break; }
      }
    }
  } else {
    vec3 wall = roomPick6(h4, vec3(0.86, 0.8, 0.68), vec3(0.9, 0.8, 0.52), vec3(0.6, 0.68, 0.53), vec3(0.6, 0.69, 0.78), vec3(0.8, 0.52, 0.4), vec3(0.88, 0.87, 0.84));
    if (face == 2.0) {   // the floor: wood planks or a carpet
      alb = h5 < 0.7 ? mix(vec3(0.42, 0.25, 0.13), vec3(0.62, 0.44, 0.27), h2) * (0.85 + 0.15 * cityHash(vec2(floor(p.x / 0.16), floor(p.z / 1.3 + fract(p.x * 3.1))))) : vec3(0.45, 0.38, 0.33);
      if (abs(p.x - mx) < 0.9 && p.z > 1.0 && p.z < hi.z - 0.8 && h6 > 0.5) alb = roomPick6(h1, vec3(0.6, 0.2, 0.15), vec3(0.2, 0.3, 0.5), vec3(0.7, 0.6, 0.45), vec3(0.3, 0.45, 0.3), vec3(0.5, 0.15, 0.25), vec3(0.75, 0.7, 0.6));   // (a rug)
    } else if (face == 3.0) alb = vec3(0.9, 0.89, 0.86);
    else {
      alb = face == 1.0 ? wall * 0.9 : wall;
      if (face == 0.0) {
        if (h6 < 0.55) {   // a picture
          float fx = abs(p.x - mx - (h3 - 0.5)), fy = abs(p.y - 1.65);
          if (fx < 0.42 && fy < 0.3) alb = fx > 0.37 || fy > 0.25 ? vec3(0.15, 0.1, 0.07) : roomPick6(h7, vec3(0.3, 0.45, 0.6), vec3(0.7, 0.5, 0.3), vec3(0.25, 0.4, 0.25), vec3(0.8, 0.75, 0.6), vec3(0.6, 0.25, 0.2), vec3(0.2, 0.2, 0.3));
        } else {   // a bookcase
          float bx = p.x - (h3 < 0.5 ? lo.x + 0.3 : hi.x - 1.5);
          if (bx > 0.0 && bx < 1.2 && p.y < 2.0) alb = fract(p.y / 0.38) < 0.08 || bx < 0.04 || bx > 1.16 ? vec3(0.32, 0.2, 0.12)
            : roomPick6(cityHash(vec2(floor(bx / 0.045), floor(p.y / 0.38))), vec3(0.6, 0.15, 0.12), vec3(0.15, 0.25, 0.45), vec3(0.8, 0.75, 0.6), vec3(0.2, 0.35, 0.2), vec3(0.1), vec3(0.7, 0.55, 0.2)) * (fract(p.y / 0.38) > 0.85 ? 0.3 : 1.0);
        }
      }
    }
    col = alb * (0.16 + k * roomLit(p, n, L));
    if (face == 3.0 && h5 < 0.5) emit = vec3(3.0) * smoothstep(0.24, 0.17, length(p.xz - L.xz));   // (the lamp)
    if (h5 >= 0.5 && h5 < 0.85) {   // (the floor lamp's shade, glowing)
      float ts = L.z / d.z;
      vec2 sp = o.xy + d.xy * ts - vec2(L.x, L.y + 0.1);
      if (ts < t && abs(sp.y) < 0.15 && abs(sp.x) < 0.19 - sp.y * 0.4) { col = vec3(1.25, 1.0, 0.72); emit = vec3(0.0); t = ts; }
      else if (ts < t && abs(sp.x) < 0.018 && sp.y < 0.0) { col = vec3(0.04); emit = vec3(0.0); t = ts; }
    }
    if (who) {   // (lit from the front when the lamp is between them and the window, else a dark shape)
      float tw = zw / d.z;
      if (tw < t) {
        vec3 q = o + d * tw;
        if (roomPerson(q.xy, wx, ph, 0.015) > 0.5) { col = clothes * (0.08 + k * 0.8 * roomLit(q, vec3(0, 0, -1), L)); emit = vec3(0.0); t = tw; }
      }
    }
    // a sofa (its back to the window) or a table and chairs, partway in
    if (h6 < 0.7) {
      float zc = hi.z * (0.42 + 0.2 * h3), tc = zc / d.z;
      if (tc < t) {
        vec3 q = o + d * tc;
        float a = abs(q.x - mx - (h2 - 0.5) * 0.6), hit = 0.0;
        if (h6 < 0.42) hit = step(a, 1.0) * step(q.y, a > 0.82 ? 0.62 : 0.86);
        else hit = max(step(a, 0.7) * step(0.71, q.y) * step(q.y, 0.77) + step(abs(a - 0.64), 0.03) * step(q.y, 0.71),
          step(abs(a - 0.98), 0.2) * step(q.y, 0.95) * step(0.48, q.y) + step(abs(abs(a - 0.98) - 0.17), 0.025) * step(q.y, 0.48));
        if (hit > 0.5) {
          vec3 fab = h6 < 0.42 ? roomPick6(h7, vec3(0.35, 0.3, 0.28), vec3(0.5, 0.18, 0.15), vec3(0.2, 0.28, 0.4), vec3(0.55, 0.5, 0.42), vec3(0.25, 0.35, 0.25), vec3(0.15)) : vec3(0.36, 0.22, 0.12);
          col = fab * (0.1 + k * 0.6 * roomLit(q, vec3(0, 1, 0), L) + 0.4 * k * roomLit(q, vec3(0, 0, -1), L)); emit = vec3(0.0);
        }
      }
    }
    if (tree) {   // the Christmas tree, in front of all that
      float tz; vec3 tl;
      vec4 tr = roomTree(o, d, cell, id, pm, tl, tz);
      if (tz < t) {
        if (tr.a > 0.5) { vec3 q = o + d * tz; col = tr.rgb * (0.1 + k * 0.7 * roomLit(q, vec3(0, 0, -1), L)); emit = vec3(0.0); }
        own = tl;
      }
    }
  }
  return mix(col * lamp + emit * lamp + own, frameCol * (0.1 + 0.15 * lamp), frame);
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
// the ground's height under p, near the camera; far below (-1e4) where unknown
float cityGround(vec2 p) {
  vec2 uv = (p - uGroundBox.xy) * uGroundBox.z;
  if (uGroundBox.w < 0.5 || uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return -1e4;
  return texture2D(uGroundTex, uv).r;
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
`;function te(a){a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vCityPos, vCityRel;`).replace("#include <project_vertex>",`#include <project_vertex>
  {
    vec4 cp = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      cp = instanceMatrix * cp;
    #endif
    vCityPos = (modelMatrix * cp).xyz;
    vCityRel = vCityPos - cameraPosition;
  }`)}function N(a,e,i){a.onBeforeCompile=o=>{Object.assign(o.uniforms,h),te(o),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
${oe}`),i(o)},a.customProgramCacheKey=()=>e,a.needsUpdate=!0}function fe(a){a.userData.cityLook||(a.userData.cityLook=!0,N(a,"city-photo-29",e=>{e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aRun;
varying vec4 vRun;
attribute vec2 aWin;
varying vec2 vWin;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vRun = aRun; vWin = aWin;`),e.fragmentShader=e.fragmentShader.replace("void main() {",`varying vec4 vRun;
varying vec2 vWin;
uniform highp sampler2D uWinTab;
uniform float uRealWin;
uniform sampler2D uDancers;
uniform float uDancersOn;
vec4 winTexel(int i, int c) { int t = i * 2 + c; return texelFetch(uWinTab, ivec2(t % ${k}, t / ${k}), 0); }
// the real window under (u along the wall's line, y), within e metres of its edge: its index (r: u0, u1, y0, y1; x:
// columns, rows of panes), or -1. The wall's windows sorted by u0, none wider than 4.6 m: a binary search for the
// first that could reach u, then the few from there (one per storey, a column or two)
int winFind(vec2 w, float u, float y, float e, out vec4 r, out vec4 x) {
  int s = int(w.x + 0.5), n = int(mod(w.y + 0.5, 1000.0)), lo = 0, hi = n;   // (the thousands: its doors)
  for (int it = 0; it < 10; it++) {
    if (lo >= hi) break;
    int mid = (lo + hi) / 2;
    if (winTexel(s + mid, 0).x < u - 4.6) lo = mid + 1; else hi = mid;
  }
  for (int j = 0; j < 32; j++) {
    int i = lo + j;
    if (i >= n) break;
    vec4 t = winTexel(s + i, 0);
    if (t.x > u + e) break;
    if (u <= t.y + e && y >= t.z - e && y <= t.w + e) { r = t; x = winTexel(s + i, 1); return s + i; }
  }
  return -1;
}
// the doors found at the wall's foot (in the table after its windows, w.y's thousands of them; world.js): each in its
// own materials in place of the photo (painted or varnished wood, its frame, one or two leaves, a glazed upper lite,
// panels, a knob up close; a garage's painted steel sections); at night a lamp over each (most on), its warm light on the wall around, and the
// door's glass lit when the house is. u: along the wall's line, sg: its side (as the windows'), lit: the photo's own
// colour, L: the hour's light
void doorLook(vec2 w, float u, float sg, float y, float e, vec3 lit, vec3 L, inout vec3 col) {
  int nd = int(floor((w.y + 0.5) / 1000.0));
  if (nd == 0) return;
  int s = int(w.x + 0.5) + int(mod(w.y + 0.5, 1000.0));
  float a = 0.5 * e, fine = smoothstep(0.08, 0.03, e);
  vec3 warm = vec3(1.0, 0.7, 0.4);
  for (int j = 0; j < 8; j++) {
    if (j >= nd) break;
    vec4 D = winTexel(s + j, 0);
    float dw = D.y - D.x, dh = D.w - D.z;
    float lx = sg > 0.0 ? u - D.x : D.y - u, ly = y - D.z;   // (across the door seen from outside, up)
    if (lx < -2.6 || lx > dw + 2.6 || ly < -0.6 || ly > dh + 1.6) continue;
    float garage = winTexel(s + j, 1).w > 1.5 ? 1.0 : 0.0;
    vec2 id = floor(vec2(D.x, D.z) * 10.0) * 0.0173;
    float rect = smoothstep(-a, a, lx) * smoothstep(-a, a, dw - lx) * smoothstep(-a, a, ly) * smoothstep(-a, a, dh - ly);
    // a door's leaves: one (its knob on either side) or two (over 1.45 m: the knobs by the middle); qx across a leaf,
    // its knob's edge at lw
    float two = dw > 1.45 ? 1.0 : 0.0, lw = two > 0.5 ? dw * 0.5 : dw;
    float qx = two > 0.5 ? min(lx, dw - lx) : (cityHash(id + 1.3) < 0.5 ? lx : dw - lx);
    // an opening found over 2.55 m tall (the dark goes on up: the glass over the door): the leaves 2.2 m, a glazed
    // transom over them (its glass from 6 cm over the leaves to 6 cm under the lintel)
    float lh = garage < 0.5 && dh > 2.55 ? 2.2 : dh;
    float li = 0.13, l0 = lh * 0.58, l1 = lh - 0.2;   // (the lite: its inset, bottom, top)
    float lite = (1.0 - garage) * smoothstep(-a, a, qx - li) * smoothstep(-a, a, lw - li - qx) * smoothstep(-a, a, ly - l0) * smoothstep(-a, a, l1 - ly);
    float tran = lh < dh ? smoothstep(-a, a, lx - 0.08) * smoothstep(-a, a, dw - 0.08 - lx) * smoothstep(-a, a, ly - lh - 0.06) * smoothstep(-a, a, dh - 0.06 - ly) : 0.0;
    lite = max(lite, tran);
    // the door in its own materials, not the photo's (its blur of the building): at any distance its colour, up close
    // its details; set back in its frame (the lintel's shadow on its top, the jambs' on one side)
    vec3 albedo = lit;   // (what the lamp lights: the wall's photo, the door's own)
    if (rect > 0.001) {
      float hc = cityHash(id + 4.7), hd = cityHash(id + 8.2);
      vec3 d;
      if (garage > 0.5) {   // sectional panels (53 cm) of painted steel: white, grey, beige, brown
        vec3 steel = hc < 0.4 ? vec3(0.86, 0.86, 0.84) : hc < 0.65 ? vec3(0.55, 0.56, 0.57) : hc < 0.85 ? vec3(0.78, 0.72, 0.6) : vec3(0.36, 0.27, 0.2);
        float jd = (0.5 - abs(fract(ly / 0.53) - 0.5)) * 0.53;
        float ridge = smoothstep(0.015 + a, 0.015 - a, jd) * fine;
        d = steel * (1.0 - 0.35 * ridge + 0.04 * sin(lx * 40.0) * fine);
      } else {   // painted wood (green, burgundy, navy, black, white) or varnished wood
        vec3 paint = hc < 0.18 ? vec3(0.12, 0.26, 0.16) : hc < 0.34 ? vec3(0.38, 0.08, 0.09) : hc < 0.5 ? vec3(0.1, 0.14, 0.27)
          : hc < 0.64 ? vec3(0.06, 0.06, 0.06) : hc < 0.8 ? vec3(0.85, 0.84, 0.8) : vec3(0.5, 0.33, 0.2) * (0.93 + 0.07 * sin(lx * 70.0 + sin(ly * 2.3) * 5.0));   // (its grain, along the leaf)
        float pd = min(min(qx - li, lw - li - qx), min(ly - 0.22, lh * 0.5 - ly));   // (the lower panel's groove)
        float groove = smoothstep(0.012 + a, 0.012 - a, abs(pd)) * fine;
        float seam = two * step(ly, lh) * smoothstep(0.01 + a, 0.01 - a, abs(lx - dw * 0.5)) * fine;
        float knob = smoothstep(0.032 + a, 0.032 - a, length(vec2(qx - (lw - 0.08), ly - 1.0))) * fine;
        float gy = ly > lh ? 0.8 : clamp((ly - l0) / max(l1 - l0, 0.1), 0.0, 1.0);
        vec3 glass = mix(vec3(0.05, 0.06, 0.07), vec3(0.4, 0.48, 0.58), 0.25 + 0.35 * gy);
        d = paint * (1.0 - 0.4 * groove);
        d = mix(d, glass, lite * mix(0.6, 1.0, fine));
        d = mix(d, hd < 0.5 ? vec3(0.78, 0.62, 0.3) : vec3(0.7, 0.7, 0.72), knob);
        d *= 1.0 - 0.7 * seam;
      }
      float set = smoothstep(0.12, 0.0, dh - ly) * 0.45 + smoothstep(0.07, 0.0, sg > 0.0 ? lx : dw - lx) * 0.25;
      d *= 1.0 - set * fine;
      // the frame (8 cm): white, or dark against a white door
      float frame = smoothstep(a * 1.4, -a * 1.4, min(min(min(lx, dw - lx), dh - ly), lh < dh ? abs(ly - lh) - 0.02 : 1.0) - 0.06) * fine;
      frame = max(frame, (lh < dh ? step(lh, ly) : 0.0) * (1.0 - tran) * fine);   // (round the transom's glass)
      d = mix(d, hd < 0.7 ? vec3(0.88, 0.87, 0.84) : vec3(0.18, 0.17, 0.16), frame);
      d = pow(d, vec3(2.2));   // (the colours above as seen: sRGB, to the shader's linear)
      col = mix(col, d * L, rect);
      albedo = mix(lit, d, rect);
    }
    if (uWinGlow > 0.001) {
      // the lamp over the door (four in five on, all night) and its light on the wall, longer downward
      float on = step(cityHash(id + 7.1), 0.8);
      vec2 dl = vec2(lx, ly) - vec2(dw * 0.5, dh + 0.3);
      vec2 q = vec2(dl.x / (garage > 0.5 ? 1.8 : 1.2), dl.y / (dl.y < 0.0 ? 1.9 : 0.5));
      float pool = exp(-dot(q, q) * 1.6) * on;
      float rb = max(0.06, e * 1.2);   // (a pixel at least, dimmer: seen from afar)
      float bulb = smoothstep(rb, rb * 0.3, length(dl)) * on * clamp(0.1 / rb, 0.35, 1.0);
      col += (albedo * warm * pool * 1.1 + vec3(1.0, 0.82, 0.6) * bulb * 1.8) * uWinGlow;
      // its glass lit when the house is (the far: a share of it)
      float home = step(cityHash(id + 3.9), uWin);
      col += warm * 0.55 * home * mix(lite, 0.12 * (1.0 - garage), smoothstep(0.1, 0.3, e)) * rect * uWinGlow;
    }
  }
}
// a party (one window in ~25 on the walls with real windows found, at night), of five kinds (world.js draws it, the
// same each night; venues.js plays its music near, at its tempo): 0 a dance party (dark, coloured lights changing
// with the beat, a mirror ball's dots), 1 a rave (strobe, green lasers fanning over the back wall, everyone jumping),
// 2 a birthday (warm lamp light, balloons, bunting, people in colours swaying), 3 a salsa night (red light, a string
// of bulbs, couples turning), 4 karaoke (blue TV light, the lyrics lighting up on the screen, one singing, mic in
// hand). Four people at different depths. o, d, cell as roomLook's
float partyBps(float kind) { return kind < 0.5 ? 2.07 : kind < 1.5 ? 2.33 : kind < 2.5 ? 1.8 : kind < 3.5 ? 1.6 : 1.53; }
// one of the crowd, from the atlas (lab/dancers.html, img/party/dancers.webp: Polyfork's characters, 32 x 16 cells of
// 1.1 x 2.2 m): ch their character 0..7, clip 0 dancing (12 frames), 1 talking (8), yaw 0 from the front, 1
// three-quarters, 2 in profile, 3 from the back (talking: 0 or 1), f the frame; q metres from their feet (x across, y
// up); lod the mip. Transparent off the cell
vec4 partySprite(vec2 q, float ch, float clip, float yaw, float f, float lod) {
  if (abs(q.x) > 0.55 || q.y < 0.0 || q.y > 2.2) return vec4(0.0);
  // (a character's two rows: Dance front, three-quarters (10 frames each), Talking front (8), Walk in profile (frames
  // 0-3); Dance profile, back, Talking three-quarters, Walk 4-7. Walking they face +x)
  float row = ch * 2.0 + (clip < 0.5 ? step(1.5, yaw) : clip < 1.5 ? yaw : step(3.5, f));
  float col = clip < 0.5 ? mod(yaw, 2.0) * 10.0 + f : clip < 1.5 ? 20.0 + f : 28.0 + mod(f, 4.0);
  vec2 uv = vec2((col + q.x / 1.1 + 0.5) / 32.0, 1.0 - (row + 1.0 - q.y / 2.2) / 16.0);
  return textureLod(uDancers, uv, lod);
}
vec3 partyHue(float x) { return 0.5 + 0.5 * cos(6.28318 * (x + vec3(0.0, 0.33, 0.67))); }
// the colour seen from afar (the window's glow)
vec3 partyGlow(float kind, vec2 id) {
  float t = uRoomTime, bt = t * partyBps(kind) + cityHash(id + 1.7), pulse = exp(-fract(bt) * 4.0);
  if (kind < 0.5) return partyHue(floor(bt / 4.0) * 0.37 + cityHash(id + 5.3)) * 0.7;
  if (kind < 1.5) return fract(bt * 2.0) < 0.08 ? vec3(0.75) : vec3(0.15, 0.7, 0.3) * (0.25 + 0.4 * pulse);
  if (kind < 2.5) return vec3(1.0, 0.72, 0.42) * 0.85;
  if (kind < 3.5) return vec3(1.0, 0.36, 0.18) * (0.55 + 0.25 * pulse);
  return vec3(0.4, 0.55, 1.0) * (0.55 + 0.12 * sin(t * 7.0 + id.x * 13.0));
}
// the glass between the eye and a lit room: not an open hole - a haze of the room's own light (dust, the double pane),
// smudges, the street's dim reflection, stronger at a glancing look. l the point on the glass (metres from its lower
// corner, across and up), wh its size
vec3 glassVeil(vec3 inside, vec3 haze, vec2 l, vec2 wh, vec3 dr, vec2 id) {
  float sm = cityNoise(l * vec2(2.6, 1.1) + id * 17.0);
  vec3 c = mix(inside, haze, 0.1 + 0.1 * sm);
  float fres = 0.04 + 0.45 * pow(1.0 - clamp(dr.z, 0.0, 1.0), 4.0) + 0.08 * smoothstep(0.5, 1.0, l.y / max(wh.y, 0.01));
  return mix(c, vec3(0.03, 0.03, 0.04) + vec3(0.06, 0.045, 0.025) * sm, clamp(fres, 0.0, 1.0) * (0.7 + 0.3 * sm));
}
// in winter, frost creeping in from the frame: a ragged band, thick in the bottom corners, a light mist over the rest;
// lit from behind by the room (lum: the room's light through it, 0 for a dark one), from the front by the day
vec3 glassFrost(vec3 c, vec3 lum, vec2 l, vec2 wh, vec2 id, vec3 day) {
  if (uSnow < 0.01) return c;
  float dx = min(l.x, wh.x - l.x), de = min(dx, min(l.y, wh.y - l.y));
  float sz = clamp(min(wh.x, wh.y) / 1.4, 0.35, 1.0);   // (narrow panes: a thinner band)
  float corner = length(max(vec2(0.0), vec2(0.3, 0.32) * sz - vec2(dx, l.y)));   // (the bottom corners)
  float n = cityNoise(l * 7.0 + id * 5.0) * 0.65 + cityNoise(l * 29.0 + id) * 0.35;
  float th = (0.02 + 0.1 * n) * sz + 0.55 * corner;
  float fr = smoothstep(th, th - 0.04, de) + 0.1;   // (the band, the mist)
  vec3 ice = vec3(0.8, 0.86, 0.94) * (0.1 + 0.75 * day) + lum * 0.85 + vec3(0.03, 0.035, 0.05);
  return mix(c, ice, clamp(fr, 0.0, 1.0) * uSnow * (0.85 + 0.1 * n));
}
vec3 roomParty(vec3 o, vec3 d, vec2 cell, vec2 id, float kind, float e, float dist) {
  float h1 = cityHash(id + 1.7), h2 = cityHash(id + 5.3), t = uRoomTime;
  float bt = t * partyBps(kind) + h1, pulse = exp(-fract(bt) * 4.0);   // (the beat)
  vec3 lo = vec3(-cell.x + 0.1, 0.0, 0.0), hi = vec3(2.0 * cell.x - 0.1, cell.y - 0.3, 4.8 + 2.0 * h1);
  d.z = max(d.z, 0.03);
  if (abs(d.x) < 1e-4) d.x = 1e-4;
  if (abs(d.y) < 1e-4) d.y = 1e-4;
  vec3 tt = (mix(lo, hi, step(0.0, d)) - o) / d;
  float tm = min(tt.x, min(tt.y, tt.z));
  vec3 p = o + d * tm;
  bool back = tt.z <= tm + 1e-4, flr = tt.y <= tm + 1e-4;
  float mid = 0.5 * (lo.x + hi.x);
  vec3 c1 = partyHue(floor(bt / 4.0) * 0.37 + h2), c2 = partyHue(floor(bt / 4.0) * 0.37 + h2 + 0.5);
  vec3 col, body = vec3(0.015), rim = vec3(0.0);
  float strobe = 0.0;
  if (kind < 0.5) {   // the dance party: the walls washed by the beat's colour, a spot, the mirror ball's dots
    vec2 sp = vec2(mid + cell.x * sin(t * 1.3 + h1 * 6.0), 1.5 + 0.6 * sin(t * 0.9 + h2 * 4.0));
    float spot = back ? smoothstep(1.1, 0.2, length(p.xy - sp)) : 0.0;
    col = vec3(0.03) + c1 * (0.12 + 0.3 * pulse) + c2 * spot * 0.9;
    vec2 q = (back ? p.xy : flr ? p.xz : p.zy) * 5.0 + vec2(t * 0.9, t * 0.15);
    col += c2 * 0.9 * step(0.82, cityHash(floor(q) + id)) * smoothstep(0.32, 0.12, length(fract(q) - 0.5));
    body = vec3(0.015) + c1 * 0.06 * (1.0 + pulse); rim = c2 * 0.35 + c1 * 0.2 * pulse;
  } else if (kind < 1.5) {   // the rave: dark, green lasers fanning from the top of the back wall, the strobe
    strobe = step(fract(bt * 2.0), 0.08);
    col = vec3(0.01, 0.02, 0.015) + vec3(0.1, 0.9, 0.4) * 0.12 * pulse;
    if (back) {
      vec2 v = p.xy - vec2(mid, hi.y - 0.1);
      float ang = atan(v.x, -v.y) - 0.5 * sin(t * 0.8 + h1 * 6.0), da = abs(fract(ang / 0.28 + 0.5) - 0.5) * 0.28;
      col += vec3(0.25, 1.0, 0.35) * smoothstep(0.02, 0.004, da * length(v)) * step(abs(ang), 1.1) * (0.6 + 0.6 * pulse);
    }
    col = mix(col, vec3(0.7), strobe * 0.8);
    body = vec3(0.01); rim = mix(vec3(0.1, 0.5, 0.2) * pulse, vec3(0.5), strobe);
  } else if (kind < 2.5) {   // the birthday: lamp light, bunting and balloons on the back wall
    col = vec3(0.8, 0.62, 0.45) * (back ? 0.75 : flr ? (p.y < 0.1 ? 0.35 : 0.6) : 0.55);
    if (back) {
      float s = (p.x - lo.x) * 4.0, y0 = hi.y - 0.35 - 0.1 * abs(sin(p.x * 1.6)), f = fract(s);
      if (y0 - p.y > 0.0 && y0 - p.y < 0.2 * (1.0 - abs(f - 0.5) * 2.0)) col = partyHue(floor(s) * 0.29 + h2) * 0.9;
      for (int i = 0; i < 4; i++) {
        float fi = float(i);
        vec2 bc = vec2(lo.x + 0.3 + (hi.x - lo.x - 0.6) * cityHash(id + fi * 7.7), hi.y - 0.85 + 0.25 * cityHash(id + fi * 2.3) + 0.05 * sin(t * 1.1 + fi * 2.0));
        vec2 bv = (p.xy - bc) * vec2(1.0, 0.85);
        if (length(bv) < 0.16) col = partyHue(cityHash(id + fi * 4.1)) * (0.95 - 0.4 * length(bv - vec2(-0.05, 0.06)) / 0.16);
        if (abs(p.x - bc.x - 0.03 * sin((bc.y - p.y) * 9.0)) < 0.006 && p.y < bc.y - 0.15) col = vec3(0.9);
      }
    }
    rim = vec3(0.25, 0.2, 0.12);
  } else if (kind < 3.5) {   // the salsa night: red walls pulsing a little, a sagging string of bulbs, couples
    col = vec3(0.32, 0.07, 0.035) * (0.7 + 0.45 * pulse) * (back ? 1.0 : 0.75);
    if (back) {
      float y0 = hi.y - 0.4 - 0.1 * (1.0 - cos(fract((p.x - lo.x) / 1.4) * 6.28318)) * 0.5;
      vec2 bq = vec2(fract((p.x - lo.x) * 3.0) - 0.5, (p.y - y0 + 0.06) * 3.0);
      col += vec3(1.4, 0.95, 0.45) * smoothstep(0.16, 0.06, length(bq));
      col += vec3(0.4, 0.25, 0.1) * smoothstep(0.5, 0.0, abs(p.y - y0 + 0.06));
    }
    body = vec3(0.035, 0.008, 0.006); rim = vec3(0.5, 0.25, 0.08);
  } else {   // karaoke: dim blue, the TV on the back wall, the line lighting up word by word
    float fl = 0.85 + 0.15 * sin(t * 7.0 + h1 * 13.0);
    col = vec3(0.02, 0.025, 0.06) * fl * (flr ? 0.6 : 1.0);
    if (back) {
      vec2 sv = p.xy - vec2(mid, hi.y - 0.75);   // (a projector's screen, high on the wall)
      col += vec3(0.1, 0.15, 0.35) * fl * smoothstep(1.6, 0.4, length(sv));
      if (abs(sv.x) < 0.5 && abs(sv.y) < 0.3) {
        col = mix(vec3(0.15, 0.25, 0.7), vec3(0.4, 0.2, 0.6), sv.y + 0.5) * fl;
        float sung = fract(t * 0.22 + h2), line = step(abs(sv.y + 0.12), 0.035) * step(abs(sv.x), 0.4);
        col = mix(col, (sv.x + 0.4) / 0.8 < sung ? vec3(1.2, 0.85, 0.2) : vec3(1.0), line * step(0.3, fract(sv.x * 9.0)));
      } else if (abs(sv.x) < 0.54 && abs(sv.y) < 0.34) col = vec3(0.01);
    }
    body = vec3(0.03, 0.035, 0.07); rim = vec3(0.15, 0.25, 0.6) * fl;
  }
  // the crowd: twelve, front to back, laid over each other (the nearest over the rest), each one of the atlas'
  // characters (mirrored or not), their own height, their own lag on the beat; dancing two beats to the clip's loop
  // (the rave: jumping on the beat too), at the birthday and the karaoke some talking, the singer on the mic; dark
  // against the light with a rim of it, lit at the birthday. The salsa: couples turning
  if (uDancersOn > 0.5) {
    float spread = min(1.9, 0.5 * (hi.x - lo.x) - 0.3);
    vec3 acc = vec3(0.0); float A = 0.0;
    for (int i = 0; i < 12; i++) {
      float fi = float(i), hx = cityHash(id + fi * 3.1), hy = cityHash(id + fi * 5.9), hz = cityHash(id + fi * 8.3);
      float zc = 1.2 + 0.27 * fi + 0.12 * hz, x = mid + spread * (2.0 * hx - 1.0) + 0.12 * sin(t * 0.3 + fi * 2.0);
      // which way they face: a new way every four bars (mirrored: the other side); the salsa's couples face each
      // other as they turn (in profile, then three-quarters), at the karaoke most watch the screen (from the back)
      float clip = 0.0, turn = cityHash(vec2(floor(bt / 16.0 + hx), fi + id.y)), yaw = floor(turn * 4.0), flip = step(0.5, fract(turn * 7.0));
      if (kind > 2.5 && kind < 3.5) {   // (couples: i and i+1 face to face, turning about their middle)
        float pc = floor(fi * 0.5), sd = mod(fi, 2.0) * 2.0 - 1.0, a = t * 1.1 + pc * 2.3 + h1 * 6.0, ca = cos(a);
        x = mid + spread * (2.0 * cityHash(id + pc * 3.1) - 1.0) - sd * 0.22 * ca;
        zc = 1.3 + 0.55 * pc + 0.22 * sd * sin(a);
        yaw = abs(ca) > 0.7 ? 2.0 : 1.0; flip = step(0.0, -sd * ca);
      } else if (kind > 3.5 && i == 0) { x = mid + 0.45; zc = 1.4; clip = 1.0; yaw = 1.0; flip = 1.0; }   // (the singer, by the screen)
      else if ((kind > 1.5 && kind < 2.5 && hy < 0.6) || (kind > 3.5 && hy < 0.5)) { clip = 1.0; yaw = step(0.5, turn); }
      else if (kind > 3.5) yaw = turn < 0.7 ? 3.0 : 1.0;
      // now and then one walks off: out of the window's sight (through the side walls: to the kitchen, the bathroom) or
      // to another spot, stays a while, walks back. A cycle of their own (26-44 s), not every cycle
      float wf = 0.0;
      if (!(kind > 2.5 && kind < 3.5) && !(kind > 3.5 && i == 0)) {
        float P = 26.0 + 18.0 * hy, ts = t + hz * P, s = mod(ts, P), hw = cityHash(vec2(floor(ts / P), fi) + id * 0.37);
        if (hw < 0.45) {
          float xo = fract(hw * 7.3) < 0.6 ? (fract(hw * 13.7) < 0.5 ? hi.x + 0.7 : lo.x - 0.7) : mid + spread * (2.0 * fract(hw * 5.1) - 1.0);
          float Tw = abs(xo - x) / 1.1 + 0.01, Ts = 5.0 + 8.0 * fract(hw * 3.7), dir = 0.0;
          if (s < Tw) { dir = sign(xo - x); x = mix(x, xo, s / Tw); }
          else if (s < Tw + Ts) x = xo;
          else if (s < 2.0 * Tw + Ts) { dir = sign(x - xo); x = mix(xo, x, (s - Tw - Ts) / Tw); }
          if (dir != 0.0) { clip = 2.0; flip = step(dir, 0.0); wf = floor(fract(s * 0.8 + hz) * 8.0); }
        }
      }
      float tc = zc / d.z;
      if (tc >= tm) continue;
      vec3 r = o + d * tc;
      float hs = 0.92 + 0.16 * hz;
      vec2 q = (r.xy - vec2(x, 0.0)) / hs;
      if (flip > 0.5) q.x = -q.x;
      if (kind > 0.5 && kind < 1.5 && clip < 1.5) q.y -= max(0.0, sin(6.28318 * (bt + 0.25 + 0.1 * hz))) * 0.14 * (0.5 + hx);   // (the rave: jumping)
      float f = clip < 0.5 ? floor(fract(bt * 0.5 + hz) * 10.0) : clip < 1.5 ? floor(fract(t / 2.93 + hz) * 8.0) : wf;
      float lod = clamp(log2(max(1.0, e * (1.0 + tc / dist) * 58.0 / hs)) + 0.9, 0.0, 4.0);   // (+0.9: through glass, a little soft)
      vec4 sp = partySprite(q, floor(hx * 8.0), clip, yaw, f, lod);
      float a = smoothstep(0.25, 0.65, sp.a);
      if (a < 0.003) continue;
      vec3 lit = kind < 0.5 ? sp.rgb * (c1 * 0.22 + 0.03) : kind < 1.5 ? sp.rgb * mix(vec3(0.04, 0.2, 0.08) * pulse, vec3(0.6), strobe)
        : kind < 2.5 ? sp.rgb * vec3(0.75, 0.66, 0.52) : kind < 3.5 ? sp.rgb * vec3(0.32, 0.12, 0.07) : sp.rgb * vec3(0.14, 0.18, 0.38);
      vec3 pc = body + lit + rim * 0.6 * (1.0 - smoothstep(0.6, 0.8, sp.a));
      acc += (1.0 - A) * a * pc; A += (1.0 - A) * a;
      if (A > 0.98) break;
    }
    col = acc + (1.0 - A) * col;
  }
  return col * 1.5;
}
void main() {`),e.fragmentShader=e.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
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
    // the real windows (found on the photos, build/windows_detect.py), where this wall has them: lit at night as the
    // grid's are, the room behind up close; by day, up close, their glass (the sky in it, a dim room behind) and the
    // frames and bars found (the photo's own blur replaced). The rest of such a wall: no window
    bool real = vWin.y > 0.5 && uRealWin > 0.5 && abs(N.y) < 0.35 && flood < 0.99;
    if (real) {
      float k = floor(atan(N.z, N.x) / 0.39269908 + 0.5), ta = k * 0.39269908 + 1.57079633;
      float t8 = mod(k + 16.0, 8.0) * 0.39269908 + 1.57079633;
      vec2 T = vec2(cos(ta), sin(ta)), T8 = vec2(cos(t8), sin(t8));
      float u8 = dot(vCityPos.xz, T8), sg = dot(T, T8) > 0.0 ? 1.0 : -1.0;
      float e = clamp(max(fwidth(u8), fwidth(vCityPos.y)), 0.004, 2.0);   // (metres a pixel)
      vec4 R, X;
      int wi = winFind(vWin, u8, vCityPos.y, e, R, X);
      if (wi >= 0) {
        float w = R.y - R.x, h = R.w - R.z;
        float lx = sg > 0.0 ? u8 - R.x : R.y - u8, ly = vCityPos.y - R.z;   // (across the glass seen from outside, up)
        float a = 0.5 * e;
        float rect = smoothstep(-a, a, lx) * smoothstep(-a, a, w - lx) * smoothstep(-a, a, ly) * smoothstep(-a, a, h - ly);
        // the frame (6 cm) and the bars found, evenly spaced (4 cm), fading out under ~2 pixels: no shimmer
        float fe = min(min(lx, w - lx), min(ly, h - ly)) - 0.06;
        for (int c = 1; c < 6; c++) { if (float(c) >= X.x) break; fe = min(fe, abs(lx - w * float(c) / X.x) - 0.022); }
        for (int c = 1; c < 6; c++) { if (float(c) >= X.y) break; fe = min(fe, abs(ly - h * float(c) / X.y) - 0.022); }
        float frame = smoothstep(a * 1.4, -a * 1.4, fe) * smoothstep(0.09, 0.03, e);
        vec2 id = floor(vec2(R.x, R.z) * 10.0) * 0.0137;   // (the window's own: the same wherever it lands in the table)
        float gy = cityGround(vCityPos.xz), foot = max(gy, vRun.y > vRun.x ? vRun.z : -1e4);
        float storey = foot > -1e3 ? max(0.0, floor((R.z - 0.85 - foot) / 3.1 + 0.4)) : 2.0;
        float tall = vRun.y > vRun.x ? vRun.w - vRun.z : 12.0;
        float office = step(cityHash(floor(vec2(R.x, k) * vec2(0.05, 1.0)) + 41.0), tall > 30.0 ? 0.75 : tall > 16.0 ? 0.3 : 0.06);
        float party = X.z > 0.5 && uWin > 0.35 ? 1.0 : 0.0, pkind = X.z - 1.0;   // (a party tonight, its kind: venues.js plays its music near)
        float on = step(cityHash(id), uWin);
        if (office > 0.5) on = step(cityHash(vec2(floor(R.x / 13.6), storey) + k * 31.0 + 3.3), uWin);   // (a floor's stretch at a time)
        on *= step(gy + 0.3, R.z);   // (none under the ground)
        float tree = party < 0.5 && on < 0.5 && gy + 0.3 < R.z ? roomTreeAt(id, office, storey) : 0.0;   // (a Christmas tree in the dark room)
        on = max(on, party);
        // the room behind: its cell the window and half a metre of wall either side, its floor ~85 cm under the sill
        float cw = max(w + 1.0, 2.2), fy = R.z - 0.85;
        vec2 cell = vec2(cw, max(3.0, R.w - fy + 0.4));
        vec3 o = vec3(lx + 0.5 * (cw - w), vCityPos.y - fy, 0.0);
        vec3 V = normalize(vCityRel);
        vec3 dr = vec3(dot(V.xz, T), V.y, abs(dot(V.xz, vec2(T.y, -T.x))));
        float inner = smoothstep(0.1, 0.05, e) * uRooms;   // (up close: a pixel under ~5-10 cm)
        vec2 g = vec2(lx / max(w, 0.01), ly / max(h, 0.01));
        // up close, the glass (day and night): a dim room behind it, the sky in it - more at a glancing look, and in its
        // upper part -, all in the hour's light (dark at night: the lit windows' glow goes over it); the frame and the
        // bars the photo's own colour, paler
        float near = inner * rect;
        if (near > 0.001) {
          float fres = 0.04 + 0.55 * pow(1.0 - clamp(dr.z, 0.0, 1.0), 5.0) + 0.16 * smoothstep(0.35, 1.0, g.y);
          vec3 sky = mix(vec3(0.3, 0.32, 0.34), vec3(0.6, 0.7, 0.84), smoothstep(-0.3, 0.3, -V.y));
          float dayl = 1.0 - 0.92 * clamp(uWinGlow, 0.0, 1.0);   // (the daylight in the room and the sky: gone at night)
          vec3 room = roomLook(o, dr, cell, g, vec2(w, h), e, 0.0, id, office, storey, vec3(0.6)) * 0.45 * dayl;
          vec3 glassCol = glassFrost(mix(room, sky * dayl, clamp(fres, 0.0, 1.0)) * uPhotoLight, vec3(0.0), vec2(lx, ly), vec2(w, h), id, dayl * uPhotoLight);
          vec3 frameCol = mix(diffuseColor.rgb, vec3(0.78, 0.77, 0.74) * uPhotoLight, 0.45);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(glassCol, frameCol, frame), near * 0.88);
        }
        if (uWinGlow > 0.001) {
          vec3 wcol = party > 0.5 ? partyGlow(pkind, id) : windowColor(id);
          if (inner > 0.001 && on * rect > 0.001) {
            vec3 inside = party > 0.5 ? roomParty(o, dr, cell, id, pkind, e, length(vCityRel)) : roomLook(o, dr, cell, g, vec2(w, h), e, 0.0, id, office, storey, wcol);
            inside = glassFrost(glassVeil(inside, wcol * 0.6, vec2(lx, ly), vec2(w, h), dr, id), wcol * 0.7, vec2(lx, ly), vec2(w, h), id, vec3(0.0));
            wcol = mix(wcol, inside, inner);
          }
          // farther than a window's few pixels: its share of glow over the wall (no speckles)
          float far = smoothstep(0.25, 0.6, e);
          float glow = mix(on * rect * (1.0 - frame), uWin * 0.25, far);
          // (a party's room in place of the glass and the photo's pane, not over them: it came out pale, washed)
          if (party > 0.5) diffuseColor.rgb = diffuseColor.rgb * (1.0 - glow * (1.0 - far) * 0.95) + wcol * glow * 1.1 * uWinGlow * (1.0 - flood);
          else diffuseColor.rgb += wcol * glow * 1.1 * uWinGlow * (1.0 - flood);
          if (tree > 0.5) {   // its bulbs up close, a soft glow farther
            vec3 tl = vec3(0.0); float tz;
            if (inner > 0.001) roomTree(o, dr, cell, id, e, tl, tz);
            diffuseColor.rgb += mix(roomTreeGlow(id), tl, inner) * rect * (1.0 - frame) * (1.0 - far) * (1.0 - flood);
          }
        }
      }
      doorLook(vWin, u8, sg, vCityPos.y, e, lit, uPhotoLight, diffuseColor.rgb);   // (its doors, if any found)
    }
    if (uWinGlow > 0.001 && abs(N.y) < 0.35 && flood < 0.99 && !real) {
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
      // offices (most tall walls, a few low ones): lit a whole stretch of a floor at a time, rooms behind (roomLook)
      float tall = vRun.y > vRun.x ? vRun.w - vRun.z : 12.0;
      vec2 wid = vRun.y > vRun.x ? floor(vec2(vRun.x, vRun.w) * 0.5) + k * 7.0 : floor(vCityPos.xz / 25.0);
      float office = step(cityHash(wid + 41.0), tall > 30.0 ? 0.75 : tall > 16.0 ? 0.3 : 0.06);
      // none under the ground (the wall's foot is often a few metres down), and the storey over the street (0: at its
      // level; unknown: 2)
      float sillY = (floor(cell.y) + 0.26) * 3.1 - 0.6, gy = cityGround(vCityPos.xz);
      on *= step(gy + 0.3, sillY);
      float valid = step(gy + 0.3, sillY);
      float foot = max(gy, vRun.y > vRun.x ? vRun.z : -1e4);
      float storey = foot > -1e3 ? floor((sillY - foot) / 3.1) : 2.0;
      if (office > 0.5) on = step(cityHash(vec2(floor(cell.x / 4.0), floor(cell.y)) + k * 31.0 + 3.3), uWin);
      // no window across an edge: the whole window on its stretch of wall (vRun.xy: its ends along the grid's line taken
      // one way round, k and k + 8 face each other; vRun.zw: the wall's foot and top there), clear of the corners, of the
      // roof line and of the ground (none known: anywhere)
      if (vRun.y > vRun.x) {
        float s = mod(k + 16.0, 16.0) < 8.0 ? 1.0 : -1.0, c = floor(cell.x), r = floor(cell.y);
        float a = s * (c + 0.2) * 3.4, b = s * (c + 0.8) * 3.4;
        float sill = (r + 0.26) * 3.1 - 0.6, lintel = (r + 0.84) * 3.1 - 0.6;
        float fits = step(vRun.x + 0.15, min(a, b)) * step(max(a, b), vRun.y - 0.15) * step(vRun.z + 0.3, sill) * step(lintel, vRun.w - 0.45);
        on *= fits; valid *= fits;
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
      vec3 wcol = windowColor(near > 0.5 || cells > 0.5 ? id : wash < 0.5 ? bid : vec2(3.0));
      // up close: the room behind the glass (the window ~12+ pixels wide)
      float inner = smoothstep(0.09, 0.05, px) * uRooms;
      if (inner > 0.001 && on * rect > 0.001) {
        vec3 V = normalize(vCityRel);
        vec2 T = vec2(cos(ta), sin(ta));
        vec3 dr = vec3(dot(V.xz, T), V.y, abs(dot(V.xz, vec2(T.y, -T.x))));
        vec3 room = roomLook(vec3(f.x * 3.4, f.y * 3.1, 0.0), dr, vec2(3.4, 3.1), vec2((f.x - 0.2) / 0.6, (f.y - 0.26) / 0.58), vec2(2.04, 1.8), px * 3.4, 1.0, id, office, storey, wcol);
        wcol = mix(wcol, room, inner);
        glow = mix(glow, on * rect * mix(glass, 1.0, 0.6), inner);
      }
      diffuseColor.rgb += wcol * glow * 1.1 * uWinGlow * (1.0 - flood);
      if (on < 0.5 && valid > 0.5 && near > 0.001 && roomTreeAt(id, office, storey) > 0.5) {   // a Christmas tree in the dark room
        vec3 tl = vec3(0.0); float tz;
        if (inner > 0.001) {
          vec3 V = normalize(vCityRel);
          vec2 T = vec2(cos(ta), sin(ta));
          roomTree(vec3(f.x * 3.4, f.y * 3.1, 0.0), vec3(dot(V.xz, T), V.y, abs(dot(V.xz, vec2(T.y, -T.x)))), vec2(3.4, 3.1), id, px * 3.4, tl, tz);
        }
        diffuseColor.rgb += mix(roomTreeGlow(id), tl, inner) * rect * near * glass * (1.0 - flood);
      }
    }
  }`)}))}const ae=`
varying float vSeed, vTop;
varying vec2 vSpan;   // the wall's two ends in its UVs (world.js facadeSeeds: aSpan)
// the wall's seed snapped back to its 1/4096 step (world.js facadeSeeds): interpolated over a long wall's triangle the
// varying drifts a little, and the hash below magnifies that into a different window size from one pixel to the next
float facadeSeed() { return floor(vSeed * 4096.0 + 0.5) / 4096.0; }
float fh(float k) { return fract(sin(facadeSeed() * 91.7 + k * 17.31) * 43758.5453); }
vec3 pick4(float r, vec3 a, vec3 b, vec3 c, vec3 d) { return r < 0.25 ? a : r < 0.5 ? b : r < 0.75 ? c : d; }
// the facade at uv (3 m units; px: uv per pixel): its colour; win: the glass (0..1); cell: the window's id
vec2 facadeF = vec2(0.5);   // where in its window cell the pixel is (facadeLook): the far windows' spots
vec2 facadeSc = vec2(1.0); vec4 facadeBox = vec4(0.0, 1.0, 0.0, 1.0); float facadeOffice = 0.0;   // (the cells' scale, the window in its cell, an office: roomLook)
vec3 facadeLook(vec2 uv, float px, out float win, out vec2 cell) {
  bool modern = FAMILY == 2;
  vec2 sc = vec2(3.0 / mix(2.5, 3.7, fh(1.0)), 3.0 / mix(2.9, 3.5, fh(2.0)));
  if (modern && fh(11.0) < 0.4) sc.x *= 1.6;   // (narrow modules: an office block)
  facadeOffice = modern && (fh(11.0) < 0.4 || fh(16.0) < 0.3) ? 1.0 : 0.0; facadeSc = sc;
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
  facadeBox = vec4(x0 + fw, x1 - fw, y0 + fw, y1 - fw);
  float box = smoothstep(x0, x0 + e, f.x) * smoothstep(x1, x1 - e, f.x) * smoothstep(y0, y0 + e, f.y) * smoothstep(y1, y1 - e, f.y);
  float glass = smoothstep(x0 + fw, x0 + fw + e, f.x) * smoothstep(x1 - fw, x1 - fw - e, f.x) * smoothstep(y0 + fw, y0 + fw + e, f.y) * smoothstep(y1 - fw, y1 - fw - e, f.y);
  if (!shop && fh(9.0) < (modern ? 0.55 : 0.3)) glass *= smoothstep(0.012, 0.012 + e, abs(f.x - 0.5));   // paired: a mullion (homes: mostly a single pane)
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
`;function he(a,e=!1,i=0){a.userData.cityLook||(a.userData.cityLook=!0,N(a,e?"city-roof-8":`city-facade-16-${i}`,o=>{e||(o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
attribute float aSeed, aTop;
attribute vec2 aSpan;
varying float vSeed, vTop;
varying vec2 vSpan;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vSeed = aSeed; vTop = aTop; vSpan = aSpan;`),o.fragmentShader=o.fragmentShader.replace("void main() {",`#define FAMILY ${i}
${ae}
void main() {`));const l=e?"":`#ifdef USE_MAP
  { float px = max(fwidth(vMapUv.x), fwidth(vMapUv.y)); diffuseColor.rgb = facadeLook(vMapUv, px, facadeWin, facadeCell); }
  #endif`;o.fragmentShader=o.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
  float facadeWin = 0.0; vec2 facadeCell = vec2(0.0);
  ${l}
  {
    vec3 N = cityNormal();
    diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, uSnow * smoothstep(0.55, 0.85, abs(N.y)) * 0.95);
    // at night, as dark as the photo models beside them (uPhotoLight: white by day): lit by the moon, the sky and the
    // warm bounce off the ground, under the night's exposure, their pale walls came out twice as bright, a flat cream
    diffuseColor.rgb *= mix(vec3(1.0), uPhotoLight, 0.75);
  }`),o.fragmentShader=o.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * headLight(vCityPos, cityNormal());   // the player's headlights`),e||(o.fragmentShader=o.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  #ifdef USE_MAP
  if (uWinGlow > 0.001) {
    vec2 id = facadeCell + vec2(facadeSeed() * 517.0, facadeSeed() * 131.0);
    float px = max(fwidth(vMapUv.x), fwidth(vMapUv.y)), near = smoothstep(0.3, 0.12, px);   // as on the photos: no speckles from afar
    // farther: each window cell a lit or dark dot, then blocks of 3 x 2 cells, only at the end a faint even glow (as
    // on the photos: the average glow smeared on every wall read as a flat cream paint)
    float cells = smoothstep(0.85, 0.5, px), wash = smoothstep(1.6, 2.6, px), lit = step(cityHash(id), uWin);
    if (facadeOffice > 0.5) lit = step(cityHash(vec2(floor(facadeCell.x / 4.0), facadeCell.y) + vec2(facadeSeed() * 517.0 + 3.3, facadeSeed() * 131.0)), uWin);   // (an office: a floor's stretch at a time)
    // the wall's direction along its UVs (+u), taken here: derivatives aren't to be trusted in the branch below
    vec3 Nw = cityNormal(); vec2 nw = normalize(Nw.xz + vec2(1e-6, 0.0)), Tw = vec2(-nw.y, nw.x);
    if (dFdx(vMapUv.x) * dot(dFdx(vCityRel).xz, Tw) + dFdy(vMapUv.x) * dot(dFdy(vCityRel).xz, Tw) < 0.0) Tw = -Tw;
    vec2 bid = floor(facadeCell / vec2(3.0, 2.0)) + vec2(facadeSeed() * 517.0 + 7.0, facadeSeed() * 131.0);
    float block = step(cityHash(bid), uWin * 0.85);
    float e2 = clamp(px * 1.2, 0.05, 0.42);
    float spot = smoothstep(0.2, 0.2 + e2, facadeF.x) * smoothstep(0.8, 0.8 - e2, facadeF.x) * smoothstep(0.25, 0.25 + e2, facadeF.y) * smoothstep(0.8, 0.8 - e2, facadeF.y);
    float dots = mix(mix(block * 0.2, lit * min(1.0, spot * 1.7) * 0.7, cells), uWin * 0.06, wash);
    float glow = mix(dots, facadeWin * lit, near) * (1.0 - churchMask(vCityPos.xz));
    vec3 wcol = windowColor(near > 0.5 || cells > 0.5 ? id : wash < 0.5 ? bid : vec2(3.0));
    // up close: the room behind the glass (the window cell ~12+ pixels wide)
    float inner = smoothstep(0.09, 0.05, px * max(facadeSc.x, facadeSc.y)) * uRooms;
    // none under the ground (its sill's height: from the pixel's), the storey over the street
    float sillY = vCityPos.y - (facadeF.y - facadeBox.z) * 3.0 / facadeSc.y, gy = cityGround(vCityPos.xz);
    glow *= step(gy + 0.3, sillY);
    float storey = gy > -1e3 ? floor((sillY - gy) / (3.0 / facadeSc.y)) : facadeCell.y;
    if (inner > 0.001 && facadeWin * lit > 0.001) {
      vec3 V = normalize(vCityRel);
      vec2 cm = 3.0 / facadeSc;
      vec3 dr = vec3(dot(V.xz, Tw), V.y, abs(dot(V.xz, nw)));
      vec2 gq = (facadeF - facadeBox.xz) / (facadeBox.yw - facadeBox.xz);
      wcol = mix(wcol, roomLook(vec3(facadeF * cm, 0.0), dr, cm, gq, (facadeBox.yw - facadeBox.xz) * cm, px * 3.0, 0.0, id, facadeOffice, storey, wcol), inner);
    }
    totalEmissiveRadiance += wcol * glow * 2.2 * uWinGlow;
  }
  #endif`))}))}function de(a,e=1,i="ground",o=null,l=!1,s=!1){if(a.userData.cityLook)return;a.userData.cityLook=!0;const n=o?`vec3(${o.r.toFixed(4)}, ${o.g.toFixed(4)}, ${o.b.toFixed(4)})`:"";N(a,`city-${i}-3${o?"-cob5":""}${l?"-slab1":""}${s?"-shore2":""}`,r=>{r.fragmentShader=r.fragmentShader.replace("void main() {",`void main() {
  float groundSnow = 1.0, shoreWet = 0.0;`),s&&(r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aShore;
varying vec2 vShore;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vShore = aShore;`),r.fragmentShader=r.fragmentShader.replace("void main() {",`varying vec2 vShore;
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
  roughnessFactor = mix(roughnessFactor, 0.32, shoreWet);`)),l&&(r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aSlab;
varying vec2 vSlab;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  vSlab = aSlab;`),r.fragmentShader=r.fragmentShader.replace("void main() {",`varying vec2 vSlab;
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
  }`)),o&&(r.fragmentShader=r.fragmentShader.replace("void main() {",`uniform sampler2D uCobbles;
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
        diffuseColor.rgb = mix(diffuseColor.rgb, col * (diffuse / ${n}), k);
        vec2 b = g * stone * smoothstep(-0.04, 0.0, d) * (1.0 - farJ) * 0.9;   // the bevel: the top slopes down to the joint
        cobN = (b.x * ac + b.y * al) * k;
      }
    }
  }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
  normal = normalize(normal + (viewMatrix * vec4(cobN.x, 0.0, cobN.y, 0.0)).xyz);`));const d=o||l?"#include <color_fragment>":"#include <map_fragment>";r.fragmentShader=r.fragmentShader.replace(d,`${d}
  {
    float n = cityNoise(vCityPos.xz * 0.35) * 0.6 + cityNoise(vCityPos.xz * 2.3) * 0.4;
    float cover = clamp(${e.toFixed(2)} + (n - 0.5) * 0.7, 0.0, 1.0);
    vec3 snow = ${e<.5?"mix(vec3(0.42, 0.4, 0.38), SNOW, smoothstep(0.35, 0.75, n))":"SNOW * (0.92 + 0.08 * n)"};
    diffuseColor.rgb = mix(diffuseColor.rgb, snow, uSnow * cover * groundSnow);
    ${e>=.6?`
    // the fall: leaves fallen in drifts (thick on the lawns, a few along the sidewalks), the lawns a touch browner;
    // spring: the lawns a fresher green
    float lawn = ${e>=.9?"1.0":"0.0"};
    float drift = smoothstep(0.5, 0.75, cityNoise(vCityPos.xz * 0.9)) * smoothstep(0.45, 0.6, cityNoise(vCityPos.xz * 6.0 + 3.1));
    vec3 leaf = mix(vec3(0.72, 0.3, 0.07), vec3(0.86, 0.62, 0.14), cityNoise(vCityPos.xz * 3.7));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(1.04, 0.95, 0.78), uFall * lawn);
    diffuseColor.rgb = mix(diffuseColor.rgb, leaf, uFall * drift * groundSnow * (lawn > 0.5 ? 0.85 : 0.35));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.94, 1.1, 0.86), uSpring * lawn);`:""}
  }`)})}const Y=new Set;function me(a,e){const i={uLeafTint:{value:new t.Color(1,1,1)},uLeafAmt:{value:0}};e||(a.onBeforeCompile=o=>{Object.assign(o.uniforms,i),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 uLeafTint;
uniform float uLeafAmt;`).replace("#include <color_fragment>",`#include <color_fragment>
  { float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb = mix(diffuseColor.rgb, uLeafTint * (0.45 + 1.1 * l), uLeafAmt); }`)},a.customProgramCacheKey=()=>"leaves-season",a.needsUpdate=!0),Y.add([a,e,a.color.clone(),i]),E()}let w="ete",y=!1;const I=[[.98,.45,.08],[.82,.16,.08],[.98,.72,.15],[.9,.32,.06],[.7,.12,.1]];function E(){let a=0;for(const[e,i,o,l]of Y){if(i){e.color.copy(o).lerp(new t.Color(14673646),y?.45:0);continue}e.visible=!y;const s=a++;w==="automne"?(l.uLeafTint.value.setRGB(...I[s%I.length]),l.uLeafAmt.value=.92):w==="printemps"?s%3===1?(l.uLeafTint.value.setRGB(1,.55,.72),l.uLeafAmt.value=.8):s%5===3?(l.uLeafTint.value.setRGB(.96,.95,.9),l.uLeafAmt.value=.65):(l.uLeafTint.value.setRGB(.55,.82,.3),l.uLeafAmt.value=.35):l.uLeafAmt.value=0}}function ie(a){const e=[[0,.3],[1,.2],[2,.11],[4,.06],[5.5,.12],[6.5,.28],[8,.2],[12,.08],[16,.12],[18,.32],[20,.5],[22,.48],[24,.3]];for(let i=1;i<e.length;i++)if(a<=e[i][0]){const[o,l]=e[i-1],[s,n]=e[i];return l+(n-l)*(a-o)/(s-o)}return .3}function le(){const e=new Float32Array(27e3);for(let n=0;n<9e3*3;n++)e[n]=Math.random();const i=new t.BufferGeometry;i.setAttribute("position",new t.BufferAttribute(e,3));const o={uTime:{value:0},uCam:{value:new t.Vector3},uBox:{value:70},uAlpha:{value:0},uScale:{value:600}},l=new t.ShaderMaterial({uniforms:o,transparent:!0,depthWrite:!1,vertexShader:`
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
      }`}),s=new t.Points(i,l);return s.frustumCulled=!1,s.name="snowfall",s.visible=!1,{pts:s,uniforms:o}}function se(){const e=new Float32Array(72e3),i=new Float32Array(12e3*2);for(let r=0;r<12e3;r++){const d=Math.random(),m=Math.random(),u=Math.random();e.set([d,m,u,d,m,u],r*6),i[r*2+1]=1}const o=new t.BufferGeometry;o.setAttribute("position",new t.BufferAttribute(e,3)),o.setAttribute("tail",new t.BufferAttribute(i,1));const l={uTime:{value:0},uCam:{value:new t.Vector3},uBox:{value:40},uAlpha:{value:0}},s=new t.ShaderMaterial({uniforms:l,transparent:!0,depthWrite:!1,vertexShader:`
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
      void main() { gl_FragColor = vec4(0.8, 0.85, 0.92, uAlpha * vFade); }`}),n=new t.LineSegments(o,s);return n.frustumCulled=!1,n.name="rainfall",n.visible=!1,{lines:n,uniforms:l}}function ve(a){const e=le(),i=se();a.add(e.pts,i.lines);let o=0;const l=new t.Color(.25,.27,.37),s=new t.Color(1,.78,.62),n=new t.Color(1,1,1);let r=0,d=[],m=0,u=0;fetch("world/churches.json",{cache:"no-cache"}).then(c=>c.ok?c.json():[]).then(c=>{d=c,m=1}).catch(()=>{});const p=new t.Vector3;function q(){const c=d.map(f=>[(f[0]-p.x)**2+(f[1]-p.z)**2,f]).sort((f,v)=>f[0]-v[0]).slice(0,8);for(let f=0;f<8;f++){const v=c[f]?.[1];v?(h.uChurch.value[f].set(v[0],v[1],v[2],v[3]),h.uChurchSize.value[f].set(v[4],v[5])):h.uChurchSize.value[f].set(0,0)}}return{objects:[e.pts,i.lines],get rain(){return o},get winter(){return y},get season(){return w},setSeason(c){w=["printemps","ete","automne","hiver"].includes(c)?c:"ete",y=w==="hiver",h.uSnow.value=y?1:0,h.uFall.value=w==="automne"?1:0,h.uSpring.value=w==="printemps"?1:0,E()},setWinter(c){this.setSeason(c?"hiver":"ete")},update(c,f,v,C,W,X){r+=c;const b=v?.day??1,J=v?.dusk??0;if(h.uPhotoLight.value.copy(l).lerp(n,b).lerp(s,J*.35*b),h.uWin.value=ie(f),h.uWinGlow.value=Math.pow(1-b,1.5),h.uRoomTime.value=r%1e3,u+=c,P&&h.uWinGlow.value>.001&&u>.25){C.getWorldPosition(p);const S=h.uGroundBox.value,Z=S.x+g/2,Q=S.y+g/2;if(S.w===0||Math.hypot(p.x-Z,p.z-Q)>32||u>3){u=0;const B=Math.round(p.x/4)*4-g/2,M=Math.round(p.z/4)*4-g/2,G=g/x;let j=0;for(let T=0;T<x;T++)for(let L=0;L<x;L++){const _=P(B+(L+.5)*G,M+(T+.5)*G);V[T*x+L]=t.DataUtils.toHalfFloat(_??-1e4),_!==null&&(j=1)}U.needsUpdate=!0,S.set(B,M,1/g,j)}}m+=c,m>.5&&d.length&&h.uWinGlow.value>.001&&(m=0,C.getWorldPosition(p),q());const A=y?t.MathUtils.clamp((W-.35)/.3,0,1):0;e.pts.visible=A>.01,e.pts.visible&&(e.uniforms.uTime.value=r,C.getWorldPosition(e.uniforms.uCam.value),e.uniforms.uAlpha.value=A*(.35+.65*Math.max(b,.35)),e.uniforms.uScale.value=X.domElement.height*.7);const D=w==="printemps"||w==="automne",K=y?0:t.MathUtils.clamp((W-(D?.62:.68))/(D?.18:.12),0,1);o+=(K-o)*Math.min(1,c*.5),i.lines.visible=o>.02,i.lines.visible&&(i.uniforms.uTime.value=r,C.getWorldPosition(i.uniforms.uCam.value),i.uniforms.uAlpha.value=o*(.45+.4*Math.max(b,.3)))}}}export{h as U,ve as createCityLook,ne as parties,he as patchFacade,de as patchGround,fe as patchPhoto,me as registerLeaves,re as setCityGround,ce as winAlloc};
