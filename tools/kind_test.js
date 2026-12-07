// Het kind met de vlinder (KIND) in de sandbox: de knop Child, alle frames geladen, de hele reeks (ren, stop, kijk, start en
// weer ren), binnen zijn pad, de lach uit de knikkerzak, de lengte naast Amir, en geen sprong bij de wissels (de voet blijft
// waar hij staat). Maakt schermafdrukken per stand en meldt OK of FOUT.
// node tools/kind_test.js [uitmap] [--url http://127.0.0.1:8000/]      (standaard /tmp/kind en een eigen server)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2);
const URL_ = args.includes('--url') ? args[args.indexOf('--url') + 1] : null;
const UIT = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--url') || '/tmp/kind';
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
  p.on('response', r => { if (r.status() === 404 && /kind/.test(r.url())) { fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  await p.goto((URL_ || 'http://127.0.0.1:' + srv.address().port + '/') + 'amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => running && !laadWacht, null, { timeout: 300000 });
  await p.evaluate(() => { godMode = true; const h = document.getElementById('hint'); if (h) h.style.display = 'none'; document.getElementById('sbkind').click(); });
  await p.waitForFunction(() => kind && Object.keys(KIND.sets).every(k => kindImgs[k].every(imgReady)), null, { timeout: 120000 }).catch(() => {});
  meld(await p.evaluate(() => !!kind && Object.keys(KIND.sets).every(k => kindImgs[k].every(imgReady))), 'het kind staat in de sandbox, alle frames geladen');
  meld(await p.evaluate(() => document.getElementById('sbkind').textContent === 'Child: on'), 'de knop heet Child: on');
  // de lach altijd, voor de test, en kortere rennen; de camera volgt hem (Amir rechts van hem)
  await p.evaluate(() => { KIND.lach.zak = [1, 1]; KIND.rennen = [1.5, 2.5]; window._lach = 0; const o = kindLach; kindLach = () => { window._lach++; o(); };
    setInterval(() => { if (kind && !window._vast){ world = kind.x + (kind.dir < 0 ? 260 : -260); ph = terrainH(world); } }, 30); });
  // de hele reeks volgen: welke handelingen, en per beeld de voet (wereld-x) bij een wissel van set
  await p.evaluate(() => { window._log = []; window._acts = []; let vorig = null;
    setInterval(() => { if (!kind) return; const s = kind.act + ':' + kind.anim; if (s !== vorig){ window._acts.push(s); vorig = s; }
      window._log.push([kind.anim, kind.fr, kind.x, kind.dir]); }, 16); });
  const gezien = new Set(), fotos = {};
  for (let i = 0; i < 90; i++){
    const s = await p.evaluate(() => ({ act: kind.act, fr: kind.fr }));
    gezien.add(s.act);
    const sleutel = s.act + (s.act === 'kijk' ? (s.fr > 40 ? '2' : '1') : '');
    if (!fotos[sleutel] && (s.act !== 'start' || s.fr > 20)){ fotos[sleutel] = 1; await foto('kind_' + sleutel); }
    if (gezien.size >= 4 && (await p.evaluate(() => window._acts.filter(a => a.startsWith('ren')).length)) >= 2 && Object.keys(fotos).length >= 5) break;
    await wacht(300);
  }
  const acts = await p.evaluate(() => window._acts);
  console.log('reeks:', acts.join(' > '));
  meld(['ren', 'stop', 'start'].every(a => gezien.has(a)) && (gezien.has('kijk') || gezien.has('spring')), 'hij rent, stopt, kijkt rond of springt, en rent weer (' + [...gezien].join(', ') + ')');
  meld(await p.evaluate(() => window._lach) >= 1, 'hij lacht als hij de vlinder weer ziet');
  meld(await p.evaluate(() => { const P = kindPad(); return kind.x <= P.r + 1 && kind.x >= P.l - 1; }), 'binnen zijn pad');
  // springen om hem te vangen: na een stop, en daarna weer de start in
  await p.evaluate(() => { kindSpringZak.length = 0; KIND.spring = [1, 1]; window._acts = []; kind.dir = -1; kind.x = kindPad().r - 200; kindDoe('ren', { renT: 0.5 }); });
  await p.waitForFunction(() => kind.act === 'spring', null, { timeout: 20000 }).catch(() => {});
  meld(await p.evaluate(() => kind.act === 'spring'), 'na de stop springt hij om de vlinder te vangen');
  await p.waitForFunction(() => kind.act === 'spring' && kind.fr > 15, null, { timeout: 10000 }).catch(() => {}); await foto('kind_spring');
  const sx = await p.evaluate(() => kind.x);
  await p.waitForFunction(() => kind.act === 'start', null, { timeout: 15000 }).catch(() => {});
  meld(await p.evaluate(sx0 => kind.act === 'start' && Math.abs(kind.x - sx0) < 1, sx), 'na het springen ziet hij hem weer, zonder te schuiven');
  await p.evaluate(() => { KIND.spring = [2, 6]; kindSpringZak.length = 0; });
  // stilstaan in de kijk: geen beweging; rennen: wel
  const st = await p.evaluate(() => { const L = window._log; const k = L.filter(q => q[0] === 'kijk' || q[0] === 'spring'), r = L.filter(q => q[0] === 'ren');
    const sp = a => a.length > 1 ? Math.abs(a[a.length - 1][2] - a[0][2]) : 0; return { kijk: sp(k.slice(0, 40)), ren: sp(r.slice(0, 40)) }; });
  meld(st.kijk < 1 && st.ren > 50, 'stil bij het rondkijken of springen (' + st.kijk.toFixed(1) + '), in beweging bij het rennen (' + st.ren.toFixed(0) + ')');
  // lengte naast Amir: het staande beeld, in Amir
  const len = await p.evaluate(() => {
    const im = kindImgs.kijk[0], c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const a = x.getImageData(0, 0, c.width, c.height).data; let t = 1e9, o = 0; for (let y = 0; y < c.height; y++) for (let X = 0; X < c.width; X++) if (a[(y * c.width + X) * 4 + 3] > 100){ if (y < t) t = y; if (y > o) o = y; }
    return +((o - t) * KIND.tall / KIND.fig).toFixed(3); });
  meld(len > 0.75 && len < 0.95, 'hij is kleiner dan Amir (' + len + ' Amir)');
  await p.evaluate(() => { window._vast = true; kind.x = world - 230; kind.dir = -1; kindDoe('kijk'); });
  await wacht(500); await foto('kind_naast_amir'); await p.evaluate(() => { window._vast = false; });
  // naar rechts: gespiegeld
  await p.evaluate(() => { kind.dir = 1; kindDoe('ren', { renT: 5 }); window._vast = true; world = kind.x + 300; });
  await wacht(400); await foto('kind_ren_rechts');
  meld(await p.evaluate(() => kind.dir === 1 && kind.anim === 'ren'), 'hij rent ook naar rechts (gespiegeld)');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK', '  foto\'s in', UIT);
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
