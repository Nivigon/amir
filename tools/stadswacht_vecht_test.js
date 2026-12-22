// De vechtende stadswacht (WV, Test 113): laadt het level, loopt hij op je af, steekt hij met de slide, raakt de steek, helpt
// op tijd terugstappen, duwt hij je van dichtbij weg, twee treffers geven een duw, drie de dood. Met schermafdrukken.
// node tools/stadswacht_vecht_test.js [uitmap]          (standaard /tmp/wachtv)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/wachtv';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let fouten = 0; const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on('pageerror', e => { fouten++; console.log('FOUT pagina:', e.message); });
  p.on('response', r => { if (r.status() === 404) console.log('404:', r.url()); });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' }), wacht = ms => p.waitForTimeout(ms);
  const tot = async (f, ms = 8000) => { try { await p.waitForFunction(f, null, { timeout: ms, polling: 16 }); return true; } catch (e){ return false; } };
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
    await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_113 === 'object'); await wacht(1500);
    await p.evaluate(() => { localStorage.removeItem(WV.sleutel); setLevel(TEST_LEVELS.indexOf(TEST_113), TEST_LEVELS); beginPlay('medium'); });
    meld(await tot(() => running && !laadWacht && level.name === TEST_113.name, 120000), 'Test 113 laadt');
    await wacht(800); await foto('start');
    meld(await p.evaluate(() => { const d = document.getElementById('wvtune'); return !!d && d.style.display !== 'none'; }), 'het paneel Guard: tune staat er');
    // naar de eerste wacht
    await p.evaluate(() => { world = -1500 + 900; });
    meld(await tot(() => wvLijst.length > 0), 'de eerste wacht staat er');
    meld(await tot(() => wvLijst[0].state === 'loop'), 'hij loopt op je af'); await wacht(350); await foto('loop');
    meld(await tot(() => wvLijst[0].state === 'steek', 12000), 'binnen bereik begint hij te steken');
    const v = await p.evaluate(() => ({ d: Math.abs(playerX() - wvLijst[0].x) / (CHAR_H * nowScale()), x: wvLijst[0].x, l: lives }));
    console.log('     steekt vanaf', v.d.toFixed(2), 'Amir');
    await tot(() => wvLijst[0].stap >= 9); await foto('steek_tell');
    await tot(() => wvLijst[0].stap >= 13); await foto('steek_slide'); await tot(() => wvLijst[0].stap >= 16); await foto('steek_raak');
    meld(await tot(() => hurt > 0 || invuln > 0, 1500), 'stilstaan: de steek raakt');
    await tot(() => wvLijst[0].stap >= 21); await foto('steek_open');
    const g = await p.evaluate(() => ({ g: Math.abs(wvLijst[0].geglist) / (CHAR_H * nowScale()), l: lives }));
    meld(Math.abs(g.g - 0.45) < 0.03, 'de slide is ' + g.g.toFixed(2) + ' Amir'); meld(g.l < v.l, 'dat kost leven (' + v.l + ' naar ' + g.l + ')');
    // op tijd terugstappen
    await tot(() => wvLijst[0].state !== 'steek'); await p.evaluate(() => { invuln = 0; hurt = 0; knock = 0; lives = 3; const s = wvLijst[0]; s.cool = 0; world = s.x + 1.7 * CHAR_H * nowScale(); facing = -1; });
    await tot(() => wvLijst[0].state === 'steek'); const l0 = await p.evaluate(() => lives);
    await p.evaluate(() => { world += 0.9 * CHAR_H * nowScale(); }); await tot(() => wvLijst[0].stap >= 22); await foto('gemist');
    meld(await p.evaluate(l => lives === l, l0), 'op tijd 0,9 Amir terug: de steek mist');
    // dichtbij: de duw
    await tot(() => wvLijst[0].state !== 'steek'); await p.evaluate(() => { invuln = 0; const s = wvLijst[0]; s.cool = 0; world = s.x - s.face * -0.5 * CHAR_H * nowScale(); world = s.x + s.face * 0.5 * CHAR_H * nowScale(); window.__w = world; });
    meld(await tot(() => wvLijst[0].state === 'duw', 3000), 'dichtbij duwt hij');
    await tot(() => wvLijst[0].stap >= 7); await foto('duw_aanloop'); await tot(() => wvLijst[0].stap >= 12); await foto('duw_raak'); await wacht(500);
    const dw = await p.evaluate(() => ({ d: Math.abs(world - __w) / (CHAR_H * nowScale()), l: lives })); await foto('duw_na');
    meld(dw.d > 0.9 && dw.d < 1.8, 'de duw zet je ' + dw.d.toFixed(2) + ' Amir terug'); meld(dw.l === l0, 'de duw kost geen leven');
    // treffers
    await p.evaluate(() => { godMode = true; const s = wvLijst[0]; s.state = 'idle'; s.inv = 0; s.hp = 3; s.raakTel = 0; hitWachtv(s); });
    meld(await p.evaluate(() => wvLijst[0].hp === 2 && wvLijst[0].state !== 'duw'), 'een treffer: een leven eraf');
    await p.evaluate(() => { wvLijst[0].inv = 0; hitWachtv(wvLijst[0]); }); await foto('geraakt');
    meld(await p.evaluate(() => wvLijst[0].hp === 1 && wvLijst[0].state === 'duw'), 'de tweede treffer: hij duwt je weg');
    await p.evaluate(() => { wvLijst[0].inv = 0; hitWachtv(wvLijst[0]); }); await wacht(200); await foto('dood_val'); await foto('dood');
    meld(await p.evaluate(() => wvLijst[0].state === 'dood'), 'de derde treffer: dood');
    // de echte speer van Amir raakt hem in het open moment
    await p.evaluate(() => { wvLijst.length = 0; const m = makeWachtv(world - 1.0 * CHAR_H * nowScale(), -1); m.face = 1; m.vrij = true; m.base = terrainH(m.x); wvLijst.push(m); facing = -1; });
    const f0 = await p.evaluate(() => facing); for (const f of [1, -1]){ await p.evaluate(f => { facing = f; }, f); await p.keyboard.press('Space').catch(() => {}); await wacht(900); }
    console.log('     hp na steken', await p.evaluate(() => wvLijst[0] && wvLijst[0].hp), 'facing', f0);
  } catch (e){ fouten++; console.log('FOUT', e.message); }
  console.log(fouten ? fouten + ' fouten' : 'alles goed'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
