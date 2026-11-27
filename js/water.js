import*as e from"three";function h(r=256,p=1){const d=Array.from({length:9},(i,t)=>{const a=l=>{const o=Math.sin((t+1)*12.9898*p+l*78.233)*43758.5453;return o-Math.floor(o)};return{fx:Math.round(a(1)*6)-3||1,fy:Math.round(a(2)*6)-3,a:.6/(t+1)**.5,ph:a(3)*6.283}}),s=document.createElement("canvas");s.width=s.height=r;const m=s.getContext("2d"),c=m.createImageData(r,r);for(let i=0;i<r;i++)for(let t=0;t<r;t++){let a=0,l=0;for(const f of d){const v=(f.fx*t+f.fy*i)/r*2*Math.PI+f.ph;a+=f.a*f.fx*Math.cos(v),l+=f.a*f.fy*Math.cos(v)}const o=new e.Vector3(-a*.15,-l*.15,1).normalize(),n=(i*r+t)*4;c.data[n]=(o.x*.5+.5)*255,c.data[n+1]=(o.y*.5+.5)*255,c.data[n+2]=(o.z*.5+.5)*255,c.data[n+3]=255}m.putImageData(c,0,0);const u=new e.CanvasTexture(s);return u.wrapS=u.wrapT=e.RepeatWrapping,u}function x(){return new e.ShaderMaterial({transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,toneMapped:!1,uniforms:{time:{value:0},strength:{value:.35}},vertexShader:`
      varying vec2 vXZ;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vXZ = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,fragmentShader:`
      uniform float time; uniform float strength; varying vec2 vXZ;
      float caustic(vec2 p, float t) {
        // interference of a few travelling waves, sharpened into bright filaments
        float v = 0.0;
        for (int i = 0; i < 4; i++) {
          float a = float(i) * 1.7;
          vec2 d = vec2(cos(a), sin(a));
          v += sin(dot(p, d) * (2.3 + float(i) * 0.9) + t * (0.9 + float(i) * 0.3) + sin(dot(p, d.yx) * 1.3 + t));
        }
        return pow(clamp(1.0 - abs(v) * 0.45, 0.0, 1.0), 6.0);
      }
      void main() {
        float c = caustic(vXZ * 2.2, time) + 0.6 * caustic(vXZ * 3.1 + 7.0, time * 1.3);
        gl_FragColor = vec4(vec3(0.75, 0.95, 1.0) * c * strength, 1.0);
      }`})}function g(r,p){const d=[];if(r.traverse(t=>{t.isMesh&&t.material?.userData?.water&&d.push(t)}),!d.length)return null;const s=h(256,1),m=h(256,7);s.repeat.set(3,3),m.repeat.set(5,5);const c=new e.MeshPhysicalMaterial({color:16777215,roughness:0,metalness:0,ior:1.333,transmission:1,thickness:.4,attenuationColor:new e.Color(9429999),attenuationDistance:4,normalMap:s,normalScale:new e.Vector2(.12,.12),clearcoat:1,clearcoatRoughness:.02,clearcoatNormalMap:m,clearcoatNormalScale:new e.Vector2(.08,.08),envMapIntensity:1.2,side:e.DoubleSide}),u=x(),i=[];for(const t of d){t.material=c,t.castShadow=!1,t.receiveShadow=!1,t.geometry.computeBoundingBox();const a=t.geometry.boundingBox.clone().applyMatrix4(t.matrixWorld),l=a.getCenter(new e.Vector3),o=p(l.x,a.max.y-.05,l.z,4);if(o!==null&&a.max.y-o>.3){const n=new e.Mesh(t.geometry,u);n.matrixAutoUpdate=!1,n.matrix.copy(t.matrixWorld).premultiply(new e.Matrix4().makeTranslation(0,o+.02-a.max.y,0)),n.renderOrder=1,i.push(n)}}return{extras:i,update(t){s.offset.set(t*.05,t*.03),m.offset.set(-t*.04,t*.05),u.uniforms.time.value=t}}}export{g as createWater};
