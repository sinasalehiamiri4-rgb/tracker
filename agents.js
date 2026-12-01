// ایجنت‌های داخل سایت. آدرس Worker را در data-api تگ script بگذار؛ خالی = غیرفعال.
(()=>{const S=document.currentScript,API=((S&&S.dataset.api)||'').replace(/\/$/,'');if(!API)return;
const E=(t,p,...c)=>{const e=document.createElement(t);Object.assign(e,p||{});e.append(...c);return e};
const st=E('style',{textContent:'#agB{position:fixed;inset:auto auto 16px 16px;z-index:50;padding:10px 14px;border-radius:14px;border:1px solid #2d3139;background:#1e2029;color:#fff;font:inherit;cursor:pointer}#agD{max-width:min(520px,92vw);width:100%;border:1px solid #2d3139;border-radius:16px;background:#14161d;color:#fff;font-family:inherit;padding:16px}#agD::backdrop{background:#000a}#agD input[type=text],#agD input[type=password]{width:100%;padding:10px;border-radius:10px;border:1px solid #2d3139;background:#0b0c12;color:#fff;font:inherit;box-sizing:border-box}#agD button{padding:8px 12px;border-radius:10px;border:1px solid #2d3139;background:#1e2029;color:#fff;font:inherit;cursor:pointer;margin:4px 2px}#agD button.on{background:#6366f1}#agD li{margin:8px 0}#agD small{opacity:.7}'});
let mode='search',cfg={search:1,recommend:1,summary:1,personal:1},tok=sessionStorage.getItem('anitracker_admin')||'';
const L={search:'جست‌وجوی هوشمند',recommend:'پیشنهاد',summary:'خلاصه'};
const inp=E('input',{type:'text',maxLength:300,placeholder:'مثلاً: انیمه‌ی ورزشی کوتاه که تموم شده'}),per=E('input',{type:'checkbox'}),out=E('div'),tabs=E('div'),adm=E('div');
const prof=()=>{try{return(typeof list!=='undefined'?list:[]).slice(0,60).map(x=>x.name+' ['+(x.type||'')+(x.state?'/'+x.state:'')+']').join('; ').slice(0,1500)}catch(e){return''}};
const say=(...n)=>{out.replaceChildren(...n)};
async function go(){const q=inp.value.trim();if(!q)return;say(E('small',{textContent:'در حال فکر کردن...'}));
 try{const r=await fetch(API+'/agent/'+mode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,profile:per.checked&&cfg.personal?prof():''})}),j=await r.json();
  if(!r.ok)return say(E('small',{textContent:j.error==='rate limit'?'سقف درخواست ساعتی پر شد.':j.error==='agent disabled'?'این ایجنت فعلاً خاموشه.':'خطا، دوباره امتحان کن.'}));
  if(j.items)say(E('ul',{},...j.items.map(x=>E('li',{},E('b',{textContent:x.title}),E('br'),E('small',{textContent:x.why})))));else say(E('p',{textContent:j.summary}))}catch(e){say(E('small',{textContent:'اتصال برقرار نشد.'}))}}
const draw=()=>{tabs.replaceChildren(...Object.keys(L).filter(k=>cfg[k]).map(k=>E('button',{textContent:L[k],className:k===mode?'on':'',onclick:()=>{mode=k;draw()}})));perL.hidden=!cfg.personal||mode==='summary'};
const perL=E('label',{},per,' استفاده از لیست من ',E('small',{textContent:'(فقط نام‌ها همین یک‌بار به ایجنت می‌رن؛ ذخیره نمی‌شن)'}));
const dlg=E('dialog',{id:'agD'},E('h3',{textContent:'دستیار هوشمند'}),tabs,inp,perL,E('div',{},E('button',{textContent:'بپرس',onclick:go}),E('button',{textContent:'بستن',onclick:()=>dlg.close()})),out,adm);
inp.onkeydown=e=>{if(e.key==='Enter')go()};
async function admin(){if(!tok){tok=prompt('توکن مدیر:')||'';if(!tok)return;sessionStorage.setItem('anitracker_admin',tok)}
 const H={Authorization:'Bearer '+tok,'Content-Type':'application/json'};const r=await fetch(API+'/admin/config',{headers:H});
 if(!r.ok){sessionStorage.removeItem('anitracker_admin');tok='';return adm.replaceChildren(E('small',{textContent:'دسترسی رد شد.'}))}
 const c=await r.json();adm.replaceChildren(E('hr'),...Object.keys(c).map(k=>E('label',{style:'display:block'},E('input',{type:'checkbox',checked:!!c[k],onchange:async e=>{c[k]=e.target.checked?1:0;await fetch(API+'/admin/config',{method:'POST',headers:H,body:JSON.stringify(c)});cfg=c;draw()}}),' '+k)))}
addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&e.key==='A'){dlg.showModal();admin()}});
const btn=E('button',{id:'agB',textContent:'🤖 دستیار',onclick:()=>{dlg.showModal();inp.focus()}});
fetch(API+'/config').then(r=>r.json()).then(c=>{cfg=c;if(!Object.keys(L).some(k=>c[k]))return;if(!c[mode])mode=Object.keys(L).find(k=>c[k]);draw();document.head.append(st);document.body.append(btn,dlg)}).catch(()=>{});
})();
