// De arenameester van Stad 19 (AM): hij staat met zijn rug naar ons, draait om als het level speelt, praat met E, geeft
// de uitdaging, lacht, spreekt het publiek toe, loopt door de linker zijpoort weg (open, daarna dicht), de drie
// beestenpoorten gaan open met elk een hyena, alle drie dood is de ronde gewonnen en hij komt terug.
// Maakt schermafdrukken en meldt OK of FOUT.   node tools/arenameester_test.js [uitmap]   (standaard /tmp/arenameester)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/arenameester';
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
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404 && /arenameester|arena/.test(r.url())) { fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const tot = (f, ms) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_19), STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => !laadWacht && running && am, null, { timeout: 120000 });
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.display = 'none'; window._taai = setInterval(() => { invuln = 1; }, 50); });
  meld(await p.evaluate(() => Object.keys(AM.sets).every(k => amImgs[k].every(imgReady))), 'alle frames geladen');
  await wacht(2000);
  meld(await p.evaluate(() => am.fase === 'wacht'), 'buiten beeld blijft hij met zijn rug naar ons staan');
  await p.evaluate(() => { world = amWx(am.px) + 3.5 * CHAR_H * nowScale(); }); await wacht(150); await foto('1_rug');
  meld(await tot(() => am.fase === 'draai', 4000), 'hij draait zich om zodra hij in beeld is');
  await wacht(1500); await foto('2_draai');
  meld(await tot(() => am.fase === 'idle', 6000), 'na het omdraaien wacht hij (idle)');
  // Amir naast hem, rechts
  const naar = () => p.evaluate(() => { const A = CHAR_H * nowScale(); window._houd = setInterval(() => { world = amWx(am.px) + 1.2 * A; }, 20); });
  await naar(); await wacht(500); await foto('3_bij');
  await p.keyboard.press('e');
  meld(await tot(() => am.fase === 'groet', 1500), 'E: hij groet (' + await p.evaluate(() => am.zeg) + ')');
  await wacht(800); await foto('4_groet');
  meld(await tot(() => am.fase === 'vraag', 9000), 'en geeft de uitdaging');
  await wacht(900); await foto('5_vraag');
  await p.keyboard.press('e');
  meld(await tot(() => am.fase === 'lach', 1500), 'E: aangenomen, hij lacht');
  await wacht(900); await foto('6_lach');
  meld(await tot(() => am.fase === 'spreek', 8000), 'hij spreekt het publiek toe');
  await wacht(3000); await foto('7_spreek');
  await p.evaluate(() => clearInterval(window._houd));
  meld(await tot(() => am.fase === 'weg', 26000), 'hij loopt weg naar de zijpoort');
  meld(await p.evaluate(() => !!amPub.buf), 'het geroezemoes van het publiek is geladen');
  await p.evaluate(() => { world = amWx(1800); });
  await wacht(2500); await foto('8_weg');
  meld(await tot(() => am.zij > 0.5, 9000), 'de linker zijpoort gaat open');
  await wacht(1200); await foto('9_poort');
  meld(await tot(() => am.fase === 'vecht', 14000), 'hij is door de poort');
  meld(await tot(() => am.zij < 0.05, 5000), 'en het hek zakt achter hem dicht');
  meld(await tot(() => am.poortT.every(t => t === 'uit'), 10000), 'de drie beestenpoorten zijn open');
  meld(await p.evaluate(() => am.hy.length === 3), 'drie hyena\'s (' + await p.evaluate(() => am.hy.length) + ')');
  await p.evaluate(() => { world = amWx(2000); }); await wacht(600); await foto('10_hyenas');
  // binnen de arena: geen hyena voorbij de zijpoorten
  await wacht(4000);
  meld(await p.evaluate(() => { const m = arnMaat(nowScale()), P = m.M.poorten; return am.hy.every(h => h.x > m.wx(P.l.binnen) - 5 && h.x < m.wx(P.r.binnen) + 5); }), 'de hyena\'s blijven in de arena');
  await p.evaluate(() => { for (const h of am.hy.slice()) { h.inv = 0; while (h.state !== 'dood') { h.inv = 0; hitHyena(h); } } });
  meld(await tot(() => am.fase === 'gewonnen', 4000), 'alle drie dood: de ronde is gewonnen');
  await wacht(1500); await foto('11_gewonnen');
  meld(await tot(() => am.fase === 'terug', 8000), 'hij komt terug');
  await wacht(2000); await foto('12_terug');
  meld(await tot(() => am.fase === 'idle', 15000), 'en wacht weer op zijn plek');
  await wacht(500); await foto('13_weer');
  console.log(fouten ? fouten + ' fout(en)' : 'alles in orde');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
