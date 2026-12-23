// Andre spelen in Stad 19 (ANDRE, notities/andre.md "MVP in de arena"): de knop, alle animaties via de toetsen, de duw
// (de lage sprong en het doorschieten), de sprong (kort en lang), het spiegelen naar rechts, de testhulp (P, punt, [ ], H) en terug naar Amir;
// daarna Test 112 (de losse arena: meteen Andre, geen arenameester, de legenda).
// Maakt schermafdrukken en meldt OK of FOUT.   node tools/andre_test.js [uitmap]   (standaard /tmp/andre)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/andre';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const n404 = [];
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404) n404.push(r.url()); });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const tot = (f, ms) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  const st = () => p.evaluate(() => andreS && { anim: andreS.anim, fr: andreS.fr, armed: andreS.armed, x: andreS.x, off: andreS.off, y: andreS.y, face: andreS.face, rev: andreS.rev });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_19), STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => !laadWacht && running && andreData, null, { timeout: 120000 });
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.display = 'none'; window._taai = setInterval(() => { invuln = 1; }, 50); });
  await wacht(800);
  meld(await p.evaluate(() => { const k = document.getElementById('andreknop'); return !!k && k.style.display !== 'none' && k.textContent === 'Play as Andre'; }), 'de knop Play as Andre staat in beeld');
  meld(await p.evaluate(() => !andreImgs), 'de frames laden pas als je Andre kiest');
  // Amir loopt gewoon zonder de keuze
  const w0 = await p.evaluate(() => world);
  await p.keyboard.down('ArrowLeft'); await wacht(400); await p.keyboard.up('ArrowLeft');
  meld(await p.evaluate(w => world < w - 5, w0), 'zonder de keuze loopt Amir gewoon');
  await foto('0_amir');
  await p.click('#andreknop');
  meld(await tot(() => !!andreS, 60000), 'Andre is geladen en staat er');
  meld(await p.evaluate(() => exeAmirWeg()), 'Amir is weg zolang je Andre speelt');
  await wacht(300); await foto('1_idle');
  // de maat en het anker: 1,56 Amir van zool tot kruin, de voeten op de vloer onder Amir
  meld(await p.evaluate(() => { const A = CHAR_H * nowScale(), k = A * ANDRE.tall / ANDRE.fig; return Math.abs(ANDRE.fig * k / A - 1.56) < 1e-6; }), 'lengte 1,56 Amir');
  meld(await p.evaluate(() => ph === 0 && andreS.y === 0), 'de voeten op de vloer (ph 0, niet in de lucht)');
  // de geluiden: elke play() bijhouden, met waar hij in het bestand begint
  await p.evaluate(() => { wantSound = true; window._snd = []; const o = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function(){ _snd.push([this.src.split('/').pop().split('?')[0], +this.currentTime.toFixed(2)]); return o.call(this); }; });
  const snd = async () => p.evaluate(() => { const l = _snd.map(q => q[0]); _snd.length = 0; return l; });
  const klonk = async (naam, ...f) => { const l = await snd(); meld(f.every(q => l.includes(q)), naam + ' klinkt (' + [...new Set(l)].join(', ') + ')'); };
  // lopen, rennen
  let a = await st();
  await p.keyboard.down('ArrowLeft'); await wacht(300);
  meld((await st()).anim === 'loop', 'pijl links: loop'); await foto('2_loop');
  await p.keyboard.down('Shift'); await wacht(300);
  meld((await st()).anim === 'ren', 'met Shift: ren'); await foto('3_ren');
  await p.keyboard.up('Shift'); await p.keyboard.up('ArrowLeft'); await wacht(100);
  meld((await st()).x < a.x - 10, 'hij is naar links gegaan');
  meld((await st()).anim === 'idle', 'stilstaan: idle');
  // naar rechts: gespiegeld
  await p.keyboard.down('ArrowRight'); await wacht(300); await foto('4_loop_rechts');
  meld((await st()).face === 1, 'pijl rechts: kijkt naar rechts (gespiegeld)');
  await wacht(1300); await p.keyboard.up('ArrowRight'); await wacht(100);
  await klonk('lopen', 'amirren.mp3');
  // Q: pakken, dan vechthouding
  await p.keyboard.press('q');
  meld((await st()).anim === 'pak', 'Q: pak'); await wacht(600); await foto('5_pak');
  meld(await tot(() => andreS.anim === 'gvrij' && andreS.armed, 8000), 'na pak: gvrij');
  await foto('6_gvrij');
  await p.keyboard.down('ArrowLeft'); await wacht(250);
  meld((await st()).anim === 'renA', 'in gevecht pijl: renA'); await foto('7_renA');
  await p.keyboard.up('ArrowLeft'); await wacht(100);
  for (const [t, an] of [['1', 'hit'], ['3', 'bangB'], ['4', 'brul']]){
    await p.keyboard.press(t);
    meld((await st()).anim === an, t + ': ' + an); await wacht(700); await foto('8_' + an);
    meld(await tot(() => andreS.anim === 'gvrij', 10000), an + ' terug naar gvrij'); await klonk(an, ...(an === 'brul' ? ['bijl_zwaai.mp3', 'rei_brul.mp3', 'rei_dreun.mp3'] : ['houtraak.mp3']));
  }
  // de duw: een lage sprong vooruit en dan doorschieten (naar links), vloeiend: per beeld nooit een grote stap of terug
  a = await st();
  await p.evaluate(() => { window._duw = []; (function m(){ if (!andreS) return; _duw.push([andreS.x + andreS.off, andreS.hop || 0, andreS.anim, wdust.length, performance.now()]); if (_duw.length < 400) requestAnimationFrame(m); })(); });
  await p.keyboard.press('2'); await tot(() => andreS.fr >= 11, 5000); await foto('9_duw_sprong'); await tot(() => andreS.fr >= 16, 5000); await foto('9_duw_glij');
  meld(await tot(() => andreS.anim === 'gvrij', 10000), 'duw terug naar gvrij'); await klonk('duw', 'bijl_zwaai.mp3', 'murc_slip.mp3');
  const na = await st();
  const verwacht = await p.evaluate(() => -(ANDRE.duw.ver + ANDRE.duw.glij) * CHAR_H * nowScale());
  meld(Math.abs((na.x - a.x) - verwacht) < 3, 'duw: vooruit (' + (na.x - a.x).toFixed(1) + ' px, verwacht ' + verwacht.toFixed(1) + ')');
  const dq = await p.evaluate(() => { const L = _duw.filter(q => q[2] === 'duw'); return { terug: L.some((q, i) => i && q[0] > L[i - 1][0] + 0.01), hop: Math.max(...L.map(q => q[1])), stof: Math.max(...L.map(q => q[3])), ms: Math.round(L.at(-1)[4] - L[0][4]) }; });
  meld(!dq.terug && dq.hop > 0.1 && dq.stof > 8, 'duw: nooit terug, een lage sprong (' + dq.hop.toFixed(2) + ' Amir), stof (' + dq.stof + ' wolkjes), ' + dq.ms + ' ms');
  // de sprong: snel los na de toets, geen beeld dat blijft hangen, en kort weer klaar
  const spring = async (vast, naam) => {
    await p.evaluate(() => { window._spr = []; const t0 = performance.now(); let g = 0; (function m(){ if (g++ > 600 || !andreS) return;
      _spr.push({ t: performance.now() - t0, a: andreS.anim, fr: andreS.fr, y: andreS.y, bezig: !!andreS.spr, fase: andreS.spr && andreS.spr.fase }); requestAnimationFrame(m); })(); });
    if (vast){ await p.keyboard.down('w'); await tot(() => andreS.lucht, 5000); await p.keyboard.up('w'); } else await p.keyboard.press('w');
    await tot(() => andreS.lucht && andreS.y > 0.4, 5000); await foto(naam + '_lucht');
    await tot(() => andreS.spr && andreS.spr.fase === 'land', 5000); await foto(naam + '_land');
    await tot(() => !andreS.spr, 6000);
    return p.evaluate(() => { const L = _spr, b = L.find(q => q.bezig).t, los = L.find(q => q.fase === 'lucht').t, land = L.find(q => q.fase === 'land').t, eind = L.find(q => q.t > land && !q.bezig).t;
      return { afzet: Math.round(los - b), vlucht: Math.round(land - los), landing: Math.round(eind - land), hoog: Math.max(...L.map(q => q.y)), anims: [...new Set(L.filter(q => q.bezig).map(q => q.a))].join(' ') }; });
  };
  const sprMeld = (r, naam, max) => meld(r.afzet < max && r.landing < 1100, naam + ': los na ' + r.afzet + ' ms, vlucht ' + r.vlucht + ', landing ' + r.landing + ', hoogte ' + r.hoog.toFixed(2) + ' (' + r.anims + ')');
  await snd();
  sprMeld(await spring(false, '10_laag'), 'sprong kort', 420); await klonk('sprong kort', 'amirren.mp3', 'bavland.mp3');
  meld((await st()).anim === 'gvrij', 'na de sprong: gvrij');
  const hs = await spring(true, '11_hoog');
  sprMeld(hs, 'sprong lang', 700); await klonk('baaslanding', 'amirren.mp3', 'bavland.mp3', 'houtraak.mp3'); meld(hs.hoog > 0.9 && hs.hoog < 1.3, 'losgelaten bij het loskomen: de gewone hoge sprong');
  await p.keyboard.press(' '); await wacht(100); meld(await p.evaluate(() => !andreS.spr), 'spatie springt niet meer');
  // Q terug: pak achterstevoren naar idle
  await p.keyboard.press('q');
  meld((await st()).anim === 'pak' && (await st()).rev, 'Q in gevecht: pak achterstevoren');
  meld(await tot(() => andreS.anim === 'idle' && !andreS.armed, 10000), 'terug naar idle');
  // springen zonder de wapens te pakken: ze blijven op de rug en hij landt in idle
  for (const [vast, naam, max] of [[false, '12_rug_laag', 420], [true, '12_rug_hoog', 700]]){
    const r = await spring(vast, naam);
    sprMeld(r, 'sprong met de wapens op de rug', max);
    meld(r.anims === 'sprV' && (await st()).anim === 'idle' && !(await st()).armed, 'de wapens blijven op de rug, landen in idle');
  }
  await p.keyboard.down('ArrowLeft'); await p.keyboard.down('Shift'); await wacht(200);
  await spring(false, '13_ren_sprong');
  meld((await st()).anim === 'ren', 'springen uit het rennen: na de landing rent hij door');
  await p.keyboard.up('Shift'); await p.keyboard.up('ArrowLeft'); await wacht(100);
  await p.keyboard.press('q'); await tot(() => andreS.anim === 'gvrij', 8000);
  // testhulp
  await p.keyboard.press('h'); await p.keyboard.press('p');
  const f1 = (await st()).fr; await wacht(400);
  meld((await st()).fr === f1, 'P: pauze');
  await p.keyboard.press('.');
  meld((await st()).fr === (f1 + 1) % 15, 'punt: een frame verder'); await foto('12_label');
  await p.keyboard.press('p');
  await p.keyboard.press('['); await p.keyboard.press('[');
  meld(await p.evaluate(() => ANDRE.tempos[andreS.tempo] === 0.5), '[ [: 0,5x');
  await p.keyboard.press(']'); await p.keyboard.press(']'); await p.keyboard.press(']'); await p.keyboard.press(']'); await p.keyboard.press(']');
  meld(await p.evaluate(() => ANDRE.tempos[andreS.tempo] === 2), '] tot 2x');
  // terug naar Amir
  await p.click('#andreknop'); await wacht(200);
  meld(await p.evaluate(() => !andreS && !exeAmirWeg()), 'Back to Amir: Amir is terug');
  const w1 = await p.evaluate(() => world);
  await p.keyboard.down('ArrowLeft'); await wacht(400); await p.keyboard.up('ArrowLeft');
  meld(await p.evaluate(w => world < w - 5, w1), 'Amir loopt weer');
  // Test 112: de losse arena, meteen Andre, geen arenameester, de legenda rechtsboven
  await p.evaluate(() => { setLevel(TEST_LEVELS.indexOf(TEST_112), TEST_LEVELS); beginPlay('medium'); });
  meld(await tot(() => !laadWacht && running && level.name === TEST_112.name && !!andreS, 120000), 'Test 112: je speelt meteen Andre');
  await wacht(600);
  meld(await p.evaluate(() => !am && !amAan()), 'Test 112: geen arenameester');
  meld(await p.evaluate(() => { const k = document.getElementById('andreknop'); return !k || k.style.display === 'none'; }), 'Test 112: geen knop');
  meld(await p.evaluate(() => { const l = document.getElementById('andrelegenda'); return !!l && l.style.display !== 'none'; }), 'Test 112: de legenda staat rechtsboven');
  meld(await p.evaluate(() => andreS.anim === 'idle' && ph === 0), 'Test 112: idle op de vloer');
  meld(await p.evaluate(() => { const m = arnMaat(nowScale()), P = m.M.poorten, c = (m.wx(P.l.binnen) + m.wx(P.r.binnen)) / 2; return Math.abs(andreS.x - c) < 5; }), 'Test 112: hij begint midden in de arena');
  await foto('20_test112');
  // de plateaus: W vasthouden tot de looprand, kort gaat niet, van een richel (Stad 19) en twee keer S terug
  const H = () => p.evaluate(() => ph / CHAR_H);
  const omhoog = async ms => { await p.keyboard.down('w'); if (ms) await wacht(ms); else await tot(() => andreS.lucht && andreS.vy < 0, 5000); await p.keyboard.up('w'); await tot(() => andreS.spr, 1000); await tot(() => !andreS.spr, 8000); return H(); };
  const omlaag = async () => { await p.keyboard.press('s'); await wacht(60); await p.keyboard.press('s'); await tot(() => andreS.lucht, 1000); await tot(() => !andreS.spr, 8000); return H(); };
  const klim = async (naam, wapens) => {
    const rand = await p.evaluate(() => arnPlats(nowScale())[0].topH / CHAR_H);
    let h = await omhoog(60); meld(Math.abs(h) < 0.01, naam + ': een tik blijft beneden (' + h.toFixed(2) + ')');
    h = await omhoog(0); meld(Math.abs(h - rand) < 0.01, naam + ': W vasthouden komt op de looprand (' + h.toFixed(2) + ' van ' + rand.toFixed(2) + ')');
    await wacht(900); await foto('22_looprand_' + wapens);
    const x = (await st()).x; await p.keyboard.down('a'); await wacht(300); await p.keyboard.up('a'); await wacht(100);
    meld((await st()).x < x - 10 && Math.abs(await H() - rand) < 0.01, naam + ': hij loopt over de looprand');
    h = await omlaag(); meld(Math.abs(h) < 0.01, naam + ': twee keer S, terug op de vloer (' + h.toFixed(2) + ')');
  };
  await klim('Test 112', 'rug');
  await p.keyboard.press('q');
  meld(await tot(() => andreS.anim === 'gvrij' && andreS.armed, 8000), 'Test 112: Q pakt de wapens');
  await p.keyboard.press('h'); await wacht(300); await foto('21_test112_gvrij');
  await klim('Test 112 met wapens', 'hand');
  // Stad 19: de drie richels
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_19), STAD_LEVELS); beginPlay('medium'); });
  await tot(() => !laadWacht && running && level.name === STAD_19.name && andreData, 120000); await wacht(600);
  await p.click('#andreknop'); meld(await tot(() => !!andreS, 60000), 'Stad 19: Andre staat er weer');
  for (const [i, los] of [[0, 0], [1, 1.2], [2, 1.75]]){   // vanaf de vloer eronder: W los op deze hoogte (0: een tik)
    await p.evaluate(i => { world = opblokPlats(nowScale())[i].x; ph = 0; }, i); await wacht(200);
    await p.keyboard.down('w'); await p.waitForFunction(l => l ? ph / CHAR_H > l : !!andreS.spr, los, { timeout: 5000 }); await p.keyboard.up('w');
    await tot(() => !andreS.spr, 8000);
    const h = await H(), w = await p.evaluate(i => opblokPlats(nowScale())[i].topH / CHAR_H, i);
    meld(Math.abs(h - w) < 0.01, 'Stad 19: op richel ' + (i + 1) + ' (' + h.toFixed(2) + ' van ' + w.toFixed(2) + ')');
    await foto('24_richel' + (i + 1));
    if (i === 0){ await p.keyboard.down('d'); await tot(() => ph === 0 && !andreS.lucht, 5000); await p.keyboard.up('d'); meld(await p.evaluate(() => ph === 0), 'van de richel af lopen: hij valt op de vloer'); }
  }
  // terug naar Amir op een richel: Amir staat er dan
  await p.click('#andreknop'); await wacht(300);
  meld(await p.evaluate(() => !andreS && onGround && Math.abs(ph / CHAR_H - 1.68) < 0.02), 'Back to Amir op een richel: Amir staat daar');
  meld(n404.length === 0, 'geen 404' + (n404.length ? ': ' + n404.slice(0, 5).join(', ') : ''));
  await b.close(); srv.close();
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  process.exit(fouten ? 1 : 0);
});
