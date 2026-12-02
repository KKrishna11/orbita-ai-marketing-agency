// Orbita local server. No dependencies. Run: node server.js  ->  http://localhost:8787
// Serves the app and gives the SEO audit a reliable page fetcher (browsers block cross-site fetches).
const http = require('http'), fs = require('fs'), path = require('path'), dns = require('dns').promises, net = require('net');
// Load .env (KEY=value per line) from this folder. Real environment variables win.
try { fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => { const m = l.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/); if (m && !l.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2'); }); } catch (e) {}
const PORT = process.env.PORT || 8787;
const MIME = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon'};

function isPrivate(ip){
  if (net.isIPv6(ip)) return ip === '::1' || /^f[cd]/i.test(ip) || /^fe80/i.test(ip);
  const p = ip.split('.').map(Number);
  return p[0]===10 || p[0]===127 || p[0]===0 || (p[0]===172 && p[1]>=16 && p[1]<=31) || (p[0]===192 && p[1]===168) || (p[0]===169 && p[1]===254);
}
async function safeUrl(u){
  const url = new URL(u);
  if (!/^https?:$/.test(url.protocol)) throw new Error('Only http and https URLs are allowed');
  const addrs = await dns.lookup(url.hostname, {all:true});
  if (addrs.some(a => isPrivate(a.address))) throw new Error('Private addresses are blocked');
  return url;
}
async function grab(u, method='GET', max=3_000_000){
  let url = await safeUrl(u), hops = 0, t0 = Date.now();
  for(;;){
    const r = await fetch(url, {method, redirect:'manual', headers:{'user-agent':'OrbitaAuditBot/1.0 (+seo audit)','accept':'text/html,*/*'}, signal: AbortSignal.timeout(15000)});
    if ([301,302,303,307,308].includes(r.status) && r.headers.get('location') && hops++ < 5){ url = await safeUrl(new URL(r.headers.get('location'), url).href); continue; }
    let body = '';
    if (method === 'GET'){
      const ct = r.headers.get('content-type') || '';
      if (/text|json|xml|javascript/.test(ct) || !ct){ body = (await r.text()).slice(0, max); } else { await r.arrayBuffer(); }
    }
    const headers = {}; r.headers.forEach((v,k)=>headers[k]=v);
    return {status:r.status, finalUrl:url.href, ms:Date.now()-t0, headers, body, size: Number(headers['content-length']||body.length||0)};
  }
}
async function rank(q, domain){
  const key = process.env.SERPAPI_KEY;
  if (!key) return {error:'Set the SERPAPI_KEY environment variable to enable live ranking.'};
  const r = await fetch('https://serpapi.com/search.json?engine=google&num=100&q='+encodeURIComponent(q)+'&api_key='+key);
  const j = await r.json();
  const list = (j.organic_results||[]);
  const i = list.findIndex(o => (o.link||'').includes(domain));
  return {keyword:q, position: i<0 ? null : (list[i].position||i+1), checked:list.length};
}
const send = (res, code, obj) => { res.writeHead(code, {'content-type':'application/json','cache-control':'no-store'}); res.end(JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (u.pathname === '/api/ping') return send(res, 200, {ok:true});
    if (u.pathname === '/api/fetch') return send(res, 200, await grab(u.searchParams.get('url')));
    if (u.pathname === '/api/head')  return send(res, 200, await grab(u.searchParams.get('url'), 'HEAD'));
    if (u.pathname === '/api/psi') { const k = process.env.PSI_KEY ? '&key='+process.env.PSI_KEY : ''; const r = await fetch('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&category=seo&category=accessibility&category=best-practices&url='+encodeURIComponent(u.searchParams.get('url'))+k, {signal: AbortSignal.timeout(80000)}); return send(res, 200, await r.json()); }
    if (u.pathname === '/api/rank')  return send(res, 200, await rank(u.searchParams.get('q'), u.searchParams.get('domain')));
    let f = path.join(__dirname, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
    if (!f.startsWith(__dirname) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(__dirname, 'index.html');
    res.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream'});
    fs.createReadStream(f).pipe(res);
  } catch (e) { send(res, 502, {error: String(e.message || e)}); }
}).listen(PORT, () => console.log('Orbita running on http://localhost:' + PORT));
