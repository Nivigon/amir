// Proefrit voor de nieuwe Reina (REINA_N, New Reina: Test 1): het menu (nieuw, en de oude achter Old Reina), en de jab:
// raak op 2,0 Amir, mis als Amir verder weg staat, over de stoot springen, hoeveel terrein ze wint, en op en weer terug.
//   node tools/reina_nieuw_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null, mist = new Set();
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u);
  fs.readFile(f, (e, d) => { if (e){ mist.add(u); r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let slecht = 0;
  page.on('pageerror', e => fouten.add(e.message));
  const zeg = (ok, t) => { if (!ok) slecht++; console.log((ok ? 'ok    ' : 'FOUT  ') + t); };
  const foto = async n => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, n + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof REINA_OUD_LEVELS !== 'undefined');
  await page.waitForTimeout(1000);
  const menu = await page.evaluate(() => { const uit = []; const kijk = () => { const m = [...document.querySelectorAll('[id^=menuReina].on')].map(e => e.id)[0]; uit.push(m + ': ' + level.name + ' / ' + document.querySelectorAll('#' + m + ' .card').length); };
    document.getElementById('btnReina').click(); kijk(); document.getElementById('btnReinaOud').click(); kijk(); document.getElementById('btnReinaTerug').click(); kijk(); return uit; });
  zeg(menu.join(' | ') === 'menuReina: New Reina: Test 1 / 1 | menuReinaOud: Reina: Test 1 / 1 | menuReina: New Reina: Test 1 / 1', 'menu: ' + menu.join(' | '));
  await page.evaluate(() => { setLevel(0, REINA_LEVELS); duoKeuzeDoor = true; beginPlay('medium'); });
  await page.waitForFunction(() => running && !laadWacht, null, { timeout: 40000 }); await page.waitForTimeout(500);
  await page.evaluate(() => { world = -1100; lives = 99; });
  await page.waitForFunction(() => REINA_N_DATA && reinieren.length && reinaNBank.jab.every(i => imgReady(i)), null, { timeout: 30000 });
  await page.evaluate(() => reinaVrij()); zeg(await page.evaluate(() => !REINA_DATA), 'de oude beelden zijn niet geladen');
  // een jab van dichtbij gevolgd, elk beeld: afstand in Amir, stap, leven
  const jab = (ver, spring) => page.evaluate(([ver, spring]) => new Promise(klaar => {
    const s = reinieren[0], A = reinaA(); lives = 99; invuln = 0; s.st = 'klaar'; s.wacht = 0; s.t = 0; s.pasT = 0; s.gezien = true;
    world = s.x + (s.face = 1) * ver * A; const x0 = s.x, L = [], b = performance.now(); let was = false, max = 0;
    (function kijk(){ const v = Math.abs(playerX() - s.x) / A;
      if (s.st === 'jab'){ was = true; if (spring && s.stap === REINA_N_DATA.jab.slag - 2 && ph === 0) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', key: 'ArrowUp' })); max = Math.max(max, ph / CHAR_H); }
      if (was && s.st !== 'jab' || performance.now() - b > 6000){ window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp', key: 'ArrowUp' })); s.wacht = 1e9; s.t = 0; klaar({ won: Math.abs(s.x - x0) / A, leven: 99 - lives, rest: v, ms: performance.now() - b, max }); return; }
      requestAnimationFrame(kijk); })();
  }), [ver, spring]);
  const T = r => `wint ${r.won.toFixed(2)}, kost ${r.leven}, eindigt op ${r.rest.toFixed(2)} Amir, ${Math.round(r.ms)} ms, sprong ${r.max.toFixed(2)}`;
  const raak = await jab(2.0); zeg(raak.leven === 1, 'raak vanaf 2,0: ' + T(raak));
  await page.waitForTimeout(2200);
  const dicht = await jab(0.8); zeg(dicht.leven === 1 && dicht.won < 0.1, 'raak vanaf 0,8 zonder erdoorheen te schieten: ' + T(dicht));
  await page.waitForTimeout(2200);
  await page.evaluate(() => { REINA_N.jabAf = 9; }); const mis = await jab(3.2); await page.evaluate(() => { REINA_N.jabAf = 2.2; });
  zeg(mis.leven === 0 && Math.abs(mis.won - 1.1) < 0.05, 'mis vanaf 3,2: ' + T(mis));
  const sprong = await jab(1.8, true); console.log('info  sprong bij het begin van de stoot vanaf 1,8: ' + T(sprong));
  if (shots){                                       // een jab in beelden
    await page.waitForTimeout(2200);
    for (const [st, n] of [[0, 'aanzet'], [10, 'uithaal'], [14, 'slag'], [16, 'raak'], [22, 'terug']]){
      await page.evaluate(st => { const s = reinieren[0], A = reinaA(); godMode = false; invuln = 0; lives = 99; world = s.x + 2.0 * A; s.face = 1; s.st = 'jab'; s.stap = 0; s.over = 0; s.uit = 0; s.raakGehad = s.zoefGehad = s.neer = false;
        const oud = running; for (let k = 0; k < 400 && s.stap < st; k++) updateReinaN(s, 0.008); window.__s = [s.st, s.stap]; }, st);
      await page.waitForTimeout(30); await foto('jab_' + String(st).padStart(2, '0') + '_' + n); await page.evaluate(() => { reinaNZet(reinieren[0], 'klaar'); reinieren[0].wacht = 1e9; }); await page.waitForTimeout(1500);
    }
  }
  // lopen: vanaf 4 Amir komt ze zelf op hem af tot ze slaat
  const loop = await page.evaluate(() => new Promise(k => { const s = reinieren[0], A = reinaA(); world = s.x + 4 * A; s.wacht = 0; s.t = 0; s.st = 'klaar'; const b = performance.now(); (function f(){ const v = Math.abs(playerX() - s.x) / A; if (s.st === 'jab' || performance.now() - b > 8000){ k([s.st, v, performance.now() - b]); return; } requestAnimationFrame(f); })(); }));
  zeg(loop[0] === 'jab', `komt vanaf 4 Amir dichterbij en slaat op ${loop[1].toFixed(2)} na ${Math.round(loop[2])} ms`);
  const dood = await page.evaluate(() => { const s = reinieren[0]; for (let k = 0; k < 40 && s.st !== 'op'; k++){ s.inv = 0; hitReinier(s, 'steek'); } return s.st + ' ' + s.hp; });
  await page.waitForTimeout(2600);
  const terug = await page.evaluate(() => { const s = reinieren[0]; return !!s && s.hp === s.maxHp && s.alpha === 1; });
  zeg(dood.startsWith('op') && terug, 'op, en daarna weer terug met vol leven: ' + dood);
  zeg(!fouten.size, 'geen fouten in de console' + (fouten.size ? ': ' + [...fouten].join(' | ') : ''));
  if (mist.size) fs.writeFileSync('/tmp/reina_mist.txt', [...mist].join('\n'));
  console.log(slecht ? slecht + ' FOUT' : 'alles goed', '(' + mist.size + ' bestanden niet gevonden)');
  await browser.close(); srv.close(); process.exit(slecht ? 1 : 0);
});
