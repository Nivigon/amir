// Blijft Amir bij een speersteek op zijn plek? Meet in het spel zelf waar zijn hoofd en zijn voorste voet getekend staan,
// per frame van de steek, naar links en naar rechts, en vergelijkt dat met stilstaan. Vroeger zakte zijn lijf achter zijn
// voet weg en leek hij teruggezet (STEEK_STAP in index.html, notities/speer.md).
//
//   node tools/steek_plek_test.js                 de meting, een kleine minuut
//   node tools/steek_plek_test.js --map <map>     ook elk beeld opslaan, zonder en met de schuif (oud/ en nieuw/), voor een filmpje
//   node tools/steek_plek_test.js --oud           zonder de schuif, om te vergelijken
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let chromium;
for (const m of ['playwright', '/opt/node22/lib/node_modules/playwright', '/usr/lib/node_modules/playwright']){ try { ({ chromium } = require(m)); break; } catch (e) {} }
if (!chromium){ console.error('playwright niet gevonden'); process.exit(2); }
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const map = arg('--map'), oud = process.argv.includes('--oud');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 702 } });
  let fout = 0;
  const zeg = (ok, t) => { console.log((ok ? 'OK    ' : 'FOUT  ') + t); if (!ok) fout++; };
  p.on('pageerror', e => zeg(false, 'console: ' + e.message.slice(0, 200)));
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof JAS_COOP !== 'undefined', null, { timeout: 30000 });
    await p.waitForTimeout(800);
    await p.evaluate(() => { mpSoloOpen(); pvp.inst.modus = 'coop'; pvp.inst.kaart = 'dye'; mpStart(); });
    await p.waitForFunction(() => running && !laadWacht && pvp && pvp.coop && pvp.coop.ronde >= 1 && shoveKlaar(), null, { timeout: 90000 });
    await p.waitForTimeout(2000);
    await p.evaluate(oud => {
      cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1;
      window.K = performance.now(); performance.now = () => K; last = K; mpcSpawn = () => {};
      if (oud) STEEK_STAP.fill(0);
      // het beeld dat naar de teamgenoot gaat (pvp.mijn) is precies wat getekend wordt: plek en maat in sprite-eenheden
      window.tik = () => {
        for (const q of [snakes, scorps, hyenas, bandieten, schildmannen, kooimannen, kruisbogen, zweepmannen, venom]) q.length = 0;
        pvp.coop.volgT = pvp.coop.tussenT = 99; pvp.coop.rij = [{ k: 'bandiet' }]; lives = 3; invuln = 0;
        K += 1000 / 60; loop(K);
      };
      // in het frame (kijkt naar links): het midden van zijn hoofd (de bovenste brede strook huid) en zijn voorste voet
      const maat = {};
      window.meetBron = src => maat[src] || (maat[src] = (async () => {
        const im = new Image(); im.src = src; await im.decode();
        const c = document.createElement('canvas'); c.width = 594; c.height = 301; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 594, 301);
        const d = g.getImageData(0, 0, 594, 301).data, huid = (x, y) => { const i = (y * 594 + x) * 4; return d[i + 3] > 200 && d[i] > 45 && d[i] < 130 && d[i] - d[i + 2] > 18 && d[i + 1] < d[i] * 0.72; };
        let hoofd = null, voet = 594;
        for (let y = 10; y < 130 && hoofd === null; y++){                 // het hoofd: de eerste rij met 42 px huid aan een stuk
          let n = 0; for (let x = 0; x < 594; x++){ if (huid(x, y)){ n++; if (n >= 42){ let a = x - n + 1, z = x; while (huid(z + 1, y)) z++; hoofd = (a + z) / 2; break; } } else n = 0; }
        }
        for (let y = 262; y < 300; y++) for (let x = 0; x < 594; x++) if (huid(x, y)){ voet = Math.min(voet, x); break; }
        return { hoofd, voet };
      })());
    }, oud);
    for (const kant of ['links', 'rechts']){
      const rij = await p.evaluate(async kant => {
        facing = kant === 'links' ? -1 : 1;
        for (let i = 0; i < 20; i++) tik();
        facing = kant === 'links' ? -1 : 1; tik();
        const uit = [], neem = async f => { const m = pvp.mijn, q = await meetBron(m.im), v = k => +(m.dx + m.dw * (m.fl ? 1 - k / 594 : k / 594)).toFixed(1);
          const naar = facing === 1 ? 1 : -1; uit.push({ f, im: m.im.split('/').pop(), hoofd: q.hoofd === null ? null : v(q.hoofd) * naar, voet: v(q.voet) * naar, wereld: playerX() }); };
        await neem('rust'); startAttack();
        for (let i = 0, zag = -1; i < 60 && (i < 3 || atkFrame >= 0); i++){ tik(); if (atkFrame >= 0 && atkFrame !== zag){ zag = atkFrame; await neem(atkFrame); } }
        for (let i = 0; i < 20; i++) tik();
        return uit;
      }, kant);
      console.log(kant + (oud ? ' (zonder de schuif)' : '') + ', in sprite-eenheden, naar voren is plus (Amir is 251 hoog)');
      for (const r of rij) console.log('  ' + String(r.f).padEnd(5) + r.im.padEnd(20) + 'hoofd ' + String(r.hoofd).padStart(7) + '   voorste voet ' + String(r.voet).padStart(7));
      const rust = rij[0], steek = rij.slice(1);
      zeg(steek.length === 10, kant + ': alle tien de frames gezien');
      // hoe ver zakt hij terug vanaf het voorste punt dat hij in deze steek al had (het frame van rust ademt, dus dat niet)
      const terug = k => { let top = -1e9, diep = 0; for (const r of steek) if (r[k] !== null){ top = Math.max(top, r[k]); diep = Math.max(diep, top - r[k]); } return diep; };
      const hoofd = terug('hoofd'), achter = Math.max(0, rust.voet - Math.min(...steek.map(r => r.voet)));
      zeg(hoofd < 20, kant + ': zijn hoofd zakt tijdens de steek ' + hoofd.toFixed(0) + ' terug (hooguit 20)');
      zeg(achter < 12, kant + ': zijn voorste voet komt ' + achter.toFixed(0) + ' achter zijn plek in rust (hooguit 12)');
      zeg(steek.every(r => r.wereld === rust.wereld), kant + ': Amir zelf verschuift niet in de wereld');
    }
    zeg(await p.evaluate(() => STEEK_STAP.length === TIP_DX.length && STEEK_STAP.every(v => v >= 0 && v <= 40)), 'de schuif blijft binnen het bereik van de punt (steekR)');
    if (map){
      for (const soort of ['oud', 'nieuw']){                              // zonder en met de schuif, in hetzelfde licht
        fs.mkdirSync(path.join(map, soort), { recursive: true });
        await p.evaluate(s => { window.stapHeel = window.stapHeel || STEEK_STAP.slice(); stapHeel.forEach((v, i) => { STEEK_STAP[i] = s === 'oud' ? 0 : v; }); facing = -1; for (let i = 0; i < 40; i++) tik(); }, soort);
        for (let i = 0; i < 84; i++){                                     // 1,4 s: rust, twee steken, rust
          await p.evaluate(i => { if (i === 8 || i === 46) startAttack(); tik(); }, i);
          await p.screenshot({ path: path.join(map, soort, String(i).padStart(3, '0') + '.png'), clip: { x: 836, y: 252, width: 560, height: 450 } });
        }
      }
    }
  } catch (e) { zeg(false, e.message.slice(0, 400)); }
  await b.close(); srv.close();
  console.log(fout ? fout + ' FOUT' : 'alles OK'); process.exit(fout ? 1 : 0);
});
