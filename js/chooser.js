import{t as x,tr as D,onLang as F,langSwitch as G}from"./i18n.js";const c=[["printemps","Printemps","\u{1F338}"],["ete","\xC9t\xE9","\u2600\uFE0F"],["automne","Automne","\u{1F342}"],["hiver","Hiver","\u2744\uFE0F"]],Y={printemps:"Spring",ete:"Summer",automne:"Fall",hiver:"Winter"},N=i=>x(c.find(([u])=>u===i)?.[1]??i,Y[i]),P=(i,u)=>`img/people/carousel/${i}${u==="hiver"?"-hiver":""}.webp`,R=`
.chooser{--ch-accent:#e8b04a;--ch-w:170px;display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;user-select:none;-webkit-user-select:none}
.chooser .ch-row{display:flex;align-items:center;justify-content:center;gap:8px;width:100%}
.chooser .ch-arrow{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid #4a4d55;background:rgba(20,22,26,.75);color:#f4f1ea;font:700 20px/1 system-ui,sans-serif;
  cursor:pointer;display:grid;place-items:center;padding:0;transition:border-color .15s,background .15s}
.chooser .ch-arrow:hover{border-color:var(--ch-accent);background:rgba(40,42,48,.9)}
.chooser .ch-seasons{--ch-sgap:182px;position:relative;width:min(620px,86%);height:62px;overflow:hidden}
.chooser .ch-seasons button{position:absolute;left:50%;top:5px;height:52px;min-width:172px;padding:0 20px 0 14px;border-radius:26px;border:2px solid transparent;background:rgba(255,255,255,.05);
  display:flex;align-items:center;justify-content:center;gap:9px;white-space:nowrap;font-size:19px !important;font-weight:800 !important;
  color:#b9b3a6;font:600 14px system-ui,sans-serif;cursor:pointer;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .35s,background .35s,border-color .35s,color .35s}
.chooser .ch-seasons button.on{color:#14161a;background:var(--ch-accent);border-color:var(--ch-accent);cursor:default;box-shadow:0 4px 0 rgba(0,0,0,.35),0 0 22px color-mix(in srgb,var(--ch-accent) 45%,transparent)}
.chooser .ch-emo{font-size:28px;line-height:1;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
.chooser .ch-seasons button.on .ch-emo{animation:ch-emo .55s cubic-bezier(.2,1.6,.4,1)}
@keyframes ch-emo{0%{transform:scale(.4) rotate(-30deg)}100%{transform:none}}
.chooser .ch-row.ch-srow .ch-arrow{width:48px;height:48px;font-size:24px}
.chooser .ch-stage{position:relative;flex:1;height:calc(var(--ch-w) * 1.375 + 24px);overflow:hidden;border-radius:16px;touch-action:pan-y;
  background:var(--ch-bg);transition:background .6s;cursor:grab}
.chooser .ch-stage:active{cursor:grabbing}
.chooser[data-season="printemps"]{--ch-bg:radial-gradient(ellipse at 50% 110%,#4f6b45 0%,#27332a 55%,#17191d 100%)}
.chooser[data-season="ete"]{--ch-bg:radial-gradient(ellipse at 50% 110%,#8a6a2e 0%,#3b3222 55%,#17191d 100%)}
.chooser[data-season="automne"]{--ch-bg:radial-gradient(ellipse at 50% 110%,#8a4a22 0%,#3d2619 55%,#17191d 100%)}
.chooser[data-season="hiver"]{--ch-bg:radial-gradient(ellipse at 50% 110%,#8aa4bf 0%,#34465a 55%,#171b22 100%)}
.chooser .ch-snow{position:absolute;inset:-40px 0 0;pointer-events:none;opacity:0;transition:opacity .6s;
  background-image:radial-gradient(2px 2px at 20px 30px,#fff,transparent),radial-gradient(1.5px 1.5px at 90px 80px,#fff,transparent),
  radial-gradient(2.5px 2.5px at 150px 20px,#fff,transparent),radial-gradient(1.5px 1.5px at 60px 140px,#fff,transparent),radial-gradient(2px 2px at 180px 110px,#fff,transparent);
  background-size:200px 160px;animation:ch-snow 9s linear infinite}
.chooser[data-season="hiver"] .ch-snow{opacity:.55}
@keyframes ch-snow{from{background-position:0 0}to{background-position:-40px 160px}}
.chooser .ch-card{position:absolute;left:50%;bottom:12px;width:var(--ch-w);aspect-ratio:320/440;margin-left:calc(var(--ch-w) / -2);padding:0;border:0;background:none;cursor:pointer;
  transition:transform .4s cubic-bezier(.2,.8,.2,1),opacity .4s,filter .4s;transform-origin:50% 100%;will-change:transform}
.chooser .ch-card img{width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
.chooser .ch-card.on{cursor:default}
.chooser .ch-card.on::after{content:"";position:absolute;left:12%;right:12%;bottom:-6px;height:12px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.55),transparent);z-index:-1}
.chooser .ch-card img.pop{animation:ch-pop .35s ease-out}
@keyframes ch-pop{0%{opacity:.2;transform:scale(.94)}100%{opacity:1;transform:none}}
.chooser .ch-who{text-align:center;min-height:78px;display:flex;flex-direction:column;align-items:center;gap:4px}
.chooser .ch-who b{display:block;font:400 clamp(34px,6vw,52px)/1 "Graff","Arial Black",sans-serif;color:var(--ch-accent);-webkit-text-stroke:2px #000;
  text-shadow:4px 4px 0 #000,0 0 24px rgba(0,0,0,.6);transform:rotate(-3deg);white-space:nowrap}
.chooser .ch-who i{font:800 12px system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#14161a;background:#f4f1ea;padding:3px 10px;transform:rotate(-1.5deg);box-shadow:3px 3px 0 #000}
.chooser .ch-who.slam b{animation:ch-slam .42s cubic-bezier(.2,1.4,.4,1)} .chooser .ch-who.slam i{animation:ch-tag .5s ease-out}
@keyframes ch-slam{0%{opacity:0;transform:rotate(-8deg) scale(1.9)}60%{opacity:1}100%{transform:rotate(-3deg) scale(1)}}
@keyframes ch-tag{0%,30%{opacity:0;transform:translateX(-30px) rotate(-1.5deg)}100%{opacity:1;transform:rotate(-1.5deg)}}
.chooser .ch-count{position:absolute;top:10px;right:14px;z-index:20;font:400 26px/1 "Graff","Arial Black",sans-serif;color:rgba(255,255,255,.85);-webkit-text-stroke:1px #000;text-shadow:2px 2px 0 #000;pointer-events:none}
.chooser .ch-count small{font-size:15px;color:rgba(255,255,255,.5)}
.chooser .ch-spot{position:absolute;left:50%;bottom:-20%;width:min(140%,900px);aspect-ratio:1;transform:translateX(-50%);pointer-events:none;opacity:.5;
  background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.13) 0 6deg,transparent 6deg 18deg);
  -webkit-mask:radial-gradient(closest-side,#000 10%,transparent 72%);mask:radial-gradient(closest-side,#000 10%,transparent 72%);animation:ch-spin 40s linear infinite}
@keyframes ch-spin{to{transform:translateX(-50%) rotate(360deg)}}
.chooser .ch-floor{position:absolute;left:50%;bottom:2px;width:calc(var(--ch-w) * 1.6);height:34px;transform:translateX(-50%);pointer-events:none;border-radius:50%;
  background:radial-gradient(closest-side,color-mix(in srgb,var(--ch-accent) 55%,transparent),transparent);animation:ch-glow 2.4s ease-in-out infinite}
@keyframes ch-glow{50%{opacity:.55}}
.chooser .ch-card.on img{animation:ch-bob 2.4s ease-in-out infinite}
.chooser .ch-card.on img.pop{animation:ch-pop .35s ease-out,ch-bob 2.4s ease-in-out .35s infinite}
@keyframes ch-bob{50%{translate:0 -5px}}
.chooser .ch-flash{position:absolute;inset:0;z-index:30;pointer-events:none;background:radial-gradient(circle at 50% 60%,#fff,rgba(255,255,255,0) 70%);opacity:0}
.chooser.chosen .ch-flash{animation:ch-flash .55s ease-out}
.chooser.chosen .ch-card.on{transform:translateY(-6px) scale(1.14) !important;filter:brightness(1.3) drop-shadow(0 0 18px var(--ch-accent)) !important}
.chooser.chosen .ch-card:not(.on){opacity:0 !important}
@keyframes ch-flash{0%{opacity:.9}100%{opacity:0}}
.chooser[data-season="automne"] .ch-snow{opacity:.8;background-image:radial-gradient(4px 2.5px at 30px 40px,#d9772b,transparent),radial-gradient(3px 4px at 120px 90px,#b5461d,transparent),
  radial-gradient(4px 3px at 170px 20px,#e0a43a,transparent),radial-gradient(3px 2px at 70px 130px,#a0522d,transparent);animation-duration:11s}
.chooser[data-season="printemps"] .ch-snow{opacity:.7;background-image:radial-gradient(3px 2px at 40px 30px,#f7b8cf,transparent),radial-gradient(2px 3px at 140px 100px,#fde2ea,transparent),
  radial-gradient(3px 2.5px at 100px 150px,#f39ab8,transparent);animation-duration:13s}
.chooser[data-season="ete"] .ch-spot{opacity:.75;background:repeating-conic-gradient(from 0deg,rgba(255,214,120,.16) 0 8deg,transparent 8deg 20deg)}
.chooser .ch-go{position:relative;overflow:hidden;text-transform:uppercase;letter-spacing:.06em;box-shadow:0 4px 0 #8a5c12,0 8px 18px rgba(0,0,0,.4);transition:transform .1s,box-shadow .1s}
.chooser .ch-go:active{transform:translateY(3px);box-shadow:0 1px 0 #8a5c12}
.chooser .ch-go::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);transform:translateX(-120%);animation:ch-shine 3s ease-in-out infinite}
@keyframes ch-shine{60%,100%{transform:translateX(120%)}}
.chooser .ch-dots{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;max-width:90%}
.chooser .ch-dots span{width:6px;height:6px;border-radius:50%;background:#4a4d55;transition:background .2s,transform .2s}
.chooser .ch-dots span.on{background:var(--ch-accent);transform:scale(1.4)}
.chooser .ch-go{min-width:220px;padding:11px 22px;border-radius:10px;border:0;background:var(--ch-accent);color:#14161a;font:700 16px system-ui,sans-serif;cursor:pointer}
.chooser .ch-go:hover{filter:brightness(1.08)}
.chooser .ch-hint{color:#7d786e;font-size:12px}
.chooser .ch-lang{display:flex;gap:0;border:1px solid #4a4d55;border-radius:18px;overflow:hidden;background:rgba(20,22,26,.75)}
.chooser .ch-lang button{min-width:46px;height:32px;border:0;background:none;color:#b9b3a6;font:800 13px system-ui,sans-serif;letter-spacing:.08em;cursor:pointer;padding:0 12px}
.chooser .ch-lang button.on{background:var(--ch-accent);color:#14161a}
.chooser .ch-lang button:not(.on):hover{color:#f4f1ea}
.chooser.wait .ch-go,.chooser.wait .ch-card,.chooser.wait .ch-arrow{cursor:progress;opacity:.6}
.chooser .ch-live{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .3s;pointer-events:none;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
.chooser .ch-live.on{opacity:1}
.chooser .ch-card img{transition:opacity .3s} .chooser .ch-card:has(.ch-live.on) img{opacity:0}
@media (hover:none){.chooser .ch-hint{display:none}}
@media (max-width:560px){.chooser .ch-arrow{width:34px;height:34px}.chooser .ch-row.ch-srow .ch-arrow{width:38px;height:38px;font-size:20px}.chooser .ch-seasons{--ch-sgap:128px;width:80%;height:52px}
  .chooser .ch-seasons button{height:44px;min-width:124px;padding:0 14px 0 10px;font-size:16px !important;gap:6px}.chooser .ch-emo{font-size:22px}}`,U=[0,.95,1.65,2.2,2.6],_=[1,.76,.58,.46,.4],J=[1,.8,.45,0,0];function Q({people:i,info:u,avatar:I=0,season:T="ete",label:O=l=>x(`Choisir ${l}`,`Pick ${l}`),onPick:W}){document.getElementById("chooser-css")||document.head.append(Object.assign(document.createElement("style"),{id:"chooser-css",textContent:R}));const l=i.length;let n=Math.max(0,Math.min(l-1,I|0)),d=Math.max(0,c.findIndex(([t])=>t===T)),g=!1;const o=document.createElement("div");o.className="chooser",o.innerHTML=`
    <div class="ch-row ch-srow"><button class="ch-arrow" data-ds="-1">\u2039</button><div class="ch-seasons">${c.map(([t,,a],e)=>`<button data-s="${e}"><span class="ch-emo">${a}</span><span class="ch-sname"></span></button>`).join("")}</div><button class="ch-arrow" data-ds="1">\u203A</button></div>
    <div class="ch-row"><button class="ch-arrow" data-d="-1">\u2039</button><div class="ch-stage"><div class="ch-spot"></div><div class="ch-snow"></div><div class="ch-floor"></div><div class="ch-count"></div><div class="ch-flash"></div>${i.map((t,a)=>`<button class="ch-card" data-avatar="${a}" aria-label="${u[a][0]}"><img alt=""></button>`).join("")}</div><button class="ch-arrow" data-d="1">\u203A</button></div>
    <div class="ch-who"><b></b><i></i></div>
    <div class="ch-dots">${i.map(()=>"<span></span>").join("")}</div>
    <button class="ch-go"></button>
    <div class="ch-hint"></div>`,o.prepend(G("ch-lang"));const b=[...o.querySelectorAll(".ch-card")],f=b.map(t=>t.firstChild),B=[...o.querySelectorAll(".ch-dots span")],q=[...o.querySelectorAll(".ch-seasons button")],z=o.querySelector(".ch-stage"),S=(t,a,e)=>{let r=(t-a)%e;return r>e/2&&(r-=e),r<-e/2&&(r+=e),r};function E(t=!1){const a=c[d][0];o.dataset.season=a,b.forEach((r,s)=>{const p=S(s,n,l),h=Math.min(Math.abs(p),4),H=Math.sign(p);if(r.style.transform=`translateX(calc(var(--ch-w) * ${H*U[h]})) scale(${_[h]})`,r.style.opacity=J[h],r.style.zIndex=10-h,r.style.filter=h?`brightness(${1-h*.18})`:"",r.classList.toggle("on",p===0),r.tabIndex=h<=1?0:-1,h<=3){const k=P(i[s],a);if(!f[s].src.endsWith(k))if(t&&f[s].getAttribute("src")){const C=new Image;C.src=k,C.decode().catch(()=>{}).then(()=>{P(i[s],c[d][0])===k&&(f[s].src=k,f[s].classList.remove("pop"),f[s].offsetWidth,f[s].classList.add("pop"))})}else f[s].src=k}}),B.forEach((r,s)=>r.classList.toggle("on",s===n)),q.forEach((r,s)=>{const p=S(s,d,c.length),h=Math.abs(p);r.style.transform=`translateX(calc(-50% + ${p} * var(--ch-sgap))) scale(${h?.82:1})`,r.style.opacity=h>1?0:h?.75:1,r.classList.toggle("on",p===0),r.tabIndex=h>1?-1:0});const e=o.querySelector(".ch-who");e.dataset.i!==String(n)&&(e.dataset.i=n,e.classList.remove("slam"),e.offsetWidth,e.classList.add("slam")),o.querySelector(".ch-count").innerHTML=`${String(n+1).padStart(2,"0")}<small> / ${l}</small>`,A(),X()}function A(){const[t,a]=u[n],e=o.querySelector(".ch-who");e.querySelector("b").textContent=t,e.querySelector("i").textContent=D(a),o.querySelector(".ch-go").textContent=O(t,N(c[d][0])),q.forEach((s,p)=>{s.querySelector(".ch-sname").textContent=N(c[p][0])}),o.querySelector(".ch-hint").textContent=x("\u2190 \u2192 personnage \xB7 \u2191 \u2193 saison \xB7 Entr\xE9e pour choisir","\u2190 \u2192 character \xB7 \u2191 \u2193 season \xB7 Enter to pick");const r={'[data-ds="-1"]':x("Saison pr\xE9c\xE9dente","Previous season"),'[data-ds="1"]':x("Saison suivante","Next season"),'[data-d="-1"]':x("Personnage pr\xE9c\xE9dent","Previous character"),'[data-d="1"]':x("Personnage suivant","Next character")};for(const[s,p]of Object.entries(r))o.querySelector(s).setAttribute("aria-label",p)}F(()=>A());let m=null,M=0;function X(){m&&(m.canvas.parentElement!==b[n]&&(m.canvas.classList.remove("on"),b[n].append(m.canvas)),clearTimeout(M),M=setTimeout(()=>m.show(i[n],c[d][0]),140))}const v=t=>{g||(n=(n+t+l)%l,E())},L=t=>{g||(d=(d+t+c.length)%c.length,E(!0))},$=()=>{g||(g=!0,o.classList.add("chosen"),setTimeout(()=>{g=!1,o.classList.remove("chosen"),W?.(n,c[d][0])},520))};for(const t of o.querySelectorAll("[data-d]"))t.onclick=()=>v(Number(t.dataset.d));for(const t of o.querySelectorAll("[data-ds]"))t.onclick=()=>L(Number(t.dataset.ds));q.forEach((t,a)=>{t.onclick=()=>{const e=S(a,d,c.length);e&&L(e)}});let y=!1;b.forEach((t,a)=>{t.onclick=()=>{if(y)return;const e=S(a,n,l);e?v(e):$()}}),o.querySelector(".ch-go").onclick=$;let w=null;return z.addEventListener("pointerdown",t=>{w=t.clientX,y=!1}),z.addEventListener("pointermove",t=>{w!=null&&Math.abs(t.clientX-w)>12&&(y=!0)}),addEventListener("pointerup",t=>{if(w==null)return;const a=t.clientX-w,e=b[0].offsetWidth||150;w=null,y&&Math.abs(a)>30&&v(-Math.sign(a)*Math.min(3,Math.max(1,Math.round(Math.abs(a)/(e*.8))))),setTimeout(()=>{y=!1})}),addEventListener("keydown",t=>{if(!o.isConnected||!o.offsetParent||t.repeat&&t.code==="Enter")return;const a={ArrowLeft:()=>v(-1),ArrowRight:()=>v(1),ArrowUp:()=>L(-1),ArrowDown:()=>L(1),Enter:$,NumpadEnter:$}[t.code];a&&(t.preventDefault(),t.stopPropagation(),a())},!0),E(),import("./chooser3d.js").then(t=>{m=t.createLiveFigure(),X()}).catch(()=>{}),{el:o,set(t,a){t!=null&&i[t]&&(n=t);const e=c.findIndex(([r])=>r===a);e>=0&&(d=e),E(!0)},wait(t){g=!!t,o.classList.toggle("wait",g)},get index(){return n},get season(){return c[d][0]}}}export{c as SEASONS,Q as createChooser,P as portrait,N as seasonName};
