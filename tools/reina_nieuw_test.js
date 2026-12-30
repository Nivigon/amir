// Proefrit voor de nieuwe Reina (REINA_N, New Reina: Test 1): het menu (nieuw, en de oude achter Old Reina), de ren en de jab:
// raak op 2,0 Amir, mis als Amir verder weg staat, over de stoot springen, hoeveel terrein ze wint, en op en weer terug.
// En de zandveeg: tempo, hoe ver ze naar voren komt, de wolk om haar heen, en hoe ze eruit komt.
//   node tools/reina_nieuw_test.js [map voor de afdrukken] [kort | veeg]      kort: tot en met de dunk, veeg: alleen de zandveeg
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
  await page.waitForFunction(() => REINA_N_DATA && reinieren.length && reinaNBank.jab.concat(reinaNBank.ren, reinaNBank.dunk, reinaNBank.oud, reinaNBank.veeg).every(i => imgReady(i)), null, { timeout: 30000 });
  await page.evaluate(() => reinaVrij()); zeg(await page.evaluate(() => !REINA_DATA), 'de oude beelden zijn niet geladen');
  const klaarMet = async () => { zeg(!fouten.size, 'geen fouten in de console' + (fouten.size ? ': ' + [...fouten].join(' | ') : '')); console.log(slecht ? slecht + ' FOUT' : 'alles goed'); await browser.close(); srv.close(); process.exit(slecht || fouten.size ? 1 : 0); };
  if (process.argv[3] === 'veeg'){
    // een veeg op echte snelheid vanuit de vechthouding: plan ligt vast, Amir blijft staan (of is weg)
    const veeg = (ver, plan, blijf) => page.evaluate(([ver, plan, blijf]) => new Promise(k => { const s = reinieren[0], A = reinaA(); lives = 99; invuln = 0; reinaWolk = null; s.x = s.thuis; world = s.x + ver * A; s.face = 1; s.gezien = true; s.beurt = 99; s.hangZak = [0]; s.planZak = [plan]; s.planTZak = [0.6]; s.veegNu = true; reinaNZet(s, 'klaar'); s.wacht = 0;
      const x0 = s.x, b = performance.now(), L = []; let v0 = 0, eind = 0, won = 0, wolk = 0, vorm = 0, links = 0, rechts = 0, flits = 0, rest = 0;
      (function f(){ if (L.at(-1) !== s.st){ L.push(s.st); if (s.st === 'veeg') v0 = performance.now(); if (s.st === 'stof'){ eind = performance.now() - v0; won = (s.x - x0) / A; vorm = reinaWolkVorm(); links = (reinaWolk.c + reinaWolk.hw - s.x) / A; rechts = (s.x - reinaWolk.c + reinaWolk.hw) / A; rest = Math.abs(playerX() - s.x) / A; if (!blijf) world += 9 * A; } }
        if (reinaWolk && !wolk) wolk = performance.now() - v0; if (s.tellT > 0) flits = 1;
        if (L.length > 3 && !['stof', 'dunk', 'ren', 'jab'].includes(s.st) || performance.now() - b > 14000){ s.wacht = 1e9; s.t = 0; k({ rij: L.join('>'), eind, won, wolk, vorm, links, rechts, flits, rest, leven: 99 - lives }); return; } requestAnimationFrame(f); })(); }), [ver, plan, blijf]);
    for (const [ver, plan, wil, blijf] of [[4, 'uitval', 'klaar>veeg>stof>dunk>klaar', true], [4.65, 'jab', 'klaar>veeg>stof>ren>jab>klaar', true], [4, 'wacht', 'klaar>veeg>stof>zak', false], [2.7, 'jab', 'klaar>veeg>stof>jab>klaar', true]]){
      const v = await veeg(ver, plan, blijf);
      zeg(v.rij.startsWith(wil) && Math.abs(v.eind - 3130) < 120 && v.vorm > 0.95 && v.rest > 0.55 && (ver < 3 || Math.abs(v.won - 1.8) < 0.08) && (blijf ? v.leven > 0 : v.leven === 0),
        `zandveeg vanaf ${ver}, plan ${plan}: ${v.rij}; ${Math.round(v.eind)} ms, komt ${v.won.toFixed(2)} naar voren, eindigt op ${v.rest.toFixed(2)}, wolk vanaf ${Math.round(v.wolk)} ms (${v.links.toFixed(2)} naar Amir, ${v.rechts.toFixed(2)} achter haar), kost ${v.leven}`);
    }
    const klap = await page.evaluate(() => { const s = reinieren[0], A = reinaA(); reinaWolk = null; s.x = s.thuis; s.face = 1; world = s.x + 4 * A; reinaNVeeg(s); for (let k = 0; k < 2000 && s.st === 'veeg'; k++){ updateReinaN(s, 0.004); reinaWolkStap(0.004); } const st = s.st, hp = s.hp; s.inv = 0; hitReinier(s, 'worp'); return [st, hp - s.hp, s.st]; });
    zeg(klap[0] === 'stof' && klap[1] >= 2 && klap[2] === 'zak', 'geraakt in de wolk: dubbel en open: ' + klap.join(', '));
    // haar stem: de taunts nadat ze raakt, en de vloek als je haar in de wolk raakt
    const stem = await page.evaluate(() => { const oud = reinaStem, G = []; reinaStem = (s, k, v) => { G.push(k); return oud(s, k, v); }; const s = reinieren[0], A = reinaA();
      const klap = (aanval, ver, leven) => { reinaWolk = null; s.tauntK = null; s.stemT = 0; s.knieZak = [1]; s.stayZak = [1]; s.beurt = 99; s.x = s.thuis; s.face = 1; world = s.x + ver * A; lives = leven; invuln = 0; godMode = false; aanval(s); for (let k = 0; k < 1500 && !(s.raakGehad && !s.tauntK && k > 1200); k++) updateReinaN(s, 0.004); lives = 99; };
      klap(reinaNDunk, 4, 99); const a = G.includes('staydown'); G.length = 0; klap(reinaNJab, 1.8, 2); const b = G.includes('knieen'); G.length = 0;
      reinaNZet(s, 'stof'); s.inv = 0; s.zwaarZak = ['vloek']; s.hp = 16; hitReinier(s, 'steek'); const c = G.includes('vloek'); reinaStem = oud; return [a, b, c]; });
    zeg(stem.every(Boolean), 'stem: Stay down na de dunk, knees op het laatste leven, vloek in de wolk: ' + stem.join(', '));
    if (shots) for (const [n, i, extra] of [['begin', 4], ['neer', 11], ['kijkt', 24], ['strak', 29], ['sleept', 40], ['draait', 52], ['rond', 60], ['wolk', 99, 0.6], ['flits', 99, 1.9]]){
      await page.evaluate(([i, extra]) => { const s = reinieren[0], A = reinaA(), u = window.__u = window.__u || updateReinaN; updateReinaN = () => {}; s.hp = s.maxHp; s.flash = s.schok = 0; reinaWolk = null; s.x = s.thuis; s.face = 1; world = s.x + 3.6 * A; s.planZak = ['uitval']; s.planTZak = [0.6]; reinaNVeeg(s);
        for (let k = 0; k < 2000 && s.st === 'veeg' && s.stap < i; k++){ u(s, 0.004); reinaWolkStap(0.004); } for (let t = 0; t < (extra || 0); t += 0.004){ u(s, 0.004); reinaWolkStap(0.004); } }, [i, extra]);
      await page.waitForTimeout(60); await foto('veeg_' + n); await page.evaluate(() => { updateReinaN = window.__u; });
    }
    await klaarMet();
  }
  // het oude vrouwtje: ze wacht, laadt op en barst los als Amir dichtbij komt; en na haar aanvallen zakt ze terug
  const volg = (st, tot, m = 9000) => page.evaluate(([st, tot, m]) => new Promise(k => { const s = reinieren[0], L = [], b = performance.now(); (function f(){ if (L.at(-1) !== s.st) L.push(s.st); if (s.st === tot && L.length > 1 || performance.now() - b > m){ k(L); return; } requestAnimationFrame(f); })(); }), [st, tot, m]);
  const start = await page.evaluate(() => { const s = reinieren[0]; lives = 99; world = s.x + 5.5 * reinaA(); reinaNOud(s, 0.3); return s.st; }); await page.waitForTimeout(1500);
  const ver = await page.evaluate(() => reinieren[0].st); await foto('oud');
  await page.evaluate(() => { const s = reinieren[0]; world = s.x + 1.9 * reinaA(); REINA_N.oud.na = [1]; });
  const rij = await volg('oud', 'oud'); zeg(start === 'oud' && ver === 'oud' && rij.join().endsWith('wek,klaar,jab,zak,oud'), 'oud vrouwtje: blijft zitten op 5,5 Amir, en dan ' + rij.join(' > '));
  const klap = await page.evaluate(() => { const s = reinieren[0]; world = s.x + 5.5 * reinaA(); reinaNOud(s, 99); s.inv = 0; hitReinier(s, 'steek'); return s.st; }); zeg(klap === 'wek', 'een klap wekt haar: ' + klap);
  // de dunk van ver: raak als je blijft staan, mis als je na de afzet wegstapt
  const dunk = (ver, stap) => page.evaluate(([ver, stap]) => new Promise(k => { const s = reinieren[0], A = reinaA(); lives = 99; invuln = 0; s.beurt = 99; s.face = 1; s.x = s.thuis; world = s.x + ver * A; reinaNDunk(s); const x0 = s.x, b = performance.now(); let hoog = 0, weg = false, r = null, neer = 0;
    (function f(){ hoog = Math.max(hoog, s.lucht / A); if (stap && s.zoefGehad && !weg){ weg = true; world += stap * A; } if (s.neer && !neer) neer = Math.abs(playerX() - s.x) / A;
      if (s.st !== 'dunk' || performance.now() - b > 6000){ s.wacht = 1e9; s.t = 0; k({ leven: 99 - lives, won: Math.abs(s.x - x0) / A, hoog, neer, ms: performance.now() - b }); return; } requestAnimationFrame(f); })(); }), [ver, stap]);
  const D = r => `kost ${r.leven}, sprong ${r.won.toFixed(2)} ver en ${r.hoog.toFixed(2)} hoog, klap op ${r.neer.toFixed(2)} Amir, ${Math.round(r.ms)} ms`;
  for (const v of [3, 4, 4.6]){ const d = await dunk(v, 0); zeg(d.leven === 2, 'dunk vanaf ' + v + ': ' + D(d)); await page.waitForTimeout(1800); }
  for (const w of [0.9, -1.6]){ const d = await dunk(4, w); zeg(d.leven === 0, 'dunk ontweken, stap ' + w + ' na de afzet: ' + D(d)); await page.waitForTimeout(300); }
  if (shots) for (const i of [8, 15, 23, 29, 31, 34, 44]){ await page.evaluate(i => { const s = reinieren[0], A = reinaA(); lives = 99; invuln = 9; s.face = 1; s.x = s.thuis; world = s.x + 3.8 * A; reinaNDunk(s); for (let k = 0; k < 900 && s.stap < i; k++) updateReinaN(s, 0.004); }, i); await page.waitForTimeout(20); await foto('dunk_' + i); }
  await page.evaluate(() => { REINA_N.veeg.van = 99; });
  if (process.argv[3] === 'kort'){ console.log(slecht ? slecht + ' FOUT' : 'alles goed', [...fouten].join(' | ')); await browser.close(); srv.close(); process.exit(slecht || fouten.size ? 1 : 0); }
  await page.evaluate(() => { REINA_N.dunk.van = 99; REINA_N.oud.na = [99]; const s = reinieren[0]; s.naZak = null; reinaNZet(s, 'klaar'); s.beurt = 1e9; s.wacht = 1e9; s.x = s.thuis; }); await page.waitForTimeout(1500);
  // een jab van dichtbij gevolgd, elk beeld: afstand in Amir, stap, leven
  const jab = (ver, spring) => page.evaluate(([ver, spring]) => new Promise(klaar => {
    const s = reinieren[0], A = reinaA(); lives = 99; invuln = 0; s.st = 'klaar'; s.wacht = 0; s.t = 0; s.vaart = 0; s.gezien = true;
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
  // de ren: van 5 Amir op hem af, uit de ren de jab in; glijden haar voeten? (standvoet: beeld 6 tot 11, in Amir per beeldweg)
  const loop = await page.evaluate(() => new Promise(k => { const s = reinieren[0], A = reinaA(); lives = 99; invuln = 0; world = s.x + 5 * A; s.wacht = 0; s.t = 0; s.st = 'klaar'; const b = performance.now(), x0 = s.x, B = new Set(); let ren = 0, op = 0;
    (function f(){ const v = Math.abs(playerX() - s.x) / A, t = performance.now() - b; if (s.st === 'ren'){ ren = ren || t; B.add(reinaNRenBeeld(s)); } if (s.st === 'jab' && !op) op = [v, t, Math.abs(s.x - x0) / A];
      if (op && s.st !== 'jab' || t > 8000){ k({ op, ren, beelden: B.size, leven: 99 - lives, rest: v, eind: t }); return; } requestAnimationFrame(f); })(); }));
  zeg(loop.op && loop.op[0] < 2.6 && loop.ren > 0 && loop.beelden > 10 && loop.leven === 1, `rent vanaf 5 Amir (${loop.beelden} beelden), begint de jab op ${loop.op && loop.op[0].toFixed(2)} na ${Math.round(loop.op && loop.op[1])} ms, raakt ${loop.leven}, eindigt op ${loop.rest.toFixed(2)}`);
  const langs = await page.evaluate(() => new Promise(k => { const s = reinieren[0], A = reinaA(); world = s.x + 5 * A; s.wacht = 0; s.t = 0; s.st = 'klaar'; let wissel = 0; const b = performance.now();
    (function f(){ if (s.st === 'ren' && s.vaart > 0 && !wissel){ world = s.x - 1.2 * A * s.face; wissel = s.face; } if (wissel && s.face === -wissel || performance.now() - b > 4000){ s.wacht = 1e9; s.t = 0; s.st = 'klaar'; k([wissel, s.face]); return; } requestAnimationFrame(f); })(); }));
  zeg(langs[0] === -langs[1], 'staat Amir ineens achter haar, dan remt ze en draait ze om');
  if (shots) for (const f of [0.05, 0.25, 0.35, 0.5, 0.75, 0.85]){ await page.evaluate(f => { const s = reinieren[0], A = reinaA(); lives = 99; world = s.x + 2.5 * A; s.face = 1; s.st = 'ren'; s.fase = f; s.vaart = 0; const u = updateReinaN; window.__u = window.__u || u; updateReinaN = () => {}; }, f); await page.waitForTimeout(120); await foto('ren_' + Math.round(f * 100)); await page.evaluate(() => { updateReinaN = window.__u; reinaNZet(reinieren[0], 'klaar'); reinieren[0].wacht = 1e9; }); }
  const dood = await page.evaluate(() => { const s = reinieren[0]; s.wacht = 1e9; for (let k = 0; k < 40 && s.st !== 'op'; k++){ s.inv = 0; hitReinier(s, 'steek'); } return s.st + ' ' + s.hp; });
  await page.waitForTimeout(2600);
  const terug = await page.evaluate(() => { const s = reinieren[0]; return !!s && s.hp === s.maxHp && s.alpha === 1 && s.st === 'oud'; });
  zeg(dood.startsWith('op') && terug, 'op, en daarna weer terug met vol leven: ' + dood);
  zeg(!fouten.size, 'geen fouten in de console' + (fouten.size ? ': ' + [...fouten].join(' | ') : ''));
  if (mist.size) fs.writeFileSync('/tmp/reina_mist.txt', [...mist].join('\n'));
  console.log(slecht ? slecht + ' FOUT' : 'alles goed', '(' + mist.size + ' bestanden niet gevonden)');
  await browser.close(); srv.close(); process.exit(slecht ? 1 : 0);
});
