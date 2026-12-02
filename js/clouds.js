import*as e from"three";const D=2800,A=`
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,R=`
uniform vec2 uOffset, uOffset2;
uniform float uCover, uSoft, uDay;
uniform vec3 uSunDir, uLit, uShade, uHorizon;
varying vec3 vDir;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.03; a *= 0.5; }
  return v;
}
float shape(vec2 uv) { return fbm(uv + uOffset) * 0.72 + fbm(uv * 2.4 + uOffset2 + 13.7) * 0.28; }

void main() {
  vec3 d = normalize(vDir);
  if (d.y < 0.015) discard;
  vec2 uv = d.xz / d.y * 1.4;   // the deck, in units of its altitude
  float s = shape(uv);
  float lo = 1.0 - uCover;
  float density = smoothstep(lo, lo + uSoft, s);
  if (density < 0.005) discard;
  // self-shadow: thinner toward the sun, so the side facing it is lit and the underside dark
  float toward = shape(uv + normalize(uSunDir.xz + 1e-4) * 0.06);
  float lit = clamp(0.55 + (s - toward) * 5.0, 0.0, 1.0) * (1.0 - density * 0.45);
  vec3 col = mix(uShade, uLit, lit);
  // silver lining around the sun
  float glow = pow(max(dot(d, uSunDir), 0.0), 10.0);
  col += uLit * glow * (1.0 - density) * 0.9 * uDay;
  // haze toward the horizon (the deck is far away there), then gone
  float h = smoothstep(0.015, 0.35, d.y);
  col = mix(uHorizon, col, h);
  gl_FragColor = vec4(col, density * smoothstep(0.015, 0.12, d.y) * 0.96);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function G(b){const o={uOffset:{value:new e.Vector2},uOffset2:{value:new e.Vector2},uCover:{value:.45},uSoft:{value:.22},uDay:{value:1},uSunDir:{value:new e.Vector3(0,1,0)},uLit:{value:new e.Color},uShade:{value:new e.Color},uHorizon:{value:new e.Color}},u=new e.Mesh(new e.SphereGeometry(D,48,24,0,Math.PI*2,0,Math.PI/2),new e.ShaderMaterial({uniforms:o,vertexShader:A,fragmentShader:R,side:e.BackSide,transparent:!0,depthWrite:!1}));u.name="clouds",u.frustumCulled=!1,u.renderOrder=-1;const v=1800,y=new Float32Array(v*3),M=new Float32Array(v*3);for(let t=0;t<v;t++){const a=Math.random()*.97+.03,i=Math.sqrt(1-a*a),s=Math.random()*Math.PI*2,r=D-50;y.set([Math.cos(s)*i*r,a*r,Math.sin(s)*i*r],t*3);const l=.35+Math.random()**3*.65,d=Math.random();M.set([l*(.85+d*.15),l*.9,l*(1-d*.15)],t*3)}const h=new e.BufferGeometry;h.setAttribute("position",new e.BufferAttribute(y,3)),h.setAttribute("color",new e.BufferAttribute(M,3));const p=new e.PointsMaterial({size:1.6,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:0,depthWrite:!1,fog:!1,toneMapped:!1}),n=new e.Points(h,p);n.name="stars",n.frustumCulled=!1,n.renderOrder=-2,n.visible=!1,b.add(n,u);const S=t=>{const a=Math.sin(t*127.1+311.7)*43758.5453;return a-Math.floor(a)},c=(t,a)=>{const i=Math.floor(t),s=t-i,r=s*s*(3-2*s);return S(i+a)*(1-r)+S(i+1+a)*r},m=new e.Vector2,f=new e.Color;return{objects:[u,n],get cover(){return o.uCover.value},force:null,update(t,a,{sunDir:i,sunElev:s,day:r,dusk:l,sunColor:d,fog:z}){const w=a/2.5;o.uCover.value=this.force??.12+.68*c(w,0)**1.3,o.uSoft.value=.12+.3*c(w,50);const x=c(a/6,90)*Math.PI*2,O=.012+.02*c(w,20);m.set(Math.cos(x),Math.sin(x)).multiplyScalar(O*t),o.uOffset.value.add(m),o.uOffset2.value.addScaledVector(m,1.6*2.4),o.uSunDir.value.copy(i),o.uDay.value=r;const g=r*r,B=o.uLit.value.setRGB(.07,.08,.11).lerp(f.setRGB(1.15,1.15,1.12),g),C=Math.min(1,Math.max(0,(s+.1)/.12));B.lerp(f.copy(d).multiplyScalar(1.3*C),l*.75),o.uShade.value.setRGB(.025,.03,.045).lerp(f.setRGB(.55,.58,.64),g).lerp(f.setRGB(.42,.3,.32).multiplyScalar(C),l*.5),o.uHorizon.value.copy(z),p.opacity=Math.max(0,1-r*3)*(1-o.uCover.value*.7),n.visible=p.opacity>.01},follow(t){u.position.copy(t),n.position.copy(t)}}}export{G as createClouds};
