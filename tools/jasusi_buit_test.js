// Jasusi friemelt en jat (sets friemel en buit, state 'buit'), in The Raid in Co-op solo: bij de poort en bij het altaar friemelt hij in plaats
// van te steken, met de kalebas in zijn handen lacht hij een keer en verdwijnt hij ter plekke; raak je hem tijdens de lach, dan valt de kalebas.
// node tools/jasusi_buit_test.js [uitmap]     met een uitmap ook beelden (alleen een map die er al is of mag komen)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || null; if (UIT) fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
srv.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), fout = [];
  p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() === 404) fout.push('404 ' + r.url()); });
  const foto = n => UIT ? p.screenshot({ path: UIT + '/' + n + '.png' }) : null;
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1200);
    await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(600);
    await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
    await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
    await p.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; godMode = true; const h = document.getElementById('hint'); if (h) h.style.display = 'none';
      window.__stem = []; const o = banStemSpeel; banStemSpeel = (k, v) => { __stem.push(k.pool[0].src.split('/').pop()); return o(k, v); };
      window.__ban = []; const m = mpcBanner; mpcBanner = (t, ...r) => { __ban.push(t); return m(t, ...r); }; });
    await p.waitForFunction(() => ['friemel', 'buit', 'buithand'].every(k => jasBank[k] && jasBank[k].every(q => imgReady(q))), null, { timeout: 60000 });
    meld(true, 'de beelden van friemel, buit en buithand zijn geladen');
    // de lus stil zetten: de test tikt zelf, met een vaste klok van 1/60 s
    await p.evaluate(() => { cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k;
      window.tik = n => { for (let i = 0; i < (n || 1); i++){ window.__k += 1000 / 60; world = window.__w; hitstop = 0; loop(window.__k); } };
      window.zet = (x, doel) => { jasusis.length = 0; const s = makeJasusi(x, -1, false); s.base = vloerBij(x, 0); s.raid = true; s.doelK = doel || null; jasusis.push(s); return s; };
      window.tot = (f, max) => { for (let i = 0; i < max * 60; i++){ tik(); if (f()) return i / 60; } return -1; }; });
    const wacht = () => p.waitForTimeout(60);
    // 1. de poort
    const poort = await p.evaluate(() => { const q = raidWal(), x = jasPoortBinnen(q) + (q.f ? 1 : -1) * CHAR_H * nowScale() * 1.6; RAID_JAS.eerst.wal = 6; const s = zet(x);
      window.__w = x + (q.f ? 1 : -1) * CHAR_H * nowScale() * 2.6; const t = tot(() => s.state === 'sabo', 12); const g = new Set(), t0 = s.t; let terug = 0, v = s.frame, langst = 0, st = 0;
      for (let i = 0; i < 60 * 4; i++){ tik(); if (s.set !== 'friemel') return { t, set: s.set, state: s.state }; g.add(s.frame); if (s.frame < v) terug++; st = s.frame === v ? st + 1 : 0; langst = Math.max(langst, st); v = s.frame; }
      return { t, set: s.set, n: g.size, terug, langst: langst / 60 }; });
    meld(poort.t > 0 && poort.set === 'friemel', 'bij de poort friemelt hij (' + JSON.stringify(poort) + ')');
    meld(poort.n === 51 && poort.terug === 1, 'de lus van 3,3 s loopt helemaal door en begint opnieuw');
    meld(poort.langst < 0.2, 'hij staat nooit langer dan 0,2 s in een beeld (' + (poort.langst || 0).toFixed(2) + ')');
    await p.evaluate(() => tik()); await foto('poort_1'); await p.evaluate(() => tik(40)); await foto('poort_2');
    // 2. het altaar: jatten, lachen, weg
    const start = () => p.evaluate(() => { for (let j = hppotions.length - 1; j >= 0; j--) if (hppotions[j].tempel != null) hppotions.splice(j, 1); tempelKalebasZet(0); __ban.length = 0; __stem.length = 0; RAID_JAS.sabo.kalebas = 1.5;
      const a = tempelAltaar(level.tempels[0]), A = CHAR_H * nowScale(); const s = window.__s = zet(a.x + A * 1.2, 'kalebas'); window.__w = a.x + A * 3.9; const t = tot(() => s.state === 'sabo', 15); return { t, set: s.set, k: s.saboK, vol: hppotions.filter(q => q.tempel === 0).length }; });
    const al = await start(); await foto('altaar_friemel');
    meld(al.t >= 0 && al.k === 'kalebas' && al.set === 'friemel' && al.vol === 1, 'bij het altaar friemelt hij aan de kalebas (' + JSON.stringify(al) + ')');
    const jat = await p.evaluate(() => { const s = window.__s, t = tot(() => s.state === 'buit', 3); tik(12); return { t, set: s.set, buit: s.buit, k: s.buitK, vol: hppotions.filter(q => q.tempel === 0).length, x: s.x, ban: __ban.slice() }; });
    meld(jat.t > 0 && jat.set === 'buit' && jat.buit && jat.k === 'kalebas' && jat.vol === 0, 'de balk vol: de kalebas is van het altaar en in zijn handen (' + JSON.stringify(jat) + ')');
    meld(jat.ban.includes('A spy stole the gourd from the altar!'), 'de melding dat hij hem jatte');
    for (const [n, t] of [['lach_1', 0], ['lach_2', 18], ['lach_3', 30], ['lach_4', 30]]){ await p.evaluate(t => { if (t) tik(t); }, t); await foto(n); }
    const weg = await p.evaluate(() => { const s = window.__s, x0 = s.x; const a = tot(() => s.alpha < 1, 4), st = wdust.length; let i = 0; const al = []; while (jasusis.includes(s) && i++ < 60){ tik(); al.push(+s.alpha.toFixed(2)); if (i === 7) window.__foto = 1; } return { a, x: Math.abs(s.x - x0), i: i / 60, st, al, ban: __ban.slice() }; }).catch(e => ({ fout: e.message }));
    meld(!weg.fout && weg.a > 0 && weg.x < 1 && weg.i < 0.4, 'na zijn lach vervaagt hij op zijn plek (' + JSON.stringify(weg) + ')');
    meld(!weg.fout && weg.ban.includes('The spies escaped with your valuables!'), 'de melding dat hij ontsnapt is');
    meld(await p.evaluate(() => __stem.filter(n => n === 'jasusi_lach_kort.mp3').length === 1), 'een keer de korte lach');
    // 3. raak tijdens de lach
    await start();
    const raak = await p.evaluate(() => { const s = window.__s; tot(() => s.state === 'buit', 3); tik(50); const los = () => hppotions.filter(q => q.los != null).length, n = los(), h = hitJasusi(s); tik(20); return { h, st: s.state, a: s.alpha, buit: s.buit, los: los() - n, ban: __ban.slice() }; });
    await foto('raak');
    meld(raak.h && raak.st === 'dood' && raak.a === 1 && !raak.buit && raak.los === 1, 'raak tijdens de lach: hij is dood en de kalebas valt (' + JSON.stringify(raak) + ')');
    meld(!raak.ban.includes('The spies escaped with your valuables!'), 'en dan is hij niet ontsnapt');
    await wacht();
    meld(fout.length === 0, 'geen fouten of 404 (' + fout.join(' | ') + ')');
  } catch (e){ console.log('FOUT', e.message); mis++; }
  await b.close(); srv.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
});
