// De steek van Jasusi in vijf stukken (JAS_STEEK, regel 23), in Test 108, stap voor stap (vast 1/60 s): hoe lang elk stuk duurt,
// hoe ver hij naar voren schiet, of stilstaan raak is en op tijd achteruit lopen niet, en of de oude steek zonder level.spionSteek hetzelfde bleef.
// node tools/jasusi_steek_test.js [uitmap]     met een uitmap ook beelden: oud/ en nieuw/, 60 per seconde (Amir blijft staan)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || null;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
async function kant(b, nieuw){
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), fout = [];
  p.setDefaultTimeout(25000); p.on('pageerror', e => fout.push(e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_108 !== 'undefined'); await p.waitForTimeout(800);
  await p.evaluate(n => { TEST_108.spionSteek = n; setLevel(TEST_LEVELS.indexOf(TEST_108), TEST_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); }, nieuw);
  await p.waitForFunction(() => running && !laadWacht); await p.waitForTimeout(1500);
  // de lus stil zetten: vanaf nu tikt de test zelf, met een vaste klok
  await p.evaluate(() => { cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k;
    window.tik = () => { window.__k += 1000 / 60; loop(window.__k); };
    window.stel = (A, set) => { lives = 99; invuln = 0; hurt = 0; knock = 0; hitstop = 0; dead = false; const s = makeJasusi(world - A * reinaA(), -1, false); s.base = 0; s.face = 1; s.gezien = true; s.cool = 0; if (set) s.set = set;
      jasusis.length = 0; jasusis.push(s); return s; }; });
  await p.waitForFunction(() => ['idle', 'ren', 'inzet', 'aanval', 'herstel'].every(k => jasBank[k] && jasBank[k].every(q => !q || imgReady(q))));
  // achteruit: zoveel s na het begin van de aanval loopt Amir weg op zijn loopsnelheid (null: hij blijft staan)
  const speel = achteruit => p.evaluate(achteruit => { const s = stel(3, 'ren'), w0 = world; let t = 0, tA = null, raakT = null; const log = [], v = lives; let w = w0;
    for (let i = 0; i < 60 * 8; i++){ if (tA !== null && achteruit !== null && t - tA >= achteruit) w += reinaAmirV() / 60; world = w; const voor = s.state; tik(); if (hitstop > 0) { if (raakT === null) raakT = t - tA; hitstop = 0; } t += 1 / 60;
      if (voor !== 'aanval' && s.state === 'aanval') tA = t; if (raakT === null && lives < v) raakT = t - tA; if (tA !== null) log.push([s.state, s.frame, s.x / reinaA(), +(t - tA).toFixed(3)]);
      if (s.state === 'idle' && tA !== null) break; }
    world = w0; return { log, raakT, raak: lives < v, ver: Math.abs(w0 - s.x) / reinaA() }; }, achteruit);
  const r = { stil: [], weg: [], fout }; for (let i = 0; i < 3; i++) r.stil.push(await speel(null)); for (let i = 0; i < 3; i++) r.weg.push(await speel(0.25));
  if (UIT){
    const map = path.join(UIT, nieuw ? 'nieuw' : 'oud'); fs.mkdirSync(map, { recursive: true });
    await p.evaluate(() => { stel(3.4, 'ren'); window.__w = world; jasZakken.houd = [.4]; jasZakken.vloek = [0, 0, 0]; });
    for (let i = 0; i < 230; i++){ await p.evaluate(() => { world = __w; knock = 0; tik(); }); await p.screenshot({ path: path.join(map, String(i).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 88 }); }
  }
  await p.close(); return r;
}
srv.listen(0, async () => {
  const b = await chromium.launch();
  try {
    const [n, o] = await Promise.all([kant(b, true), kant(b, false)]);
    const duur = (l, f) => (l.filter(q => q[0] === 'aanval' && f(q[1])).length / 60).toFixed(2);
    for (const q of n.stil){ const a = q.log.filter(l => l[0] === 'aanval');
      console.log(`nieuw: aanloop ${duur(q.log, f => f <= 27)}, versnelling ${duur(q.log, f => f > 27 && f < 75)}, haal ${duur(q.log, f => f >= 75 && f < 122)}, klap ${duur(q.log, f => f === 122)} s; raak na ${q.raakT}; naar voren ${Math.abs(a[a.length - 1][2] - a[0][2]).toFixed(2)} Amir; eind op ${q.ver.toFixed(2)} Amir`); }
    for (const q of o.stil) console.log(`oud: aanval ${duur(q.log, () => true)} s, raak na ${q.raakT}, eind op ${q.ver.toFixed(2)} Amir`);
    meld(n.stil.every(q => q.raak), 'nieuw: blijf je staan, dan raakt hij');
    meld(n.weg.every(q => !q.raak), 'nieuw: loop je een kwart seconde na het begin achteruit, dan mist hij');
    meld(n.stil.every(q => +duur(q.log, f => f <= 27) >= 0.38), 'nieuw: de aanloop duurt lang genoeg om te lezen');
    meld(n.stil.every(q => q.ver > 0.3), 'nieuw: hij gaat niet in Amir staan');
    meld(o.stil.every(q => q.raak) && o.stil.every(q => { const a = q.log.filter(l => l[0] === 'aanval'); return Math.abs(a[a.length - 1][2] - a[0][2]) < 0.01; }), 'oud: zonder level.spionSteek de oude steek, op zijn plek');
    meld(!n.fout.length && !o.fout.length, 'geen fouten ' + [...n.fout, ...o.fout].join(' | '));
  } catch (e){ mis++; console.log('FOUT ' + e.message); }
  await b.close(); srv.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
});
