// Andre spelen in Stad 19 (ANDRE, notities/andre.md "MVP in de arena"): de knop, alle animaties via de toetsen, de duw
// met rootX, de sprong (kort en lang), het spiegelen naar rechts, de testhulp (P, punt, [ ], H) en terug naar Amir;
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
  // de maat en het anker: 1,2 Amir van zool tot kruin, de voeten op de vloer onder Amir
  meld(await p.evaluate(() => { const A = CHAR_H * nowScale(), k = A * ANDRE.tall / ANDRE.fig; return Math.abs(ANDRE.fig * k / A - 1.2) < 1e-6; }), 'lengte 1,2 Amir');
  meld(await p.evaluate(() => ph === 0 && andreS.y === 0), 'de voeten op de vloer (ph 0, niet in de lucht)');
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
  await p.keyboard.up('ArrowRight'); await wacht(100);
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
    meld(await tot(() => andreS.anim === 'gvrij', 10000), an + ' terug naar gvrij');
  }
  // de duw: rootX schuift hem vooruit (naar links)
  a = await st();
  await p.keyboard.press('2'); await wacht(900); await foto('9_duw');
  meld(await tot(() => andreS.anim === 'gvrij', 10000), 'duw terug naar gvrij');
  const na = await st();
  const verwacht = await p.evaluate(() => -194.8 * CHAR_H * nowScale() * ANDRE.tall / ANDRE.fig);
  meld(Math.abs((na.x - a.x) - verwacht) < 3, 'duw: vooruit met rootX (' + (na.x - a.x).toFixed(1) + ' px, verwacht ' + verwacht.toFixed(1) + ')');
  // sprong kort
  await p.keyboard.press(' ');
  meld((await st()).anim === 'sprA', 'spatie kort: sprA');
  meld(await tot(() => andreS.y > 0.3, 6000), 'hij komt los van de grond'); await foto('10_sprA_lucht');
  meld(await tot(() => andreS.anim === 'sprL', 6000), 'landing: sprL'); await foto('11_sprL');
  meld(await tot(() => andreS.anim === 'sprO', 6000), 'dan sprO');
  meld(await tot(() => andreS.anim === 'gvrij', 6000), 'dan gvrij');
  // sprong lang
  await p.keyboard.down(' '); await wacht(400); await p.keyboard.up(' ');
  meld((await st()).anim === 'sprH', 'spatie vast: sprH');
  let hoog = 0; const t0 = Date.now();
  while (Date.now() - t0 < 6000){ const s = await st(); hoog = Math.max(hoog, s.y); if (s.anim === 'sprL') break; await wacht(30); }
  meld(hoog > 0.9, 'de hoge sprong gaat hoger (' + hoog.toFixed(2) + ' Amir)');
  await tot(() => andreS.anim === 'gvrij', 8000);
  // Q terug: pak achterstevoren naar idle
  await p.keyboard.press('q');
  meld((await st()).anim === 'pak' && (await st()).rev, 'Q in gevecht: pak achterstevoren');
  meld(await tot(() => andreS.anim === 'idle' && !andreS.armed, 10000), 'terug naar idle');
  // sprong buiten gevecht landt in de vechthouding
  await p.keyboard.press(' ');
  meld(await tot(() => andreS.anim === 'gvrij' && andreS.armed, 12000), 'sprong buiten gevecht landt in gvrij');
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
  await p.keyboard.press('q');
  meld(await tot(() => andreS.anim === 'gvrij' && andreS.armed, 8000), 'Test 112: Q pakt de wapens');
  await p.keyboard.press('h'); await wacht(300); await foto('21_test112_gvrij');
  meld(n404.length === 0, 'geen 404' + (n404.length ? ': ' + n404.slice(0, 5).join(', ') : ''));
  await b.close(); srv.close();
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  process.exit(fouten ? 1 : 0);
});
