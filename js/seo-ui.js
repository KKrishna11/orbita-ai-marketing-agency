/* Orbita SEO / GEO / AEO UI */
(function(){
const {O,icon,esc,fm,uid,S,save,me,toast,A,R,go,render} = Core;
const Modules = window.Modules, After = window.After;
let st = {running:false, pct:0, msg:'', result:null, tab:'overview', cat:'all', sev:'all', err:'', url:'', pages:5, kw:'', rank:null, comp:{files:[],q:0.75,fmt:'image/webp',out:[]}};
const col = s=> s>=80?'var(--ok)':s>=50?'var(--warn)':'var(--bad)';
const ring = (s,label,cls='')=>`<div class="sc"><div class="ring ${cls}" style="--p:${s};--c:${col(s)}" role="img" aria-label="${label} score ${s} out of 100"><div>${s}</div></div><div><div class="t">${label}</div><div class="s">${s>=80?'Good':s>=50?'Needs work':'Poor'}</div></div></div>`;
const short = u=>{ try{ const x=new URL(u); return x.pathname+(x.search||'')||'/'; }catch(e){ return u; } };
const sevOf = c=>c.state==='pass'?'pass':(c.state==='fail'?(c.weight>=3?'high':'med'):'low');

function form(){
  return `<div class="card mb noprint"><div class="row stackm wrap"><div class="grow" style="min-width:240px"><label class="f" for="seoUrl">Website to audit</label><input id="seoUrl" value="${esc(st.url)}" placeholder="yourbusiness.com" data-enter="seoRun" ${st.running?'disabled':''}></div>
 <div style="width:170px"><label class="f" for="seoPages">Pages to crawl</label><select id="seoPages" ${st.running?'disabled':''}>${[1,5,10,25,50].map(n=>`<option ${st.pages===n?'selected':''} value="${n}">${n} page${n>1?'s':''}</option>`).join('')}</select></div>
 <div class="grow" style="min-width:200px"><label class="f" for="seoKw">Target keywords (optional)</label><input id="seoKw" value="${esc(st.kw)}" placeholder="hair salon mumbai, bridal makeup" ${st.running?'disabled':''}></div>
 <div style="align-self:flex-end"><button class="btn primary" data-act="seoRun" ${st.running?'disabled':''}>${icon('bolt')} ${st.running?'Scanning...':'Run audit'}</button></div></div>
 ${st.err?`<div class="badge bad mt" role="alert" style="white-space:normal">${esc(st.err)}</div>`:''}
 ${st.running?`<div class="mt"><div class="prog"><i id="seoBar" style="width:${st.pct}%"></i></div><div class="small muted mt" id="seoMsg">${esc(st.msg)}</div></div>`:''}
 <div class="hint">Reads the live HTML of your pages, robots.txt, sitemap, DNS records and Google PageSpeed. ${SEO.Net.mode==='server'?'Using the Orbita server fetcher.':'Run <code>node server.js</code> for the most reliable fetching.'}</div></div>`;
}
function view(){
  const r = st.result;
  if (!r) return form()+`<div class="card center" style="padding:40px"><div class="lockedbox" style="padding:0"><div class="ib">${icon('search')}</div><h3>Enter a website to see a real audit</h3><p class="muted">Missing alt tags, meta tags, Google tag, pixels, slow speed, DNS and AI search readiness. Nothing is mocked.</p></div></div>`;
  const tabs = [['overview','Overview'],['issues','All issues ('+(r.counts.fail+r.counts.warn)+')'],['pages','Pages ('+r.pages.length+')'],['images','Images'],['tracking','Tracking & DNS'],['speed','Speed'],['keywords','Keywords & ranking'],['compress','Image compressor']];
  return form()+`<div class="row between wrap mb noprint"><div><b>${esc(r.host)}</b> <span class="muted small">· scanned ${new Date(r.startedAt).toLocaleString()} · ${r.pages.length} page(s) · via ${esc(r.via)}</span></div>
 <div class="row gap-s wrap"><button class="btn sm" data-act="seoCopy">${icon('copy')} Copy JSON</button><button class="btn sm" data-act="seoCsv">${icon('download')} CSV</button><button class="btn sm" data-act="seoPrint">Print report</button></div></div>
 <div class="tabs noprint" role="tablist">${tabs.map(([k,l])=>`<button role="tab" class="${st.tab===k?'on':''}" data-act="seoTab" data-t="${k}">${l}</button>`).join('')}</div>${tab(r)}`;
}
function tab(r){ return ({overview,issues,pages,images,tracking,speed,keywords,compress}[st.tab]||overview)(r); }

function overview(r){
  const s=r.scores, fails=r.checks.filter(c=>c.state==='fail').sort((a,b)=>b.weight-a.weight);
  const chk=id=>r.checks.find(c=>c.id===id);
  const miss=[]; const alt=chk('alt'), desc=chk('desc'), ga=chk('ga'), meta=chk('meta'), psi=chk('psi')||chk('ttfb');
  const pill=(bad,txt)=>`<span class="chip ${bad?'bad':'ok'}">${bad?'✕':'✓'} ${txt}</span>`;
  return `<div class="card mb"><div class="row wrap" style="gap:28px">${ring(s.overall,'Overall','')}<div class="grid g3 grow" style="gap:14px 24px">${ring(s.seo,'SEO','sm')}${ring(s.geo,'GEO','sm')}${ring(s.aeo,'AEO','sm')}${ring(s.speed,'Speed','sm')}${ring(s.tracking,'Tracking','sm')}${s.dns!==undefined?ring(s.dns,'DNS','sm'):''}</div></div>
 <div class="mt"><span class="badge bad">${r.counts.fail} failed</span> <span class="badge warn">${r.counts.warn} warnings</span> <span class="badge ok">${r.counts.pass} passed</span></div></div>
 <div class="card mb"><h3>At a glance</h3>${pill(alt.state==='fail',alt.state==='fail'?alt.urls.length+' image(s) missing alt tag':'Alt tags present')}${pill(desc.state==='fail','Meta description '+(desc.state==='fail'?'missing':'ok'))}${pill(chk('title').state==='fail','Title tag '+(chk('title').state==='fail'?'missing':'ok'))}${pill(ga.state==='fail','Google tag '+(ga.state==='fail'?'missing':'found'))}${pill(meta.state==='fail','Meta pixel '+(meta.state==='fail'?'missing':'found'))}${pill(chk('sitemap').state==='fail','Sitemap '+(chk('sitemap').state==='fail'?'missing':'found'))}${pill(chk('schema').state==='fail','Schema '+(chk('schema').state==='fail'?'missing':'found'))}${pill(chk('faqschema').state==='fail','FAQ schema '+(chk('faqschema').state==='fail'?'missing':'found'))}${psi?pill(psi.state==='fail','Speed '+(psi.state==='fail'?'slow':psi.state==='warn'?'average':'fast')):''}</div>
 <div class="card"><h3>Fix these first</h3>${fails.slice(0,6).map(issue).join('')||'<p class="muted">Nothing critical. Nice work.</p>'}<button class="btn sm" data-act="seoTab" data-t="issues">See all ${r.counts.fail+r.counts.warn} issues</button></div>`;
}
function issue(c){
  const urls = c.urls.length?`<div class="small"><b>Where (${c.urls.length}):</b><ul class="urls">${c.urls.slice(0,40).map(u=>`<li>${esc(u)}</li>`).join('')}</ul></div>`:'';
  return `<details class="issue"><summary><span class="dot ${c.state}">${c.state==='pass'?'✓':c.state==='fail'?'!':'~'}</span><span class="grow"><b>${esc(c.title)}</b> <span class="badge gray">${esc(c.cat)}</span><div class="small muted">${esc(c.detail)}</div></span></summary><div class="body"><div class="fix"><b>How to fix:</b> ${esc(c.fix)}</div>${urls}</div></details>`;
}
function issues(r){
  const cats=['all',...new Set(r.checks.map(c=>c.cat))];
  const list=r.checks.filter(c=>(st.cat==='all'||c.cat===st.cat)&&(st.sev==='all'||c.state===st.sev)).sort((a,b)=>({fail:0,warn:1,pass:2}[a.state]-{fail:0,warn:1,pass:2}[b.state])||b.weight-a.weight);
  return `<div class="row wrap gap-s mb noprint">${cats.map(c=>`<button class="btn sm ${st.cat===c?'primary':''}" data-act="seoCat" data-c="${esc(c)}">${c==='all'?'All':esc(c)}</button>`).join('')}<span class="grow"></span>${['all','fail','warn','pass'].map(c=>`<button class="btn sm ${st.sev===c?'primary':''}" data-act="seoSev" data-c="${c}">${c==='all'?'Any status':c}</button>`).join('')}</div>${list.map(issue).join('')||'<p class="muted">No checks match.</p>'}`;
}
function pages(r){ return `<div class="card tw"><table><thead><tr><th>Page</th><th>Title</th><th>Meta desc</th><th>H1</th><th>Words</th><th>Images</th><th>No alt</th><th>Schema</th></tr></thead><tbody>${r.pages.map(p=>`<tr><td style="word-break:break-all"><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(short(p.url))}</a></td><td>${p.titleLen?`${esc(p.title)} <span class="badge ${p.titleLen>=30&&p.titleLen<=60?'ok':'warn'}">${p.titleLen}</span>`:'<span class="badge bad">missing</span>'}</td><td>${p.desc?`<span class="badge ${p.desc.length>=70&&p.desc.length<=160?'ok':'warn'}">${p.desc.length}</span>`:'<span class="badge bad">missing</span>'}</td><td>${p.h1.length===1?'<span class="badge ok">1</span>':`<span class="badge bad">${p.h1.length}</span>`}</td><td>${p.wordCount}</td><td>${p.images}</td><td>${p.missingAlt?`<span class="badge bad">${p.missingAlt}</span>`:'<span class="badge ok">0</span>'}</td><td>${p.ldTypes.length?esc([...new Set(p.ldTypes)].join(', ')):'<span class="badge bad">none</span>'}</td></tr>`).join('')}</tbody></table></div>`; }
function images(r){
  const alt=r.checks.find(c=>c.id==='alt'), heavy=r.checks.find(c=>c.id==='heavy'), fmt=r.checks.find(c=>c.id==='fmt');
  return `<div class="grid g3 mb"><div class="card stat"><div class="l">Images without alt</div><div class="v" style="color:${alt.urls.length?'var(--bad)':'var(--ok)'}">${alt.urls.length}</div></div><div class="card stat"><div class="l">Heavy images (>200 KB)</div><div class="v">${heavy?heavy.urls.length:'n/a'}</div></div><div class="card stat"><div class="l">Old format (JPG/PNG)</div><div class="v">${fmt.urls.length}</div></div></div>
 <div class="card mb"><h3>Images missing an alt attribute</h3>${alt.urls.length?`<div class="grid g4">${alt.urls.slice(0,24).map(u=>`<div style="font-size:.74rem;word-break:break-all"><div style="aspect-ratio:4/3;background:#eef0f6;border-radius:10px;overflow:hidden;margin-bottom:6px"><img src="${esc(u)}" loading="lazy" referrerpolicy="no-referrer" alt="" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none'"></div>${esc(short(u))}</div>`).join('')}</div>${alt.urls.length>24?`<p class="small muted mt">+${alt.urls.length-24} more in the CSV export.</p>`:''}`:'<p class="muted">Every image has an alt attribute.</p>'}</div>
 <div class="card tw"><h3>Image weights (sample of ${(r.imageSizes||[]).length})</h3><table><thead><tr><th>Image</th><th>Size</th><th></th></tr></thead><tbody>${(r.imageSizes||[]).map(i=>`<tr><td style="word-break:break-all">${esc(short(i.src))}</td><td>${i.bytes?(i.bytes/1024).toFixed(0)+' KB':'unknown'}</td><td>${i.bytes>200*1024?'<span class="badge bad">compress</span>':i.bytes?'<span class="badge ok">ok</span>':''}</td></tr>`).join('')||'<tr><td colspan="3" class="muted">No sizes could be read.</td></tr>'}</tbody></table></div>`;
}
function tracking(r){
  const t=r.tracking, d=r.dns;
  const chip=(ok,l)=>`<span class="chip ${ok?'ok':'bad'}">${ok?'✓ Found':'✕ Missing'} · ${l}</span>`;
  return `<div class="card mb"><h3>Tags and pixels</h3>${chip(t.ga4.length,'Google Analytics 4'+(t.ga4.length?' ('+t.ga4[0]+')':''))}${chip(t.gtm.length,'Google Tag Manager'+(t.gtm.length?' ('+t.gtm[0]+')':''))}${chip(t.metaPixel,'Meta Pixel'+(t.metaPixelId?' ('+t.metaPixelId+')':''))}${chip(t.gads.length,'Google Ads tag')}${chip(t.tiktok,'TikTok Pixel')}${chip(t.linkedin,'LinkedIn Insight')}${chip(t.hotjar||t.clarity,'Heatmaps (Hotjar or Clarity)')}${chip(t.googleVerif,'Search Console verification')}
 <p class="hint">Detection reads the page source. Tags fired only inside Google Tag Manager are not visible here, so a container ID counts as a likely installation.</p></div>
 <div class="card tw"><h3>DNS records for ${esc(r.host)}</h3>${d&&d.ok?`<table><tbody>${[['A',d.A],['AAAA',d.AAAA],['CNAME',d.CNAME],['NS',d.NS],['MX',d.MX],['CAA',d.CAA],['TXT',d.TXT],['SPF',d.spf?[d.spf]:[]],['DMARC',d.dmarc?[d.dmarc]:[]]].map(([k,v])=>`<tr><td style="width:90px"><b>${k}</b></td><td style="word-break:break-all">${v.length?v.map(esc).join('<br>'):`<span class="badge ${k==='SPF'||k==='DMARC'?'bad':'gray'}">none</span>`}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">DNS lookup (Google DNS-over-HTTPS) was blocked or unreachable from this browser.</p>'}</div>`;
}
function speed(r){
  const s=r.speed; const home=r.checks;
  const own=`<div class="card mb"><h3>Measured by Orbita</h3><div class="grid g3"><div><div class="l small muted">Home page response</div><div class="v" style="font-size:1.5rem;font-weight:800">${r.ttfb} ms</div></div><div><div class="l small muted">HTML size</div><div style="font-size:1.5rem;font-weight:800">${(r.checks.find(c=>c.id==='html').detail.match(/\d+ KB/)||['?'])[0]}</div></div><div><div class="l small muted">Render-blocking scripts</div><div style="font-size:1.1rem;font-weight:700">${esc(r.checks.find(c=>c.id==='block').detail.split('.')[0])}</div></div></div></div>`;
  if(!s || s.error) return own+`<div class="card"><h3>Google PageSpeed</h3><div class="badge warn" style="white-space:normal">${esc(s?s.error:'PageSpeed was skipped.')}</div><p class="small muted">The free PageSpeed API is rate limited. Fix: create a free key at Google Cloud (PageSpeed Insights API) and either start the server with <code>PSI_KEY=your_key node server.js</code> or set <code>window.ORBITA_PSI_KEY</code> in index.html.</p></div>`;
  const m=(l,x)=>`<div class="card stat"><div class="l">${l}</div><div class="v">${x?esc(x.d||'n/a'):'n/a'}</div><div class="bar" style="margin-top:6px"><i style="width:${x&&x.s!=null?x.s*100:0}%;background:${x&&x.s>=0.9?'var(--ok)':x&&x.s>=0.5?'var(--warn)':'var(--bad)'}"></i></div></div>`;
  return `<div class="grid g4 mb"><div class="card" style="display:grid;place-items:center">${ring(s.perf,'Performance (mobile)','sm')}</div>${m('Largest Contentful Paint',s.lcp)}${m('Total Blocking Time',s.tbt)}${m('Cumulative Layout Shift',s.cls)}</div><div class="grid g4 mb">${m('First Contentful Paint',s.fcp)}${m('Speed Index',s.si)}<div class="card stat"><div class="l">Lighthouse SEO</div><div class="v">${s.seo??'n/a'}</div></div><div class="card stat"><div class="l">Accessibility / Best practices</div><div class="v">${s.a11y??'n/a'} / ${s.bp??'n/a'}</div></div></div>
 ${own}<div class="card"><h3>Biggest opportunities (Google)</h3>${s.opps.length?s.opps.map(o=>`<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${esc(o.title)}</span><b>${esc(o.savings)}</b></div>`).join(''):'<p class="muted">No major opportunities.</p>'}</div>`;
}
function keywords(r){
  const k=r.keywords;
  return `<div class="grid g2 mb"><div class="card"><h3>Top keywords on your site</h3><table><thead><tr><th>Keyword</th><th>Count</th><th>Density</th></tr></thead><tbody>${k.top.map(x=>`<tr><td>${esc(x.kw)}</td><td>${x.count}</td><td>${x.density}%</td></tr>`).join('')}</tbody></table></div>
 <div class="card"><h3>Top phrases</h3><table><thead><tr><th>Phrase</th><th>Count</th></tr></thead><tbody>${k.topBi.map(x=>`<tr><td>${esc(x.kw)}</td><td>${x.count}</td></tr>`).join('')||'<tr><td class="muted">No repeated phrases.</td></tr>'}</tbody></table></div></div>
 <div class="card mb tw"><h3>Your target keywords on the home page</h3>${k.placement.length?`<table><thead><tr><th>Keyword</th><th>Title</th><th>H1</th><th>Meta desc</th><th>URL</th><th>Uses</th></tr></thead><tbody>${k.placement.map(x=>{ const y=v=>v?'<span class="badge ok">yes</span>':'<span class="badge bad">no</span>'; return `<tr><td><b>${esc(x.kw)}</b></td><td>${y(x.inTitle)}</td><td>${y(x.inH1)}</td><td>${y(x.inDesc)}</td><td>${y(x.inUrl)}</td><td>${x.count} (${x.density}%)</td></tr>`; }).join('')}</tbody></table>`:'<p class="muted">Add target keywords above and run the audit again.</p>'}</div>
 <div class="card"><h3>Google ranking check</h3><p class="small muted">Live ranking needs a search data provider. Orbita's server calls SerpAPI when you start it with <code>SERPAPI_KEY=your_key node server.js</code>.</p><div class="row wrap stackm"><input id="rkKw" placeholder="keyword" style="max-width:280px" value="${esc((st.kw||'').split(',')[0].trim())}"><button class="btn" data-act="seoRank">Check position for ${esc(r.host)}</button></div>${st.rank?`<div class="mt badge ${st.rank.position?'ok':'warn'}" style="white-space:normal">${esc(st.rank.error?st.rank.error:(st.rank.position?'Position '+st.rank.position+' for "'+st.rank.keyword+'"':'Not in the top '+st.rank.checked+' for "'+st.rank.keyword+'"'))}</div>`:''}</div>`;
}
function compress(){
  const c=st.comp;
  return `<div class="card"><h3>Image compressor</h3><p class="muted small">Runs in your browser. Nothing is uploaded. Convert heavy JPG and PNG files to WebP or smaller JPG.</p>
 <div class="row wrap stackm mb"><input type="file" id="cmpFiles" accept="image/*" multiple data-change="cmpPick" style="max-width:340px"><div><label class="f">Quality ${Math.round(c.q*100)}%</label><input type="range" min="30" max="95" value="${Math.round(c.q*100)}" data-change="cmpQ" style="width:160px"></div><div><label class="f">Format</label><select data-change="cmpFmt"><option value="image/webp" ${c.fmt==='image/webp'?'selected':''}>WebP</option><option value="image/jpeg" ${c.fmt==='image/jpeg'?'selected':''}>JPEG</option></select></div></div>
 <div class="tw"><table><thead><tr><th></th><th>File</th><th>Before</th><th>After</th><th>Saved</th><th></th></tr></thead><tbody id="cmpOut">${cmpRows()}</tbody></table></div></div>`;
}
function cmpRows(){ const o=st.comp.out; if(!o.length) return '<tr><td colspan="6" class="muted">Choose images to compress.</td></tr>'; return o.map(x=>`<tr><td><img src="${x.url}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px"></td><td>${esc(x.name)}</td><td>${(x.before/1024).toFixed(0)} KB</td><td>${(x.after/1024).toFixed(0)} KB</td><td><span class="badge ${x.after<x.before?'ok':'warn'}">${Math.round((1-x.after/x.before)*100)}%</span></td><td><a class="btn sm" href="${x.url}" download="${esc(x.dl)}">Download</a></td></tr>`).join(''); }
async function doCompress(){
  const c=st.comp; c.out.forEach(o=>URL.revokeObjectURL(o.url)); c.out=[];
  for (const f of c.files){
    try {
      const bmp = await createImageBitmap(f); const cv=document.createElement('canvas'); cv.width=bmp.width; cv.height=bmp.height; const cx=cv.getContext('2d'); if(c.fmt==='image/jpeg'){ cx.fillStyle='#fff'; cx.fillRect(0,0,cv.width,cv.height); } cx.drawImage(bmp,0,0);
      const blob = await new Promise(r=>cv.toBlob(r,c.fmt,c.q));
      c.out.push({name:f.name,before:f.size,after:blob.size,url:URL.createObjectURL(blob),dl:f.name.replace(/\.[^.]+$/,'')+(c.fmt==='image/webp'?'.webp':'.jpg')});
    } catch(e){ toast('Could not read '+f.name); }
  }
  const el=document.getElementById('cmpOut'); if(el) el.innerHTML=cmpRows();
}
A.cmpPick = el=>{ st.comp.files=[...el.files]; doCompress(); };
A.cmpQ = el=>{ st.comp.q=el.value/100; doCompress(); const l=el.previousElementSibling; if(l) l.textContent='Quality '+el.value+'%'; };
A.cmpFmt = el=>{ st.comp.fmt=el.value; doCompress(); };

A.seoTab = el=>{ st.tab=el.dataset.t; rerender(); };
A.seoCat = el=>{ st.cat=el.dataset.c; rerender(); };
A.seoSev = el=>{ st.sev=el.dataset.c; rerender(); };
A.seoPrint = ()=>window.print();
A.seoCopy = ()=>{ const t=JSON.stringify(st.result,null,2); try{ navigator.clipboard.writeText(t).then(()=>toast('Report JSON copied')).catch(()=>fb(t)); }catch(e){ fb(t); } };
function fb(t){ const a=document.createElement('textarea'); a.value=t; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); toast('Report JSON copied'); }catch(e){ toast('Copy blocked by the browser'); } a.remove(); }
A.seoCsv = ()=>{ const r=st.result; const q=v=>'"'+String(v).replace(/"/g,'""')+'"'; const rows=[['Category','Status','Check','Detail','How to fix','Affected']].concat(r.checks.map(c=>[c.cat,c.state,c.title,c.detail,c.fix,c.urls.join(' | ')])); const blob=new Blob([rows.map(x=>x.map(q).join(',')).join('\n')],{type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='seo-audit-'+r.host+'.csv'; document.body.appendChild(a); a.click(); a.remove(); };
A.seoRank = async ()=>{ const r=st.result; const k=document.getElementById('rkKw').value.trim(); if(!k) return toast('Enter a keyword'); if(SEO.Net.mode!=='server'){ st.rank={error:'Ranking needs the Orbita server. Start it with: SERPAPI_KEY=your_key node server.js'}; return rerender(); } try{ st.rank = await (await fetch('/api/rank?q='+encodeURIComponent(k)+'&domain='+encodeURIComponent(r.host))).json(); }catch(e){ st.rank={error:'Ranking request failed'}; } rerender(); };
A.seoRun = async ()=>{
  if(st.running) return;
  st.url=document.getElementById('seoUrl').value.trim(); st.pages=+document.getElementById('seoPages').value; st.kw=document.getElementById('seoKw').value;
  st.running=true; st.err=''; st.pct=2; st.msg='Starting...'; rerender();
  try{
    const kws=st.kw.split(',').map(s=>s.trim()).filter(Boolean);
    const res = await SEO.run(st.url, {maxPages:st.pages, keywords:kws, psiKey:(window.ORBITA_PSI_KEY||'')}, (m,p)=>{ st.msg=m; st.pct=p; const b=document.getElementById('seoBar'), t=document.getElementById('seoMsg'); if(b) b.style.width=p+'%'; if(t) t.textContent=m; });
    st.result=res; st.tab='overview'; st.rank=null;
    const u=me(); if(u){ u.audits.unshift(res); u.audits=u.audits.slice(0,5); save(); }
  }catch(e){ st.err=e.message||String(e); }
  st.running=false; rerender();
};
function rerender(){ const y=window.scrollY; render(); window.scrollTo({top:y}); }

Modules.seo = u=>{ if(!st.result && u.audits[0]) st.result=u.audits[0]; if(!st.url) st.url=(u.social.website||''); if(!st.kw) st.kw=u.business.keywords||''; return pageHead('SEO, GEO & AEO audit','Real scan of your live website. Alt tags, meta tags, tracking, speed, DNS, schema and AI search readiness.')+view(); };
R['free-audit'] = ()=>{ if(!st.url && window.__pre) st.url=window.__pre(); const u=me(); return `<header class="topnav noprint"><div class="container"><a class="logo" href="#/"><i>◎</i>${O.brand}</a><nav class="navlinks"><a class="l" href="#/pricing">Pricing</a><a class="btn primary sm" href="#/signup">Start free</a></nav></div></header><div class="container section" style="text-align:left"><h2 style="text-align:left">Free website SEO, GEO and AEO audit</h2><p class="muted">Paste any public website. This is a real scan, not a demo.</p>${view()}</div>`; };
})();
