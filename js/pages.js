/* Orbita pages: landing, auth, onboarding, app shell */
(function(){
const {O,icon,esc,fm,uid,S,save,me,setPath,getPath,quote,toast,A,R,go,render} = Core;
const logo = (extra='')=>`<a class="logo" href="#/" ${extra}><i>◎</i>${O.brand}<span class="badge" style="margin-left:2px">AI</span></a>`;

function topnav(){ const u=me(); return `<header class="topnav"><div class="container">${logo()}
 <nav class="navlinks"><a class="l" href="#/free-audit">Free SEO audit</a><a class="l" href="#/pricing">Pricing</a>
 ${u?`<a class="btn primary sm" href="#/app/overview">Dashboard</a>`:`<a class="l" href="#/login">Log in</a><a class="btn primary sm" href="#/signup">Start free</a>`}</nav></div></header>`; }
const footer = ()=>`<footer><div class="container">${O.brand} AI Marketing Agency · Demo build for assignment. Payments are simulated.</div></footer>`;

/* ---------- landing ---------- */
R.home = ()=>`${topnav()}
<section class="hero"><div class="container">
 <span class="badge">AI marketing agency for every business</span>
 <h1 style="margin-top:14px">Your whole marketing team,<br><span class="grad">in one dashboard.</span></h1>
 <p class="lead">SEO, GEO and AEO audits that actually scan your site. Lead ads, WhatsApp, RCS and SMS broadcasts, ads tracking, AI video and image makers.</p>
 <div class="audit-box"><input id="heroUrl" placeholder="Enter your website, e.g. yourbusiness.com" data-enter="goAudit" aria-label="Website to audit"><button class="btn primary" data-act="goAudit">Run free audit</button></div>
 <p class="xs muted mt">Free. Real scan of tags, alt text, speed, tracking, DNS, schema and AI-search readiness.</p>
</div></section>
<section class="section"><div class="container"><h2>Everything a marketing agency does</h2><p class="sub">Pick only what you need. Pay monthly or yearly.</p>
<div class="grid g3">${O.plans.map(p=>`<div class="card"><div class="feature"><div class="ib">${icon(p.icon)}</div><div><h3 style="margin-bottom:2px">${p.letter}. ${esc(p.name)}</h3><div class="muted small">${esc(p.short)}</div><div class="mt"><b>${fm(p.price)}</b><span class="muted small"> / month</span></div></div></div></div>`).join('')}</div>
<div class="center mt-l"><a class="btn primary" href="#/signup">Create your account</a> <a class="btn" href="#/pricing">See pricing</a></div></div></section>${footer()}`;
A.goAudit = ()=>{ const v=document.getElementById('heroUrl').value.trim(); sessionStorageSet('orbita.url',v); go('/free-audit'); };
let _mem={}; function sessionStorageSet(k,v){ _mem[k]=v; } window.__pre = ()=>_mem['orbita.url']||'';

/* ---------- pricing ---------- */
R.pricing = ()=>{ const q=quote(O.plans.map(p=>p.id),'yearly'); return `${topnav()}<div class="container section"><h2>Simple pricing</h2><p class="sub">Choose any combination. Select 3 or more and get ${O.bundleDiscount*100}% off. Pay yearly and save another ${O.yearlyDiscount*100}%.</p>
<div class="grid g3">${O.plans.map(p=>`<div class="card"><span class="badge">${p.letter}</span><h3 style="margin-top:8px">${esc(p.name)}</h3><div style="font-size:1.8rem;font-weight:800">${fm(p.price)}<small class="muted small"> /mo</small></div><div class="small muted">${fm(p.price*12*(1-O.yearlyDiscount))} /yr (-${O.yearlyDiscount*100}%)</div><ul class="small muted" style="padding-left:18px">${p.features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>`).join('')}
<div class="card" style="background:linear-gradient(135deg,#5b5bf0,#8b5cf6);color:#fff"><h3>All plans together</h3><div style="font-size:1.8rem;font-weight:800">${fm(q.perMonth)}<small style="font-size:.8rem"> /mo on yearly</small></div><p class="small">Instead of ${fm(q.sub)}/mo. You save ${fm(q.savedYear)} a year.</p><a class="btn" href="#/signup" style="color:#0f1226">Get everything</a></div></div></div>${footer()}`; };

/* ---------- auth ---------- */
function hash(s){ let h=5381; for(const c of s) h=((h<<5)+h+c.charCodeAt(0))|0; return String(h); }
R.signup = ()=>`${topnav()}<div class="auth card"><h2>Create your account</h2><p class="muted">Start with your business details. Takes 3 minutes.</p>
<div class="field"><label class="f" for="su-name">Your name</label><input id="su-name" autocomplete="name"></div>
<div class="field"><label class="f" for="su-email">Work email</label><input id="su-email" type="email" autocomplete="email"></div>
<div class="field"><label class="f" for="su-pass">Password</label><input id="su-pass" type="password" autocomplete="new-password" data-enter="signup"><div class="hint">At least 6 characters. Stored only in this browser (demo).</div></div>
<div id="authErr" class="hint" style="color:var(--bad)" role="alert"></div>
<button class="btn primary" style="width:100%" data-act="signup">Create account</button><p class="small muted center mt">Already have an account? <a href="#/login">Log in</a></p></div>`;
A.signup = ()=>{ const n=document.getElementById('su-name').value.trim(), e=document.getElementById('su-email').value.trim().toLowerCase(), p=document.getElementById('su-pass').value; const er=document.getElementById('authErr');
  if(n.length<2) return er.textContent='Enter your name.'; if(!/^\S+@\S+\.\S+$/.test(e)) return er.textContent='Enter a valid email.'; if(p.length<6) return er.textContent='Password needs 6+ characters.';
  const s=S(); if(s.users[e]) return er.textContent='This email already has an account. Log in instead.';
  s.users[e]={name:n,email:e,pass:hash(p),created:Date.now(),onboarded:false,step:1,business:{type:'',name:'',industry:'',city:'',country:'India',size:'',desc:'',goals:[],keywords:''},social:{},plans:['seo'],billing:'monthly',ids:{},msg:{templates:[],segments:[],campaigns:[],wa:{},rcs:{},sms:{}},ads:{spend:[]},kiosks:[],tickets:[],audits:[]};
  s.session=e; save(); go('/onboarding'); };
R.login = ()=>`${topnav()}<div class="auth card"><h2>Welcome back</h2><p class="muted">Log in to your Orbita dashboard.</p>
<div class="field"><label class="f" for="li-email">Email</label><input id="li-email" type="email" autocomplete="email"></div>
<div class="field"><label class="f" for="li-pass">Password</label><input id="li-pass" type="password" autocomplete="current-password" data-enter="login"></div>
<div id="authErr" class="hint" style="color:var(--bad)" role="alert"></div>
<button class="btn primary" style="width:100%" data-act="login">Log in</button><button class="btn" style="width:100%;margin-top:8px" data-act="demoLogin">Try a demo customer</button>
<p class="small muted center mt">Demo login: <b>demo@orbita.ai</b> / <b>demo123</b></p>
<p class="small muted center mt">New here? <a href="#/signup">Create account</a></p></div>`;
A.login = ()=>{ const e=document.getElementById('li-email').value.trim().toLowerCase(), p=document.getElementById('li-pass').value; if(e==='demo@orbita.ai'&&!S().users[e]) ensureDemo(); const u=S().users[e]; if(!u||u.pass!==hash(p)) return document.getElementById('authErr').textContent='Email or password is wrong.'; S().session=e; save(); go(u.onboarded?'/app/overview':'/onboarding'); };
const ensureDemo = ()=>{ const s=S(); const e='demo@orbita.ai'; if(!s.users[e]){ s.users[e]={name:'Demo Customer',email:e,pass:hash('demo123'),created:Date.now(),onboarded:true,step:5,business:{type:'service',name:'Glow Studio Salon',industry:'Hair and beauty',city:'Mumbai',country:'India',size:'11-50',desc:'Premium salon and spa',goals:['Get more leads','Rank higher on Google'],keywords:'hair salon mumbai, bridal makeup'},social:{website:'https://example.com',instagram:'@glowstudio'},plans:O.plans.map(p=>p.id),billing:'yearly',ids:{},msg:{templates:[],segments:[],campaigns:[],wa:{},rcs:{},sms:{}},ads:{spend:[]},kiosks:[],tickets:[],audits:[]}; }  return e; };
A.demoLogin = ()=>{ const s=S(); const e=ensureDemo(); s.session=e; save(); go('/app/overview'); };
A.logout = ()=>{ S().session=null; save(); go('/'); };

/* ---------- onboarding ---------- */
const STEPS=['Business type','Business details','Goals and plans','Connect accounts','Review'];
const reqFor = t=>({ecom:['Meta Pixel with Purchase and AddToCart events','Product catalog (feed) connected to Meta and Google Merchant Center','Google Ads conversion tag'],service:['Meta Pixel with Lead event','Google Ads call and form conversion tracking','Google Business Profile access'],software:['Meta Pixel with Lead or Signup event','Google Tag with demo-booking conversion','LinkedIn Insight Tag (B2B)'],edu:['Meta Pixel with Lead event','Google Ads lead form conversion','WhatsApp number for admissions'],enterprise:['LinkedIn Insight Tag','Google Ads conversion tag','Meta Pixel for retargeting'],travel:['Meta Pixel with ViewContent and Lead events','Google Ads conversion tag','WhatsApp number for enquiries'],agency:['Client ad account IDs (one per client)','Meta Business Manager access','Google Ads manager (MCC) ID'],finance:['Meta Pixel with Lead event (special ad category: financial)','Google Ads conversion tag','Verified business for ad approval'],health:['Meta Pixel with Lead event (no health data in events)','Google Ads call conversion','Google Business Profile access']}[t]||['Meta Pixel (any website event)','Google Ads conversion tag','Facebook Business Manager access']);
const FIELD = (label,model,ph='',type='text',extra='')=>`<div class="field"><label class="f">${label}</label><input type="${type}" value="${esc(getPath(me(),model)||'')}" placeholder="${esc(ph)}" data-model="${model}" ${extra}></div>`;

R.onboarding = (r,u)=>{
  const st=u.step||1; const q=quote(u.plans,u.billing);
  let body='';
  if(st===1) body=`<h2>What kind of business is it?</h2><p class="muted">We tune your marketing plan, checklist and templates to this.</p><div class="opts" role="radiogroup">${O.types.map(t=>`<button class="opt ${u.business.type===t.id?'sel':''}" role="radio" aria-checked="${u.business.type===t.id}" data-act="pickType" data-id="${t.id}"><span class="ib">${icon(t.icon)}</span><span><b>${esc(t.name)}</b><span class="d">${esc(t.hint)}</span></span></button>`).join('')}</div>`;
  if(st===2) body=`<h2>Tell us about your business</h2><div class="grid g2"><div>${FIELD('Business name','business.name','Glow Studio')}${FIELD('Industry or niche','business.industry','Hair and beauty')}${FIELD('City','business.city','Mumbai')}${FIELD('Country','business.country')}
 <div class="field"><label class="f">Team size</label><select data-model="business.size">${['','Just me','2-10','11-50','51-200','200+'].map(s=>`<option ${u.business.size===s?'selected':''} value="${s}">${s||'Select'}</option>`).join('')}</select></div></div>
 <div><div class="field"><label class="f">What do you sell?</label><textarea data-model="business.desc" placeholder="One or two lines about your products or services">${esc(u.business.desc)}</textarea></div>
 <div class="field"><label class="f">Target keywords (comma separated)</label><input value="${esc(u.business.keywords)}" data-model="business.keywords" placeholder="hair salon mumbai, bridal makeup"><div class="hint">Used for the SEO keyword check.</div></div></div></div>
 <h3 class="mt">Your online presence</h3><p class="muted small">Add what you have. Leave the rest blank.</p><div class="grid g2">${O.channels.map(c=>FIELD(c.label,'social.'+c.id,c.ph)).join('')}</div>`;
  if(st===3) body=`<h2>What do you want to achieve?</h2><div class="opts mb">${O.goals.map(g=>`<button class="opt ${u.business.goals.includes(g)?'sel':''}" data-act="pickGoal" data-g="${esc(g)}" aria-pressed="${u.business.goals.includes(g)}"><b>${esc(g)}</b></button>`).join('')}</div>
 <div class="row between wrap mb"><div><h3 style="margin:0">Choose your plans</h3><div class="muted small">SEO is selected by default. Select ${O.bundleMin}+ plans for ${O.bundleDiscount*100}% off.</div></div>
 <div class="toggle" role="group" aria-label="Billing period"><button class="${u.billing==='monthly'?'on':''}" data-act="bill" data-b="monthly">Monthly</button><button class="${u.billing==='yearly'?'on':''}" data-act="bill" data-b="yearly">Yearly · save ${O.yearlyDiscount*100}%</button></div></div>
 <div class="grid" style="grid-template-columns:1fr 300px;align-items:start" id="planGrid"><div class="grid g2">${O.plans.map(p=>{ const on=u.plans.includes(p.id); return `<div class="plan ${on?'sel':''}" data-act="togglePlan" data-id="${p.id}" tabindex="0" role="checkbox" aria-checked="${on}"><span class="chk">${on?icon('check'):''}</span><span class="badge" style="align-self:flex-start">${p.letter}${p.id==='seo'?' · Default':''}</span><b>${esc(p.name)}</b><div class="price">${fm(u.billing==='yearly'?p.price*(1-O.yearlyDiscount):p.price)}<small> /mo${u.billing==='yearly'?' billed yearly':''}</small></div><div class="muted small">${esc(p.short)}</div></div>`; }).join('')}</div>${summary(q,u)}</div>`;
  if(st===4) body=integrations(u);
  if(st===5) body=`<h2>Review and start</h2><div class="grid" style="grid-template-columns:1fr 320px;align-items:start"><div class="stack"><div class="card flat"><h3>${esc(u.business.name||'Your business')}</h3><div class="muted small">${esc((O.types.find(t=>t.id===u.business.type)||{}).name||'')} · ${esc(u.business.city||'')} ${esc(u.business.country||'')}</div><div class="mt">${u.plans.map(id=>`<span class="badge" style="margin:2px">${O.plans.find(p=>p.id===id).name}</span>`).join('')}</div></div>
 <div class="card flat"><h3>Connected</h3><div class="small">${Object.entries(u.social).filter(([,v])=>v).map(([k,v])=>`<div><b>${esc(k)}</b>: ${esc(v)}</div>`).join('')||'<span class="muted">No social handles added.</span>'}</div></div></div>${summary(q,u,true)}</div>`;
  const last=st===5;
  return `${topnav()}<div class="wizard container"><div class="steps">${STEPS.map((s,i)=>`<div class="${i<st?'on':''}"></div>`).join('')}</div><div class="muted small mb">Step ${st} of ${STEPS.length} · ${STEPS[st-1]}</div><div class="card">${body}
 <div class="row between mt-l">${st>1?`<button class="btn" data-act="stepBack">Back</button>`:'<span></span>'}${last?`<button class="btn primary" data-act="finish">Pay ${fm(q.total)} (demo) and open dashboard</button>`:`<button class="btn primary" data-act="stepNext">Continue</button>`}</div><div id="stepErr" class="hint" style="color:var(--bad);text-align:right" role="alert"></div></div></div>`;
};
function summary(q,u,pay){ return `<aside class="card sum flat"><h3>Your plan</h3>${q.items.map(p=>`<div class="line"><span>${p.letter}. ${esc(p.name)}</span><b>${fm(p.price)}</b></div>`).join('')||'<p class="muted small">Pick at least one plan.</p>'}
 ${q.bundle?`<div class="line" style="color:var(--ok)"><span>${O.bundleDiscount*100}% bundle discount</span><b>-${fm(q.bundle)}</b></div>`:(q.items.length?`<div class="line muted"><span>Add ${O.bundleMin-q.items.length} more for ${O.bundleDiscount*100}% off</span><span></span></div>`:'')}
 ${q.yDisc?`<div class="line" style="color:var(--ok)"><span>Yearly discount ${O.yearlyDiscount*100}%</span><b>-${fm(q.yDisc)}</b></div>`:''}
 <div class="line"><span>Per month</span><b>${fm(q.perMonth)}</b></div>
 <div class="line total"><span>${u.billing==='yearly'?'Billed yearly':'Billed monthly'}</span><span>${fm(q.total)}</span></div>
 ${u.billing==='yearly'&&q.savedYear>0?`<div class="badge ok">You save ${fm(q.savedYear)} a year</div>`:`<div class="hint">Switch to yearly to save ${O.yearlyDiscount*100}% more.</div>`}</aside>`; }
function integrations(u){
  const has=id=>u.plans.includes(id); let out=`<h2>Connect your accounts</h2><p class="muted">Only what your plans need. You can skip anything and add it later.</p>`;
  const req=reqFor(u.business.type);
  if(has('leads')||has('ads')) out+=`<div class="card flat mb"><h3>${icon('target')} Ads accounts</h3><div class="info mb"><b>Not sure what you need?</b> For a <b>${esc((O.types.find(t=>t.id===u.business.type)||{name:'business'}).name)}</b> business we need:<ul style="margin:6px 0 0;padding-left:18px">${req.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>
 <div class="grid g2">${FIELD('Meta Ad account ID','ids.metaAd','act_1234567890123','text','inputmode="text"')}${FIELD('Meta Pixel ID','ids.pixel','15 or 16 digit number')}${FIELD('Google Ads customer ID','ids.gads','123-456-7890')}${FIELD('TikTok Ads account ID (optional)','ids.tiktok','')}</div>
 <details class="small"><summary style="cursor:pointer;font-weight:600">Where do I find these IDs?</summary><ul class="muted"><li><b>Meta Ad account ID:</b> Meta Ads Manager, top-left account dropdown, the number under the account name.</li><li><b>Meta Pixel ID:</b> Meta Events Manager, Data Sources, pick your pixel. It is a 15 or 16 digit number.</li><li><b>Google Ads customer ID:</b> top-right of Google Ads, format 123-456-7890.</li></ul></details>
 <label class="small row gap-s mt"><input type="checkbox" data-model="ids.needHelp" ${u.ids.needHelp?'checked':''}> I do not have these. Our team should set them up for me.</label></div>`;
  if(has('msg')) out+=`<div class="card flat mb"><h3>${icon('chat')} WhatsApp, RCS and SMS</h3><div class="grid g3">
 <div><b>WhatsApp Business</b>${FIELD('Business phone number','msg.wa.number','+91 99999 99999')}${FIELD('Display name','msg.wa.name',u.business.name||'')}<div class="row gap-s"><button class="btn sm" data-act="waOtp">Send OTP</button><input id="waOtp" placeholder="OTP" style="width:100px" data-enter="waVerify"><button class="btn sm primary" data-act="waVerify">Verify</button></div><div class="hint">${u.msg.wa.connected?'<span class="badge ok">Connected</span>':'Demo OTP is 123456.'}</div></div>
 <div><b>RCS agent</b>${FIELD('Agent name','msg.rcs.name',u.business.name||'')}<div class="field"><label class="f">Brand colour</label><input type="color" value="${u.msg.rcs.color||'#5b5bf0'}" data-model="msg.rcs.color" style="height:44px;padding:4px"></div></div>
 <div><b>SMS</b>${FIELD('Sender ID (6 letters)','msg.sms.sender','GLOWST')}<div class="hint">In India a DLT-registered sender ID and templates are required. We help with this after signup.</div></div></div></div>`;
  if(has('seo')) out+=`<div class="card flat mb"><h3>${icon('search')} SEO audit</h3><p class="small muted">We will run your first audit on ${esc(u.social.website||'your website')} as soon as you open the dashboard.</p>${u.social.website?'':'<div class="badge warn">Add your website in step 2 to audit it</div>'}</div>`;
  if(has('kiosk')) out+=`<div class="card flat"><h3>${icon('kiosk')} Kiosk management</h3><p class="small muted">Add devices from the dashboard with their name, device ID and account ID.</p></div>`;
  if(!(has('leads')||has('ads')||has('msg')||has('seo')||has('kiosk'))) out+='<p class="muted">Nothing to connect for your plans.</p>';
  return out;
}
A.pickType = el=>{ const u=me(); u.business.type=el.dataset.id; save(); render(); };
A.pickGoal = el=>{ const u=me(), g=el.dataset.g, a=u.business.goals; const i=a.indexOf(g); i<0?a.push(g):a.splice(i,1); save(); render(); };
A.bill = el=>{ me().billing=el.dataset.b; save(); render(); };
A.togglePlan = el=>{ const u=me(), id=el.dataset.id, i=u.plans.indexOf(id); i<0?u.plans.push(id):u.plans.splice(i,1); save(); render(); };
A.stepBack = ()=>{ const u=me(); u.step=Math.max(1,u.step-1); save(); render(); };
A.stepNext = ()=>{ const u=me(); const er=m=>{ document.getElementById('stepErr').textContent=m; };
  if(u.step===1 && !u.business.type) return er('Pick a business type to continue.');
  if(u.step===2){ if(!u.business.name.trim()) return er('Enter your business name.'); const w=(u.social.website||'').trim(); if(w && !SEO.normUrl(w)) return er('That website address does not look right.'); }
  if(u.step===3 && !u.plans.length) return er('Select at least one plan.');
  if(u.step===4 && (u.plans.includes('leads')||u.plans.includes('ads')) && u.ids.pixel && !/^\d{12,18}$/.test(u.ids.pixel.trim())) return er('Meta Pixel ID is a 15 or 16 digit number.');
  u.step=Math.min(5,u.step+1); save(); render(); };
A.waOtp = ()=>toast('OTP sent (demo). Use 123456.');
A.waVerify = ()=>{ const u=me(); const v=document.getElementById('waOtp').value.trim(); if(v==='123456' && u.msg.wa.number){ u.msg.wa.connected=true; save(); render(); toast('WhatsApp number connected'); } else toast(u.msg.wa.number?'Wrong OTP. Demo OTP is 123456.':'Enter the business phone number first.'); };
A.finish = ()=>{ const u=me(); u.onboarded=true; u.paidAt=Date.now(); save(); toast('Welcome to Orbita'); go('/app/overview'); };

/* ---------- app shell ---------- */
const NAV=[['overview','Overview','home2',null],['seo','SEO, GEO & AEO','search','seo'],['leads','Lead Ads','target','leads'],['msg','Broadcast','chat','msg'],['ads','Ads Manager','chart','ads'],['video','Video Maker','video','video'],['image','Image Maker','image','image'],['kiosk','Kiosks','kiosk','kiosk'],['support','Support','life',null],['billing','Plans and billing','card',null]];
R.app = (r,u)=>{
  const page=r.parts[1]||'overview'; const n=NAV.find(x=>x[0]===page)||NAV[0];
  const locked = n[3] && !u.plans.includes(n[3]);
  const mod = Modules[page]; let inner='';
  if(locked) { const p=O.plans.find(p=>p.id===n[3]); inner=`<div class="card lockedbox"><div class="ib">${icon('lock')}</div><h2>${esc(p.name)} is not in your plan</h2><p class="muted">${esc(p.short)}</p><button class="btn primary" data-act="addPlan" data-id="${p.id}">Add for ${fm(p.price)}/month</button></div>`; }
  else inner = mod? mod(u):'';
  return `<div class="mobtop noprint"><button class="btn sm" data-act="toggleSide" aria-label="Menu">${icon('menu')}</button>${logo()}<span></span></div>
 <div class="shell"><aside class="side noprint" id="side">${logo()}${NAV.map(([k,l,ic,pl])=>`<a class="nv ${k===page?'on':''}" href="#/app/${k}">${icon(ic)}${l}${pl&&!u.plans.includes(pl)?`<span class="lock">${icon('lock')}</span>`:''}</a>`).join('')}
 <div class="me"><b>${esc(u.name)}</b><div class="xs" style="opacity:.7">${esc(u.business.name||u.email)}</div><a href="#" data-act="logout" style="color:#c9cde6;display:inline-block;margin-top:6px;font-weight:600">Log out</a></div></aside>
 <main class="main" id="main">${inner}</main></div>`;
};
R.after_app = (r,u)=>{ const page=r.parts[1]||'overview'; if(After[page]) After[page](u); };
A.toggleSide = ()=>document.getElementById('side').classList.toggle('open');
A.addPlan = el=>{ const u=me(); if(!u.plans.includes(el.dataset.id)) u.plans.push(el.dataset.id); save(); toast('Plan added'); render(); };
const Modules = window.Modules = {}; const After = window.After = {};
window.pageHead = (t,sub,right='')=>`<div class="mhead"><div><h2 style="margin:0">${t}</h2><div class="muted">${sub||''}</div></div><div class="row wrap noprint">${right}</div></div>`;

Modules.overview = u=>{
  const q=quote(u.plans,u.billing); const last=u.audits[0];
  const spend=u.ads.spend.reduce((a,s)=>a+s.amount,0), rev=u.ads.spend.reduce((a,s)=>a+s.revenue,0);
  return pageHead(`Hi ${esc(u.name.split(' ')[0])}`, `${esc(u.business.name||'Your business')} · here is where things stand`)+
 `<div class="grid g4 mb"><div class="card stat"><div class="l">Active plans</div><div class="v">${u.plans.length}</div></div><div class="card stat"><div class="l">${u.billing==='yearly'?'Yearly':'Monthly'} bill</div><div class="v">${fm(q.total)}</div></div>
 <div class="card stat"><div class="l">Latest SEO score</div><div class="v">${last?last.scores.overall+'/100':'Not run'}</div></div><div class="card stat"><div class="l">Ad spend / ROAS</div><div class="v">${u.ads.spend.length?fm(spend)+' · '+(spend?(rev/spend).toFixed(1):0)+'x':'No data'}</div></div></div>
 <div class="grid g2"><div class="card"><h3>Next steps</h3><div class="stack">
 ${u.plans.includes('seo')?`<div class="row between"><span>${last?'Re-run your website audit':'Run your first website audit'}</span><a class="btn sm primary" href="#/app/seo">${last?'Open':'Run now'}</a></div>`:''}
 ${u.plans.includes('msg')?`<div class="row between"><span>${(u.msg.templates||[]).some(t=>t.status==='APPROVED')?'Create a campaign':'Create a WhatsApp template and get it approved'}</span><a class="btn sm" href="#/app/msg">Open</a></div>`:''}
 ${u.plans.includes('kiosk')?`<div class="row between"><span>${u.kiosks.length} kiosk device(s) registered</span><a class="btn sm" href="#/app/kiosk">Manage</a></div>`:''}
 <div class="row between"><span>Need help from a person?</span><a class="btn sm" href="#/app/support">Contact support</a></div></div></div>
 <div class="card"><h3>Your tracking checklist</h3><p class="small muted">Based on your business type. Run the SEO audit to see which are missing on your live site.</p><ul class="small" style="padding-left:18px">${reqFor(u.business.type).map(r=>`<li>${esc(r)}</li>`).join('')}</ul>${last?`<a href="#/app/seo" class="small">Last audit: ${esc(last.host)}, ${new Date(last.startedAt).toLocaleDateString()}</a>`:''}</div></div>`;
};
Modules.billing = u=>{
  const q=quote(u.plans,u.billing);
  return pageHead('Plans and billing','Switch plans any time. Payments are simulated in this demo.')+`<div class="grid" style="grid-template-columns:1fr 320px;align-items:start"><div class="card"><div class="row between mb"><h3 style="margin:0">Your plans</h3><div class="toggle"><button class="${u.billing==='monthly'?'on':''}" data-act="billChange" data-b="monthly">Monthly</button><button class="${u.billing==='yearly'?'on':''}" data-act="billChange" data-b="yearly">Yearly -${O.yearlyDiscount*100}%</button></div></div>
 <div class="stack">${O.plans.map(p=>{ const on=u.plans.includes(p.id); return `<div class="row between wrap" style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b>${p.letter}. ${esc(p.name)}</b><div class="muted small">${esc(p.short)}</div></div><div class="row"><b>${fm(p.price)}/mo</b><button class="btn sm ${on?'':'primary'}" data-act="billPlan" data-id="${p.id}">${on?'Remove':'Add'}</button></div></div>`; }).join('')}
 <div class="row between" style="padding:10px 0"><div><b>Customer Support</b><div class="muted small">Chat and tickets</div></div><span class="badge ok">Included</span></div></div></div>${summary(q,u)}</div>`;
};
A.billChange = el=>{ me().billing=el.dataset.b; save(); render(); };
A.billPlan = el=>{ const u=me(), id=el.dataset.id, i=u.plans.indexOf(id); if(i>=0&&u.plans.length===1) return toast('Keep at least one plan.'); i<0?u.plans.push(id):u.plans.splice(i,1); save(); render(); };
})();
