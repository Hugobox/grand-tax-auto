import*as t from"three";const r={uCasterA:{value:{x:0,y:-1e5,z:0,w:0}},uCasterB:{value:{x:0,y:-1e5,z:0}}},i=.12,n=`
  uniform vec4 uCasterA; uniform vec3 uCasterB;
  // the closest distance between the segments p1-q1 and p2-q2 (Ericson); s: where along p1-q1 (0-1)
  float casterSegDist(vec3 p1, vec3 q1, vec3 p2, vec3 q2, out float s) {
    vec3 d1 = q1 - p1, d2 = q2 - p2, r = p1 - p2;
    float a = max(dot(d1, d1), 1e-6), e = max(dot(d2, d2), 1e-6), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2);
    float den = a * e - b * b;
    s = den > 1e-6 ? clamp((b * f - c * e) / den, 0.0, 1.0) : 0.0;
    float t = (b * s + f) / e;
    if (t < 0.0) { t = 0.0; s = clamp(-c / a, 0.0, 1.0); }
    else if (t > 1.0) { t = 1.0; s = clamp((b - c) / a, 0.0, 1.0); }
    return length(p1 + d1 * s - (p2 + d2 * t));
  }
  // the light reaching p from a light at l, past a body standing from A (the feet) to B (the head): any frame, as long
  // as all four are in the same one (distances only)
  float casterVisAB(vec3 p, vec3 l, vec3 A, vec3 B) {
    if (dot(l - A, l - A) > 900.0) return 1.0;                 // a light 30 m off: not the lamps by the player
    vec3 ax = B - A; float H = length(ax); vec3 up = ax / H;
    float h = dot(p - A, up); vec3 side = p - A - up * h;
    // the body itself (not shading itself): from the shins up, within its width (lower, the ground around the feet:
    // the headlights' pools lie a few cm over the road, a kerb or a slope lifts it too; a lit disc showed round the feet)
    if (h > 0.25 && h < H + 0.15 && dot(side, side) < 0.09) return 1.0;
    float s, d = casterSegDist(p, l, A + up * 0.05, B - up * 0.12, s);
    float far = s * length(l - p);                              // m from p to where its ray passes the body
    float R = 0.2, w = min(0.04 + 0.11 * far, 0.7);             // the body's half width; the penumbra, wider far off
    float dark = (1.0 - smoothstep(R - w, R + w, d)) * (1.0 - smoothstep(5.0, 16.0, far)) * (R / max(R, w * 0.9));
    return 1.0 - (1.0 - ${i.toFixed(2)}) * dark;
  }
  // in world coordinates, the player's body
  float casterVis(vec3 p, vec3 l) { return uCasterA.w < 0.5 ? 1.0 : casterVisAB(p, l, uCasterA.xyz, uCasterB); }
`;for(const e of["lambert","phong","standard","physical","toon"])Object.assign(t.ShaderLib[e].uniforms,r);t.ShaderChunk.lights_pars_begin=n+t.ShaderChunk.lights_pars_begin;{const e="getPointLightInfo( pointLight, geometryPosition, directLight );";t.ShaderChunk.lights_fragment_begin.includes(e)||console.warn("nightshadow: the point light loop has changed"),t.ShaderChunk.lights_fragment_begin=t.ShaderChunk.lights_fragment_begin.replace(e,`${e}
    if ( uCasterA.w > 0.5 ) directLight.color *= casterVisAB( geometryPosition, pointLight.position, casterA, casterB );`);const a="vec3 geometryPosition = - vViewPosition;";t.ShaderChunk.lights_fragment_begin.includes(a)||console.warn("nightshadow: the lights chunk has changed"),t.ShaderChunk.lights_fragment_begin=t.ShaderChunk.lights_fragment_begin.replace(a,`${a}
    vec3 casterA = ( viewMatrix * vec4( uCasterA.xyz, 1.0 ) ).xyz, casterB = ( viewMatrix * vec4( uCasterB, 1.0 ) ).xyz;`)}function h(e,a=1.75){const s=r.uCasterA.value,o=r.uCasterB.value;if(!e){s.w=0;return}s.x=o.x=e.x,s.z=o.z=e.z,s.y=e.y,o.y=e.y+a,s.w=1}export{n as CASTER_GLSL,r as casterUniforms,h as setCaster};
