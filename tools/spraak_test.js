// Praat Amir nergens door een ander heen, met rust ervoor en erna (SPRAAK)? Hij speelt een paar levels naast elkaar, met Amir die
// veel vaker iets wil zeggen dan in het echt (KING), en schrijft van elk geluid op wanneer het begon en ophield.
//   node tools/spraak_test.js [naam]     naam: alleen deze proef (stil, bandieten, reinier, reina, kelder, les, regels, bestanden)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), WIL = process.argv[2] || '';
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let fout = 0;
const ok = (waar, t) => { console.log((waar ? 'OK   ' : 'FOUT ') + t); if (!waar) fout++; };
// levels: reeks, deel van de naam (of nummer), seconden, en of Amir er zelf aan het woord moet komen
const LEVELS = {
  stil: ['TEST_LEVELS', 0, 14, { leeg: true, zegt: true }],
  bandieten: ['TEST_LEVELS', 0, 40, { bandieten: true, zegt: true, ander: true }],
  reinier: ['REI_LEVELS', 0, 30, { ander: true }],
  reina: ['REINA_LEVELS', 0, 30, { ander: true }],
  kelder: ['STAD_LEVELS', 'The cellar of Kofara', 45, { ander: true, staan: true }],
  les: ['TUT_LEVELS', 0, 30, { ander: true }]
};
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const pagina = async () => {
    const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });   // elk een eigen browser: een pagina op de achtergrond staat stil
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    p.on('pageerror', e => ok(false, 'fout in de pagina: ' + e.message));
    await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await p.waitForFunction(() => typeof setLevel === 'function' && typeof SPRAAK === 'object', null, { timeout: 120000 }); await p.waitForTimeout(1000);
    await p.evaluate(() => { wantSound = true; duoKeuze.wapen = 'speer'; window.__log = [];
      const hoor = a => { if (a.__h) return; a.__h = 1; a.addEventListener('playing', () => { const s = a.currentSrc || a.src, w = a.muted ? null : SPRAAK.amir.test(s) ? 'amir' : SPRAAK.ander.test(s) ? 'ander' : null; if (w && !a.__r) __log.push(a.__r = { w, n: s.split('/').pop(), van: performance.now(), tot: null, v: a.volume }); });
        for (const e of ['pause', 'ended']) a.addEventListener(e, () => { if (a.__r){ a.__r.tot = performance.now(); a.__r = null; } }); };
      setInterval(() => { for (const a of geluidLijst()) hoor(a); }, 50); });
    return p;
  };
  const speel = async naam => {
    const [reeks, wat, sec, o] = LEVELS[naam], p = await pagina();
    await p.evaluate(([reeks, wat, o]) => {
      const L = eval(reeks), i = typeof wat === 'number' ? wat : L.findIndex(l => l.name.includes(wat));
      KING.eerst = 0.5; KING.om = 1; KING.weer = 0.1; stopKing(); startKing();
      setLevel(i, L); beginPlay('medium'); godMode = true;
      setInterval(() => { lives = 3; if (!kingTimer) startKing(); keys.ArrowLeft = !o.staan && !o.leeg && !o.bandieten; keys.Shift = false;
        if (o.leeg || o.bandieten) for (const q of MPC_LIJSTEN) if (!q.los && q.l() !== bandieten) q.l().length = 0;
        if (o.leeg) bandieten.length = 0; }, 100);
      if (o.staan) setInterval(() => { world = vhkX(8); }, 200);
      if (o.bandieten) setInterval(() => { for (let k = bandieten.length - 1; k >= 0; k--) if (!mpcLeeft(bandieten[k]) || bandieten[k].geroepen && Math.random() < 0.3) bandieten.splice(k, 1); if (!bandieten.length && Math.random() < 0.5) sbSpawn('bandiet', 'links'); }, 1500);
    }, [reeks, wat, o]);
    await p.waitForFunction(() => running && !laadWacht, null, { timeout: 90000 });
    await p.evaluate(() => { __log.length = 0; }); await p.waitForTimeout(sec * 1000);
    const { log, na, kreet } = await p.evaluate(() => ({ log: __log.map(r => ({ ...r, tot: r.tot || performance.now() })), na: SPRAAK.na, kreet: SPRAAK.kreetNa })); await p.context().browser().close();
    const A = log.filter(r => r.w === 'amir'), B = log.filter(r => r.w === 'ander'); let door = 0, na0 = 1e9, voor0 = 1e9;
    for (const a of A) for (const q of B){ const d = Math.min(a.tot, q.tot) - Math.max(a.van, q.van); if (d > 300){ door++; console.log('     ' + a.n + ' door ' + q.n + ', ' + Math.round(d) + ' ms'); }
      const eis = /ahhit|pijn|stopit/.test(a.n) ? kreet : na, r = (a.van - q.tot) / 1000; if (r >= 0 && r < eis - 0.1) console.log('     ' + a.n + ' (' + Math.round(a.tot - a.van) + ' ms) al ' + r.toFixed(2) + ' s na ' + q.n);
      if (q.tot <= a.van) na0 = Math.min(na0, (a.van - q.tot) / 1000 - (/ahhit|pijn|stopit/.test(a.n) ? kreet : na)); else if (q.van >= a.tot) voor0 = Math.min(voor0, (q.van - a.tot) / 1000); }
    const t = naam + ' (' + A.length + ' keer Amir, ' + B.length + ' keer een ander' + (voor0 < 1e9 ? ', kleinste rust ervoor ' + voor0.toFixed(1) + ' s' : '') + ')';
    ok(!door, t + ': niet door een ander heen'); ok(na0 > -0.1, naam + ': genoeg rust erna');
    if (A.length && B.length) ok(voor0 > 0.6, naam + ': en ook rust ervoor'); if (o.zegt) ok(A.length > 0, naam + ': Amir zegt zelf nog wel iets'); if (o.ander) ok(B.length > 0, naam + ': er praat ook echt een ander');
  };
  const regels = async () => {
    const p = await pagina(); await p.evaluate(() => { setLevel(0, TEST_LEVELS); beginPlay('medium'); godMode = true; setInterval(() => { for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; clearTimeout(kingTimer); }, 30); });
    await p.waitForFunction(() => running && !laadWacht, null, { timeout: 90000 }); await p.waitForTimeout(3000);
    const r = await p.evaluate(async () => {
      const w = s => new Promise(k => setTimeout(k, s * 1000)), uit = {};
      uit.rustig = playKing(); await w(0.3); const v = voices.find(a => !a.paused); uit.wie = [!!v, spraakAmir.size, v && v.currentTime, v && v.ended]; banRoep(); await w(0.1); uit.zakt = !!v && v.volume < 1; await w(0.35); uit.weg = !!v && v.paused && v.volume === 1;
      uit.tijdens = playKing(); raakKoel = 0; playRaak(); await w(0.05); uit.kreet = raakSnd.every(a => a.paused);
      while (anderPraat()) await w(0.05); uit.meteen = playKing(); await w(2); uit.net = playKing(); await w(0.8); uit.straks = playKing(); stopKing(); await w(0.2);
      banRoep(); const k = new Audio('sounds/ahhit.mp3'); geluidAan(k); await w(0.1); k.play().catch(() => {}); await w(0.15); uit.los = k.paused;
      while (!anderStil(SPRAAK.na)) await w(0.1); sbSpawn('bandiet', 'links'); const s = bandieten[0]; if (s) s.x = world - 200; uit.spawn = !!s; uit.komt = spraakKomt(); if (s) s.geroepen = true; uit.geroepen = spraakKomt();
      return uit; });
    await p.context().browser().close();
    ok(r.rustig && r.straks, 'is het stil, dan praat Amir'); ok(r.zakt && r.weg, 'begint er een ander, dan zakt Amir weg ' + JSON.stringify(r.wie));
    ok(!r.tijdens && r.kreet && r.los, 'terwijl een ander praat: geen zin en geen kreet'); ok(!r.meteen && !r.net, 'en erna nog 2,5 s niets');
    ok(r.spawn && r.komt && !r.geroepen, 'een bandiet die nog gaat roepen: Amir wacht ' + JSON.stringify(r));
  };
  const bestanden = async () => {          // elk bestand van een stem is herkend, en niets anders
    const p = await pagina(), [ander, amir] = await p.evaluate(() => [SPRAAK.ander.source, SPRAAK.amir.source].map(String)); await p.context().browser().close();
    const lijst = []; const loop = d => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) if (e.isDirectory()){ if (e.name !== 'bron') loop(d + '/' + e.name); } else if (e.name.endsWith('.mp3')) lijst.push('/' + d + '/' + e.name); };
    for (const d of ['sounds', 'music', 'design/tutorial/stem']) loop(d);
    const A = lijst.filter(f => new RegExp(amir).test(f)), B = lijst.filter(f => new RegExp(ander).test(f));
    ok(A.length === 18 && !A.some(f => B.includes(f)), 'de stem van Amir: ' + A.length + ' bestanden'); ok(B.length > 250, 'stemmen van anderen: ' + B.length + ' bestanden');
    console.log('     geen stem: ' + lijst.filter(f => !A.includes(f) && !B.includes(f)).map(f => f.replace(/^\/|\.mp3$/g, '')).join(' '));
  };
  const doe = { ...Object.fromEntries(Object.keys(LEVELS).map(n => [n, () => speel(n)])), regels, bestanden };
  const rij = Object.keys(doe).filter(n => !WIL || n === WIL);          // drie naast elkaar
  await Promise.all([0, 1, 2].map(async () => { while (rij.length){ const n = rij.shift(); await doe[n]().catch(e => ok(false, n + ': ' + e.message.split('\n')[0])); } }));
  console.log(fout ? 'FOUT: ' + fout : 'alles goed'); srv.close(); process.exit(fout ? 1 : 0);
});
