// De schuiven Volume, Music en Sounds in de pauze (Settings, #pzvol) en onder Settings in het hoofdmenu (#vmode): een getal (VOLUME).
// In een gewoon level en in Survival solo: elke schuif met de pijltjes, de andere schuif loopt mee, het is meteen te horen (de echte
// volumes van een element en de gain van de AudioContext), Amir staat stil, na Escape houdt geen schuif de focus, en na herladen staat het er nog.
// node tools/volume_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let fout = 0;
const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (waar || info === undefined ? '' : '  ' + JSON.stringify(info))); if (!waar) fout++; };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fout++; console.log('fout: ' + e.message); });
  p.on('response', r => { if (r.status() >= 400){ fout++; console.log(r.status() + ' ' + r.url()); } });
  const open = async () => { await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof torchGelZet === 'function'); await p.waitForTimeout(1000); };
  const foto = async naam => { if (!shots) return;
    for (const [w, h] of [[1280, 720], [960, 540]]){ await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250); await p.screenshot({ path: path.join(shots, naam + '_' + w + '.png') }); }
    await p.setViewportSize({ width: 1280, height: 720 }); };
  const stand = () => p.evaluate(() => { const g = id => document.getElementById(id), ids = ['vtot', 'vmuz', 'vgel'], pr = ids.map(i => 'pz' + i);
    const t = g('thrust'), echt = a => volEigen.get.call(a) / (a.volume || 1);
    return { V: [VOLUME.totaal, VOLUME.muziek, VOLUME.geluid], menu: ids.map(i => +g(i).value), pauze: pr.map(i => +g(i).value), lees: ids.concat(pr).map(i => +g(i + 'v').textContent),
      bg: echt(bg), snd: echt(t), gain: volMaster && volMaster.gain.value, opslag: JSON.parse(localStorage.getItem(VOLUME.sleutel) || 'null'),
      world, ph, keys: Object.keys(keys).filter(k => keys[k]), paused, focus: document.activeElement.id }; });
  const bijna = (a, c) => Math.abs(a - c) < 0.011;
  const klopt = (s, w) => { const [T, M, G] = w.map(x => x / 100);
    return [s.V.map(x => Math.round(x * 100)), s.menu, s.pauze, s.lees.slice(0, 3), s.lees.slice(3)].every(r => r.join() === w.join()) && bijna(s.bg, T * M) && bijna(s.snd, T * G) && bijna(s.gain, T * G)
      && s.opslag && bijna(s.opslag.totaal, T) && bijna(s.opslag.muziek, M) && bijna(s.opslag.geluid, G); };

  // w: waar de schuiven nu staan; elke schuif gaat met de pijltjes twee stappen omlaag
  const ronde = async (waar, w) => {
    await p.evaluate(() => { godMode = true; geluidAc(true); volPlay.call(bg).catch(() => {}); });
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    if (await p.evaluate(() => !document.getElementById('pzcfg').classList.contains('on'))) await p.click('#pzcfgbtn');
    const v0 = await stand();
    ok(waar + ': in de pauze, schuiven op ' + w, v0.paused && [v0.menu, v0.pauze].every(r => r.join() === w.join()), v0);
    ok(waar + ': de muziekknop staat er nog', await p.isVisible('#pzsound'));
    for (const [i, id] of ['pzvtot', 'pzvmuz', 'pzvgel'].entries()){
      await p.focus('#' + id);
      await p.evaluate(g => { const t = document.getElementById('thrust'); t.onplay = null; t.loop = !g;   // een geluid dat al klinkt moet meteen mee
        if (g){ t.pause(); t._proef = 0; t.onplay = () => { t._proef++; }; } else { t.volume = 1; return t.play().catch(() => {}); } }, id === 'pzvgel');
      for (let n = 0; n < 2; n++) await p.keyboard.press('ArrowLeft');
      w[i] -= 10;
      const s = await stand();
      ok(waar + ': ' + id + ' op ' + w[i] + ', in het menu gelijk, meteen te horen en bewaard', klopt(s, w), s);
      ok(waar + ': de pijltjes laten Amir staan', s.world === v0.world && s.ph === v0.ph && !s.keys.length, s);
      if (id === 'pzvgel') ok(waar + ': Sounds laat een proefgeluid horen', await p.evaluate(() => document.getElementById('thrust')._proef > 0));
    }
    await foto(waar.replace(/\W+/g, '_'));
    await p.focus('#pzvgel'); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    const na = await stand();
    ok(waar + ': na Escape loopt het spel en houdt geen schuif de focus', !na.paused && !/^pzv/.test(na.focus), na);
    await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(400);
    const loop = await stand(); await p.keyboard.up('ArrowLeft');
    ok(waar + ': daarna zijn de pijltjes weer van Amir', loop.keys.includes('ArrowLeft') && klopt(loop, w), loop);
    return w;
  };
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  await p.goto(url); await open();
  await p.evaluate(() => { setLevel(0, STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => !laadWacht && running, null, { timeout: 150000 }); await p.waitForTimeout(400);
  await p.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); });
  let w = await ronde('level', [100, 100, 100]);

  await p.reload(); await open();
  let s = await stand();
  ok('na herladen: beide rijen op ' + w, s.V.map(x => Math.round(x * 100)).join() === w.join() && s.menu.join() === w.join() && s.pauze.join() === w.join() && s.lees.join() === w.concat(w).join(), s);
  // en andersom: verzet in het hoofdmenu, dan loopt de pauze mee
  await p.evaluate(() => { const el = document.getElementById('vmuz'); el.value = 50; el.dispatchEvent(new Event('input', { bubbles: true })); });
  w[1] = 50; s = await stand();
  ok('Music in het hoofdmenu op 50: de pauze loopt mee', s.pauze.join() === w.join() && s.V[1] === 0.5, s);

  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(1000);
  await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 150000 }); await p.waitForTimeout(400);
  w = await ronde('survival', w);
  await p.reload(); await open(); s = await stand();
  ok('na Survival en herladen: nog op ' + w, s.menu.join() === w.join() && s.pauze.join() === w.join(), s);
  console.log(fout ? fout + ' FOUT' : 'ALLES GOED'); await b.close(); srv.close(); process.exit(fout ? 1 : 0);
});
