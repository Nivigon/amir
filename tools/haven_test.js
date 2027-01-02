// De haven van Ishmul (Stad 27, HAVEN): loopt alles af. De straat, de luifel met de rode kist, de deur in de muur, de luifel en de watergleuf rechts, de steiger, van de kade springen, de route kist, dek,
// balen, kajuit, kade, de kraam op naar de galerij, alle deuren (pakhuis en molen, elk met twee), het tandrad dat het water stopt, een
// ander venster, een worp op de steiger, en aan boord (links dicht, rechts eraf over de balen, van de kade erin, vijanden). Fouten in de console en 404's tellen mee. Zie notities/haven.md.
//
//   node tools/haven_test.js                alles, of een deel: lopen, springen, boot, geluid, deuren, geheim, mwenge, vogels, kraan (Stad 32) (naast elkaar gaat sneller)
//   node tools/haven_test.js foto <map>     schermbeelden van 1920x1080: vijf plekken bij dag, en de molen bij avond en nacht
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), deel = process.argv[2] || 'alles', map = process.argv[3] || '.';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0;
const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit ? '  ' + JSON.stringify(uit) : '')); };
async function start(w, h, wapen, lv = 'STAD_27'){
  const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!p.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
    fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), fout = [], eigen = 'http://127.0.0.1:' + s.address().port;
  p.on('pageerror', e => fout.push(e.message));
  p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(eigen)) fout.push(r.status() + ' ' + r.url().slice(eigen.length)); });
  await p.goto(eigen + '/index.html');
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.evaluate(([w, lv]) => { const L = lv === 'STAD_32' ? STAD_32 : lv === 'STAD_36' ? STAD_36 : lv === 'STAD_39' ? STAD_39 : lv === 'STAD_40' ? STAD_40 : STAD_27; setLevel(STAD_LEVELS.indexOf(L), STAD_LEVELS); if (w){ duoKeuze.wapen = w; wapenKeuzeLevel(L); } beginPlay('medium'); }, [wapen, lv]);
  await p.waitForFunction(() => running && !laadWacht && vhStartLv === level, null, { timeout: 90000 }); await p.waitForTimeout(600);
  return { p, K: p.keyboard, fout, stop: async () => { fout.push(...await p.evaluate(() => [...FOUT_GEZIEN])); zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5)); await b.close(); s.close(); },
    // op plek a (Amir van het ontwerp, 0 tot 33), met zijn voeten op y (0,21 is de straat, 2,148 de steiger)
    zet: (a, y, kijk) => p.evaluate(([a, y, kijk]) => { world = vhX(a - HAVEN.nul); ph = (HAVEN.straat - y) * CHAR_H; vhNeer = false; vhVg = null; camFloor = ph;
      onGround = true; pvh = 0; jump = null; camEase = null; camVast = true; vhCamZet = true; if (kijk) facing = kijk; }, [a, y, kijk]),
    waar: () => p.evaluate(() => ({ a: +(vhA(world) + HAVEN.nul).toFixed(2), y: +(HAVEN.straat - ph / CHAR_H).toFixed(2), og: onGround })) };
}
// Stad 32: de kraan (HV_KRAAN). De boot komt, eerste lading naar waar Amir staat, de tweede naar de andere laag, de boot vaart weg, en alles kan nog een keer
async function kraan(lv = 'STAD_32'){
  const g = await start(800, 450, 'vuur', lv), { p, K } = g, op = (f, a, t = 20000) => p.waitForFunction(f, a, { timeout: t, polling: 30 }).then(() => true, () => false);
  await p.evaluate(() => { window.hurtPlayer = () => {}; });
  zeg(await p.evaluate(() => hvKr() && HK.boot === 'weg' && hvGOpen().length > 0 && getComputedStyle(document.getElementById('havenkraan0')).display !== 'none'), 'de boot is weg, de knop staat er, de bakken zijn open');
  { const uit = await p.evaluate(() => getComputedStyle(document.getElementById('havenkraan2')).display === 'none' && hvZoomMaat() === 1); zeg(uit === (lv === 'STAD_32'), lv === 'STAD_32' ? 'geen zoomknoppen in Stad 32' : 'de zoomknoppen staan er');
    if (!uit){ const z0 = await p.evaluate(() => viewZoom()); for (let i = 0; i < 6; i++) await p.click('#havenkraan2'); const ver = await op(z => Math.abs(viewZoom() / z - 0.36) < 0.01, z0); for (let i = 0; i < 6; i++) await p.click('#havenkraan3'); zeg(ver && await op(z => Math.abs(viewZoom() / z - 1) < 0.01, z0), 'Zoom out tot 0,36 en Zoom in weer terug'); } }
  await g.zet(23.2, 0.21, -1); await K.down('ArrowLeft'); await op(() => vhA(world) + HAVEN.nul < 21.9); await K.up('ArrowLeft'); await op(() => onGround && !jump); await p.waitForTimeout(400); { const w = await g.waar(); zeg(w.og && Math.abs(w.y - 2.148) < 0.03, 'van de kade val je op de steiger, niet op een boot', w); }
  await g.zet(16, 2.148, 1); await p.click('#havenkraan0');
  zeg(await p.evaluate(() => HK.boot === 'komt' && HK.mens.length === 6 && hvGOpen().length === 0), 'de boot komt met zes vijanden, de bakken zijn dicht');
  await p.evaluate(() => { window.hkFout = []; window.hkTel = setInterval(() => { for (const s of HK.mens){ const y = HAVEN.straat - s.base / CHAR_H; if (!(y > -1.4 && y < 2.2) || !['idle', 'run', 'loop'].includes(s.state)) hkFout.push([s.state, y]); } }, 50); });
  zeg(await op(() => HK.fase === 'af' && HK.naar === 'steiger'), 'de eerste lading gaat naar de steiger, waar Amir staat');
  zeg(await op(() => bandieten.filter(s => !s.hvR).length === 2 && kruisbogen.length === 1 && !kruisbogen[0].hvR && Math.abs(kruisbogen[0].base - vhHofH()) < 6), 'alle drie staan op de steiger en hebben hun balkje terug', await p.evaluate(() => bandieten.concat(kruisbogen).filter(s => !s.hvR).map(s => [s.state, Math.round(s.base), s.hpBalk])));
  zeg(await op(() => HK.fase === 'af' && HK.naar === 'kade', null, 25000), 'de tweede lading gaat naar de kade');
  zeg(await op(() => HK.mens.length === 0) && await op(() => HK.boot === 'weg' && HK.fase === 'rust'), 'iedereen is eraf en de boot is weg');
  zeg(await op(() => [...bandieten, ...schildmannen].filter(s => Math.abs(s.base - vhHofH()) < 6).length === 5), 'wie op de kade staat springt naar de steiger, achter Amir aan', await p.evaluate(() => [...bandieten, ...schildmannen].map(s => [s.state, +(vhA(s.x) + HAVEN.nul).toFixed(1), Math.round(s.base)])));
  zeg(await p.evaluate(() => { clearInterval(hkTel); return hkFout.length === 0; }), 'op de boot en het platform valt of vecht niemand', await p.evaluate(() => hkFout.slice(0, 4)));
  await p.click('#havenkraan1'); zeg(await p.evaluate(() => !bandieten.length && hvGOpen().length > 0), 'Clear haalt ze weg en de bakken gaan weer open');
  await g.zet(26, 0.21, -1); await p.click('#havenkraan0'); zeg(await op(() => HK.fase === 'af' && HK.naar === 'kade'), 'nog een keer, nu met Amir op de kade: daar legt hij eerst aan');
  await p.click('#havenkraan1'); zeg(await op(() => HK.boot === 'weg' && HK.fase === 'rust' && !HK.mens.length), 'Clear halverwege: de boot vaart weg en de kraan hangt weer stil');
  await p.click('#havenkraan0'); await p.waitForTimeout(3000); await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_27), STAD_LEVELS); beginPlay('medium'); }); await op(() => running && !laadWacht && vhStartLv === level); await p.waitForTimeout(500);
  zeg(await p.evaluate(() => !hvKr() && HK.boot === 'weg' && hvVloeren().length === HAVEN.vloeren.length && getComputedStyle(document.getElementById('havenkraan0')).display === 'none'), 'terug in Stad 27: de gewone boot en vloeren, geen kraan');
  if (lv !== 'STAD_32') return g.stop();
  // het mapje in City tests
  const zicht = () => p.evaluate(() => [...document.querySelectorAll('#cardsStad .kaartgroep:not(.weg) .card')].map(c => STAD_LEVELS[c.dataset.idx].name));
  await p.evaluate(() => { showMenu('menuStad'); stadToon('Ishmul'); }); const a = await zicht(); await p.evaluate(() => document.querySelector('.mapjes [data-plek="Ishmul Harbour"]').click()); const b = await zicht();
  await p.evaluate(() => document.getElementById('btnStadTerug').click()); const c = await zicht(); zeg(!a.some(n => /Harbour/.test(n)) && b.length === 5 && b.every(n => /harbour/i.test(n)) && c.length === a.length, 'het mapje Ishmul Harbour met vijf levels, en Back gaat naar Ishmul', b);
  await g.stop();
}
// Stad 39: de Water Court en de haven in een straat (verfhof.een). Van het linker eind tot op de steiger en terug, over de boogbrug en langs de ene poort
async function geheel(){
  const g = await start(800, 450, null, 'STAD_39'), { p, K } = g, op = (f, a, t = 45000) => p.waitForFunction(f, a, { timeout: t, polling: 30 }).then(() => true, () => false);
  zeg(await p.evaluate(() => Math.abs(world - 1000) < 3 && ph === 0 && level.stad.pleinpoorten.length === 1 && Math.abs(level.stad.pleinpoorten[0].x - 6940) < 2), 'hij begint in de Water Court, en er is een poort', await p.evaluate(() => [world, ph, level.stad.pleinpoorten.map(q => q.x)]));
  await p.evaluate(() => { window.S = []; window.hkTel = setInterval(() => S.push([Math.round(world), Math.round(ph), onGround]), 30); });
  await K.down('ArrowLeft'); await op(() => world < 462); await K.up('ArrowLeft'); await K.down('Shift'); await K.down('ArrowRight');
  const r = await op(() => vhA(world) + HAVEN.nul > 13); await K.up('ArrowRight'); await p.waitForTimeout(900); const w = await g.waar(); zeg(r && Math.abs(w.y - 2.148) < 0.03, 'van links in een keer naar de steiger', w);
  const s = await p.evaluate(() => { clearInterval(hkTel); const E = S.filter(q => q[0] < level.verfhof.een.poort + 900 && q[2]); return { brug: Math.max(...E.filter(q => Math.abs(q[0] - 2240) < 120).map(q => q[1])), naast: Math.max(0, ...E.filter(q => Math.abs(q[0] - 2240) > 620).map(q => Math.abs(q[1]))), los: S.filter(q => q[0] < level.verfhof.een.poort && !q[2]).length }; });
  zeg(s.brug > 50 && s.brug < 90 && s.naast === 0 && s.los === 0, 'over de boogbrug heen, verder overal op straathoogte en nergens los', s);
  await g.zet(3.4, 0.21, -1); await K.down('ArrowLeft'); const l = await op(() => world < 5200); await K.up('ArrowLeft'); await K.up('Shift'); zeg(l, 'van de haven langs de poort terug de Water Court in');
  for (const x of [3000, 6500]){ await p.evaluate(x => { world = x; camEase = null; }, x); await p.waitForTimeout(300); await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(700); zeg(await p.evaluate(x => Math.abs(world - x) < 2 && Math.abs(level.stad.pleinpoorten[0].x - 6940) < 2, x), 'een ander venster: hij staat nog op zijn plek en de poort ook'); await p.setViewportSize({ width: 800, height: 450 }); await p.waitForTimeout(500); }
  await g.zet(10, 2.148); await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(800); { const q = await g.waar(); zeg(Math.abs(q.a - 10) < 0.03 && Math.abs(q.y - 2.148) < 0.03, 'op de steiger ook', q); }
  // een bandiet uit de haven volgt hem de Water Court in
  await p.evaluate(() => { window.hurtPlayer = () => {}; world = 5600; ph = 0; onGround = true; hvVijand('bandiet', 7600); camEase = null; window.V = bandieten[0]; V.base = 0; V.x = 7600; });
  zeg(await op(() => Math.abs(V.x - world) < 320 && Math.abs(V.base) < 2, null, 20000), 'een bandiet loopt van de haven langs de poort de Water Court in', await p.evaluate(() => [Math.round(V.x), V.base, V.state]));
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_36), STAD_LEVELS); beginPlay('medium'); }); zeg(await op(() => running && !laadWacht && vhStartLv === level && !hvEenNu && !hvEen() && /tint_wit/.test(vhImgs.straat.src || '')), 'terug in Stad 36: de gewone haven met zijn eigen straat');
  await g.stop();
}
// Stad 40: het schema van de boot en de kraan (verfhof.schema, HK_PLAN). De haven loopt hier drie keer zo snel, de tijden zijn die van zijn eigen klok
async function schema(){
  const g = await start(800, 450, 'vuur', 'STAD_40'), { p } = g, op = (f, a, t = 20000) => p.waitForFunction(f, a, { timeout: t, polling: 30 }).then(() => true, () => false);
  await p.evaluate(() => { window.hurtPlayer = () => {}; const st = hkStap; hkStap = dt => { for (let i = 0; i < 3; i++) st(dt); }; }); await g.zet(16, 2.148, 1);
  zeg(await p.evaluate(() => hkPlan() && HK.uit === 0 && HK.rustig && (HK.boot === 'weg' || HK.boot === 'er') && hvGOpen().length > 0), 'in het begin: geen kraan, en de boot is weg of ligt er rustig');
  await p.evaluate(() => { HK.boot = 'weg'; HK.dx = HV_KRAAN.weg; HK.wacht = 0.1; window.T0 = HK.klok; window.KR = 0; window.hkTel = setInterval(() => { KR = Math.max(KR, HK.uit); }, 30); });
  zeg(await op(() => HK.boot === 'komt') && await op(() => HK.boot === 'er'), 'de boot komt vanzelf en legt aan'); const a = await p.evaluate(() => [HK.klok - T0, HK.wacht, KR, HK.mens.length, hvGOpen().length]);
  zeg(a[0] > 11.5 && a[0] < 13.5 && a[1] >= 44 && a[1] <= 90 && !a[2] && !a[3] && a[4] > 0, 'rustig (12 s), zonder vijanden en zonder kraan, en de bakken blijven open', a);
  await p.evaluate(() => { HK.wacht = 0.1; T0 = HK.klok; }); zeg(await op(() => HK.boot === 'gaat') && await op(() => HK.boot === 'weg'), 'en vaart weer weg'); const b = await p.evaluate(() => [HK.klok - T0, HK.wacht, KR]); zeg(b[0] > 13.5 && b[0] < 15.5 && b[1] >= 59 && b[1] <= 120 && !b[2], 'rustig (14 s), en hij is dan 1 tot 2 minuten weg', b);
  await p.evaluate(() => { HK.boot = 'er'; HK.dx = 0; HK.rustig = true; HK.wacht = 80; }); await p.click('#havenkraan0'); zeg(await op(() => HK.boot === 'gaat' && HK.rustig && HK.roep && !hvGOpen().length), 'Boat terwijl hij er rustig ligt: hij vaart eerst weg, de bakken zijn dicht');
  zeg(await op(() => HK.boot === 'komt' && !HK.rustig && HK.mens.length === 6 && HK.uit === 0), 'en komt terug met zes vijanden, nog zonder kraan'); zeg(await op(() => HK.boot === 'komt' && HK.uit >= 1), 'de kraan is uitgedraaid voor hij aanlegt');
  zeg(await op(() => HK.mens.length === 0 && HK.fase === 'rust' && bandieten.length + schildmannen.length + kruisbogen.length === 6, null, 30000), 'alle zes zijn aan land'); zeg(await op(() => HK.uit === 0) && await p.evaluate(() => hkVijanden() === 6), 'de kraan draait weg, ook als het gevecht nog loopt'); zeg(await op(() => HK.boot === 'weg' && HK.rustig), 'en de boot is weg');
  await p.click('#havenkraan1'); zeg(await p.evaluate(() => !hkVijanden() && hvGOpen().length > 0), 'Clear haalt ze weg');
  await p.evaluate(() => { clearInterval(hkTel); setLevel(STAD_LEVELS.indexOf(STAD_39), STAD_LEVELS); beginPlay('medium'); }); await op(() => running && !laadWacht && vhStartLv === level); zeg(await p.evaluate(() => !hkPlan() && HK.uit === 1 && HK.boot === 'weg' && getComputedStyle(document.getElementById('havenkraan4')).display === 'none'), 'terug in Stad 39: de kraan staat er weer, geen knop Waves');
  await g.stop();
}
// de tien rondes (HK_RONDE): iedereen komt binnen waar hij hoort, de helft met de boot. Alles wordt meteen verslagen en de haven loopt vier keer zo snel
async function golven(){
  const g = await start(800, 450, 'vuur', 'STAD_40'), { p } = g, op = (f, a, t = 20000) => p.waitForFunction(f, a, { timeout: t, polling: 30 }).then(() => true, () => false);
  zeg(await p.evaluate(() => { for (let i = 0; i < 300; i++){ const r = hkRij(); if (r.length !== 10 || r.filter(Boolean).length !== 5 || r[0] || r.some((b, j) => j > 1 && b === r[j - 1] && b === r[j - 2])) return false; } return true; }), 'de rij: tien rondes, vijf met de boot, de eerste niet, nooit drie keer hetzelfde achter elkaar');
  { const kies = () => p.evaluate(() => ['bandiet', 'schildman', 'kruisboogbandiet', 'chaser'].map(k => [...new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => hkKies(k, i)))].sort().join('')).join(' ')), uit = []; for (const [a, y] of [[16, 2.148], [27, 0.21], [6, 0.21]]){ await g.zet(a, y, 1); uit.push(await kies()); }
    zeg(uit.join() === '0123 013 01 0123,3 3 3 13,2 2 2 02', 'iedereen krijgt een ingang vanwaar hij bij Amir kan komen (steiger, kade, straat links)', uit); }
  await g.zet(16, 2.148, 1);
  await p.evaluate(() => { window.hurtPlayer = () => {}; const st = hkStap; hkStap = dt => { for (let i = 0; i < 4; i++) st(dt); }; window.LOG = {}; window.PLEK = []; const in0 = hkIngang; hkIngang = (k, w) => { const n = bandieten.length + schildmannen.length + kruisbogen.length; in0(k, w); const s = [...bandieten, ...schildmannen, ...kruisbogen].pop(); PLEK.push([w, bandieten.length + schildmannen.length + kruisbogen.length - n]); if (w > 1){ const q = [...bandieten, ...schildmannen, ...kruisbogen].map(s => Math.abs(s.x - world)); if (Math.max(...q) < W / 2 / nowScale() * 0.98) PLEK.push(['in beeld', w, ...q]); } };
    window.hkTel = setInterval(() => { const R = HK.ronde; if (!R || !R.bezig) return; const L = LOG[R.n] || (LOG[R.n] = { boot: false, kr: 0, rij: R.rij[R.n - 1] }); if (HK.boot === 'komt' && !HK.rustig) L.boot = true; L.kr = Math.max(L.kr, HK.uit); if (!R.komen.length && !HK.roep && !HK.mens.length) for (const l of [bandieten, schildmannen, kruisbogen]) l.length = 0; }, 40); });
  await p.click('#havenkraan4'); zeg(await op(() => HK.ronde && HK.ronde.n === 1 && /^Wave 1 of 10$/.test(document.getElementById('havenkraan4').textContent)), 'Waves begint met ronde 1');
  const klaar = await op(() => !HK.ronde, null, 95000), r = await p.evaluate(() => { clearInterval(hkTel); return { LOG, PLEK }; }), L = Object.values(r.LOG);
  zeg(klaar && L.length === 10, 'alle tien de rondes zijn gespeeld', L.length); zeg(L.every(q => q.boot === q.rij && (q.rij ? q.kr === 1 : true)), 'de boot en de kraan komen alleen in hun eigen rondes', L);
  zeg([0, 1, 2, 3].every(w => r.PLEK.some(q => q[0] === w)) && r.PLEK.every(q => q[0] !== 'in beeld' && q[1] === 1), 'de anderen komen uit beide deuren en van beide kanten, buiten beeld', r.PLEK.length + ' vijanden ' + JSON.stringify(r.PLEK.filter(q => q[1] !== 1 || q[0] === 'in beeld').slice(0, 3)));
  await g.stop();
}
async function lopen(){
  const g = await start(800, 450), { p, K } = g, op = (f, a) => p.waitForFunction(f, a, { timeout: 14000, polling: 16 }).then(() => true, () => false);
  const loop = async (naam, toets, tot, y) => { await K.down(toets); const ok = await op(([t, r]) => r ? vhA(world) + HAVEN.nul > t : vhA(world) + HAVEN.nul < t, [tot, toets === 'ArrowRight']);
    await K.up(toets); await p.waitForTimeout(500); const w = await g.waar(); zeg(ok && w.og && Math.abs(w.y - y) < 0.03, naam, w); };
  await loop('van de poort over de luifel en de rode kist, de steiger op', 'ArrowRight', 15.5, 2.148);
  await loop('de steiger over, onder de kade door', 'ArrowRight', 27, 2.148);
  await g.zet(29.4, 2.148, 1); await K.down('ArrowRight'); await p.waitForTimeout(1500); await K.up('ArrowRight'); await p.waitForTimeout(300); { const w = await g.waar(); zeg(Math.abs(w.a - 31.1) < 0.04 && Math.abs(w.y - 2.148) < 0.03, 'rechts onder de luifel: tot de muur en niet verder', w); }
  const op2 = async (naam, a, y, doel, tot) => { await g.zet(a, y, 1); await p.waitForTimeout(250); await K.down('ArrowRight'); await K.press('ArrowUp', { delay: 80 }); await op(t => vhA(world) + HAVEN.nul > t, tot); await K.up('ArrowRight'); await op(() => onGround && !jump); await p.waitForTimeout(250); const w = await g.waar(); zeg(w.og && Math.abs(w.y - doel) < 0.03, naam, w); };
  await op2('rechts: van de steiger de rode kist op', 28.7, 2.148, 1.47, 29.2); await op2('rechts: van de kist de luifel op', 29.5, 1.47, 0.83, 30.3); await op2('rechts: van de luifel de kade op', 30.6, 0.83, 0.21, 31.2);
  await g.zet(31, 0.21);
  await loop('over de kade naar links', 'ArrowLeft', 24.4, 0.21);
  await loop('van de rand van de kade', 'ArrowLeft', 22.0, 0.93);
  const dub = async (a, y) => { await g.zet(a, y); await p.waitForTimeout(250); await K.press('ArrowDown', { delay: 60 }); await K.press('ArrowDown', { delay: 60 }); await p.waitForTimeout(1000); return (await g.waar()).y; };
  zeg(Math.abs(await dub(28.62, 0.21) - 2.148) < 0.03, 'twee keer omlaag bij de watergleuf: op de steiger'); zeg(Math.abs(await dub(26.8, 0.21) - 0.21) < 0.03, 'naast de watergleuf is de kade dicht'); await g.zet(27, 2.148);
  await loop('terug naar links over de steiger', 'ArrowLeft', 18, 2.148); 
  // de muur links houdt hem tegen, en over het opstapje en de luifel springt hij naar boven
  const hoog = async (naam, a, y, doel, tot) => { await g.zet(a, y, -1); await p.waitForTimeout(250); await K.down('ArrowLeft'); await K.press('ArrowUp', { delay: 80 }); await op(t => vhA(world) + HAVEN.nul < t, tot); await K.up('ArrowLeft'); await op(() => onGround && !jump); await p.waitForTimeout(250); const w = await g.waar(); zeg(w.og && Math.abs(w.y - doel) < 0.03, naam, w); };
  await g.zet(10.2, 2.148, -1); await p.waitForTimeout(250); await K.down('ArrowLeft'); await p.waitForTimeout(1500); await K.press('ArrowUp', { delay: 80 }); await p.waitForTimeout(900); await K.up('ArrowLeft'); await op(() => onGround && !jump); { const w = await g.waar(); zeg(Math.abs(w.y - 2.148) < 0.03 && Math.abs(w.a - 9.32) < 0.04, 'onder de luifel: tot de muur en niet verder', w); }
  await hoog('van de steiger de rode kist op', 11.7, 2.148, 1.47, 11.2); await hoog('van de rode kist de luifel op', 10.88, 1.47, 0.83, 10.0); await hoog('van de luifel de straat op', 9.8, 0.83, 0.21, 8.6);
  await g.zet(9.8, 0.83); await p.waitForTimeout(250); await K.press('ArrowDown', { delay: 60 }); await K.press('ArrowDown', { delay: 60 }); await p.waitForTimeout(900); zeg(Math.abs((await g.waar()).y - 2.148) < 0.03, 'twee keer omlaag: van de luifel af');
  // de deur in de muur: E doet hem open en weer dicht
  await p.evaluate(() => { wd.boven = true; wd.x = vhX(1 - HAVEN.nul); wd.h = 0; wdDoe('stil', { wacht: 99 }); }); await g.zet(9.7, 2.148, -1); await op(() => hvDeur[0].u === 0); await K.press('e', { delay: 60 }); const dopen = await op(() => hvDeur[0].open && hvDeur[0].u === 1); await K.press('e', { delay: 60 }); zeg(dopen && await op(() => !hvDeur[0].open && hvDeur[0].u === 0), 'de deur in de muur: open en dicht met E');
  // de waterdraagster gaat beneden de deur in de muur in, en komt boven uit het pakhuis; daarna andersom
  await p.evaluate(() => { wd.boven = false; wd.x = vhX(10 - HAVEN.nul); wd.beurt = 9; wdVolgende(); }); zeg(await op(() => wd.act === 'zijin') && await op(() => wd.act === 'binnen') && await op(() => wd.boven && wd.act === 'uit' && Math.abs(wd.h) < 5), 'waterdraagster: beneden erin, boven eruit');
  await p.evaluate(() => { wd.naarDeur = true; wdVolgende(); }); zeg(await op(() => wd.act === 'binnen') && await op(() => wd.act === 'zijuit') && await op(() => !wd.boven && wd.act !== 'zijuit' && Math.abs(wd.h - vhHofH()) < 5), 'waterdraagster: boven erin, beneden eruit');
  await g.zet(30.5, 0.83); await p.waitForTimeout(400); const v0 = await g.waar(); await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(800); const v1 = await g.waar(); zeg(Math.abs(v0.a - v1.a) < 0.02 && Math.abs(v0.y - v1.y) < 0.03, 'een ander venster: zelfde plek op de luifel', { v0, v1 });
  // op een groot scherm ligt alles verder uit elkaar: ook dan mag de rand van het level (rand) hem niet voor de rechter muur tegenhouden
  await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(800); await g.zet(28.2, 2.148); await K.down('ArrowRight'); const trap = await p.waitForFunction(() => vhA(world) + HAVEN.nul > 30.5, null, { timeout: 15000 }).then(() => true, () => false); await K.up('ArrowRight'); zeg(trap, 'op 1920 breed tot de rechter muur', await g.waar());
  await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(800);
  const f0 = await p.evaluate(() => filterTraagTot); await p.waitForTimeout(1500); zeg(await p.evaluate(() => filterTraagTot) === f0, 'geen dure filters (slow in F9)');
  await g.stop();
}
async function springen(){
  const g = await start(800, 450), { p, K } = g, op = (f, a) => p.waitForFunction(f, a, { timeout: 6000, polling: 16 }).then(() => true, () => false);
  // springen: van a met zijn voeten op y, met de toets, en waar hij landt
  const spring = async (naam, a, y, toets, tot, doel) => { await g.zet(a, y); await p.waitForTimeout(250); await K.press('ArrowUp', { delay: 60 }); if (toets){ await K.down(toets); await op(([t, r]) => r ? vhA(world) + HAVEN.nul > t : vhA(world) + HAVEN.nul < t, [tot, toets === 'ArrowRight']); await K.up(toets); }
    await op(() => onGround && !jump); await p.waitForTimeout(300); const w = await g.waar(); zeg(w.og && Math.abs(w.y - doel) < 0.03, naam, w); };
  await spring('steiger, op de blauwe kist', 11.8, 2.148, 'ArrowRight', 12.35, 1.47);
  await spring('blauwe kist, over de boeg aan boord', 12.4, 1.47, 'ArrowRight', 13.5, 0.93);
  await spring('dek, op de balen', 18.2, 0.93, 'ArrowRight', 18.75, 0.35);
  await spring('balen, op de kajuit', 19.3, 0.35, 'ArrowRight', 20.1, -0.47);
  await spring('kajuit, op de kade', 21.55, -0.47, 'ArrowRight', 24.2, 0.21);
  const kr = await p.evaluate(() => HAVEN.straat - stadPlats(nowScale(), true).find(q => q.stad === 'riet').topH / CHAR_H);
  await spring('straat, op de tafel van de kraam', 3.4, 0.21, null, 0, await p.evaluate(() => HAVEN.straat - stadPlats(nowScale(), true).find(q => q.stad === 'tafel').topH / CHAR_H));
  await spring('de kraam op', 3.5, await p.evaluate(() => HAVEN.straat - stadPlats(nowScale()).find(q => q.stad === 'tafel').topH / CHAR_H), null, 0, kr);
  await spring('kraam, op de galerij', 3.95, kr, 'ArrowRight', 4.6, -1.67);
  // een worp op de steiger en vanaf de kade: hij blijft binnen de haven liggen, en is op te halen
  for (const [a, y, f] of [[14.4, 2.148, -1], [16, 2.148, 1], [28, 0.21, -1], [27, 2.148, -1]]){
    await p.evaluate(() => { jav = null; jav2 = null; javLost = 0; spear = true; spearFound = true; spearX = null; spearH = null; rugSperen.length = 0; });
    await g.zet(a, y, f); await p.waitForTimeout(300); await K.down('f'); await p.waitForTimeout(900); await K.up('f');
    await op(() => jav && !['vlucht', 'val'].includes(jav.state)); await p.waitForTimeout(400);
    const r = await p.evaluate(() => jav ? { stand: jav.state, a: +(vhA(jav.x) + HAVEN.nul).toFixed(2), y: +(HAVEN.straat - jav.h / CHAR_H).toFixed(2), x: jav.x } : null);
    if (!r){ zeg(false, 'worp vanaf ' + a); continue; }
    await g.zet(r.a, r.y, f); await op(() => onGround); await p.waitForTimeout(500); await K.press('e', { delay: 50 }); await p.waitForTimeout(500); zeg(await p.evaluate(() => spear), 'worp vanaf ' + a + ': op te halen', r);
  }
  await g.stop();
}
// de boot: van de balen en de kajuit af blijft hij aan dek; rechts eraf is de kade, links de steiger; vijanden en hun knoppen; en vanaf het begin kan hij springen
async function boot(){
  const g = await start(800, 450), { p, K } = g, op = (f, a) => p.waitForFunction(f, a, { timeout: 6000, polling: 16 }).then(() => true, () => false);
  const spring = async (naam, toets) => { if (toets){ await K.down(toets); await p.waitForTimeout(250); } const n = await p.evaluate(() => ph); await K.down('ArrowUp'); const ok = await op(n => pvh > 0 && ph > n + 30, n); await K.up('ArrowUp'); if (toets) await K.up(toets);
    await op(() => onGround && !jump); zeg(ok, 'springt: ' + naam); };
  await spring('direct na de start'); await spring('direct na de start, lopend', 'ArrowRight');
  for (const [naam, a, y, toets] of [['op straat', 6, 0.21], ['op de luifel', 9.6, 0.83, 'ArrowRight'], ['op de rode kist', 10.9, 1.47], ['op de steiger', 15, 2.148, 'ArrowRight'], ['aan dek', 16, 0.93, 'ArrowRight'], ['aan dek bij de steven', 21.6, 0.93, 'ArrowRight'],
                                     ['op de kade', 27, 0.21, 'ArrowLeft'], ['op de galerij', 6, -1.67]]){ await g.zet(a, y); await p.waitForTimeout(300); await spring(naam, toets); }
  // iets zet hem neer terwijl hij nog viel (een deur, een ladder): daarna moet hij gewoon kunnen springen
  await g.zet(16, 2.148); await p.waitForTimeout(200); await p.evaluate(() => { jump = { phase: 'air', t: 0, step: true }; onGround = true; }); await p.waitForTimeout(60); await spring('na neergezet te zijn');
  // net van de rand van de kist gestapt: heel even kan het nog
  await g.zet(12.6, 1.47); await K.down('ArrowRight'); const af = await op(() => !onGround); await K.press('ArrowUp', { delay: 40 }); zeg(af && await op(() => pvh > 0), 'springt: net van de rand'); await K.up('ArrowRight'); await op(() => onGround && !jump);
  for (const [naam, a, y, toets, ms] of [['van de kajuit af', 21.2, -0.47, 'ArrowRight', 330], ['van de balen af', 18.7, 0.35, 'ArrowLeft', 700]]){
    await g.zet(a, y); await p.waitForTimeout(250); await K.down(toets); await p.waitForTimeout(ms); await K.up(toets); await op(() => onGround); await p.waitForTimeout(250); const w = await g.waar(); zeg(w.og && Math.abs(w.y - 0.93) < 0.03, 'blijft aan dek: ' + naam, w); }
  await g.zet(17, 0.93); await p.waitForTimeout(250); await K.press('ArrowDown', { delay: 60 }); await K.press('ArrowDown', { delay: 60 }); await p.waitForTimeout(700); zeg(Math.abs((await g.waar()).y - 0.93) < 0.03, 'het dek is dicht: twee keer omlaag doet niets', await g.waar());
  const loopt = async (naam, a, y, toets, ms, doel, spr) => { await g.zet(a, y); await p.waitForTimeout(250); await K.down(toets); if (spr){ await p.waitForTimeout(150); await K.press('ArrowUp', { delay: 100 }); } await p.waitForTimeout(ms); await K.up(toets); await op(() => onGround && !jump); await p.waitForTimeout(200); const w = await g.waar(); zeg(Math.abs(w.y - doel) < 0.03, naam, w); };
  await loopt('rechts aan dek: de steven houdt je lopend tegen', 21.2, 0.93, 'ArrowRight', 1200, 0.93); zeg(Math.abs((await g.waar()).a - 22) < 0.05 && await p.evaluate(() => hvPijl[1] === 1 && hvPijl[0] === 0), 'en rechts staat het pijltje'); await loopt('rechts van de boot af: over de steven op de kade', 21.6, 0.93, 'ArrowRight', 1000, 0.22, true); await loopt('van de kade de boot in', 23.4, 0.21, 'ArrowLeft', 900, 0.93);
  await loopt('links aan dek: de boeg houdt je lopend tegen', 14.2, 0.93, 'ArrowLeft', 1200, 0.93); zeg(Math.abs((await g.waar()).a - 13.35) < 0.05 && await p.evaluate(() => hvPijl[0] === 1 && hvPijl[1] === 0), 'en links staat het pijltje'); await loopt('links van de boot af: over de boeg op de blauwe kist', 13.9, 0.93, 'ArrowLeft', 750, 1.47, true);
  // op de helling staat hij op de tekening, en niet erboven
  for (const a of [22.6, 23, 23.5]){ await g.zet(a, 0.21); await p.waitForTimeout(500); const w = await g.waar(), z = await p.evaluate(a => 0.21 + hvKadeZak(a), a); zeg(w.og && Math.abs(w.y - z) < 0.04, 'voeten op de helling bij ' + a, [w.y, z]); }
  // met een sprint van de boeg springen: hij komt niet op de luifel (Tom, 30-12-2026)
  await g.zet(16.5, 0.93); await p.waitForTimeout(250); await K.down('Shift'); await K.down('ArrowLeft'); let laag = 9; await op(() => vhA(world) + HAVEN.nul < 13.3); await K.down('ArrowUp'); for (let i = 0; i < 24; i++){ await p.waitForTimeout(60); const w = await g.waar(); if (w.og) laag = Math.min(laag, w.a < 11 ? w.y : 9); } await K.up('ArrowUp'); await K.up('ArrowLeft'); await K.up('Shift'); zeg(laag > 1.4, 'met een sprint van de boeg: niet op de luifel', laag);
  // vijanden (hvAfKant, hvTrede): de bandiet valt van de kade de boot in, de chaser klimt van de steiger naar Amir, en wie onder hem staat wacht
  await p.evaluate(() => { pzOnst = true; });
  const vij = async (naam, k, a, y, ax, ay, klaar) => { await g.zet(ax, ay); await p.evaluate(([k, a, y]) => { hvVechtZet(true); kruisbogen.length = 0; const s = bandieten.find(q => !!q.chaser === (k === 'chaser')); s.x = vhX(a - HAVEN.nul); s.base = hvYH(y); bandieten.splice(0, 9, s); }, [k, a, y]);
    const ok = await p.waitForFunction(klaar, null, { timeout: 12000, polling: 50 }).then(() => true, () => false); zeg(ok, naam, await p.evaluate(() => [vhA(bandieten[0].x) + HAVEN.nul, HAVEN.straat - bandieten[0].base / CHAR_H, bandieten[0].state])); };
  await vij('bandiet: van de kade de boot in', 'bandiet', 24.5, 0.21, 20, 0.93, () => Math.abs(bandieten[0].base - hvYH(0.93)) < 2 && !bandieten[0].dropping);
  await vij('bandiet: van de boot de kade op', 'bandiet', 20, 0.93, 25, 0.21, () => Math.abs(bandieten[0].base - vhStraatH()) < 2);
  await vij('bandiet: van de boot op de steiger', 'bandiet', 20, 0.93, 18, 2.148, () => Math.abs(bandieten[0].base - vhHofH()) < 2);
  await vij('bandiet: wacht onder Amir', 'bandiet', 16.5, 2.148, 18, 0.93, () => bandieten[0].state === 'look' && Math.abs(bandieten[0].x - playerX()) < CHAR_H);
  await vij('chaser: van de steiger over de blauwe kist de boot op', 'chaser', 17.6, 2.148, 17, 0.93, () => Math.abs(bandieten[0].base - hvYH(0.93)) < 2);
  // de knoppen: elke soort komt rechts op de kade en komt bij Amir aan boord, en Clear haalt ze weg
  await g.zet(20.5, 0.93, 1); for (let i = 0; i < 5; i++){ await p.click('#havenvij5'); await p.click('#havenvij' + i); const n = await p.evaluate(() => { const s = window.__v = [...bandieten, ...schildmannen, ...kruisbogen, ...hyenas][0]; return [bandieten.length, schildmannen.length, kruisbogen.length, hyenas.length, +(vhA(s.x) + HAVEN.nul).toFixed(1)]; });
    zeg(n.slice(0, 4).reduce((a, b) => a + b) === 1 && n[4] > 28, 'knop ' + i + ': een erbij, rechts op de kade', n); if (i !== 3){ await p.evaluate(() => { __v.x = vhX(25 - HAVEN.nul); }); zeg(await p.waitForFunction(() => Math.abs(__v.base - hvYH(0.93)) < 2, null, { timeout: 12000, polling: 50 }).then(() => true, () => false), 'en hij komt aan boord'); } }
  await p.click('#havenvij5'); zeg(await p.evaluate(() => !bandieten.length && !schildmannen.length && !kruisbogen.length && !hyenas.length), 'Clear: allemaal weg');
  await p.evaluate(() => { hvVechtZet(false); pzOnst = false; });
  await g.zet(21.9, 0.93); await p.waitForTimeout(250); await K.down('ArrowRight'); await K.press('ArrowUp', { delay: 80 }); await op(() => vhA(world) + HAVEN.nul > 22.9); await K.up('ArrowRight'); await op(() => onGround && !jump); { const w = await g.waar(); zeg(w.a > 22.6 && Math.abs(w.y - 0.21 - await p.evaluate(a => hvKadeZak(a), w.a)) < 0.04, 'van het dek op de kade springen', w); }
  await g.stop();
}
// het geluid van het rad: de lussen volgen het water en het rad, de schuiven werken terwijl hij loopt en blijven bewaard
async function geluid(){
  const g = await start(1280, 720), { p, K } = g; await g.zet(25.5, 0.21); await K.press('ArrowRight', { delay: 40 });
  const op = f => p.waitForFunction(f, null, { timeout: 9000, polling: 30 }).then(() => true, () => false), gain = k => 'hvKl.lus.g.' + k + '.gain.value';
  zeg(await op(() => hvKl.lus && Object.keys(hvKl.buf).length === 6), 'de zes geluiden zijn er, de lussen lopen');
  zeg(await op(() => Math.abs(hvKl.lus.g.rad.gain.value - 35 / 80) < 0.03 && hvKl.lus.uit.gain.value > 0.95), 'gekraak op de stand van Tom, bij het rad op volle sterkte');
  zeg(await op(() => hvKl.lus.g.bak.gain.value > 0.055 && hvVal.vast === hvVal.bak), 'water in de bak klinkt als er een bak onder hangt');
  zeg(await op(() => hvVal.bak < 0 && hvKl.lus.g.bak.gain.value < 0.01 && hvKl.lus.g.val.gain.value > 0.07), 'geen bak: alleen water langs het rad');
  zeg(await p.evaluate(() => new Promise(ok => { const n = {}, oud = hvKlSpeel; hvKlSpeel = k => { n[k] = (n[k] || 0) + 1; oud(k); }; setTimeout(() => { hvKlSpeel = oud; ok(n.leeg >= 2 && n.leeg <= 6 && n.piep >= 1 && n.piep <= 5); }, 12000); })), 'een bak giet leeg en een bak piept, een paar keer in 12 s');
  await p.click('#havengeluid'); await p.locator('#havenmix input[data-k=totaal]').fill('50'); zeg(await op(() => Math.abs(hvKl.lus.g.rad.gain.value - 35 / 160) < 0.02), 'totaal op 50: alles half zo hard');
  await p.locator('#havenmix input[data-k=rad]').click({ position: { x: 100, y: 8 } }); const v = await p.evaluate(() => [hvMix.rad, document.activeElement.type, world, JSON.parse(localStorage.amir_haven_geluid).rad]);
  await K.down('ArrowLeft'); await p.waitForTimeout(500); await K.up('ArrowLeft'); const na = await p.evaluate(() => [hvMix.rad, world]); zeg(v[0] > 80 && v[3] === v[0] && v[1] !== 'range' && na[0] === v[0] && na[1] < v[2], 'schuif met de muis, bewaard, en de pijltjes blijven van Amir', [v, na]);
  await p.screenshot({ path: '/tmp/mix.png' });
  await p.click('#havenmix button:has-text("Reset")'); zeg(await p.evaluate(() => hvMix.totaal === 100 && hvMix.rad === 35), 'Reset zet de standen terug'); await p.click('#havengeluid'); zeg(await p.isHidden('#havenmix'), 'het venster gaat weer dicht');
  await p.evaluate(() => { hvStroomt = false; hvV = 0; }); zeg(await op(() => ['bak', 'val', 'rad'].every(k => hvKl.lus.g[k].gain.value < 0.01)), 'sluis dicht en het rad stil: alles stil'); await p.evaluate(() => { hvStroomt = true; });
  await g.zet(3, 0.21); zeg(await op(() => hvKl.lus.uit.gain.value < 0.06), 'ver weg bijna niets');
  await p.evaluate(() => { paused = true; }); zeg(await op(() => hvKl.lus.uit.gain.value < 0.001), 'pauze: stil'); await p.evaluate(() => { paused = false; });
  await p.evaluate(() => { setLevel(0); }); zeg(await op(() => !hvKl.lus), 'ander level: de lussen zijn weg');
  await g.stop();
}
// het geheim (HAVEN.geheim): in de bak met de spijker springen, meerijden, onderin de ruimte in, de kist, en door het luik naar de molen
async function geheim(){
  const g = await start(1440, 900), { p, K } = g, op = (f, a, t = 20000) => p.waitForFunction(f, a, { timeout: t, polling: 16 }).then(() => true, () => false);
  const zetBak = i => p.evaluate(i => { hvDraai = (-32 / 180 - i / HAVEN.rad.n * 2) * Math.PI; }, i), spring = async i => { await g.zet(27.4, 0.21, -1); await zetBak(i); await p.waitForTimeout(200);
    const x = await p.evaluate(i => hvBakPlek(i).x, i); await g.zet(x + 0.02, 0.21, -1); await K.press('ArrowUp', { delay: 60 }); await op(() => !onGround, null, 2000); await op(() => onGround || hvG.fase, null, 4000); };
  // het spijkertje: om de zoveel rondes, en zonder is het een gewone bak
  const rij = await p.evaluate(() => { const uit = [], was = hvGRonde, bij = { h: 90 }, los = { h: 0 }; for (const n of [was(), HAVEN.geheim.ronde]){ hvGRonde = () => n; hvGN = { n: 0, onder: false, aan: false }; let s = ''; for (let i = 0; i < 14; i++){ hvGNagel(bij); hvGNagel(bij); hvGNagel(los); s += +hvGN.aan; } uit.push(s); } hvGRonde = was; return uit.join(' '); });
  zeg(rij === '01010101010101 00000010000001', 'het spijkertje: in dit level om de ronde, anders een op de zeven', rij);
  const nagel = aan => p.evaluate(aan => { hvGN.aan = aan; }, aan), alle = aan => p.evaluate(aan => { const o = window.__open || (window.__open = hvGOpen); hvGOpen = aan ? o : () => hvGN.aan ? [HAVEN.geheim.bak] : []; }, aan);
  // de gewone regel (in dit level staan alle bakken open, zodat je niet hoeft te wachten)
  await alle(false); await nagel(false); await spring(3); zeg(await p.evaluate(() => !hvG.fase && onGround), 'zonder spijkertje is het een gewone bak'); await nagel(true);
  await spring(4); zeg(await p.evaluate(() => !hvG.fase && onGround && ph > -5), 'in een gewone bak kun je niet springen'); await alle(true); await nagel(false);
  for (const i of [4, 8]){ await spring(i); const in_ = await p.evaluate(i => hvG.fase === 'bak' && hvGB === i, i); await p.waitForTimeout(150); await K.press('ArrowUp', { delay: 60 }); await op(() => !hvG.fase && onGround, null, 5000); zeg(in_, 'in Stad 27 kan het in elke bak: ' + i); }
  await spring(3); zeg(await op(() => hvG.fase === 'bak' && exeAmirWeg() && !!hvGBeeld && hvG.x > 26, null, 2000), 'in de bak zit je, en de haven tekent je erin');
  await p.evaluate(() => { window.__weg = []; const o = hvGPlek; hvGPlek = (x, y, h) => { if (hvG.fase === 'bak' && hvG.k == null) window.__balk = hvGZ; window.__weg.push([x, y, !!stadTrapFade, hvG.fase, hvG.deel, performance.now()]); o(x, y, h); }; });
  // te vroeg springen doet niets, en springen zonder naar rechts ook niet; pas in het raam, naar rechts, gaat hij door de muur
  const hoek = h => op(h => hvBakPlek(hvGB).h > h, h), druk = async () => { await K.down('ArrowRight'); await p.waitForTimeout(40); await K.press('ArrowUp', { delay: 60 }); await K.up('ArrowRight'); };
  await hoek(5); await druk(); await hoek(21); const vroeg = await p.evaluate(() => hvG.fase === 'bak' && hvG.k == null && hvGZ === 0 && hvKring.some(q => q.k)); await K.press('ArrowUp', { delay: 60 }); await p.waitForTimeout(200);
  zeg(vroeg && await p.evaluate(() => hvG.fase === 'bak' && hvG.k == null), 'te vroeg of zonder naar rechts gebeurt er niets, en er is een rimpel'); await druk();
  zeg(await op(() => hvG.fase === 'kamer', null, 15000), 'op tijd naar rechts springen brengt je in de ruimte');
  const weg = await p.evaluate(() => { const L = window.__weg, S = HAVEN.geheim; let d = 0, bij = null; for (let i = 1; i < L.length; i++){ const e = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (e > d){ d = e; bij = [i, L.length, L[i][3], L[i][4], Math.round(L[i][5] - L[i - 1][5])]; } } const r = L.find(q => q[3] === 'val' && q[4] === 1); return { d: +d.toFixed(2), bij, zwart: L.some(q => q[2]), balen: !!r && Math.abs(r[0] - S.balen[0]) < 0.3 && Math.abs(r[1] + S.zit - S.balen[1]) < 0.02, balk: window.__balk }; }), zwart = await p.evaluate(() => { hvGDk.t = 1; return new Promise(ok => setTimeout(() => ok({ n: hvGDk.n, z: +hvGDk.z.toFixed(2), dof: hvKlVer().binnen }), 500)); });
  zeg(zwart.n === 0 && zwart.z > 0.9 && zwart.dof === 3, 'eerst is buiten zwart, en klinkt het gedempt', zwart); zeg(await op(() => hvGDk.n === 1 && hvGLijven, null, 25000), 'dan komt buiten terug als schaduw');
  zeg(weg.d < 0.45 && !weg.zwart && weg.balen && weg.balk === 0, 'hij valt er in een lijn heen (op een trage computer valt hij tot 0,4 Amir per beeld), op de balen, zonder zwart beeld, en de muur is dicht tot je springt', weg); await p.waitForTimeout(700);
  await K.down('ArrowRight'); await op(() => vhA(world) + HAVEN.nul > 31.32, null, 9000); await p.waitForTimeout(600); await K.up('ArrowRight'); const r = await g.waar(); zeg(r.a > 31.32 && r.a < 31.40 && Math.abs(r.y - 2.62) < 0.03, 'tegen de rechter muur blijf je er helemaal voor staan', r);
  await K.press('ArrowLeft', { delay: 60 }); await springKamer(g);
  // op de balen: eronder houden ze je tegen, erop springen kan, omlaag zakken niet, en je loopt er weer af
  await K.down('ArrowLeft'); await op(() => vhA(world) + HAVEN.nul < 29.8, null, 9000); await p.waitForTimeout(500); const b0 = await g.waar(); await K.press('ArrowUp', { delay: 60 }); await op(() => !onGround, null, 2000); await op(() => onGround && ph > hvGVloer() + 10, null, 4000); await p.waitForTimeout(500); await K.up('ArrowLeft');
  await K.press('ArrowDown', { delay: 60 }); await p.waitForTimeout(400); const b1 = await g.waar(); zeg(Math.abs(b0.a - 29.76) < 0.03 && Math.abs(b0.y - 2.62) < 0.03 && Math.abs(b1.y - 2.18) < 0.03 && b1.a > 28.8 && b1.a < 29.6, 'op de balen kun je staan', { b0, b1 });
  await K.down('ArrowRight'); await op(() => vhA(world) + HAVEN.nul > 31.1, null, 9000); await K.up('ArrowRight'); const b2 = await g.waar(); zeg(b2.og && Math.abs(b2.y - 2.62) < 0.03, 'en er weer af lopen', b2);
  await K.press('e', { delay: 60 }); zeg(await op(() => goud === 35, null, 3000), 'de kist geeft 35 goud', await p.evaluate(() => goud)); await K.press('e', { delay: 60 }); await p.waitForTimeout(400); zeg(await p.evaluate(() => goud === 35), 'en maar een keer');
  // een teamgenoot: buiten zie je hem niet in de bak of de ruimte, samen in de ruimte wel; en zelf zie je hem buiten altijd
  zeg(await p.evaluate(() => { const f = hvG.fase, uit = [0, 1, 2].map(vb => hvGAnderWeg({ vb })); hvG.fase = null; const buiten = [0, 1, 2].map(vb => hvGAnderWeg({ vb })); hvG.fase = f; return uit.join() + ' ' + buiten.join(); }) === 'false,true,false false,true,true', 'wie ziet wie');
  await K.down('ArrowLeft'); await op(() => vhA(world) + HAVEN.nul < 30.5); await K.up('ArrowLeft'); await p.waitForTimeout(200); await K.press('e', { delay: 60 });
  zeg(await op(() => { const b = binnenBij(world); return b && b.hof === 'molen' && onGround && !hvG.fase; }, null, 5000), 'door het luik sta je in de molen');
  // en er weer uit springen zolang de bak nog boven de kade is
  await p.waitForTimeout(700); await nagel(true); await spring(3); const in_ = await p.evaluate(() => hvG.fase); await p.waitForTimeout(150); await K.press('ArrowUp', { delay: 60 }); await op(() => !hvG.fase, null, 2000); await op(() => onGround, null, 4000); const w = await g.waar(); zeg(in_ === 'bak' && w.og && Math.abs(w.y - 0.21) < 0.03 && await p.evaluate(() => !hvG.fase), 'je kunt er ook weer uit springen', w);
  // de rit uitzitten: te laat springen doet niets, de muur blijft dicht en links boven de kade rolt hij de straat op
  await p.waitForTimeout(500); await nagel(true); await spring(3); await p.evaluate(() => { window.__dicht = 0; const o = hvGStap; hvGStap = d => { o(d); window.__dicht = Math.max(window.__dicht, hvGZ); }; hvDraai += 45 / 180 * Math.PI; }); await hoek(42); await druk(); await p.waitForTimeout(300);
  const laat = await p.evaluate(() => hvG.fase === 'bak' && hvG.k == null); const voor = await p.evaluate(() => { hvDraai += 20 / 180 * Math.PI; return lives; });
  zeg(await op(() => hvG.op != null, null, 8000), 'onder water raakt zijn lucht op'); const na = await p.evaluate(() => lives); zeg(voor - na === 0.5 && await p.evaluate(() => hvG.fase === 'bak'), 'dat kost een half leven', [voor, na]);
  await p.evaluate(() => { hvDraai += 60 / 180 * Math.PI; }); await op(() => !hvG.fase, null, 15000); await op(() => onGround && !rol, null, 4000); await p.waitForTimeout(300);
  const l = await g.waar(); zeg(laat && l.og && Math.abs(l.y - 0.21 - await p.evaluate(a => hvKadeZak(a), l.a)) < 0.04 && l.a < 24.6 && await p.evaluate(() => window.__dicht === 0 && !hvG.fase), 'niet gesprongen: de bak laat je links op straat weer los', l); zeg(await p.evaluate(v => lives === v, na), 'en maar een keer per rit');
  zeg(await p.evaluate(() => { const w = lives, g = hvG; lives = 0.5; hvG = { fase: 'bak', adem: 9.9, x: 26 }; for (let i = 0; i < 20; i++) hvGLucht(0.1, { x: 26, y: 1.6 }, hvBakken[3]); const u = lives, o = hvG.op; hvG = g; lives = w; drawLives(); return o != null && u === 0.5; }), 'het laatste halve leven neemt het nooit');
  await g.stop();
}
// in de ruimte: springen kan, hij komt niet door het plafond, en wie op de steiger loopt blijft op de steiger
async function springKamer({ p, K }){
  await p.evaluate(() => { window.__h = []; window.__klok = setInterval(() => __h.push([ph - hvGVloer(), onGround]), 16); }); await K.press('ArrowUp', { delay: 60 });
  await p.waitForFunction(() => __h.some(q => !q[1]) && onGround && !jump, null, { timeout: 8000 }).catch(() => {});
  const s = await p.evaluate(() => { clearInterval(__klok); return { hoog: +(Math.max(...__h.map(q => q[0])) / CHAR_H).toFixed(2), neer: onGround && Math.abs(ph - hvGVloer()) < 2, fase: hvG.fase, steiger: +(HAVEN.straat - terrainH(vhX(17 - HAVEN.nul)) / CHAR_H).toFixed(3) }; });
  zeg(s.hoog > 0.5 && s.hoog < 0.85 && s.neer && s.fase === 'kamer', 'in de ruimte kun je springen', s); zeg(s.steiger === 2.148, 'en de mensen op de steiger blijven op hun eigen vloer', s.steiger);
}
// hetzelfde met Mwenge: door het gat en over de balen in de beelden van zijn eigen koprol, en ook links op straat rolt hij door
async function mwenge(){
  const g = await start(1440, 900, 'vuur'), { p, K } = g, op = (f, a, t = 20000) => p.waitForFunction(f, a, { timeout: t, polling: 16 }).then(() => true, () => false); zeg(await op(() => vuurAan()), 'met de fakkel is hij Mwenge');
  const erin = async h => { await g.zet(27.4, 0.21, -1); await p.evaluate(() => { hvGN.aan = true; hvDraai = (-32 / 180 - 3 / HAVEN.rad.n * 2) * Math.PI; }); await p.waitForTimeout(200); const x = await p.evaluate(() => hvBakPlek(3).x); await g.zet(x + 0.02, 0.21, -1); await K.press('ArrowUp', { delay: 60 });
    const in_ = await op(() => hvG.fase === 'bak' && hvG.t > 0.3, null, 9000); await p.evaluate(h => { hvDraai += (h - hvBakPlek(3).h) / 180 * Math.PI; window.__b = []; const o = window.__o || (window.__o = vaToon); vaToon = () => { const b = o(); if (hvGWeg() && hvG.rf >= 0) __b.push(b && b._va === va.data.sets.rol.b[HV_VUUR.beeld[hvG.rf]] ? HV_VUUR.beeld[hvG.rf] : -1); return b; }; }, h); return in_; };
  const beelden = () => p.evaluate(() => ({ n: new Set(__b).size, mis: __b.filter(q => q < 0).length }));
  const in_ = await erin(23); await K.down('ArrowRight'); await p.waitForTimeout(40); await K.press('ArrowUp', { delay: 60 }); await K.up('ArrowRight'); const k = await op(() => hvG.fase === 'kamer', null, 15000), b = await beelden(); zeg(in_ && k && b.n >= 5 && !b.mis, 'Mwenge rolt in zijn eigen beelden de ruimte in', { in_, k, ...b });
  await p.waitForTimeout(700); await springKamer(g); await p.evaluate(() => { hvG = { fase: null, y0: null }; });
  await op(() => Math.abs(hvBakken[3].th) < 0.2 && Math.abs(hvBakken[3].om) < 0.4 && onGround, null, 9000); const in2 = await erin(196), uit = await op(() => !hvG.fase, null, 8000), c = await beelden(); await op(() => onGround && !rol, null, 4000); const w = await g.waar(); zeg(in2 && uit && c.n >= 4 && !c.mis && Math.abs(w.y - 0.21 - await p.evaluate(a => hvKadeZak(Math.max(a, HAVEN.rand.l)), w.a)) < 0.04, 'en links op straat ook', { in2, ...c, ...w });
  await g.stop();
}
async function deuren(){
  const g = await start(800, 450), { p, K } = g, op = (f, a) => p.waitForFunction(f, a, { timeout: 6000, polling: 16 }).then(() => true, () => false);
  // de deuren: erin met E, naar de andere deur, en eruit
  for (const [naam, a, y, kamer, uit, ua, uy] of [['pakhuis in, het laadluik uit', 6.35, 0.21, 'pakhuis', 'hofDeur2', 6.35, -1.67], ['het laadluik in, op straat uit', 6.35, -1.67, 'pakhuis', 'hofDeur', 6.35, 0.21],
                                                  ['molen in, beneden uit', 23.94, 0.21, 'molen', 'hofDeur2', 23.78, 2.148], ['beneden in, op de kade uit', 23.78, 2.148, 'molen', 'hofDeur', 23.94, 0.21]]){
    await g.zet(a, y); await p.waitForTimeout(300); await K.press('e', { delay: 60 }); const erin = await op(k => { const b = binnenBij(world); return b && b.hof === k && onGround; }, kamer); await p.waitForTimeout(700);
    if (erin) await p.evaluate(k => { const b = binnenBij(world); world = b[k]; ph = b[k + 'H'] || 0; camFloor = ph; }, uit); await p.waitForTimeout(300); await K.press('e', { delay: 60 }); await op(() => !binnenBij(world) && onGround); await p.waitForTimeout(700);
    const w = await g.waar(); zeg(erin && Math.abs(w.a - ua) < 0.3 && Math.abs(w.y - uy) < 0.03, naam, w); }
  // de ladders: E onderaan brengt hem naar de vloer met de andere deur
  for (const k of ['pakhuis', 'molen']){
    await p.evaluate(k => { const b = level.binnen.find(b => b.hof === k); world = b.ladders[0].x; ph = camFloor = 0; onGround = true; jump = null; }, k); await p.waitForTimeout(400); await K.press('e', { delay: 60 });
    zeg(await op(() => onGround && Math.abs(ph - 680) < 3), k + ': de ladder op', await p.evaluate(() => ({ x: Math.round(world), ph: Math.round(ph) }))); await p.waitForTimeout(600); }
  // het tandrad: water af, het rad staat stil, water weer aan
  await p.evaluate(() => { world = HAVEN.tandrad.x + 10; ph = 0; onGround = true; }); await p.waitForTimeout(400); await K.press('e', { delay: 60 });
  const stil = await p.waitForFunction(() => !hvStroomt && hvV === 0 && hvNat === 0, null, { timeout: 15000 }).then(() => true, () => false);
  await K.press('e', { delay: 60 }); zeg(stil && await op(() => hvStroomt && hvV > 0.5 && hvNat === 1), 'het tandrad: het rad staat stil en komt weer op gang');
  await g.stop();
}
// de witte vogels: een paar tegelijk op hun plek, ze blijven zitten als Amir langs loopt, gaan weg als hij slaat, en komen later terug
async function vogels(){
  const g = await start(1280, 720), { p, K } = g, op = (f, a, t = 8000) => p.waitForFunction(f, a, { timeout: t, polling: 50 }).then(() => true, () => false);
  const staan = () => p.evaluate(() => koeS.vogels.map(B => ({ a: +(vhA(B.x) + HAVEN.nul).toFixed(1), f: B.fase, y: +(HAVEN.straat - B.y / (CHAR_H * nowScale())).toFixed(2) })));
  zeg(await op(() => koeS && koeS.vogels.length === KOE_HAVEN.aantal), 'een paar vogels in de haven', await staan());
  const op4 = await staan(); zeg(op4.every(v => HAVENPLEK.some(q => Math.abs(q[0] - v.a) <= q[2] && Math.abs(q[1] - v.y) < 0.02)), 'elke vogel op zijn plek');
  await p.evaluate(() => { koeS.plan = [KOE.plek.haven[2]]; koeS.vogels = [koeNieuw(KOE.plek.haven[2], nowScale())]; }); await g.zet(14.2, 2.148, 1); await p.waitForTimeout(700);
  await K.down('ArrowRight'); await op(() => vhA(world) + HAVEN.nul > 16.2); await K.up('ArrowRight'); zeg((await staan()).filter(v => v.f === 'rust').length === 1, 'hij blijft op zijn meerpaal als Amir langs loopt');
  await K.press('Space', { delay: 60 }); zeg(await op(() => !koeS.vogels.some(B => B.fase === 'rust')), 'een klap ernaast: hij vliegt weg');
  await p.evaluate(() => { koeS.leegT = KOE.terug; }); await g.zet(5, 0.21, 1); zeg(await op(() => koeS.vogels.length >= 3, null, 4000), 'later zitten er weer een paar', await staan());
  await p.evaluate(() => vhLichtZet(2)); zeg(await op(() => !koeS || !koeS.vogels.length), "'s nachts geen vogels");
  // een ander level houdt zijn okeren platen
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_26), STAD_LEVELS); beginPlay('medium'); }); zeg(await op(() => level.name === STAD_26.name && !hvWit && vhImgs.straat && /stad\/straat\.webp/.test(vhImgs.straat.src) && /verfhof\/hof\/pilaar_a1/.test(vhIm('hof/pilaar_a1').src), null, 30000), 'groot Kofara blijft oker');
  await g.stop();
}
const HAVENPLEK = [[20.55, -0.41, 0.1], [21.2, -0.41, 0.1], [16.6, 1.54, 0.1], [25.76, -3.85, 0.1], [30.3, 0.19, 0.7], [19.0, 1.98, 0.75]];   // midden, hoogte, speling
async function foto(){
  const g = await start(1920, 1080), { p } = g; fs.mkdirSync(map, { recursive: true });
  const schiet = async (n, a, y, k) => { await g.zet(a, y, k); await p.waitForTimeout(1600); await p.screenshot({ path: path.join(map, n + '.jpg'), type: 'jpeg', quality: 92 }); };
  await schiet('1_poort', 5.0, 0.21, 1); await schiet('2_galerij', 8.0, -1.67, 1); await schiet('3_steiger', 17.2, 2.148, 1); await schiet('3_steiger_links', 14.2, 2.148, 1); await p.click('#havensteiger'); await schiet('3_grond', 17.2, 2.148, 1); await schiet('3_grond_links', 14.2, 2.148, 1); await schiet('3_grond_rechts', 27.6, 2.148, 1); await p.click('#havensteiger'); await schiet('3_steiger_rechts', 27.6, 2.148, 1); await schiet('4_kajuit', 21, -0.47, 1); await schiet('5_molen_laag', 26, 2.148, -1); await schiet('6_molen_hoog', 25.2, 0.21, 1);
  await schiet('11_boeg', 13.4, 0.93, -1); await schiet('12_steven', 22.1, 0.93, 1); for (let i = 0; i < 4; i++){ await g.zet(17.2, 2.148, 1); await p.waitForTimeout(700); await p.screenshot({ path: path.join(map, 'water_' + i + '.jpg'), type: 'jpeg', quality: 92 }); }
  for (const [i, n] of [[1, '7_avond'], [2, '8_nacht']]){ await p.evaluate(i => vhLichtZet(i), i); await schiet(n, 24.6, 0.21, 1); await schiet(n + '_steiger', 17.2, 2.148, 1); }
  await p.evaluate(() => { vhLichtZet(0); world = HAVEN.tandrad.x - 160; ph = 0; onGround = true; camEase = null; camVast = true; }); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(map, '9_in_de_molen.jpg'), type: 'jpeg', quality: 92 });
  await p.evaluate(() => { world = -60700; camEase = null; camVast = true; }); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(map, '10_in_het_pakhuis.jpg'), type: 'jpeg', quality: 92 });
  for (const [n, x, h] of [['13_molen_boven', -71300, 680], ['14_pakhuis_boven', -60600, 680]]){ await p.evaluate(([x, h]) => { world = x; ph = h; camFloor = h; onGround = true; camEase = null; camVast = true; }, [x, h]); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(map, n + '.jpg'), type: 'jpeg', quality: 92 }); }
  await g.stop();
}
// van de kade de boot in: op de kade precies op de lijn van de tekening, dan een val achter de steven; de vijanden springen er met een boog overheen; de balen naast de deur, en de vijanden rond de geheime ruimte (Tom, 31-12-2026)
async function overloop(){
  const g = await start(800, 450), { p, K } = g;
  for (const [naam, a, y, toets] of [['naar rechts', 22.5, 0.33, 'ArrowRight'], ['naar links', 24.1, 0.21, 'ArrowLeft']]){
    await g.zet(a, y, toets === 'ArrowRight' ? 1 : -1); await p.waitForTimeout(250);
    await p.evaluate(() => { window.S = []; window.sAan = true; const f = () => { S.push([vhA(world) + HAVEN.nul, ph, onGround]); if (sAan) requestAnimationFrame(f); }; f(); });
    await K.down(toets); await p.waitForTimeout(1700); await K.up(toets);
    const r = await p.evaluate(() => { sAan = false; const R = HAVEN.rand, b = S.filter(q => q[0] > R.l + 0.05 && q[0] < R.l + R.buig); return { n: b.length, los: b.filter(q => !q[2]).length, ernaast: +Math.max(...b.map(q => Math.abs(q[1] - hvKadeH(q[0])))).toFixed(1) }; });
    zeg(r.n > 8 && !r.los && r.ernaast < 6, 'het eind van de kade ' + naam + ': voeten op de lijn', r);
  }
  // elke soort springt de boot in en er weer uit: boven de punt van de steven (a 21,9 tot 22,5) zijn zijn voeten los van dek en kade en boven het hout
  for (const k of ['bandiet', 'chaser', 'schildman', 'hyena']) for (const [naam, a, y, ax, ay] of [['in', 24, 0.21, 18.2, 0.93], ['uit', 20.8, 0.93, 25.4, 0.21]]){
    await g.zet(ax, ay); await p.evaluate(([k, a, y]) => { pzOnst = true; hvVijand(null); hvVijand(k); const s = window.V = [...bandieten, ...schildmannen, ...hyenas][0]; s.x = vhX(a - HAVEN.nul); s.base = hvYH(y); window.S = []; window.sAan = true; const f = () => { S.push([vhA(s.x) + HAVEN.nul, HAVEN.straat - (s.base || 0) / CHAR_H, s.hvS ? 1 : 0]); if (sAan) requestAnimationFrame(f); }; f(); }, [k, a, y]);
    const ok = await p.waitForFunction(d => !V.hvS && Math.abs(V.base - hvYH(d ? 0.93 : 0.21)) < (d ? 2 : 40) && (d ? vhA(V.x) + HAVEN.nul < 21.9 : vhA(V.x) + HAVEN.nul > 22.5), naam === 'in', { timeout: 12000, polling: 50 }).then(() => true, () => false);
    const r = await p.evaluate(() => { sAan = false; const b = S.filter(q => q[0] > 22 && q[0] < 22.42); return { n: b.length, laag: +Math.max(0, ...b.map(q => q[1])).toFixed(2), lopend: b.filter(q => !q[2]).length }; }); zeg(ok && r.laag < 0.5 && !r.lopend, k + ' ' + naam + ': met een sprong over de steven', r); }
  // Amir vlak achter de steven: ook met een uitval schuift de schildman niet door de rand
  await g.zet(21.9, 0.93, 1); await p.evaluate(() => { hvVijand(null); hvVijand('schildman'); const s = window.V = schildmannen[0]; s.x = vhX(24 - HAVEN.nul); s.base = hvYH(0.21); window.S = []; window.sAan = true; const f = () => { S.push([vhA(s.x) + HAVEN.nul, HAVEN.straat - (s.base || 0) / CHAR_H, s.hvS ? 1 : 0, s.state]); if (sAan) requestAnimationFrame(f); }; f(); });
  await p.waitForTimeout(6000); { const r = await p.evaluate(() => { sAan = false; return { klap: S.some(q => q[3] === 'strike'), door: S.filter(q => !q[2] && q[0] > 22.05 && q[0] < 22.4).length }; }); zeg(r.klap && !r.door, 'schildman: een uitval gaat niet door de rand', r); }
  await p.evaluate(() => { hvVijand(null); pzOnst = false; });
  await g.zet(23.6, 2.148, 1); await p.waitForTimeout(250); await K.down('ArrowRight'); await K.press('ArrowUp', { delay: 80 }); await p.waitForFunction(() => vhA(world) + HAVEN.nul > 24.7, null, { timeout: 9000 }).catch(() => 0); await K.up('ArrowRight'); await p.waitForTimeout(900);
  { const w = await g.waar(); zeg(w.og && Math.abs(w.y - 1.51) < 0.03, 'op de balen naast de deur springen', w); }
  await K.press('ArrowUp', { delay: 80 }); await p.waitForTimeout(1500); { const w = await g.waar(); zeg(w.og && w.y > 1, 'en van de balen kom je niet op de kade', w); }
  const wie = await p.evaluate(() => { hvG.fase = 'kamer'; hvGZ = 1; world = vhX(30.6 - HAVEN.nul); ph = hvGVloer(); camFloor = ph; onGround = true;
    for (const [a, y] of [[27, 0.21], [26.6, 2.148], [29, 2.148]]){ const s = makeBandiet(vhX(a - HAVEN.nul), 1, false, false, false, false, false, null, null); s.base = hvYH(y); s.vrij = false; s.zicht = false; bandieten.push(s); } return bandieten.length; });
  await p.waitForFunction(() => hvGDk.n > 0.9, null, { timeout: 20000 }).catch(() => 0);
  const r = await p.evaluate(() => { let n = 0; const o = hvGDonkerTeken; hvGDonkerTeken = function(){ n = hvGLijven.length; return o(); }; return new Promise(k => requestAnimationFrame(() => requestAnimationFrame(() => { hvGDonkerTeken = o; k({ lijven: n, hoogte: bandieten.map(s => Math.round(HAVEN.straat * 1000 - s.base / CHAR_H * 1000) / 1000), kwijt: bandieten.every(s => s.zWacht) }); }))); });
  zeg(r.lijven >= wie, 'vanuit de geheime ruimte zie je de vijanden buiten', r); zeg(r.kwijt, 'en zij zijn je daar kwijt'); zeg(Math.abs(r.hoogte[2] - 2.148) < 0.03, 'wie voor de ruimte langs staat zakt er niet in', r.hoogte);
  await g.stop();
}
(async () => { if (deel === 'foto') await foto(); else for (const [n, f] of Object.entries({ lopen, springen, overloop, boot, geluid, deuren, geheim, mwenge, vogels, kraan, kraan2: () => kraan('STAD_36'), geheel, kraan3: () => kraan('STAD_39'), schema, golven })) if (deel === 'alles' || deel === n) await f(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0); })();
