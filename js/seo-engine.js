/* Orbita SEO / GEO / AEO audit engine. Real checks on a real URL. */
(function(){
const PROXIES = [
  u => ({url:'https://r.jina.ai/'+u, kind:'raw', headers:{'X-Return-Format':'html'}}),
  u => ({url:'https://api.cors.lol/?url='+encodeURIComponent(u), kind:'raw'}),
  u => ({url:'https://api.allorigins.win/get?url='+encodeURIComponent(u), kind:'ao'}),
  u => ({url:'https://api.codetabs.com/v1/proxy?quest='+encodeURIComponent(u), kind:'raw'})
];
const sleep = ms=>new Promise(r=>setTimeout(r,ms));
function timeout(ms){ const c = new AbortController(); setTimeout(()=>c.abort(), ms); return c.signal; }

const Net = {
  mode:null, goodProxy:0,
  async detect(){
    if (this.mode) return this.mode;
    if (/^https?:/.test(location.protocol)){
      try { const r = await fetch('/api/ping',{cache:'no-store',signal:timeout(2500)}); if (r.ok && (await r.json()).ok) return (this.mode='server'); } catch(e){}
    }
    return (this.mode='proxy');
  },
  async page(url, opts={}){
    await this.detect();
    const t0 = performance.now();
    if (this.mode === 'server'){
      const r = await fetch('/api/'+(opts.head?'head':'fetch')+'?url='+encodeURIComponent(url), {signal:timeout(25000)});
      const j = await r.json();
      if (j.error) throw new Error(j.error);
      return {status:j.status, html:j.body, finalUrl:j.finalUrl, ms:j.ms, size:j.size, headers:j.headers, via:'Orbita server'};
    }
    const why = [];
    for (let round=0; round<2; round++){
      for (let k=0;k<PROXIES.length;k++){
        const idx = (this.goodProxy + k) % PROXIES.length;
        const p = PROXIES[idx](url);
        try {
          const r = await fetch(p.url, {signal:timeout(opts.head?12000:30000), headers:p.headers});
          let html, status = r.status;
          if (status===429) { why.push('rate limited'); await sleep(1200); continue; }
          if (p.kind === 'ao'){ const j = await r.json(); html = j.contents || ''; status = (j.status && j.status.http_code) || status; }
          else html = await r.text();
          if (!html || (status >= 500 && html.length < 400)) { why.push('empty answer (HTTP '+status+')'); continue; }
          if (status===401 || status===403 && html.length<600) { why.push('proxy refused'); continue; }
          this.goodProxy = idx;
          return {status: status>=400 ? status : 200, html, finalUrl:url, ms:Math.round(performance.now()-t0), size:html.length, headers:{}, via:'public CORS proxy'};
        } catch(e){ why.push(e && e.name==='AbortError' ? 'timed out' : 'blocked or unreachable'); }
      }
      if (round===0) await sleep(1500);
    }
    const e = new Error('Could not read '+url+' from the browser. All free public proxies failed ('+[...new Set(why)].join(', ')+'). They are shared and often rate limited or blocked by the site. Try again in a minute, or run the app locally with "node server.js" for a reliable fetcher.');
    e.friendly = true; throw e;
  },
  async text(url){ try { const r = await this.page(url); return r.status<400 ? r : null; } catch(e){ return null; } },
  async imageSize(url){
    try {
      if (this.mode === 'server'){ const r = await this.page(url,{head:true}); return r.size || null; }
      const p = PROXIES[this.goodProxy](url);
      const r = await fetch(p.url,{signal:timeout(9000)});
      if (p.kind==='ao') { const j = await r.json(); return (j.contents||'').length*0.75 || null; }
      return (await r.arrayBuffer()).byteLength;
    } catch(e){ return null; }
  },
  async doh(name, type){
    try { const r = await fetch('https://dns.google/resolve?name='+encodeURIComponent(name)+'&type='+type, {signal:timeout(8000)}); const j = await r.json(); return (j.Answer||[]).map(a=>({type:a.type,ttl:a.TTL,data:a.data})); }
    catch(e){ return null; }
  }
};

const STOP = new Set('a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not now of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with you your yours'.split(' '));
const AI_BOTS = ['GPTBot','ChatGPT-User','OAI-SearchBot','ClaudeBot','anthropic-ai','PerplexityBot','Google-Extended','CCBot','Bytespider','Applebot-Extended'];

function normUrl(u){
  u = (u||'').trim(); if (!u) return null;
  if (!/^https?:\/\//i.test(u)) u = 'https://'+u;
  try { const x = new URL(u); x.hash=''; return x.href; } catch(e){ return null; }
}
function abs(href, base){ try { return new URL(href, base).href; } catch(e){ return null; } }

function analyzePage(html, url){
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const q = (s)=>doc.querySelector(s), qa = (s)=>[...doc.querySelectorAll(s)];
  const host = new URL(url).hostname.replace(/^www\./,'');
  const metaC = (n)=>{ const m = q(`meta[name="${n}" i]`) || q(`meta[property="${n}" i]`); return m ? (m.getAttribute('content')||'').trim() : null; };
  const title = (doc.title||'').trim();
  const imgs = qa('img').map(i=>{
    const src = i.getAttribute('src') || i.getAttribute('data-src') || i.getAttribute('data-lazy-src') || (i.getAttribute('srcset')||'').split(/\s+/)[0] || '';
    return { src: abs(src, url), alt: i.hasAttribute('alt') ? i.getAttribute('alt') : null, w:i.getAttribute('width'), h:i.getAttribute('height'), lazy:i.getAttribute('loading')==='lazy' || !!i.getAttribute('data-src'), ext:(src.split('?')[0].split('.').pop()||'').toLowerCase() };
  }).filter(i=>i.src && !i.src.startsWith('data:'));
  const links = qa('a[href]').map(a=>({href:abs(a.getAttribute('href'),url), text:(a.textContent||'').trim(), aria:a.getAttribute('aria-label')||'', hasImgAlt: !!a.querySelector('img[alt]:not([alt=""])'), rel:(a.getAttribute('rel')||'')})).filter(l=>l.href && /^https?:/.test(l.href));
  const internal = links.filter(l=>new URL(l.href).hostname.replace(/^www\./,'')===host);
  const external = links.filter(l=>!internal.includes(l));
  const heads = qa('h1,h2,h3,h4,h5,h6').map(h=>({lvl:+h.tagName[1], text:(h.textContent||'').trim().replace(/\s+/g,' '), el:h}));
  let skipped = 0; heads.forEach((h,i)=>{ if (i>0 && h.lvl>heads[i-1].lvl+1) skipped++; });
  // JSON-LD
  const ld = []; qa('script[type="application/ld+json"]').forEach(s=>{ try { const j = JSON.parse(s.textContent); (function walk(o){ if(Array.isArray(o)) return o.forEach(walk); if(o&&typeof o==='object'){ if(o['@type']) ld.push(o); if(o['@graph']) walk(o['@graph']); } })(j); } catch(e){ ld.push({'@type':'__invalid__'}); } });
  const ldTypes = ld.flatMap(o=>[].concat(o['@type'])).map(String);
  const scriptsAll = qa('script').map(s=>({src:s.getAttribute('src')||'', text:s.src?'':(s.textContent||''), async:s.async||s.defer||s.type==='module', inHead:!!s.closest('head')}));
  const allCode = html;
  // visible text
  const clone = doc.body ? doc.body.cloneNode(true) : null;
  if (clone) clone.querySelectorAll('script,style,noscript,svg,template').forEach(n=>n.remove());
  const text = clone ? (clone.textContent||'').replace(/\s+/g,' ').trim() : '';
  const words = text.toLowerCase().match(/[a-z\u00C0-\u024F\u0900-\u097F0-9']{2,}/g) || [];
  // Q&A pairs for AEO
  let qaPairs = 0, shortAnswers = 0;
  heads.forEach(h=>{ if (/\?\s*$/.test(h.text) || /^(what|how|why|when|where|who|which|can|do|does|is|are|should)\b/i.test(h.text)){ qaPairs++; let n = h.el.nextElementSibling; if (n && /^(P|DIV|UL|OL)$/.test(n.tagName)){ const wc = (n.textContent||'').trim().split(/\s+/).length; if (wc>=15 && wc<=80) shortAnswers++; } } });
  const tracking = {
    ga4: [...new Set((allCode.match(/\bG-[A-Z0-9]{6,12}\b/g)||[]))],
    gtm: [...new Set((allCode.match(/\bGTM-[A-Z0-9]{4,8}\b/g)||[]))],
    ua:  [...new Set((allCode.match(/\bUA-\d{4,10}-\d+\b/g)||[]))],
    gads:[...new Set((allCode.match(/\bAW-\d{6,12}\b/g)||[]))],
    metaPixel: /connect\.facebook\.net\/[a-z_A-Z]+\/fbevents\.js|fbq\s*\(\s*['"]init['"]/.test(allCode),
    metaPixelId: (allCode.match(/fbq\s*\(\s*['"]init['"]\s*,\s*['"]?(\d{8,20})/)||[])[1]||null,
    tiktok: /analytics\.tiktok\.com|ttq\.load/.test(allCode),
    linkedin: /snap\.licdn\.com\/li\.lms-analytics|_linkedin_partner_id/.test(allCode),
    hotjar: /static\.hotjar\.com|hj\(['"]/.test(allCode),
    clarity: /clarity\.ms\/tag|clarity\(['"]/.test(allCode),
    googleVerif: !!q('meta[name="google-site-verification"]')
  };
  return {
    url, title, titleLen:title.length,
    desc: metaC('description'), canonical: (q('link[rel="canonical" i]')||{getAttribute:()=>null}).getAttribute('href'),
    robotsMeta: metaC('robots'), viewport: metaC('viewport'), lang: doc.documentElement.getAttribute('lang'),
    charset: !!(q('meta[charset]') || q('meta[http-equiv="Content-Type" i]')),
    og: {title:metaC('og:title'), desc:metaC('og:description'), image:metaC('og:image'), type:metaC('og:type'), url:metaC('og:url')},
    tw: {card:metaC('twitter:card'), image:metaC('twitter:image')},
    favicon: !!q('link[rel~="icon" i]'),
    h1: heads.filter(h=>h.lvl===1).map(h=>h.text), headings: heads.map(h=>({lvl:h.lvl,text:h.text})).slice(0,60), skippedLevels: skipped,
    images: imgs, links: {internal:internal.map(l=>l.href), external:external.map(l=>l.href), empty: links.filter(l=>!l.text && !l.aria && !l.hasImgAlt).length, nofollow: links.filter(l=>/nofollow/.test(l.rel)).length, total:links.length},
    jsonld: ld, ldTypes, sameAs: ld.flatMap(o=>[].concat(o.sameAs||[])),
    wordCount: words.length, words, text,
    scripts: scriptsAll.length, blockingScripts: scriptsAll.filter(s=>s.src && !s.async && s.inHead).length, stylesheets: qa('link[rel="stylesheet"]').length, inlineBytes: scriptsAll.reduce((a,s)=>a+s.text.length,0),
    htmlBytes: html.length, qaPairs, shortAnswers,
    lists: qa('ul,ol').length, tables: qa('table').length,
    hasAuthor: !!(q('meta[name="author"]') || q('[rel="author"]') || /"author"/.test(allCode)),
    hasDate: !!(q('time[datetime]') || q('meta[property="article:modified_time"]') || /dateModified|datePublished/.test(allCode)),
    hasContact: /tel:|mailto:/.test(allCode) || qa('a[href*="contact" i]').length>0,
    hasAbout: qa('a[href*="about" i]').length>0,
    hasHttpMixed: imgs.some(i=>i.src.startsWith('http://')),
    tracking
  };
}

function keywords(pages, targets){
  const counts = {}, bi = {}; let total = 0;
  pages.forEach(p=>{ p.words.forEach((w,i)=>{ if(STOP.has(w)||w.length<3||/^\d+$/.test(w)) return; counts[w]=(counts[w]||0)+1; total++; const n=p.words[i+1]; if(n&&!STOP.has(n)&&n.length>=3){ const b=w+' '+n; bi[b]=(bi[b]||0)+1; } }); });
  const all = pages.reduce((a,p)=>a+p.words.length,0)||1;
  const top = Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,c])=>({kw:k,count:c,density:+(c/all*100).toFixed(2)}));
  const topBi = Object.entries(bi).filter(([,c])=>c>1).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,c])=>({kw:k,count:c,density:+(c/all*100).toFixed(2)}));
  const home = pages[0];
  const placement = (targets||[]).map(k=>{ const kk=k.toLowerCase(); const cnt = (home.text.toLowerCase().split(kk).length-1); return {kw:k, inTitle:home.title.toLowerCase().includes(kk), inH1:home.h1.join(' ').toLowerCase().includes(kk), inDesc:(home.desc||'').toLowerCase().includes(kk), inUrl:home.url.toLowerCase().includes(kk.replace(/\s+/g,'-')), count:cnt, density:+(cnt*kk.split(/\s+/).length/Math.max(1,home.words.length)*100).toFixed(2)}; });
  return {top, topBi, placement};
}

function robotsInfo(txt){
  if (!txt) return null;
  const blocked = []; let cur = [];
  txt.split(/\r?\n/).forEach(line=>{ const l=line.split('#')[0].trim(); const m=l.match(/^(user-agent|disallow|allow):\s*(.*)$/i); if(!m) return; const k=m[1].toLowerCase(); if(k==='user-agent'){ if(cur.length && cur.lastDis!==undefined){ cur=[]; } cur.push(m[2]); } else if(k==='disallow'){ cur.lastDis = true; if(m[2].trim()==='/'){ cur.forEach(a=>blocked.push(a)); } } });
  return { sitemaps:(txt.match(/^sitemap:\s*(\S+)/gim)||[]).map(s=>s.replace(/^sitemap:\s*/i,'')), blockedAll: blocked.includes('*'), blockedBots: AI_BOTS.filter(b=>blocked.some(x=>x.toLowerCase()===b.toLowerCase())) , mentionsBots: AI_BOTS.filter(b=>new RegExp(b,'i').test(txt)) };
}

async function dnsInfo(host){
  const [a,aaaa,mx,ns,txt,cname,caa,dmarc] = await Promise.all([1,28,15,2,16,5,257].map(t=>Net.doh(host,t)).concat([Net.doh('_dmarc.'+host,16)]));
  const flat = (x)=> (x||[]).map(r=>r.data);
  const txts = flat(txt);
  return { ok: a!==null, A:flat(a).filter(d=>/^\d/.test(d)), AAAA:flat(aaaa), MX:flat(mx), NS:flat(ns), CNAME:flat(cname), CAA:flat(caa), TXT:txts, spf: txts.find(t=>/v=spf1/i.test(t))||null, dmarc: flat(dmarc).find(t=>/v=DMARC1/i.test(t))||null };
}

async function pagespeed(url, key){
  try {
    const u = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&category=seo&category=accessibility&category=best-practices&url='+encodeURIComponent(url)+(key?'&key='+encodeURIComponent(key):'');
    const r = Net.mode==='server' && !key ? await fetch('/api/psi?url='+encodeURIComponent(url),{signal:timeout(85000)}) : await fetch(u,{signal:timeout(70000)}); const j = await r.json();
    if (!j.lighthouseResult) return {error: (j.error&&j.error.message)||'PageSpeed API returned no data'};
    const L = j.lighthouseResult, A = L.audits, c = L.categories;
    const m = id => A[id] ? {v:A[id].numericValue, d:A[id].displayValue, s:A[id].score} : null;
    return { perf:Math.round((c.performance.score||0)*100), seo:c.seo?Math.round(c.seo.score*100):null, a11y:c.accessibility?Math.round(c.accessibility.score*100):null, bp:c['best-practices']?Math.round(c['best-practices'].score*100):null,
      fcp:m('first-contentful-paint'), lcp:m('largest-contentful-paint'), tbt:m('total-blocking-time'), cls:m('cumulative-layout-shift'), si:m('speed-index'), ttfb:m('server-response-time'),
      opps:Object.values(A).filter(a=>a.details&&a.details.type==='opportunity'&&a.score!==null&&a.score<0.9).sort((x,y)=>(y.details.overallSavingsMs||0)-(x.details.overallSavingsMs||0)).slice(0,6).map(a=>({title:a.title,savings:a.displayValue||''})) };
  } catch(e){ return {error: 'PageSpeed API unreachable ('+(e.message||e)+')'}; }
}

function C(cat,id,sev,weight,state,title,detail,fix,urls){ return {cat,id,sev,weight,state,title,detail,fix,urls:urls||[]}; }
// state: 'pass' | 'warn' | 'fail'

function evaluate(res){
  const P = res.pages, home = P[0], n = P.length, checks = [];
  const failing = fn => P.filter(p=>!fn(p)).map(p=>p.url);
  const per = (cat,id,sev,weight,okFn,warnFn,title,detailFn,fix)=>{
    const bad = P.filter(p=>!okFn(p)), warn = warnFn?P.filter(p=>okFn(p)&&warnFn(p)):[];
    const state = bad.length ? 'fail' : warn.length ? 'warn' : 'pass';
    const list = (bad.length?bad:warn).map(p=>p.url);
    checks.push(C(cat,id,sev,weight,state,title,detailFn(bad.length,warn.length,n,home),fix,list));
  };
  // ---- On-page
  per('On-page','title','high',3,p=>p.titleLen>0,p=>p.titleLen<30||p.titleLen>60,'Title tag',(b,w)=>b?`${b} of ${n} page(s) have no <title>.`:w?`${w} page(s) have a title that is too short (<30) or too long (>60 characters). Home: "${home.title}" (${home.titleLen}).`:`Home title looks good (${home.titleLen} characters).`,'Write a unique title of 30 to 60 characters with the main keyword near the start.');
  per('On-page','desc','high',3,p=>!!p.desc,p=>p.desc.length<70||p.desc.length>160,'Meta description',(b,w)=>b?`Meta description is missing on ${b} of ${n} page(s).`:w?`${w} page(s) have a description outside 70 to 160 characters.`:`Meta description present (${home.desc.length} characters).`,'Add <meta name="description" content="..."> of 70 to 160 characters that sells the click.');
  per('On-page','h1','high',3,p=>p.h1.length===1,null,'Single H1 heading',(b)=>b?`${b} page(s) have zero or more than one H1. Home has ${home.h1.length}.`:'Every page has exactly one H1.','Use one H1 per page that describes the page topic.');
  per('On-page','hier','low',1,p=>p.skippedLevels===0,null,'Heading order',(b)=>b?`${b} page(s) skip heading levels (for example H2 to H4).`:'Heading levels are in order.','Keep headings in order: H1, H2, H3, without jumping levels.');
  per('On-page','canon','med',2,p=>!!p.canonical,null,'Canonical tag',(b)=>b?`Canonical link missing on ${b} page(s).`:'Canonical tag present.','Add <link rel="canonical" href="https://..."> to avoid duplicate content.');
  per('On-page','lang','low',1,p=>!!p.lang,null,'Language attribute',(b)=>b?`<html lang> missing on ${b} page(s).`:`lang="${home.lang}" set.`,'Add lang="en" (or your language) on the <html> tag.');
  per('On-page','thin','med',2,p=>p.wordCount>=300,null,'Content length',(b)=>b?`${b} page(s) have under 300 words of text. Home has ${home.wordCount}.`:`Pages have enough text (home ${home.wordCount} words).`,'Add useful, original content: aim for 300+ words on pages you want to rank.');
  per('On-page','og','med',2,p=>p.og.title&&p.og.image&&p.og.desc,null,'Open Graph tags',(b)=>b?`og:title, og:description or og:image missing on ${b} page(s). Links shared on Facebook, LinkedIn and WhatsApp look plain.`:'Open Graph tags complete.','Add og:title, og:description, og:image (1200x630) and og:url.');
  per('On-page','tw','low',1,p=>!!p.tw.card,null,'Twitter / X card',(b)=>b?`twitter:card missing on ${b} page(s).`:'Twitter card present.','Add <meta name="twitter:card" content="summary_large_image">.');
  per('On-page','fav','low',1,p=>p.favicon,null,'Favicon',(b)=>b?'No favicon link found.':'Favicon link present.','Add <link rel="icon" href="/favicon.ico">.');
  // ---- Images
  const allImgs = P.flatMap(p=>p.images.map(i=>({...i,page:p.url})));
  const uniq = {}; allImgs.forEach(i=>{ if(!uniq[i.src]) uniq[i.src]=i; });
  const imgList = Object.values(uniq);
  const noAlt = imgList.filter(i=>i.alt===null), emptyAlt = imgList.filter(i=>i.alt!==null && !i.alt.trim());
  checks.push(C('Images','alt','high',4, noAlt.length?'fail':'pass','Image alt tags', noAlt.length?`${noAlt.length} of ${imgList.length} image(s) have NO alt attribute.`:`All ${imgList.length} images have an alt attribute.`,'Add descriptive alt text to every meaningful image. It helps Google Images, screen readers and AI search.', noAlt.map(i=>i.src)));
  checks.push(C('Images','altempty','low',1, emptyAlt.length>3?'warn':'pass','Empty alt text', emptyAlt.length?`${emptyAlt.length} image(s) have empty alt="". That is fine for decoration, not for content images.`:'No empty alt attributes.','Use alt="" only for purely decorative images.', emptyAlt.map(i=>i.src)));
  const nodim = imgList.filter(i=>!(i.w&&i.h));
  checks.push(C('Images','dim','med',2, nodim.length>imgList.length*0.5?'fail':nodim.length?'warn':'pass','Image width and height', nodim.length?`${nodim.length} image(s) have no width/height. This causes layout shift (CLS).`:'All images declare size.','Add width and height attributes so the browser reserves space.', nodim.map(i=>i.src)));
  const old = imgList.filter(i=>['jpg','jpeg','png','gif','bmp'].includes(i.ext));
  checks.push(C('Images','fmt','med',2, imgList.length && old.length>imgList.length*0.6?'fail':old.length?'warn':'pass','Modern image formats', old.length?`${old.length} of ${imgList.length} image(s) use JPG/PNG/GIF. WebP or AVIF are 25 to 50% smaller.`:'Images use modern formats.','Convert to WebP or AVIF. Use the free Image Compressor in this app.', old.map(i=>i.src)));
  const sized = (res.imageSizes||[]).filter(i=>i.bytes);
  if (sized.length){ const big = sized.filter(i=>i.bytes>200*1024); const sum = sized.reduce((a,i)=>a+i.bytes,0);
    checks.push(C('Images','heavy','high',3, big.length?'fail':'pass','Image weight (compression)', big.length?`${big.length} of ${sized.length} sampled image(s) are over 200 KB. Sample total ${(sum/1024).toFixed(0)} KB. Potential saving about ${(big.reduce((a,i)=>a+i.bytes,0)*0.55/1024).toFixed(0)} KB.`:`Sampled ${sized.length} images, ${(sum/1024).toFixed(0)} KB total. Sizes look fine.`,'Compress to under 150 KB each and serve responsive sizes (srcset).', big.map(i=>i.src+' ('+(i.bytes/1024).toFixed(0)+' KB)')));
  }
  const lazy = imgList.filter(i=>i.lazy).length;
  checks.push(C('Images','lazy','low',1, imgList.length>6&&lazy===0?'warn':'pass','Lazy loading', imgList.length>6&&lazy===0?'No images use loading="lazy". Below-the-fold images slow the first load.':'Lazy loading in use or few images.','Add loading="lazy" to images below the fold.'));
  // ---- Technical
  checks.push(C('Technical','https','high',3, res.origin.startsWith('https:')?'pass':'fail','HTTPS', res.origin.startsWith('https:')?'Site is served over HTTPS.':'Site is not on HTTPS. Browsers show "Not secure".','Install an SSL certificate and redirect http to https.'));
  checks.push(C('Technical','robots','med',2, res.robots?(res.robotsInfo&&res.robotsInfo.blockedAll?'fail':'pass'):'warn','robots.txt', !res.robots?'robots.txt not found.':(res.robotsInfo.blockedAll?'robots.txt blocks all crawlers (Disallow: /).':'robots.txt found.'),'Create /robots.txt that allows crawling and points to your sitemap.'));
  checks.push(C('Technical','sitemap','med',3, res.sitemap?'pass':'fail','XML sitemap', res.sitemap?`Sitemap found at ${res.sitemap}.`:'No sitemap.xml found (checked /sitemap.xml and robots.txt).','Generate sitemap.xml and submit it in Google Search Console.'));
  per('Technical','viewport','high',3,p=>!!p.viewport,null,'Mobile viewport',(b)=>b?`Viewport meta missing on ${b} page(s). Site may not be mobile friendly.`:'Viewport meta present.','Add <meta name="viewport" content="width=device-width, initial-scale=1">.');
  per('Technical','noindex','high',3,p=>!/noindex/i.test(p.robotsMeta||''),null,'Indexable',(b)=>b?`${b} page(s) carry noindex and will not appear on Google.`:'No page carries noindex.','Remove noindex from pages you want to rank.');
  per('Technical','charset','low',1,p=>p.charset,null,'Character encoding',(b)=>b?`No charset declared on ${b} page(s).`:'Charset declared.','Add <meta charset="utf-8"> as the first tag in <head>.');
  const mixed = P.filter(p=>p.hasHttpMixed);
  checks.push(C('Technical','mixed','med',2, mixed.length?'fail':'pass','Mixed content', mixed.length?`${mixed.length} page(s) load images over http.`:'No http images on https pages.','Change image URLs to https.', mixed.map(p=>p.url)));
  per('Technical','emptylinks','low',1,p=>p.links.empty===0,null,'Link text',(b)=>b?`${b} page(s) have links with no text or aria-label.`:'Links have text.','Give every link descriptive text or an aria-label.');
  // ---- Tracking
  const T = res.tracking;
  checks.push(C('Tracking','ga','high',4, (T.ga4.length||T.ua.length)?'pass':'fail','Google Analytics / Google tag', T.ga4.length?`GA4 found: ${T.ga4.join(', ')}.`:T.ua.length?'Only old Universal Analytics found (stopped working in 2023).':'Google tag (gtag.js / GA4) is MISSING in the page source.','Create a GA4 property and add the Google tag, or install it through Google Tag Manager.'));
  checks.push(C('Tracking','gtm','med',2, T.gtm.length?'pass':'warn','Google Tag Manager', T.gtm.length?`GTM found: ${T.gtm.join(', ')}.`:'No Google Tag Manager container found.','Use GTM to manage all tags without code changes.'));
  checks.push(C('Tracking','meta','high',4, T.metaPixel?'pass':'fail','Meta (Facebook) Pixel', T.metaPixel?`Meta Pixel found${T.metaPixelId?' (ID '+T.metaPixelId+')':''}.`:'Meta Pixel is MISSING. You cannot retarget visitors or measure Meta ads conversions.','Add the Meta Pixel base code (Events Manager > Data Sources) or fire it through GTM.'));
  checks.push(C('Tracking','tt','low',1, T.tiktok?'pass':'warn','TikTok Pixel', T.tiktok?'TikTok pixel found.':'No TikTok pixel found. Ignore if you do not run TikTok ads.','Add the TikTok pixel from TikTok Events Manager.'));
  checks.push(C('Tracking','gads','low',1, T.gads.length?'pass':'warn','Google Ads tag', T.gads.length?`Google Ads tag found: ${T.gads.join(', ')}.`:'No Google Ads (AW-) tag found. Ignore if you do not run Google Ads.','Add the Google Ads conversion tag.'));
  checks.push(C('Tracking','gsc','low',1, T.googleVerif?'pass':'warn','Search Console verification', T.googleVerif?'Google site verification tag found.':'No google-site-verification meta tag (might be verified by DNS instead).','Verify the site in Google Search Console.'));
  // ---- Speed (own measurements)
  const sp = res.speed;
  const kb = Math.round(home.htmlBytes/1024);
  checks.push(C('Speed','html','med',2, kb>500?'fail':kb>150?'warn':'pass','HTML size', `Home HTML is ${kb} KB.`,'Reduce inline scripts and markup. Keep HTML under 150 KB.'));
  checks.push(C('Speed','ttfb','high',3, res.ttfb>1800?'fail':res.ttfb>800?'warn':'pass','Server response time', `Home page fetched in ${res.ttfb} ms (measured from ${res.via}, includes network).`,'Use caching, a CDN and faster hosting.'));
  checks.push(C('Speed','block','med',2, home.blockingScripts>3?'fail':home.blockingScripts>0?'warn':'pass','Render-blocking scripts', `${home.blockingScripts} script(s) in <head> without async or defer. ${home.scripts} scripts and ${home.stylesheets} stylesheets in total.`,'Add defer or async to scripts and inline only critical CSS.'));
  if (sp && !sp.error){
    checks.push(C('Speed','psi','high',5, sp.perf>=90?'pass':sp.perf>=50?'warn':'fail','Google PageSpeed (mobile)', `Performance score ${sp.perf}/100. LCP ${sp.lcp?sp.lcp.d:'n/a'}, TBT ${sp.tbt?sp.tbt.d:'n/a'}, CLS ${sp.cls?sp.cls.d:'n/a'}.`,'Fix the opportunities listed in the Speed tab: images, unused JavaScript, caching.'));
  }
  // ---- DNS
  const D = res.dns;
  if (D && D.ok){
    checks.push(C('DNS & security','dnsa','high',3, D.A.length||D.AAAA.length||D.CNAME.length?'pass':'fail','DNS resolves', D.A.length?`A records: ${D.A.join(', ')}.`:'No A record found.','Point the domain to your host with an A or CNAME record.'));
    checks.push(C('DNS & security','spf','med',2, D.spf?'pass':(D.MX.length?'fail':'warn'),'SPF record', D.spf?'SPF found.':'No SPF record. Emails from this domain may go to spam.','Add a TXT record such as "v=spf1 include:_spf.google.com ~all".'));
    checks.push(C('DNS & security','dmarc','med',2, D.dmarc?'pass':(D.MX.length?'fail':'warn'),'DMARC record', D.dmarc?'DMARC found.':'No DMARC record at _dmarc.'+res.host+'.','Add a TXT record at _dmarc with "v=DMARC1; p=none; rua=mailto:you@domain".'));
    checks.push(C('DNS & security','ipv6','low',1, D.AAAA.length?'pass':'warn','IPv6 (AAAA)', D.AAAA.length?'IPv6 enabled.':'No AAAA record. Optional.','Add an AAAA record if your host supports IPv6.'));
    checks.push(C('DNS & security','caa','low',1, D.CAA.length?'pass':'warn','CAA record', D.CAA.length?'CAA found.':'No CAA record. Optional hardening.','Add CAA to control who can issue SSL certificates.'));
  }
  // ---- GEO
  const types = new Set(P.flatMap(p=>p.ldTypes));
  const entityTypes = ['Organization','LocalBusiness','Corporation','Person','Product','Service','Store','HairSalon','Restaurant','ProfessionalService','EducationalOrganization','WebSite'];
  const hasEntity = entityTypes.some(t=>types.has(t)) || [...types].some(t=>/Business|Salon|Store|Restaurant|Clinic|Organization/.test(t));
  checks.push(C('GEO','schema','high',4, types.size?'pass':'fail','Structured data (JSON-LD)', types.size?`Found schema types: ${[...types].join(', ')}.`:'No JSON-LD structured data found. AI engines and Google cannot read your business facts reliably.','Add JSON-LD for Organization or LocalBusiness, plus Product, Service or Article.'));
  checks.push(C('GEO','entity','high',3, hasEntity?'pass':'fail','Business entity schema', hasEntity?'Organization or business entity is defined.':'No Organization / LocalBusiness schema. AI answers cannot confidently name your brand.','Add Organization or LocalBusiness JSON-LD with name, logo, address, phone and url.'));
  const sameAs = new Set(P.flatMap(p=>p.sameAs));
  checks.push(C('GEO','sameas','med',2, sameAs.size>=2?'pass':'fail','Brand profiles (sameAs)', sameAs.size?`${sameAs.size} sameAs profile link(s) in schema.`:'No sameAs links. AI cannot connect your site to your social profiles.','Add sameAs with Instagram, Facebook, LinkedIn, YouTube, Wikipedia or Google Business links.'));
  const ri = res.robotsInfo;
  checks.push(C('GEO','aibots','high',3, !res.robots?'warn':(ri.blockedBots.length||ri.blockedAll?'fail':'pass'),'AI crawlers allowed', !res.robots?'No robots.txt, so AI crawlers are allowed by default.':(ri.blockedBots.length?`robots.txt blocks: ${ri.blockedBots.join(', ')}. You will not be cited by those AI engines.`:ri.blockedAll?'robots.txt blocks all bots including AI crawlers.':`GPTBot, ClaudeBot, PerplexityBot and Google-Extended are not blocked${ri.mentionsBots.length?' (explicitly mentioned: '+ri.mentionsBots.join(', ')+')':''}.`),'Allow GPTBot, ClaudeBot, PerplexityBot and Google-Extended in robots.txt if you want AI citations.'));
  checks.push(C('GEO','llms','low',1, res.llms?'pass':'warn','llms.txt', res.llms?'llms.txt found.':'No /llms.txt. An emerging file that tells AI models what your site is about.','Add /llms.txt with a short summary and links to your key pages.'));
  checks.push(C('GEO','eeat','med',2, (home.hasAuthor||types.has('Person'))&&home.hasAbout?'pass':'warn','Trust signals (E-E-A-T)', `Author info: ${home.hasAuthor?'yes':'no'}. About page link: ${home.hasAbout?'yes':'no'}. Contact link: ${home.hasContact?'yes':'no'}.`,'Show author names, an About page, contact details, reviews and credentials.'));
  const ext = P.reduce((a,p)=>a+p.links.external.length,0);
  checks.push(C('GEO','cite','low',1, ext>=2?'pass':'warn','Outbound citations', `${ext} outbound link(s) across audited pages. AI engines prefer content that cites sources.`,'Cite studies, official sources and partners in your content.'));
  checks.push(C('GEO','fresh','med',2, P.some(p=>p.hasDate)?'pass':'warn','Freshness dates', P.some(p=>p.hasDate)?'Published or modified dates found.':'No datePublished / dateModified found. Freshness is a ranking signal for AI answers.','Add dates in the page and in schema (datePublished, dateModified).'));
  // ---- AEO
  const qaTotal = P.reduce((a,p)=>a+p.qaPairs,0), shortTotal = P.reduce((a,p)=>a+p.shortAnswers,0);
  checks.push(C('AEO','faqschema','high',4, types.has('FAQPage')?'pass':'fail','FAQPage schema', types.has('FAQPage')?'FAQPage schema found.':'No FAQPage schema. Answer engines use it to lift direct answers.','Add an FAQ section with 5 to 8 real customer questions and FAQPage JSON-LD.'));
  checks.push(C('AEO','qa','high',3, qaTotal>=3?'pass':qaTotal>0?'warn':'fail','Question-style headings', `${qaTotal} question-style heading(s) found across audited pages.`,'Write headings as the questions customers ask: "How much does X cost?".'));
  checks.push(C('AEO','short','med',3, shortTotal>=2?'pass':'fail','Short direct answers', `${shortTotal} question heading(s) are followed by a 15 to 80 word answer.`,'Put a 40 to 60 word direct answer right under each question heading, then add detail.'));
  checks.push(C('AEO','lists','low',1, P.some(p=>p.lists+p.tables>0)?'pass':'warn','Lists and tables', P.some(p=>p.lists+p.tables>0)?'Lists or tables found, easy for answer engines to quote.':'No lists or tables found.','Use bullet lists, steps and comparison tables.'));
  checks.push(C('AEO','howto','low',1, ['HowTo','Speakable','QAPage','Article','Product','Service'].some(t=>types.has(t))?'pass':'warn','Answer-friendly schema', 'Looks for HowTo, Speakable, QAPage, Article, Product or Service schema.','Add the schema that matches each page type.'));
  checks.push(C('AEO','descq','low',1, home.desc&&home.desc.length>=70&&home.desc.length<=160?'pass':'warn','Concise summary', home.desc?`Home meta description is ${home.desc.length} characters.`:'No meta description to use as a summary.','Keep a clear 70 to 160 character summary on every page.'));
  return checks;
}

const CAT_GROUP = {'On-page':'seo','Images':'seo','Technical':'seo','Tracking':'tracking','Speed':'speed','DNS & security':'dns','GEO':'geo','AEO':'aeo'};
function score(checks){
  const g = {};
  checks.forEach(c=>{ const k = CAT_GROUP[c.cat]; g[k] = g[k]||{e:0,t:0}; g[k].t += c.weight; g[k].e += c.weight*(c.state==='pass'?1:c.state==='warn'?0.5:0); });
  const out = {}; Object.keys(g).forEach(k=>out[k]=Math.round(g[k].e/g[k].t*100));
  const keys = ['seo','tracking','speed','dns','geo','aeo']; const w = {seo:30,tracking:15,speed:20,dns:5,geo:15,aeo:15};
  let s=0,tw=0; keys.forEach(k=>{ if(out[k]!==undefined){ s+=out[k]*w[k]; tw+=w[k]; } }); out.overall = Math.round(s/tw);
  return out;
}

async function pool(items, size, fn){ let i=0; const out=[]; await Promise.all(Array.from({length:size},async()=>{ while(i<items.length){ const k=i++; out[k]=await fn(items[k],k); } })); return out; }

async function run(input, opts, onProgress){
  const say = (m,p)=>onProgress&&onProgress(m,p);
  const start = normUrl(input); if (!start) throw new Error('Enter a valid website address, for example example.com');
  const u0 = new URL(start); const host = u0.hostname.replace(/^www\./,''); const origin = u0.origin;
  const res = {input:start, host, origin, startedAt:new Date().toISOString(), pages:[], errors:[]};
  say('Connecting to '+u0.hostname+'...',3);
  await Net.detect(); res.via = Net.mode==='server'?'Orbita server':'public CORS proxy';
  const first = await Net.page(start);
  if (first.status>=400 && !first.html) throw new Error('The site answered with HTTP '+first.status+'.');
  res.ttfb = first.ms; res.status = first.status; res.headers = first.headers||{};
  const seenKey = u=>{ try{ const x=new URL(u); return x.origin+x.pathname.replace(/\/$/,''); }catch(e){return u;} };
  const homeUrl = first.finalUrl || start;
  res.pages.push(analyzePage(first.html, homeUrl));
  const seen = new Set([seenKey(homeUrl)]); const queue = []; const max = opts.maxPages||5;
  const pushLinks = p=>p.links.internal.forEach(l=>{ const k=seenKey(l); if(!seen.has(k) && !/\.(pdf|jpe?g|png|gif|webp|svg|zip|mp4|css|js|xml|ico)(\?|$)/i.test(l) && !/#/.test(l)){ seen.add(k); queue.push(l); } });
  pushLinks(res.pages[0]);
  say('Home page analysed. Reading robots.txt, sitemap and DNS...',12);
  const side = Promise.all([
    Net.text(origin+'/robots.txt').then(r=>{ if(r && /user-agent|sitemap|disallow/i.test(r.html)){ res.robots=r.html; res.robotsInfo=robotsInfo(r.html); } }),
    Net.text(origin+'/llms.txt').then(r=>{ if(r && !/<html/i.test(r.html.slice(0,300))) res.llms=true; }),
    dnsInfo(host).then(d=>res.dns=d),
    opts.speed!==false ? pagespeed(homeUrl, opts.psiKey).then(s=>res.speed=s) : Promise.resolve()
  ]);
  // crawl
  let done = 1;
  while (queue.length && res.pages.length < max){
    const batch = queue.splice(0, Math.min(Net.mode==='server'?3:2, max-res.pages.length));
    const got = await Promise.all(batch.map(async u=>{ try{ const r = await Net.page(u); if(r.status<400 && /<html|<body|<head/i.test(r.html)) return analyzePage(r.html, r.finalUrl||u); }catch(e){ res.errors.push(u); } return null; }));
    got.filter(Boolean).forEach(p=>{ res.pages.push(p); pushLinks(p); });
    done = res.pages.length; say(`Crawled ${done} of up to ${max} pages...`, 12+Math.round(done/max*45));
  }
  say('Checking robots.txt, DNS and speed...',60);
  await side;
  if (!res.robotsInfo) res.robotsInfo = {sitemaps:[],blockedAll:false,blockedBots:[],mentionsBots:[]};
  // sitemap
  const smUrl = (res.robotsInfo.sitemaps[0]) || origin+'/sitemap.xml';
  const sm = await Net.text(smUrl);
  if (sm && /<urlset|<sitemapindex/i.test(sm.html)){ res.sitemap = smUrl; res.sitemapUrls = (sm.html.match(/<loc>/g)||[]).length; }
  // image sizes
  say('Measuring image weights...',75);
  const allImgs = [...new Set(res.pages.flatMap(p=>p.images.map(i=>i.src)))].slice(0, opts.imageSample||12);
  res.imageSizes = (await pool(allImgs, 4, async src=>({src, bytes: await Net.imageSize(src)}))).filter(Boolean);
  // tracking union
  const U = {ga4:[],gtm:[],ua:[],gads:[]}; res.tracking = {ga4:[],gtm:[],ua:[],gads:[],metaPixel:false,metaPixelId:null,tiktok:false,linkedin:false,hotjar:false,clarity:false,googleVerif:false};
  res.pages.forEach(p=>{ const t=p.tracking; ['ga4','gtm','ua','gads'].forEach(k=>res.tracking[k]=[...new Set(res.tracking[k].concat(t[k]))]); ['metaPixel','tiktok','linkedin','hotjar','clarity','googleVerif'].forEach(k=>res.tracking[k]=res.tracking[k]||t[k]); res.tracking.metaPixelId = res.tracking.metaPixelId||t.metaPixelId; });
  say('Scoring...',92);
  res.keywords = keywords(res.pages, opts.keywords||[]);
  res.checks = evaluate(res);
  res.scores = score(res.checks);
  res.counts = {fail:res.checks.filter(c=>c.state==='fail').length, warn:res.checks.filter(c=>c.state==='warn').length, pass:res.checks.filter(c=>c.state==='pass').length};
  // slim pages for storage
  res.pages = res.pages.map(p=>({url:p.url,title:p.title,titleLen:p.titleLen,desc:p.desc,h1:p.h1,wordCount:p.wordCount,images:p.images.length,missingAlt:p.images.filter(i=>i.alt===null).length,ldTypes:p.ldTypes,canonical:p.canonical,og:!!(p.og.title&&p.og.image),headings:p.headings,tracking:p.tracking}));
  res.imgPreview = [];
  say('Done',100);
  return res;
}

window.SEO = { run, Net, normUrl, _analyzePage:analyzePage, _evaluate:evaluate };
})();
