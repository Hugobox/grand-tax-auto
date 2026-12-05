import*as e from"three";import{casterUniforms as r,CASTER_GLSL as i}from"./nightshadow.js";const l=new e.Scene;l.matrixWorldAutoUpdate=!1;const o=new Set,v={active:!1,setActive(t){if(t=!!t,t!==this.active){this.active=t;for(const n of o)n(t)}},watch(t){return o.add(t),()=>o.delete(t)}},a=11,p=8,s=.3,h=new e.BoxGeometry(1,1,1),c={tDepth:{value:null},resolution:{value:new e.Vector2(1,1)},projInv:{value:new e.Matrix4},viewInv:{value:new e.Matrix4},fogNear:{value:300},fogFar:{value:3200},lampColor:{value:new e.Color(1,.73,.43).multiplyScalar(1.6)},...r},f=new e.ShaderMaterial({uniforms:c,side:e.BackSide,depthTest:!1,depthWrite:!1,transparent:!0,blending:e.AdditiveBlending,vertexShader:`
    varying vec3 vHead;
    void main() {
      vHead = (modelMatrix * instanceMatrix * vec4(0.0, 0.5, 0.0, 1.0)).xyz - vec3(0.0, ${s.toFixed(2)}, 0.0);
      gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
    }`,fragmentShader:`
    uniform sampler2D tDepth; uniform vec2 resolution; uniform mat4 projInv, viewInv;
    uniform float fogNear, fogFar; uniform vec3 lampColor;
    varying vec3 vHead;
    ${i}
    // the depth read texel by texel (this buffer is half size: a pixel's own point falls between four of the depth's
    // texels, and a neighbour sampled one texel off could round back onto the same one: no slope there, rows of lines)
    vec3 at(ivec2 q) {
      ivec2 ts = textureSize(tDepth, 0);
      q = clamp(q, ivec2(0), ts - 1);
      float d = texelFetch(tDepth, q, 0).x;
      vec2 uv = (vec2(q) + 0.5) / vec2(ts);
      vec4 v = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
      return (viewInv * vec4(v.xyz / v.w, 1.0)).xyz;
    }
    void main() {
      ivec2 q = ivec2(gl_FragCoord.xy / resolution * vec2(textureSize(tDepth, 0)));
      if (texelFetch(tDepth, q, 0).x >= 1.0) discard;   // (the sky)
      vec3 p = at(q), L = vHead - p;
      float dist = length(L);
      if (dist > ${a.toFixed(1)} || L.y <= 0.05) discard;   // out of reach, or above the head
      // the surface's facing from the depth around: the nearer neighbour on each axis (no seams at silhouettes)
      vec3 l = at(q - ivec2(1, 0)), r = at(q + ivec2(1, 0)), b = at(q - ivec2(0, 1)), t = at(q + ivec2(0, 1));
      vec3 dx = dot(p - l, p - l) < dot(r - p, r - p) ? p - l : r - p;
      vec3 dy = dot(p - b, p - b) < dot(t - p, t - p) ? p - b : t - p;
      vec3 c = cross(dx, dy);
      vec3 n = dot(c, c) > 1e-14 ? normalize(c) : vec3(0.0, 1.0, 0.0);
      vec3 eye = (viewInv * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
      if (dot(n, eye - p) < 0.0) n = -n;
      L /= dist;
      float ndl = clamp((dot(n, L) + 0.15) / 1.15, 0.0, 1.0);
      // the cone: by the tangent of the angle from straight down (the pool ~10 m wide on the street), and some spill
      float tn = length(L.xz) / L.y;
      float cone = exp(-tn * tn / 0.45) + 0.12 * exp(-tn * tn / 2.0);
      // by the distance, not too bright right by the head (a wall against the lamp), fading out at the reach's end and
      // up toward the head's height (no hard line along a wall there)
      float fall = min(49.0 / (dist * dist), 1.4) * (1.0 - smoothstep(${(a-3).toFixed(1)}, ${a.toFixed(1)}, dist))
        * smoothstep(0.15, 1.2, vHead.y - p.y);
      float fog = 1.0 - smoothstep(fogNear, fogFar, distance(eye, p));
      gl_FragColor = vec4(lampColor * (cone * fall * ndl * fog * casterVis(p, vHead)), 1.0);   // (the player's shadow)
    }`});export{p as HALF,a as REACH,s as TOP,h as lampBox,f as lampMaterial,l as lampScene,c as lampUniforms,v as lampVolumes};
