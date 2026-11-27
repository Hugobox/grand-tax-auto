import*as l from"three";const u=["photo","transparent","grille","masque"];let i=null;function n(){return i||(i=new l.ShaderMaterial({transparent:!0,depthWrite:!1,side:l.DoubleSide,fog:!1,uniforms:{color:{value:new l.Color(4054148)},size:{value:2}},vertexShader:`
      varying vec3 vWorld;
      void main() {
        vec4 local = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          local = instanceMatrix * local;
        #endif
        vec4 w = modelMatrix * local;
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,fragmentShader:`
      uniform vec3 color;
      uniform float size;
      varying vec3 vWorld;
      void main() {
        vec3 p = vWorld / size;
        vec3 d = abs(fract(p - 0.5) - 0.5) / fwidth(p);
        float line = 1.0 - clamp(min(min(d.x, d.y), d.z), 0.0, 1.0);
        gl_FragColor = vec4(color, mix(0.06, 0.85, line));
        #include <colorspace_fragment>
      }`}),i)}function d(s,t){s.visible=t!=="masque",s.traverse(a=>{a.isMesh&&(a.userData.photo||(a.userData.photo=a.material,a.userData.glass=a.material.clone(),Object.assign(a.userData.glass,{transparent:!0,opacity:.35*a.material.opacity,depthWrite:!1})),a.material=t==="grille"?n():t==="transparent"?a.userData.glass:a.userData.photo,a.castShadow=t==="photo",a.renderOrder=t==="photo"?0:1)})}function f(s,t,a){const o=[];s.traverse(e=>{e.isMesh&&(e.material.toneMapped=!1,e.material.userData.base=e.material.color.clone(),e.userData.photo=e.material,e.userData.glass=e.material.clone(),Object.assign(e.userData.glass,{transparent:!0,opacity:.35,depthWrite:!1}),o.push(e),a.push(e))});const c=n();return{setNight(e){for(const r of o)for(const p of[r.userData.photo,r.userData.glass])p.color.copy(r.userData.photo.userData.base).multiplyScalar(e?.16:1)},set mode(e){s.visible=e!=="masque";for(const r of o)r.material=e==="grille"?c:e==="transparent"?r.userData.glass:r.userData.photo,r.castShadow=e==="photo",r.renderOrder=e==="photo"?0:1;t.shadowMap.needsUpdate=!0}}}export{u as HOOD_MODES,f as createNeighbourhood,d as styleGroup};
