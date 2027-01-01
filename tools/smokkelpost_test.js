// De smokkelvoorpost (Stad 34, SPOST): lopen van rand tot rand, de vloeren boven de straat, de E-trap van het boothuis met zijn uitgang, de hendel en de
// kraan (dicht, niemand erdoor, weer open) en de golven. Fouten in de console en 404's tellen mee. Zie notities/smokkelpost.md.
//   node tools/smokkelpost_test.js               alles, of een deel: lopen, hoog, trap, kraan, golven
//   node tools/smokkelpost_test.js foto <map>    schermbeelden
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
  await p.goto(eigen + '/index.html');
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_34 !== 'undefined', null, { timeout: 120000 }); await p.waitForTimeout(1200);
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_34), STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => running && !laadWacht && SP && imgReady(spIm('huizen_1')), null, { timeout: 90000 }); await p.waitForTimeout(500);
  const g = { p, K: p.keyboard, fout,
    op: (f, a, t = 15000) => p.waitForFunction(f, a, { timeout: t, polling: 16 }).then(() => true, () => false),
    zet: (a, h = 0, kijk) => p.evaluate(([a, h, kijk]) => { world = spX(a); ph = h * CHAR_H; camFloor = ph; onGround = true; pvh = 0; jump = null; camEase = null; camVast = true; if (kijk) facing = kijk; }, [a, h, kijk]),
    waar: () => p.evaluate(() => ({ a: +spNaarA(world).toFixed(2), h: +(ph / CHAR_H).toFixed(2), og: onGround })),
    stop: async () => { fout.push(...await p.evaluate(() => [...FOUT_GEZIEN])); zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5)); await b.close(); s.close(); } };
  return g;
}
async function lopen(){
  const g = await start(), { K } = g;
  for (const [toets, tot, naam] of [['ArrowRight', 28.2, 'naar de rechterrand'], ['ArrowLeft', 0.35, 'naar de linkerrand']]){
    await K.down(toets); const ok = await g.op(([t, r]) => r ? spNaarA(world) > t - 0.05 : spNaarA(world) < t + 0.05, [tot, toets === 'ArrowRight'], 40000); await K.up(toets); await g.p.waitForTimeout(400);
    const w = await g.waar(); zeg(ok && Math.abs(w.h) < 0.02, naam, w); }
  await g.stop();
}
async function hoog(){
  const g = await start(), { K, p } = g;
  const sprong = async (naam, a, h, kant, tot, doel) => { const t = kant > 0 ? 'ArrowRight' : 'ArrowLeft'; await g.zet(a, h, kant); await p.waitForTimeout(250); await K.down(t); await K.press('ArrowUp', { delay: 80 });
    await g.op(([t, k]) => (spNaarA(world) - t) * k > 0, [tot, kant], 2500); await K.up(t); await g.op(() => onGround && !jump, null, 4000); await p.waitForTimeout(250); const w = await g.waar(); zeg(w.og && Math.abs(w.h - doel) < 0.03, naam, w); };
  await sprong('van de straat de kist op', 8.55, 0, 1, 9.25, 0.6);
  await sprong('van de kist de luifel van het winkeltje op', 9.55, 0.6, 1, 10.5, 1.3);
  await sprong('van de luifel de galerij op', 10.4, 1.3, -1, 9.6, 1.69);
  await sprong('van de luifel het dak van het winkeltje op', 10.4, 1.3, 1, 11.0, 2.06);
  await sprong('van de galerij de kist op', 8.15, 1.69, -1, 7.5, 2.25);
  await sprong('en de tweede kist', 7.3, 2.25, -1, 6.6, 2.8);
  await sprong('van de kisten het dak van het pakhuis op', 6.5, 2.8, 1, 7.2, 3.5);
  await g.zet(9.3, 3.5, -1); await K.down('ArrowLeft'); const ok = await g.op(() => spNaarA(world) < 4.9, null, 9000); await K.up('ArrowLeft'); const w = await g.waar(); zeg(ok && Math.abs(w.h - 3.5) < 0.03 && await p.evaluate(() => SP.opDak), 'van het dak lopend de uitkijktoren op', w);
  await sprong('van de toren de richel op', 4.4, 3.5, -1, 2.7, 1.62);
  await sprong('van de straat de lage steen op', 4.9, 0, -1, 4.05, 0.54);
  await sprong('van de lage steen de hoge op', 3.95, 0.54, -1, 3.3, 1.07);
  await sprong('en van de hoge steen de richel op', 3.2, 1.07, -1, 2.5, 1.62);
  await sprong('van de steiger de kist op', 17.3, 0, 1, 18.1, 0.56);
  await sprong('van de steiger de balen op', 19.6, 0, 1, 20.5, 0.5);
  await g.stop();
}
async function trap(){
  const g = await start(), { K, p } = g;
  await g.zet(21.85, 0, 1); await p.waitForTimeout(300); await K.press('e', { delay: 60 }); await g.op(() => stadTrapFade, null, 1000); await g.op(() => !stadTrapFade); let w = await g.waar();
  zeg(Math.abs(w.a - 25.85) < 0.1 && Math.abs(w.h - 1.62) < 0.02, 'E onderaan: achter het huis langs naar het balkon rechts', w);
  await p.waitForTimeout(200); await K.press('e', { delay: 60 }); await g.op(() => stadTrapFade, null, 1000); await g.op(() => !stadTrapFade); w = await g.waar();
  zeg(Math.abs(w.a - 21.85) < 0.1 && Math.abs(w.h) < 0.02, 'E boven: weer terug naar de voet', w);
  await g.zet(25.8, 1.62, -1); await K.down('ArrowLeft'); const ok = await g.op(() => spNaarA(world) < 22.6); await K.up('ArrowLeft'); w = await g.waar(); zeg(ok && Math.abs(w.h - 1.62) < 0.02, 'over het dek voor het huis langs', w);
  await g.stop();
}
async function kraan(){
  const g = await start(), { K, p } = g;
  await g.zet(12.23, 0, 1); await p.waitForTimeout(300);
  await p.evaluate(() => { const P = SPOST.tijd; P.dicht = 4; P.rust = 3; const s = spVijand('bandiet', 'rechts'); s.x = spX(18.3); });
  await K.press('Space', { delay: 70 }); const raak = await g.op(() => SP.fase !== 'boven', null, 2000); zeg(raak, 'een steek tegen de hendel zet de kraan aan');
  if (!raak) await p.evaluate(() => spHendelOm());
  zeg(await g.op(() => SP.fase === 'dicht', null, 3000), 'de lading staat op de steiger');
  await K.down('ArrowRight'); await p.waitForTimeout(1200); await K.press('ArrowUp', { delay: 80 }); await p.waitForTimeout(900); await K.up('ArrowRight'); const w = await g.waar(); zeg(w.a < 13.35, 'Amir komt er niet door of overheen', w);
  const v = await p.evaluate(() => bandieten.map(s => +spNaarA(s.x).toFixed(2))); zeg(v.length === 1 && v[0] > 15.8, 'de bandiet blijft aan de andere kant', v);
  zeg(await g.op(() => SP.fase === 'rust', null, 12000), 'de lading gaat weer omhoog');
  await p.evaluate(() => { spHendelOm(); }); zeg(await p.evaluate(() => SP.fase === 'rust'), 'in de rust doet de hendel niets');
  zeg(await g.op(() => bandieten.some(s => spNaarA(s.x) < 14.6), null, 9000), 'daarna komt de bandiet er weer langs', await p.evaluate(() => bandieten.map(s => [+spNaarA(s.x).toFixed(2), s.state])));
  await g.stop();
}
async function golven(){
  const g = await start(), { p } = g;
  await p.evaluate(() => { spGolfStart(); });
  for (let n = 1; n <= 5; n++){
    const r = await p.evaluate(async n => { const uit = { n, max: 0, hoog: 0, vreemd: [] }; SPOST.pauze = 0.3;
      for (let i = 0; i < 330; i++){ await new Promise(r => setTimeout(r, 60)); invuln = 9; const alle = spLijsten().flat(); uit.max = Math.max(uit.max, alle.filter(camLeeft).length);
        for (const s of alle) if (!Number.isFinite(s.x) || (s.base || 0) < -2) uit.vreemd.push([s.x, s.base]);
        if (SP.golf === n && !SP.rij.length && SP.wacht == null && alle.every(s => s.spIn == null && !s.spS && s.spNaar == null)){ uit.eind = alle.map(s => [+spNaarA(s.x).toFixed(1), +((s.base || 0) / CHAR_H).toFixed(2)]); for (const l of spLijsten()) l.length = 0; break; } }
      return uit; }, n);
    zeg(r.eind && !r.vreemd.length, 'golf ' + n, r);
    await g.op(n => SP.golf !== n, n, 5000);
  }
  await g.stop();
}
async function foto(){
  const g = await start(1536, 800), { p } = g;
  for (const [n, a, h] of [['1_grot', 2.5, 0], ['2_toren', 5.4, 3.5], ['3_pakhuis', 9.5, 0], ['4_kraan', 13.3, 0], ['5_boothuis', 21.6, 0], ['6_balkon', 25.85, 1.62], ['7_natuur', 27.8, 0]]){ await g.zet(a, h); await p.waitForTimeout(700); await p.screenshot({ path: path.join(map, n + '.jpg'), quality: 88 }); }
  await g.zet(11, 0, 1); await p.evaluate(() => spHendelOm()); await p.waitForTimeout(1600); await p.screenshot({ path: path.join(map, '8_dicht.jpg'), quality: 88 });
  await g.stop();
}
(async () => { const D = { lopen, hoog, trap, kraan, golven }; if (deel === 'foto') await foto(); else if (deel === 'alles') await Promise.all(Object.values(D).map(f => f())); else await D[deel](); process.exit(mis ? 1 : 0); })();
