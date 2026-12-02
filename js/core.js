/* Orbita core: store, helpers, router, pricing */
(function(){
const O = window.ORBITA;
const ICONS = {
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5L5 20"/>',kiosk:'<rect x="6" y="2" width="12" height="16" rx="2"/><path d="M9 22h6M12 18v4"/>',
 bag:'<path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',wrench:'<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',code:'<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 4l-4 16"/>',
 cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',building:'<rect x="4" y="3" width="10" height="18"/><path d="M14 9h6v12h-6M8 7h2M8 11h2M8 15h2"/>',plane:'<path d="M2 16l20-8-8 20-3-8z"/>',
 megaphone:'<path d="M3 11v3l12 5V6zM15 8a4 4 0 0 1 0 8M6 15l1 5h3l-1-4"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M14.5 9a3 2.5 0 0 0-5 0c0 3 5 1.5 5 4.500a3 2.500 0 0 1-5 0M12 6v1.500M12 16.500V18"/>',
 heart:'<path d="M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11z"/>',home:'<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',food:'<path d="M6 3v8a2 2 0 0 0 4 0V3M8 11v10M17 3c-2 2-2.500 5-2.500 8H17v10"/>',leaf:'<path d="M5 19c0-9 6-15 15-15 0 9-6 15-15 15zM5 19c3-5 6-8 10-10"/>',dots:'<circle cx="5" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="19" cy="12" r="1.500"/>',
 home2:'<path d="M3 12l9-9 9 9M5 10v10h14V10"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',unlock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.500-2"/>',
 life:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500"/><path d="m5.500 5.500 3.500 3.500M15 15l3.500 3.500M18.500 5.500 15 9M9 15l-3.500 3.500"/>',card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 check:'<path d="m5 12 5 5 9-10"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',spark:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',plus:'<path d="M12 5v14M5 12h14"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',download:'<path d="M12 4v11m0 0-4-4m4 4 4-4M4 20h16"/>',send:'<path d="m3 11 18-8-8 18-2-8z"/>'
};
const icon = (n,c='')=>`<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
const esc = s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fm = n=>O.currency+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:(n%1?2:0),maximumFractionDigits:2});
const uid = p=>(p||'id')+Math.random().toString(36).slice(2,9);

/* storage (falls back to memory when localStorage is blocked) */
let mem = null; const KEY='orbita.v1';
const WN='orbita.v1::';
function load(){ try{ const r=localStorage.getItem(KEY); if(r) return JSON.parse(r); }catch(e){} try{ if(String(window.name).indexOf(WN)===0) return JSON.parse(window.name.slice(WN.length)); }catch(e){} return mem || {users:{},session:null}; }
let S = load();
function save(){ mem=S; const j=JSON.stringify(S); try{ localStorage.setItem(KEY, j); return; }catch(e){} try{ window.name=WN+j; }catch(e){} }
const me = ()=> S.session ? S.users[S.session] : null;
function setPath(obj, path, val){ const k=path.split('.'); let o=obj; k.slice(0,-1).forEach(p=>{ o[p]=o[p]||{}; o=o[p]; }); o[k[k.length-1]]=val; }
function getPath(obj, path){ return path.split('.').reduce((o,p)=>o==null?o:o[p], obj); }

/* pricing */
function quote(ids, billing){
  const items = ids.map(id=>O.plans.find(p=>p.id===id)).filter(Boolean);
  const sub = items.reduce((a,p)=>a+p.price,0);
  const bundle = items.length>=O.bundleMin ? sub*O.bundleDiscount : 0;
  const m = sub-bundle;
  const yDisc = billing==='yearly' ? m*O.yearlyDiscount : 0;
  const perMonth = m-yDisc;
  return {items, sub, bundle, yDisc, perMonth, yearTotal: perMonth*12, total: billing==='yearly'? perMonth*12 : perMonth, monthlyNoDisc: sub, savedYear:(sub*12)-(perMonth*12)};
}

let toastT; function toast(msg){ let t=document.querySelector('.toast'); if(!t){ t=document.createElement('div'); t.className='toast'; t.setAttribute('role','status'); document.body.appendChild(t);} t.textContent=msg; t.style.display='block'; clearTimeout(toastT); toastT=setTimeout(()=>t.style.display='none',2800); }

/* actions & router */
const A = {}; const R = {};
function go(path){ if(location.hash==='#'+path) render(); else location.hash = path; }
function route(){ const h = location.hash.replace(/^#/,'')||'/'; const parts=h.split('/').filter(Boolean); return {path:h, parts}; }
function render(){
  const r = route(); const root = document.getElementById('root');
  let key = r.parts[0]||'home';
  const u = me();
  if (key==='app' && !u) return go('/login');
  if (key==='app' && !u.onboarded) return go('/onboarding');
  if (key==='onboarding' && !u) return go('/signup');
  const fn = R[key] || R.home;
  root.innerHTML = fn(r, u);
  window.scrollTo({top:0});
  if (R['after_'+key]) R['after_'+key](r,u);
}
document.addEventListener('click', e=>{
  const el = e.target.closest('[data-act]'); if(!el) return;
  const fn = A[el.dataset.act]; if(!fn) return;
  if (el.tagName==='A' && !el.getAttribute('href')) e.preventDefault();
  fn(el, e);
});
document.addEventListener('change', e=>{
  const el = e.target.closest('[data-model]'); const u = me();
  if (el && u){ let v = el.type==='checkbox'?el.checked:el.value; setPath(u, el.dataset.model, v); save(); if(el.dataset.after && A[el.dataset.after]) A[el.dataset.after](el,e); }
  const c = e.target.closest('[data-change]'); if(c && A[c.dataset.change]) A[c.dataset.change](c,e);
});
document.addEventListener('keydown', e=>{ if(e.key==='Enter'){ const el=e.target.closest('[data-enter]'); if(el && A[el.dataset.enter]){ e.preventDefault(); A[el.dataset.enter](el,e); } } });
window.addEventListener('hashchange', render);

window.Core = {O, icon, esc, fm, uid, S:()=>S, setS:v=>{S=v;}, save, me, setPath, getPath, quote, toast, A, R, go, render, route};
})();
