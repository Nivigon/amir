// De versiecontrole in de lobby (mpCode): een host en gasten met dezelfde, een oudere, een nieuwere of een versie van voor de controle.
// Alleen de lobby, zonder PeerJS; bijna twee minuten.   node tools/versiecontrole_test.js [--shots map]        exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), i = process.argv.indexOf('--shots'), shots = i > 0 && process.argv[i + 1]; if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const NU = 'Sun, 27 Dec 2026 20:00:00 GMT', OUD = 'Sun, 27 Dec 2026 18:00:00 GMT', bron = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
// /nu, /zelfde (later uitgerold, zelfde code), /oud (andere code, ouder) en /voor (stuurt en leest geen code, zoals een pagina van voor de controle)
const PAG = { '/nu': [bron, NU], '/zelfde': [bron, OUD], '/oud': [bron.replace('const MP_CODE = {', 'const MP_CODE = { oud: 1,'), OUD],
  '/voor': [bron.replace("pvpZendAan(0, { t: 'code', ...mpCodeIk() });", '').replaceAll(', cd: mpCodeIk() }', ' }').replace("function mpCodeStand(p){", 'function mpCodeStand(p){ return null;'), OUD] };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if (PAG[u]){ r.writeHead(200, { 'Content-Type': 'text/html', 'Last-Modified': PAG[u][1] }); r.end(PAG[u][0]); return; }
  fs.readFile(path.join(ROOT, u), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), wacht = ms => new Promise(o => setTimeout(o, ms));
  const open = async u => { const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => meld(false, u + ': ' + e.message));
    await p.route(x => !x.href.startsWith('http://127.0.0.1'), r => r.abort()); await p.goto('http://127.0.0.1:' + srv.address().port + u, { timeout: 120000 }); await p.waitForFunction(() => typeof pvpVerbonden === 'function' && typeof mpCode === 'function');
    await p.evaluate(() => { window.C = {}; window.conn = id => C[id] = { open: true, h: {}, metadata: {}, on(k, f){ (this.h[k] = this.h[k] || []).push(f); }, send(o){ window.stuur(id, JSON.stringify(o)); }, close(){ this.open = false; } };
      window.binnen = (id, s) => { const c = C[id]; if (c && c.open) for (const f of c.h.data || []) f(JSON.parse(s)); }; showMenu('menuPvp'); }); return p; };
  const proef = async (hu, gu, wil) => {
    const H = await open(hu), G = []; for (const u of gu) G.push(await open(u));
    await H.exposeFunction('stuur', (id, s) => { G[id].evaluate(s => binnen('h', s), s).catch(() => {}); });
    for (let n = 0; n < G.length; n++) await G[n].exposeFunction('stuur', (id, s) => { H.evaluate(([n, s]) => binnen(n, s), [n, s]).catch(() => {}); });
    for (let n = 0; n < G.length; n++){ await G[n].evaluate(() => pvpVerbonden(conn('h'), false)); await H.evaluate(n => pvpNieuweGast(conn(n)), n); }
    await wacht(gu.includes('/voor') ? 4800 : 900);
    for (const g of G) if (await g.evaluate(() => !document.getElementById('mpready').disabled)) await g.click('#mpready');
    await wacht(500);
    const st = p => p.evaluate(() => ({ regel: document.getElementById('mpversie').classList.contains('on') ? document.querySelector('#mpversie span').textContent : '', knop: document.getElementById('mpversie').classList.contains('on') && document.getElementById('mpververs').style.display !== 'none',
      ready: document.getElementById('mpready').disabled, start: document.getElementById('mpstart').disabled, uitleg: document.getElementById('mpstartuitleg').textContent }));
    const uit = { h: await st(H), g: [] }; for (const g of G) uit.g.push(await st(g));
    const naam = 'host ' + hu + ', gast ' + gu.join(' en '); meld(wil(uit), naam + ' ' + JSON.stringify(uit));
    if (shots){ const n = path.join(shots, naam.replace(/\W+/g, '_')); await H.screenshot({ path: n + '_host.png' }); await G[0].screenshot({ path: n + '_gast.png' }); }
    if (gu[1] === '/oud'){ await H.evaluate(() => pvpGastWeg(2)); await wacht(300); const h = await st(H); meld(!h.regel && !h.start, 'de oude gast gaat weg: de host kan starten ' + JSON.stringify(h)); }
    for (const p of [H, ...G]) await p.close();
  };
  await Promise.all([
    proef('/nu', ['/nu'], u => !u.h.regel && !u.g[0].regel && !u.h.start),
    proef('/nu', ['/zelfde'], u => !u.h.regel && !u.h.start),
    proef('/nu', ['/oud'], u => u.h.start && /^Older/.test(u.h.regel) && !u.h.knop && u.g[0].ready && u.g[0].knop && /^You have an older/.test(u.g[0].regel)) ]);
  await Promise.all([
    proef('/oud', ['/nu'], u => u.h.start && u.h.knop && u.g[0].ready && !u.g[0].knop && /^Older/.test(u.g[0].regel)),
    proef('/nu', ['/voor'], u => u.h.start && /^Older/.test(u.h.regel)),
    proef('/voor', ['/nu'], u => u.g[0].ready && /^Older/.test(u.g[0].regel)) ]);
  await proef('/nu', ['/nu', '/oud'], u => u.h.start && /^Older/.test(u.h.regel) && !u.g[0].regel && u.g[1].ready);
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
