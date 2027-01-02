// Tekent het spel met gesneden sprites (SNIJ) hetzelfde scherm als met de volle plaatjes? Speelt een potje, zet het op een aantal
// momenten stil, en tekent hetzelfde beeld twee keer: met de gesneden en met de volle plaatjes. Het verschil hoort klein te zijn
// (verkleinen rondt een oneven plaatje net anders af, hooguit een halve pixel), en nergens hoort een stuk te ontbreken.
//   node tools/snij_beeld_test.js [--kaart ishmul|kofara|raid|fivelives] [--wapen speer|stok|vuur] [--beeld groot|klein] [--momenten 5] [--ronde 12] [--wacht s] [--shots map]
//   node tools/snij_beeld_test.js --level "Test 114"     een gewoon level in plaats van Co-op
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const KAART = arg('kaart', 'ishmul'), WAPEN = arg('wapen', 'speer'), BEELD = arg('beeld', 'groot'), LEVEL = arg('level', ''), N = +arg('momenten', 5), SHOTS = arg('shots', '');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const merk = 'const m = im._snij, n = arguments.length;', weg = new Set();
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); if (html.split(merk).length !== 2) { console.log('MIS de haak in drawImage is veranderd'); process.exit(1); }
const proef = html.replace(merk, 'if (im && im._snij && window.SNIJ_KIJK){ SNIJ_KIJK.add(im); if (window.SNIJ_VOL && im.__vol) return teken.apply(this, [im.__vol].concat([].slice.call(arguments, 1))); } ' + merk);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/index.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(proef); }
  fs.readFile(path.join(ROOT, u), (e, d) => { if (e) weg.add(u); r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(u)] || 'text/plain', 'Cache-Control': 'max-age=600' }); r.end(e ? '' : d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
  const c = await b.newContext({ serviceWorkers: 'block', viewport: { width: 1536, height: 702 } }), p = await c.newPage(); p.setDefaultTimeout(200000); let mis = 0; const alle = new Set(), WACHT = +arg('wacht', 0);
  p.on('pageerror', e => { console.log('FOUT ' + e.message); mis++; });
  await p.addInitScript(B => {
    localStorage.setItem('amir.rol', 'designer'); localStorage.setItem('amir.chromebook', '0'); localStorage.setItem('amir.beeld', B);
    const raf = requestAnimationFrame.bind(window), nu = performance.now.bind(performance); let eigen = false, klok = 0, af = 0, wacht = null, z = 1;
    window.requestAnimationFrame = f => { if (eigen){ wacht = f; return 0; } return raf(t => { if (eigen) wacht = f; else f(t - af); }); };
    const R = Math.random; Math.random = () => { if (!eigen) return R(); z = (z * 16807) % 2147483647; return z / 2147483647; };
    performance.now = () => eigen ? klok : nu() - af;
    window.__stil = () => { klok = nu() - af; eigen = true; }; window.__door = () => { af = nu() - klok; eigen = false; const f = wacht; wacht = null; if (f) raf(t => f(t - af)); };
    window.__stap = () => { z = 4711; for (let i = 0; i < 2; i++){ const f = wacht; if (!f) throw new Error('geen beeld'); wacht = null; f(klok); } };
  }, BEELD);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof MPC_WINKEL !== 'undefined');
  if (LEVEL) { await p.waitForTimeout(1500); await p.evaluate(d => { for (const l of [KLEI_LEVELS, GLOED_LEVELS, WIJK_LEVELS, TEST_LEVELS, STOK_LEVELS, VUUR_LEVELS, BAB_LEVELS, MUR_LEVELS, REI_LEVELS, REINA_LEVELS, STAD_LEVELS]){ const i = l.findIndex(x => x.name.toLowerCase().includes(d.toLowerCase())); if (i >= 0){ setLevel(i, l); beginPlay('medium'); return; } } throw new Error('geen level ' + d); }, LEVEL); }
  else { await p.evaluate(() => { pp.bezit = Object.keys(PP.prijs); mpSoloOpen(); }); await p.waitForTimeout(400);
    await p.evaluate(([k, w]) => { if (w === 'vuur'){ localStorage.setItem('amir.mpvuur', '1'); mpVuurPas(); } else if (w === 'stok'){ pvp.wapen[0] = 'stok'; stokLaad(); mpBroekPas(); mpBroekZet(VACHT.outfits[VACHT.outfits.length - 1].id); } pvp.inst.kaart = k; mpStart(); }, [KAART, WAPEN]); }
  await p.waitForFunction(() => running && !laadWacht && startEl.classList.contains('off'));
  console.log(LEVEL || KAART + ' met ' + WAPEN, BEELD, await p.evaluate(() => level.name));
  await p.evaluate(n => { godMode = true; if (n) mpcRonde(n); }, LEVEL ? 0 : +arg('ronde', 0)); await p.waitForTimeout(3000 + WACHT * 1000);
  for (let i = 0; i < N; i++){
    const toets = ['ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowRight', ' '][i % 5]; await p.keyboard.down(toets); await p.waitForTimeout(i % 5 === 2 || i % 5 === 4 ? 350 : 3500);
    const r = await p.evaluate(async () => {
      __stil(); await new Promise(k => setTimeout(k, 120)); const cv = document.getElementById('c'), pak = () => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height);
      window.SNIJ_KIJK = new Set(); window.SNIJ_VOL = false; __stap();
      await Promise.all([...SNIJ_KIJK].filter(im => !im.__vol).map(im => new Promise((ok, nee) => { const v = document.createElement('img'); v.onload = () => { im.__vol = v; ok(); }; v.onerror = nee; v.src = im.src; })));
      __stap(); const a0 = pak(); __stap(); const a = pak(); SNIJ_VOL = true; __stap(); const q = pak(); SNIJ_VOL = false;
      const W = a.width, H = a.height, vers = (x, y) => { let m = 0, n = 0, fel = 0; const vak = new Map(); for (let j = 0; j < x.data.length; j += 4){ const d = Math.max(Math.abs(x.data[j] - y.data[j]), Math.abs(x.data[j + 1] - y.data[j + 1]), Math.abs(x.data[j + 2] - y.data[j + 2])); if (d > 2) n++; if (d > m) m = d; if (d > 40){ fel++; const px = j / 4, k = Math.floor(px % W / 8) + ',' + Math.floor(px / W / 8); vak.set(k, (vak.get(k) || 0) + 1); } } return { m, n, fel, blok: Math.max(0, ...vak.values()) }; };
      const uit = { namen: [...SNIJ_KIJK].map(im => im.src.split('/').slice(-3).join('/')), zelf: vers(a0, a), snij: vers(a, q), png: null };
      const k = document.createElement('canvas'); k.width = W; k.height = H * 2; const g = k.getContext('2d'); g.putImageData(a, 0, 0); g.putImageData(q, 0, H); uit.png = k.toDataURL('image/png');
      SNIJ_KIJK = null; __door(); return uit; });
    await p.keyboard.up(toets);
    // een blok van 8 x 8 dat voor meer dan de helft fel anders is, is geen afronding meer maar een stuk dat ontbreekt of verschoven is
    r.namen.forEach(x => alle.add(x)); const goed = r.snij.blok <= 32; if (!goed) mis++;
    console.log((goed ? 'goed' : 'MIS ') + ' moment ' + (i + 1) + ': ' + r.namen.length + ' gesneden plaatjes in beeld, verschil hooguit ' + r.snij.m + ', ' + r.snij.n + ' pixels licht anders, ' + r.snij.fel + ' fel (vol vak ' + r.snij.blok + ' van 64); zonder wijziging ' + r.zelf.m + ' / ' + r.zelf.fel + (goed ? '' : '  ' + r.namen.slice(0, 6).join(' ')));
    if (SHOTS) fs.writeFileSync(path.join(SHOTS, (LEVEL || KAART + '_' + WAPEN).replace(/\W+/g, '_') + '_' + BEELD + '_' + (i + 1) + '.png'), Buffer.from(r.png.split(',')[1], 'base64'));
  }
  const st = await p.evaluate(() => ({ terug: SNIJ.terug, kapot: laadKapot.size })); if (st.terug || st.kapot || !alle.size) mis++;
  const fam = {}; for (const x of alle){ const k = x.split('/').slice(0, 2).join('/'); fam[k] = (fam[k] || 0) + 1; } console.log('nagekeken: ' + alle.size + ' plaatjes uit ' + Object.entries(fam).map(([k, n]) => k + ' ' + n).join(', '));
  console.log('teruggevallen op het volle plaatje: ' + st.terug + ', kapot: ' + st.kapot + ', 404: ' + ([...weg].filter(x => /\.(png|webp)$/.test(x)).join(' ') || 'geen'));
  await b.close(); srv.close(); console.log(mis ? 'MIS' : 'goed'); process.exit(mis ? 1 : 0);
});
