const m=["job","mission","story-banner","story-teach"],u=["banner","phone","hint"],l=6;function x({skipLine:p=()=>{}}={}){const h=document.createElement("style");h.textContent=`
  body.touch #job,body.touch #mission,body.touch #story-banner,body.touch #story-teach,body.touch #banner,body.touch #phone,body.touch #hint,
  body.touch #story-sub{pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent}
  body.touch #job,body.touch #mission,body.touch #story-banner,body.touch #story-teach{width:max-content;box-sizing:border-box}   /* (left:50%: else it wraps at half the screen) */
  body.touch #job,body.touch #mission,body.touch #story-banner{max-width:min(64vw,520px);font-size:13px;line-height:1.3;padding:4px 10px}
  body.touch #job b,body.touch #mission b,body.touch #story-banner b{font-size:13px;margin-right:6px}
  body.touch #story-teach{font-size:12.5px;line-height:1.35;padding:3px 10px}
  .tf-fold{font-size:0!important;line-height:0!important;padding:5px 10px!important;transition:none!important}
  .tf-fold>*{display:none!important}
  .tf-fold>b:first-child{display:inline!important;margin:0!important;font-size:12px!important;line-height:14px!important}
  .tf-fold::after{content:'\u25BE';font:700 12px/14px system-ui,sans-serif;color:#fff;margin-left:6px}
  #story-teach.tf-fold>b:first-child{display:none!important}
  #story-teach.tf-fold::after{content:'? commandes';margin:0;color:#ffc23d}
  html.lang-en #story-teach.tf-fold::after{content:'? controls'}
  .tf-gone{opacity:0!important;pointer-events:none!important}
  body.touch #banner.hide,body.touch #phone.hide,body.cinema #job,body.cinema #mission,body.cinema #story-banner,body.cinema #banner,body.cinema #phone,
  body.cinema #hint,body.cinema #story-teach:not(.keep){pointer-events:none}
  body.touch #touch{z-index:5} body.touch #story-sub{z-index:4;width:max-content;box-sizing:border-box}
  body.touch #story-sub .more{font-size:0!important} body.touch #story-sub .more:not(:empty)::after{content:'touchez \u25B8';font-size:12px}
  html.lang-en body.touch #story-sub .more:not(:empty)::after{content:'tap \u25B8'}
  @media (orientation:portrait){html body.touch #story-sub{bottom:244px;font-size:15px;max-width:88vw}}
  @media (orientation:landscape){html body.touch #story-sub{max-width:calc(100vw - 480px);font-size:15px}}`,document.head.append(h);const i=n=>document.getElementById(n),s=n=>(n?.textContent??"").replace(/[\d\s.,:/$%−+-]+/g," ").trim(),a=new Map,c=(n,o)=>n.addEventListener("pointerdown",t=>{document.body.classList.contains("touch")&&(t.preventDefault(),t.stopPropagation(),o(t))});function y(){for(const o of m){const t=i(o);if(!t||a.has(o))continue;const e={gist:"",open:6};a.set(o,e),c(t,()=>{e.open=t.classList.contains("tf-fold")?6:0,f(0)})}for(const o of u){const t=i(o);!t||t.dataset.tf||(t.dataset.tf="1",c(t,e=>{e.target.closest?.("kbd,button")||(t.classList.add("tf-gone"),t.dataset.tfGist=s(t))}),o!=="hint"&&new MutationObserver(()=>t.classList.remove("tf-gone")).observe(t,{childList:!0}))}const n=i("story-sub");n&&!n.dataset.tf&&(n.dataset.tf="1",c(n,()=>p()))}let b=performance.now();function f(n){for(const[t,e]of a){const r=i(t),d=s(r);if(!d){e.gist="",e.open=6,r.classList.remove("tf-fold");continue}d!==e.gist&&(e.gist=d,e.open=6),e.open-=n,r.classList.toggle("tf-fold",e.open<=0)}const o=i("hint");o?.classList.contains("tf-gone")&&(o.hidden||s(o)!==o.dataset.tfGist)&&o.classList.remove("tf-gone")}setInterval(()=>{const n=performance.now(),o=Math.min(1,(n-b)/1e3);b=n,document.body.classList.contains("touch")&&(y(),f(o))},200)}export{x as createTextFold};
