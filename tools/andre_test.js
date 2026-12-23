// Andre spelen in Stad 19 (ANDRE, notities/andre.md "MVP in de arena"): de knop, alle animaties via de toetsen, de duw
// (de lage sprong en het doorschieten), de sprong (kort en lang), het spiegelen naar rechts, de testhulp (P, punt, [ ], H) en terug naar Amir;
// daarna Test 112 (de losse arena: meteen Andre, geen arenameester, de legenda).
// Dan de vijf mace-slagen (5 tot en met 9), naar links en naar rechts: de stap (rootX), het omdraaien van slag4 (los en
// vanuit de duw), de sprong van slag5 (ook op de looprand, met de mace in beeld), het geluid en de achtergrond die niet schokt.
// Maakt schermafdrukken en meldt OK of FOUT.   node tools/andre_test.js [uitmap] [basis|links|rechts]   (standaard /tmp/andre
// en alles; de drie delen kun je naast elkaar draaien, elk met een eigen uitmap)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/andre', DEEL = process.argv[3] || '';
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
  if (!DEEL || DEEL === 'basis') await basis();
  if (DEEL !== 'basis') await slagen(DEEL === 'links' ? [-1] : DEEL === 'rechts' ? [1] : [-1, 1]);
  meld(n404.length === 0, 'geen 404' + (n404.length ? ': ' + n404.slice(0, 5).join(', ') : ''));
  await b.close(); srv.close();
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  process.exit(fouten ? 1 : 0);

  async function basis(){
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
  // de slagen ook in Stad 19, en met slag5 van een richel af: hij valt en staat daarna weer gewoon in de vechthouding
  await p.click('#andreknop'); await tot(() => !!andreS, 60000); await tot(() => andreBijDeel() === 1, 60000);
  await p.keyboard.press('q'); await tot(() => andreS.anim === 'gvrij', 8000); const r0 = await H();
  await p.keyboard.press('9'); meld((await st()).anim === 'slag5', 'Stad 19: toets 9 is slag5');
  await wacht(300); await tot(() => andreS.anim === 'gvrij' && !andreS.spr, 12000);
  meld(await H() < r0 - 0.3 && await p.evaluate(() => ph === andreS.steun && andreS.off === 0 && andreS.hop === 0), 'Stad 19: met slag5 van de richel af valt hij en staat hij weer (' + (await H()).toFixed(2) + ')');
  }

  // de slagen in Test 112
  async function slagen(kanten){
  await p.evaluate(() => { setLevel(TEST_LEVELS.indexOf(TEST_112), TEST_LEVELS); beginPlay('medium'); });
  meld(await tot(() => !laadWacht && running && level.name === TEST_112.name && !!andreS, 120000), 'Test 112: Andre staat er');
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.display = 'none'; window._taai = setInterval(() => { invuln = 1; }, 50);
    // elk getekend beeld: het frame, zijn plek, de camera, de hoogte; en waar elk plaatje op het scherm kwam (met de echte rand)
    window._log = null; const st = andreStap; andreStap = function(dt){ st(dt); if (_log && andreS) _log.push({ a: andreS.anim, fr: andreS.fr, x: andreS.x + andreS.off, w: world, hop: andreS.hop, ph, dt, stof: wdust.length }); };
    filterTelMax = 0; setInterval(() => { filterTelMax = Math.max(filterTelMax, filterTel.traag); }, 100);
    window._snd = []; wantSound = true; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function(){ _snd.push([this.src.split('/').pop().split('?')[0], andreS && andreS.anim + ' ' + andreS.fr]); return o.call(this); }; });
  await p.keyboard.press('q'); await tot(() => andreS.anim === 'gvrij', 8000);
  if (await p.evaluate(() => andreBijDeel() < 1)){ await p.keyboard.press('9'); meld((await st()).anim === 'gvrij' || await p.evaluate(() => andreBij.klaar.has('slag5')), 'nog niet binnen: de toets doet niets'); }
  meld(await tot(() => andreBijDeel() === 1, 60000), 'de slagen zijn op de achtergrond geladen');
  meld(await p.evaluate(() => ['back swing', 'overhead smash', 'backhand', 'turning strike', 'jumping uppercut'].every(t => document.getElementById('andrelegenda').textContent.includes(t))), 'de vijf slagen staan in de legenda');
  const A = await p.evaluate(() => CHAR_H * nowScale()), k = await p.evaluate(() => ANDRE.tall / ANDRE.fig) * A;
  const midden = face => p.evaluate(f => { const m = arnMaat(nowScale()), P = m.M.poorten; andreS.x = world = (m.wx(P.l.binnen) + m.wx(P.r.binnen)) / 2; andreS.face = f; }, face);
  // op een frame stilzetten (pauze) voor een foto, met de rand van het plaatje op het scherm
  const beeld = async (naam) => {
    const v = await p.evaluate(() => {
      const s = andreS, im = andreImgs[s.anim][s.fr], C = ctx, o = C.drawImage; window._vak = null;
      C.drawImage = function(i, x, y, w, h){ if (i === im && arguments.length === 5){ const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data; let l = 1e9, r = -1, t = 1e9, b = -1; for (let q = 0; q < c.width * c.height; q++) if (d[q * 4 + 3] > 60){ const X = q % c.width, Y = q / c.width | 0; l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y); }
        const m = this.getTransform(), pt = (X, Y) => { const e = m.transformPoint(new DOMPoint(x + X / c.width * w, y + Y / c.height * h)); return [e.x, e.y]; }, D = this.canvas.width / W;
        const p1 = pt(l, t), p2 = pt(r, b); _vak = { l: Math.min(p1[0], p2[0]) / D, r: Math.max(p1[0], p2[0]) / D, t: p1[1] / D, b: p2[1] / D, maat: Math.abs(m.d) * h / c.height / D, W, H }; C.drawImage = o; }
        return o.apply(this, arguments); };
      return new Promise(ok => { let n = 0; (function w(){ if (_vak || n++ > 60) ok(_vak); else requestAnimationFrame(w); })(); });
    });
    await foto(naam); return v;
  };
  await p.keyboard.press('h'); await wacht(200);
  await p.keyboard.press('p'); const maat0 = (await beeld('30_gvrij')).maat; await p.keyboard.press('p');
  const F = await p.evaluate(() => Object.fromEntries(ANDRE.slagen.map(a => [a, andreData.anims[a].frames])));
  const klinkt = { slag1: ['bijl_zwaai.mp3', 'amirren.mp3'], slag2: ['bijl_zwaai.mp3', 'amirren.mp3'], slag3: ['bijl_zwaai.mp3', 'amirren.mp3'], slag4: ['bijl_zwaai.mp3', 'amirren.mp3'], slag5: ['bijl_zwaai.mp3', 'amirren.mp3', 'bavland.mp3'] };
  const raak = { slag1: 15, slag2: 15, slag3: 13, slag4: 14, slag5: 20 };
  const slag = async (toets, an, face, extra = '') => {
    const naam = an + (face < 0 ? ' links' : ' rechts') + extra, x0 = (await st()).x;
    await p.evaluate(() => { _log = []; _snd.length = 0; });
    await p.keyboard.press(toets);
    meld((await st()).anim === an, naam + ': toets ' + toets);
    const klaar = await tot(() => andreS.anim === 'gvrij', 9000); await wacht(150);
    const na = await st(), L = await p.evaluate(() => { const l = _log; _log = null; return l; }), snd = await p.evaluate(() => [...new Set(_snd.map(q => q[0]))]);
    meld(klaar && na.off === 0, naam + ': terug naar gvrij');
    const wil = -face * F[an].at(-1).rootX * k;
    meld(Math.abs(na.x - x0 - wil) < 2, naam + ': verplaatsing ' + (na.x - x0).toFixed(1) + ' px, rootX zegt ' + wil.toFixed(1));
    meld(na.face === (an === 'slag4' ? -face : face), naam + (an === 'slag4' ? ': hij kijkt daarna de andere kant op' : ': hij kijkt nog dezelfde kant op'));
    const S = L.filter(q => q.a === an), fout = S.filter(q => !F[an][q.fr].liftY && Math.abs(q.x - x0 + face * F[an][q.fr].rootX * k) > 1);
    meld(!fout.length, naam + ': op de grond staat hij elk frame precies op rootX (' + S.length + ' beelden)');
    const e = L.findIndex((q, i) => i && q.a === 'gvrij' && L[i - 1].a === an), sprong = e > 0 ? Math.abs(L[e].x - L[e - 1].x) : 99;
    meld(sprong < 6 * k, naam + ': geen sprong bij de overgang (' + sprong.toFixed(1) + ' px)');
    // de camera: per beeld niet verder dan de snelste stap in de data toelaat
    const vmax = Math.max(...F[an].map((f, i) => i ? Math.abs(f.rootX - F[an][i - 1].rootX) / F[an][i - 1].ms : 0)) * k * 1000;
    const ruk = Math.max(...L.map((q, i) => i ? Math.abs(q.w - L[i - 1].w) - vmax * q.dt : 0));
    meld(ruk < 1, naam + ': de camera loopt vloeiend (hooguit ' + ruk.toFixed(2) + ' px te ver in een beeld)');
    meld(klinkt[an].every(q => snd.includes(q)), naam + ': geluid (' + snd.join(', ') + ')');
    meld(Math.max(...S.map(q => q.stof)) > 0, naam + ': stof');
    if (an === 'slag5'){
      const top = Math.max(...S.map(q => q.hop)), wt = 316 * k / A;
      meld(Math.abs(top - wt) < 0.02 && S.at(-1).hop === 0 && S.every(q => q.ph === S[0].ph), naam + ': komt ' + top.toFixed(2) + ' Amir los en landt weer op de vloer');
    }
  };
  // een foto op een frame: het tempo gaat gewoon door, op het frame zelf de pauze
  const opFrame = async (toets, an, fr, naam) => {
    await p.keyboard.press(toets);
    await p.evaluate(([an, fr]) => new Promise(ok => (function w(){ if (andreS.anim === an && andreS.fr >= fr || andreS.anim === 'gvrij'){ andreS.pauze = true; andreS.fr = fr; andreS.t = 0; andreOffZet(nowScale()); world = andreS.x + andreS.cam; ok(); } else requestAnimationFrame(w); })()), [an, fr]);
    const v = await beeld(naam);
    meld(Math.abs(v.maat - maat0) < 1e-6 * maat0 + 1e-9, naam + ': zelfde maat als gvrij');
    meld(v.t > 0 && v.l > 0 && v.r < v.W && v.b < v.H, naam + ': helemaal in beeld (boven ' + v.t.toFixed(0) + ', links ' + v.l.toFixed(0) + ', rechts ' + v.r.toFixed(0) + ', onder ' + v.b.toFixed(0) + ' van ' + v.H + ')');
    await p.keyboard.press('p'); await tot(() => andreS.anim === 'gvrij', 9000);
  };
  for (const face of kanten) for (const [i, an] of Object.keys(F).entries()){ await midden(face); await wacht(80); await slag(String(5 + i), an, face); }
  for (const face of kanten) for (const [i, an] of Object.keys(F).entries()){ await midden(face); await wacht(80); await opFrame(String(5 + i), an, raak[an], '31_' + an + (face < 0 ? '_links' : '_rechts')); }
  // slag4 vanuit de duw: 8 tijdens de duw, hij gaat op frame 19 over vanaf de plek van dat moment
  for (const face of kanten){
    await midden(face); await wacht(80); const x0 = (await st()).x;
    await p.evaluate(() => { _log = []; }); await p.keyboard.press('2'); await wacht(300); await p.keyboard.press('8');
    meld((await st()).anim === 'duw', 'duw en 8: de duw loopt eerst door');
    await tot(() => andreS.anim === 'slag4', 5000); await tot(() => andreS.anim === 'gvrij', 9000);
    const na = await st(), L = await p.evaluate(() => { const l = _log; _log = null; return l; });
    const duw = L.filter(q => q.a === 'duw'), s4 = L.filter(q => q.a === 'slag4');
    meld(s4.length > 0 && duw.at(-1).fr <= 19 && duw.at(-1).fr >= 17, 'duw en 8: over na frame ' + duw.at(-1).fr);
    const wil = face * ((await p.evaluate(() => ANDRE.duw.ver + ANDRE.duw.glij)) * A - F.slag4.at(-1).rootX * k);
    meld(Math.abs(na.x - x0 - wil) < 0.02 * A, 'duw en 8: de plek telt door (' + (na.x - x0).toFixed(1) + ' px, verwacht ' + wil.toFixed(1) + ')');
    meld(na.face === -face, 'duw en 8: hij kijkt de andere kant op');
  }
  if (kanten.includes(-1)){                       // de rest hoeft maar een keer
  await midden(-1); await opFrame('9', 'slag5', 28, '32_slag5_top');
  await midden(-1); await p.keyboard.press('2'); await tot(() => andreS.fr >= 20, 5000); await p.keyboard.press('8'); await tot(() => andreS.anim !== 'duw', 5000);
  meld((await st()).anim === 'gvrij' && (await st()).face === -1, 'duw en 8 na frame 19: er gebeurt niets');
  // de muur: de klem van de arena blijft gelden
  await p.evaluate(() => { const m = arnMaat(nowScale()); andreS.x = world = m.wx(m.M.poorten.l.binnen) + ARN.binnen * CHAR_H * nowScale() + 20; andreS.face = -1; }); await wacht(80);
  await p.keyboard.press('7'); await tot(() => andreS.anim === 'gvrij', 9000); await wacht(80);
  meld(await p.evaluate(() => { const m = arnMaat(nowScale()); return world >= m.wx(m.M.poorten.l.binnen) + ARN.binnen * CHAR_H * nowScale() - 1; }), 'tegen de muur: hij blijft in de arena');
  // pauze, frame voor frame en het label
  await midden(-1); await p.keyboard.press('9'); await wacht(300); await p.keyboard.press('p');
  const f0 = (await st()).fr; for (let i = 0; i < 3; i++) await p.keyboard.press('.');
  meld((await st()).fr === f0 + 3 && Math.abs((await st()).off - F.slag5[f0 + 3].rootX * k) < 0.5, 'slag5 frame voor frame, met de stap erbij'); await p.keyboard.press('p'); await tot(() => andreS.anim === 'gvrij', 9000);
  // slag5 op de looprand: hij en zijn mace in beeld
  await p.keyboard.down('w'); await tot(() => andreS.lucht && andreS.vy < 0, 5000); await p.keyboard.up('w'); await tot(() => !andreS.spr, 8000); await wacht(1200);
  meld(await p.evaluate(() => ph / CHAR_H > 2), 'hij staat op de looprand');
  await slag('9', 'slag5', -1, ' op de looprand');
  await opFrame('9', 'slag5', 28, '33_slag5_looprand');
  }
  meld(await p.evaluate(() => filterTelMax === 0), 'geen trage filters (slow op nul)');
  }
});
