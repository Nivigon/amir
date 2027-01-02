// De kloof (Stad 35, KLOOF): boven van rand tot rand over de hangbrug, de poort dicht en open, beneden heen en weer, de winkel met het balkon (je ziet de
// tempel maar komt er niet af). Fouten in de console en 404's tellen mee. Zie notities/kloof.md.
//   node tools/kloof_test.js               alles, of een deel: lopen, poort, balkon, leven, winkel
//   node tools/kloof_test.js foto <map>    schermbeelden
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), deel = process.argv[2] || 'alles', map = process.argv[3] || '.';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0;
const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit != null ? '  ' + JSON.stringify(uit) : '')); };
async function start(w = 960, h = 540){
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!p.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), fout = [], eigen = 'http://127.0.0.1:' + s.address().port;
  p.on('pageerror', e => fout.push(e.message));
  p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(eigen)) fout.push(r.status() + ' ' + r.url().slice(eigen.length)); });
  await p.goto(eigen + '/index.html', { timeout: 120000 });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_35 !== 'undefined', null, { timeout: 120000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_35), STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => running && !laadWacht && KL && Object.keys(KLOOF.platen).every(n => imgReady(klIm(n))), null, { timeout: 90000 }); await p.waitForTimeout(500);
  const g = { p, K: p.keyboard,
    op: (f, a, t = 15000) => p.waitForFunction(f, a, { timeout: t, polling: 16 }).then(() => true, () => false),
    zet: (a, plek = 'boven', kijk = 1) => p.evaluate(([a, plek, kijk]) => { world = klX(a); KL.plek = plek; ph = (plek === 'boven' ? KLOOF.diep - klZak(a) : plek === 'balkon' ? KLOOF.balkonH : 0) * CHAR_H; camFloor = ph; onGround = true; pvh = 0; jump = null; camEase = null; camVast = true; klCamZet = true; facing = kijk; }, [a, plek, kijk]),
    waar: () => p.evaluate(() => ({ a: +klNaarA(world).toFixed(2), h: +(ph / CHAR_H).toFixed(2), plek: KL.plek, og: onGround })),
    loop: async (toets, tot, t = 130000) => { await p.keyboard.down(toets); const ok = await p.waitForFunction(([t, r]) => r ? klNaarA(world) > t : klNaarA(world) < t, [tot, toets === 'ArrowRight'], { timeout: t, polling: 16 }).then(() => true, () => false); await p.keyboard.up(toets); await p.waitForTimeout(350); return ok; },
    e: async () => { await p.keyboard.press('e', { delay: 60 }); await p.waitForFunction(() => stadTrapFade, null, { timeout: 800, polling: 16 }).catch(() => {}); await p.waitForFunction(() => !stadTrapFade, null, { timeout: 15000, polling: 16 }); await p.waitForTimeout(300); },
    stop: async () => { fout.push(...await p.evaluate(() => [...FOUT_GEZIEN])); zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5)); await b.close(); s.close(); } };
  return g;
}
async function lopen(){
  const g = await start(), { p } = g;
  // onderweg elke tel kijken of hij op het pad of het dek blijft, en of hij nooit in de lucht hangt
  await p.evaluate(() => { window.meet = { los: 0, max: 0, n: 0, diep: 0 }; setInterval(() => { const a = klNaarA(world); meet.n++; if (!onGround) meet.los++; meet.max = Math.max(meet.max, Math.abs(ph / CHAR_H - (KLOOF.diep - klZak(a)))); meet.diep = Math.max(meet.diep, KLOOF.diep - ph / CHAR_H); }, 16); });
  zeg(await g.loop('ArrowRight', 42.3), 'boven naar de rechterrand, over de brug en het dak', await g.waar());
  zeg(await g.loop('ArrowLeft', 0.7), 'en terug naar de linkerrand', await g.waar());
  const m = await p.evaluate(() => meet); zeg(m.los === 0 && m.max < 0.04 && m.diep > 0.2, 'hij blijft op het dek, en de brug zakt mee', m);
  await g.zet(18); await p.waitForTimeout(300); await g.K.press('ArrowUp', { delay: 80 }); await p.waitForTimeout(1500); let w = await g.waar(); zeg(w.plek === 'boven' && w.og, 'springen op de brug', w);
  for (let i = 0; i < 3; i++) await g.K.press('ArrowDown', { delay: 60 }); await p.waitForTimeout(900); w = await g.waar(); zeg(w.plek === 'boven' && w.h > 3.2, 'omlaag drukken: niet door de brug heen', w);
  await g.stop();
}
async function poort(){
  const g = await start(), { p } = g;
  await g.zet(12.7); await p.waitForTimeout(300); await g.e(); let w = await g.waar(); zeg(w.plek === 'boven' && w.h > 3.5, 'poort dicht: E brengt je niet naar beneden', w);
  await p.evaluate(() => klPoortOm()); await p.waitForTimeout(900); await g.e(); w = await g.waar(); zeg(w.plek === 'beneden' && w.h === 0 && Math.abs(w.a - 12.66) < 0.1, 'poort open: E brengt je naar de bodem', w);
  zeg(await g.loop('ArrowRight', 21.4), 'beneden naar rechts, langs de tempel', await g.waar());
  await g.loop('ArrowLeft', 8.9); w = await g.waar(); zeg(w.plek === 'beneden' && w.h === 0 && w.a < 9, 'en naar links tot de rotswand', w);
  await g.zet(12.3, 'beneden'); await g.loop('ArrowRight', 12.5); await g.e(); w = await g.waar(); zeg(w.plek === 'boven' && Math.abs(w.h - 3.55) < 0.02, 'E bij de deur: weer boven op het dak', w);
  await g.stop();
}
// de winkel met Duka: de deur, langs de toonbank lopen, het winkelscherm, een speer tegen de muur, de ladder naar het balkon en weer terug
async function winkel(){
  const g = await start(), { p, K } = g, X = () => p.evaluate(() => { const b = kamerNu(); return b ? Math.round((world - b.X0) / b._u) : null; });
  const zetX = x => p.evaluate(x => { world = kamerX(kamerNu(), x); ph = 0; pvh = 0; onGround = true; jump = null; }, x);
  await g.zet(23.86); await p.waitForTimeout(300); await g.e(); let x = await X(); zeg(x > 370, 'E bij de winkeldeur: binnen', x);
  zeg(await g.op(() => kamerBak && kamerBak.winkel_kloof && winkelKlaar() && winkelMan.w === kamerNu().winkel), 'de winkel en Duka zijn er');
  await zetX(-60); await p.waitForTimeout(200); zeg(await p.evaluate(() => (binnenEBij() || {}).soort) === 'winkel', 'voor de toonbank: E is de winkel');
  await K.press('e', { delay: 60 }); zeg(await g.op(() => winkelUIAan, null, 4000), 'het winkelscherm gaat open');
  const k = await p.evaluate(() => ({ goud: typeof goud === 'number' ? goud : null })); await K.press('Escape', { delay: 60 }); zeg(await g.op(() => !winkelUIAan, null, 4000), 'en weer dicht', k);
  await K.down('ArrowLeft'); await p.waitForTimeout(4500); await K.up('ArrowLeft'); await p.waitForTimeout(300); x = await X(); zeg(x < -370 && x > -480, 'langs de toonbank naar de linkermuur, niet erdoor', x);
  await zetX(-306); await p.waitForTimeout(300); zeg(await p.evaluate(() => (binnenEBij() || {}).soort) === 'klSlot', 'de deur naar het balkon is op slot'); await g.e(); x = await X(); zeg(x > -330 && x < -280, 'E bij de deur op slot: hij blijft in de winkel', x);
  await p.evaluate(() => { KLOOF.balkonSlot = false; });            // en zonder slot werkt de ladder nog, voor als het balkon weer open mag
  await zetX(-306); await p.waitForTimeout(300); await g.e(); let w = await g.waar(); zeg(w.plek === 'balkon' && Math.abs(w.h - 1.52) < 0.02, 'E bij de ladder: op het balkon', w);
  await g.e(); x = await X(); zeg(x < -280 && x > -330, 'E bij de deur van het balkon: terug in de winkel', x);
  await zetX(420); await K.down('ArrowRight'); await g.op(() => !kamerNu(), null, 8000); await K.up('ArrowRight'); await g.op(() => !stadTrapFade); await p.waitForTimeout(400); w = await g.waar();
  zeg(w.plek === 'boven' && Math.abs(w.a - 23.6) < 0.6 && Math.abs(w.h - 3.55) < 0.02, 'de deur uit: weer bij de brug', w);
  await g.stop();
}
async function balkon(){
  const g = await start(), { p, K } = g;
  await g.zet(21.86, 'balkon'); await p.waitForTimeout(300); let w = await g.waar();
  await K.down('ArrowLeft'); await p.waitForTimeout(1200); await K.press('ArrowUp', { delay: 80 }); await p.waitForTimeout(1200); await K.up('ArrowLeft'); await K.press('ArrowDown'); await K.press('ArrowDown'); await p.waitForTimeout(600);
  w = await g.waar(); zeg(w.plek === 'balkon' && Math.abs(w.h - 1.52) < 0.02, 'niet van het balkon af te springen', w);
  await g.stop();
}
async function leven(){
  const g = await start(), { p, K } = g;
  zeg(await p.evaluate(() => !klKnop || klKnop.style.display === 'none'), 'de knop Open gate staat uit');
  await p.evaluate(() => { wantSound = true; }); await g.zet(20); await K.press('ArrowRight', { delay: 60 }); zeg(await g.op(() => koeS && koeS.vogels.filter(b => b.raaf).length === 3), 'drie raven bij de huifkar');
  const r = await p.evaluate(() => koeS.vogels.filter(b => b.raaf).map(b => +klNaarA(b.x).toFixed(2))); zeg(r.length === 3 && r[0] > 28.9 && r[2] < 31.9, 'op hun plek', r);
  await g.zet(26); await p.waitForTimeout(300); await g.loop('ArrowRight', 29.3); zeg(await g.op(() => !koeS.vogels.some(b => b.raaf && b.fase === 'rust'), null, 4000), 'ze vliegen op als Amir eraan komt');
  await g.zet(23.05); await p.waitForTimeout(200); await K.press('ArrowUp', { delay: 90 }); await p.waitForTimeout(1400); const w = await g.waar(); zeg(w.h > 4 && w.og, 'op de stapel balen springen', w);
  await K.press('ArrowUp', { delay: 90 }); zeg(await g.op(() => level.stad.luifels[0].kuilOp, null, 4000), 'van de balen op de luifel springen');
  await p.evaluate(() => { window.top_ = 0; window.topI = setInterval(() => { top_ = Math.max(top_, ph / CHAR_H); }, 16); });
  for (let i = 0; i < 4; i++){ await g.op(() => onGround, null, 4000); await K.press('ArrowUp', { delay: 90 }); } await p.waitForTimeout(300);
  const top = await p.evaluate(() => +(top_ - KLOOF.diep).toFixed(2)); zeg(top > 1.9, 'en de luifel veert', top);
  // de steen voor de poort en de toren zijn twee platen: die mogen niet ten opzichte van elkaar bewegen (Tom, 2-1-2027)
  const tril = await p.evaluate(() => { const sc = nowScale(), d = new Set(); for (let i = 0; i < 200; i++){ const oud = world; world = klX(12 + i * 0.0137); const m = klMaat(700, sc, W / 2), P = KLOOF.platen; d.add((Math.round((m.px(P.hek[0]) - m.px(P.wereld_2[0])) * m.q.a * 100) / 100) + '/' + (Math.abs((m.px(P.wereld_2[0]) * m.q.a + m.q.e) % 1) < 0.01 || Math.abs((m.px(P.wereld_2[0]) * m.q.a + m.q.e) % 1) > 0.99)); world = oud; } return [...d]; });
  zeg(tril.length === 1 && tril[0].endsWith('true'), 'de steen voor de poort staat vast aan de toren, op hele pixels', tril);
  const kl = await p.evaluate(() => { for (let i = 0; i < 3; i++) klGeluid(); return { lus: !!klKl.lus, laadt: klKl.laadt, buf: !!klKl.buf, ac: typeof acLoopt() }; }); zeg(kl.lus, 'de waterval klinkt', kl);
  await g.stop();
}
async function foto(){
  const g = await start(1920, 1080), { p } = g, alleen = (process.argv[4] || '').split(',').filter(Boolean);   // achter de map: alleen deze beelden (4,10)
  for (const [n, a, plek, kijk] of [['1_links', 4, 'boven', 1], ['2_brug', 10, 'boven', 1], ['3_poort', 12.3, 'boven', 1], ['4_brug_rechts', 18, 'boven', 1], ['5_winkel', 24, 'boven', 1], ['6_pas', 32.3, 'boven', 1], ['7_rechts', 40, 'boven', 1], ['8_beneden', 13.4, 'beneden', 1], ['9_tempel', 16, 'beneden', 1], ['10_balkon', 21.7, 'balkon', -1], ['11_open', 11.9, 'boven', 1]]){ if (alleen.length && !alleen.includes(n.split('_')[0])) continue;
    await g.zet(a, plek, kijk); if (n === '11_open') await p.evaluate(() => klPoortOm()); await p.waitForTimeout(n === '11_open' ? 2500 : 600); await p.screenshot({ path: path.join(map, n + '.jpg'), type: 'jpeg', quality: 90 }); }
  for (const [n, X] of [['12_winkel_rechts', 190], ['13_winkel_links', -60], ['14_winkel_ladder', -306]]){ if (alleen.length && !alleen.includes(n.split('_')[0])) continue;
    await p.evaluate(X => { world = kamerX(kamerId('kloof_winkel'), X); ph = 0; onGround = true; facing = -1; }, X); await g.op(() => kamerBak && kamerBak.winkel_kloof && winkelKlaar()); await p.waitForTimeout(2500); await p.screenshot({ path: path.join(map, n + '.jpg'), type: 'jpeg', quality: 90 }); }
  await g.stop();
}
(async () => { const D = { lopen, poort, balkon, leven, winkel }; if (deel === 'foto') await foto(); else if (deel === 'alles') await Promise.all(Object.values(D).map(f => f())); else await D[deel](); process.exit(mis ? 1 : 0); })();
