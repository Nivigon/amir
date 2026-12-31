// Welke spriteset Automatic kiest (beeldAuto, BEELD_BRAVE), en het vangnet voor een toestel met echt weinig geheugen.
//   node tools/beeldkeuze_test.js      exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch(), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  // o: brave, gb, w (schermbreedte), ls (wat er al bewaard is); doe(page, stand) krijgt de open pagina
  async function proef(naam, o, wil, doe){
    const c = await b.newContext({ viewport: { width: o.w || 1920, height: Math.round((o.w || 1920) * 9 / 16) }, screen: { width: o.w || 1920, height: Math.round((o.w || 1920) * 9 / 16) }, serviceWorkers: 'block' });
    await c.route(u => !u.href.startsWith('http://127.0.0.1') || /\.(png|webp|jpg|mp3)$/.test(u.pathname), r => r.abort());   // alleen de keuze telt, geen beelden
    await c.addInitScript(o => { Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => o.gb });
      if (o.brave) Object.defineProperty(Navigator.prototype, 'brave', { get: () => ({ isBrave: async () => true }) });
      if (!sessionStorage.getItem('proef')){ sessionStorage.setItem('proef', '1'); for (const k in o.ls || {}) localStorage.setItem(k, o.ls[k]); } }, o);
    const p = await c.newPage(); p.on('pageerror', e => meld(false, naam + ': ' + e.message));
    const open = async f => { await f(); await p.waitForFunction(() => typeof perfTick === 'function' && typeof showBeeld === 'function'); return p.evaluate(() => ({ set: BEELD, gok: beeldGok, keuze: localStorage.getItem('amir.beeld') })); };
    const s = await open(() => p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })); meld(s.set === wil, naam + ': ' + s.set);
    if (doe) await doe(p, () => open(() => p.reload({ waitUntil: 'domcontentloaded', timeout: 60000 })), s);
    await c.close();
  }
  const rij = [   // drie tegelijk: de pagina is 10 MB
    () => proef('Chrome, 8 GB', { gb: 8 }, 'groot'),
    () => proef('Chrome, 4 GB, groot scherm', { gb: 4 }, 'klein'),
    () => proef('Brave, 4 GB, klein scherm', { gb: 4, brave: 1, w: 1366 }, 'klein'),
    () => proef('Brave, 4 GB, eerder een herstart van de chip', { gb: 4, brave: 1, ls: { 'amir.chipherstart': String(Date.now()) } }, 'klein'),
    () => proef('Brave, 4 GB, Chromebook-profiel', { gb: 4, brave: 1, ls: { 'amir.chromebook': '1' } }, 'klein'),
    () => proef('Brave, 4 GB, eigen keuze Light', { gb: 4, brave: 1, ls: { 'amir.beeld': 'klein' } }, 'klein', async (p, her) => { const s = await her(); meld(s.set === 'klein' && s.keuze === 'klein', 'Light blijft staan na herladen'); }),
    () => proef('Chrome, 4 GB, eigen keuze Sharp', { gb: 4, ls: { 'amir.beeld': 'groot', 'amir.beeldterug': String(Date.now()) } }, 'groot', async (p, her) => { const s = await her(); meld(s.set === 'groot' && s.keuze === 'groot', 'Sharp blijft staan, ook met het vangnet aan'); })
  ];
  await Promise.all([0, 1, 2].map(async () => { while (rij.length) await rij.shift()(); }));
  await proef('Brave, 4 GB, groot scherm', { gb: 4, brave: 1 }, 'groot', async (p, her, s) => {
    meld(s.gok && s.keuze === null, 'het vangnet let op, en er is geen keuze voor de speler bewaard');
    s = await her(); meld(s.set === 'groot', 'gewoon herladen: blijft ' + s.set);
    await p.evaluate(() => sessionStorage.setItem('amir.beeldbezig', '1')); await p.evaluate(() => addEventListener('pagehide', () => sessionStorage.setItem('amir.beeldbezig', '1')));   // alsof pagehide nooit kwam
    s = await her(); meld(s.set === 'klein', 'na een vastloper: ' + s.set);
    s = await her(); meld(s.set === 'klein', 'en dat blijft zo: ' + s.set);
    await p.evaluate(() => localStorage.setItem('amir.beeldterug', String(Date.now() - 31 * 864e5))); s = await her(); meld(s.set === 'groot', 'na 31 dagen weer: ' + s.set);
  });
  await proef('Brave, 4 GB, te traag', { gb: 4, brave: 1 }, 'groot', async (p, her) => {
    const zacht = await p.evaluate(() => { running = true; paused = false; laadWacht = null; beeldModus = 'auto'; let t = performance.now(); for (let i = 0; i < 1200 && !autoSoepel; i++) perfTick(t += 40); const z = autoSoepel; running = false; return z; });
    const s = await her(); meld(zacht && s.set === 'klein', 'zakt naar Soepel, de volgende start is ' + s.set);
  });
  await b.close(); srv.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
});
