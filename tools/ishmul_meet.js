#!/usr/bin/env node
'use strict';
// Meet wat een map van Co-op Survival kost: de MB's en de laadtijd bovenop het menu, en per plek de tekentijd per beeld, het
// aantal keer tekenen en hoeveel keer het scherm dat over elkaar is. Voor en na een wijziging draaien (--root is een andere
// werkmap, bijvoorbeeld een git worktree van de vorige versie), nooit twee tegelijk: dan meet je elkaar.
//
//   node tools/ishmul_meet.js                          laden op volle snelheid, en het tekenen
//   node tools/ishmul_meet.js --net 100                laden over een lijn van 100 Mbit per seconde
//   node tools/ishmul_meet.js --laden                  alleen het laden, --tekenen: alleen het tekenen
//   node tools/ishmul_meet.js --kaart heist            een andere map (dye, raid, karavaan, heist)
//   node tools/ishmul_meet.js --klein                  met de kleine spriteset
//   node tools/ishmul_meet.js --root ../oud --json uit.json --shots map
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; }, heeft = n => process.argv.includes(n);
const ROOT = path.resolve(arg('--root', path.resolve(__dirname, '..'))), KAART = arg('--kaart', 'ishmul'), NET = +arg('--net', 0);
const shots = arg('--shots', null), LADEN = !heeft('--tekenen'), TEKENEN = !heeft('--laden'), BREED = +arg('--breed', 1440), HOOG = +arg('--hoog', 810);
const PLEKKEN = arg('--plekken', 'links=-4350,overgang=-4000,brug=-2070,plein=-450').split(',').map(p => { const [n, x] = p.split('='); return [n, +x]; });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
                '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json', '.css': 'text/css' };
const WEBP = (() => { try { return new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/decor_webp.json'), 'utf8')))); } catch (e) { return new Set(); } })();   // png's die alleen nog bron zijn
let log = [], mis = [], bronnen = new Set();
const srv = http.createServer((q, r) => {
  const rel = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html';
  fs.readFile(path.join(ROOT, rel), (e, d) => {
    if (e){ mis.push(rel); r.writeHead(404); r.end(); return; }
    log.push([rel, d.length]); if (WEBP.has(rel)) bronnen.add(rel);
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(rel)] || 'application/octet-stream', 'Cache-Control': 'max-age=3600' }); r.end(d);
  });
});
const groep = p => /\.(mp3|wav)$/.test(p) ? 'geluid' : p.includes('enemies/jasusi/') ? 'spion' : /(^|\/)(enemies|karakters|amir runc)\//.test(p) ? 'andere figuren'
  : /(^|\/)(design|ravijn)\//.test(p) ? 'decor' : 'rest';
srv.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] });   // nooit een regel naar de echte testlog
  const cx = await browser.newContext({ viewport: { width: BREED, height: HOOG }, serviceWorkers: 'block' });
  const page = await cx.newPage(), fouten = new Set(), uit = { kaart: KAART, net: NET };
  page.on('pageerror', e => fouten.add(e.message));
  if (heeft('--klein')) await page.addInitScript(() => { try { localStorage.setItem('amir.beeld', 'klein'); } catch (e) {} });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 120000 });
  await page.waitForFunction(() => typeof mpSoloOpen === 'function');
  uit.beeld = await page.evaluate(() => BEELD);
  const stil = async ms => { let n = -1; while (n !== log.length){ n = log.length; await page.waitForTimeout(ms); } };
  await stil(1500);
  uit.menuMB = +(log.reduce((s, q) => s + q[1], 0) / 1e6).toFixed(1); log = [];
  const cdp = await cx.newCDPSession(page);
  if (NET) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: NET * 125000, uploadThroughput: NET * 125000 });
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(300);
  await page.evaluate(k => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; const L = pvp.inst.coop.licht = {}; for (const v of ['avond', 'nacht', 'donker', 'maan']) L[v] = false; L.dag = true; }), KAART);
  await page.evaluate(() => {
    const t0 = performance.now(); window.__laad = { poort: 0, binnen: 0 };
    // binnen: de laatste keer dat er achter het laadscherm nog een plaatje open stond (het scherm zelf blijft in Co-op altijd minstens 10 s staan)
    const f = () => { if (laadWacht || !running){ if (laadOpen.size) window.__laad.binnen = performance.now() - t0; } else if (level && pvp.coop && !window.__laad.poort){ window.__laad.poort = performance.now() - t0; return; } setTimeout(f, 20); }; f();
    mpStart();
  });
  await page.waitForFunction(() => window.__laad.poort > 0, null, { timeout: 300000 });
  Object.assign(uit, await page.evaluate(() => ({ binnenS: +(window.__laad.binnen / 1000).toFixed(1), poortS: +(window.__laad.poort / 1000).toFixed(1) })));
  if (NET) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await stil(1500);
  uit.groepen = {}; uit.bestanden = log.slice();
  for (const [p, n] of log){ const g = uit.groepen[groep(p)] = uit.groepen[groep(p)] || { n: 0, MB: 0 }; g.n++; g.MB += n / 1e6; }
  uit.MB = +log.reduce((s, q) => s + q[1] / 1e6, 0).toFixed(1);
  if (LADEN){
    console.log(`${KAART} (${uit.beeld}${NET ? ', ' + NET + ' Mbit/s' : ''}): menu ${uit.menuMB} MB, daarbovenop ${uit.MB} MB in ${log.length} bestanden; alles binnen na ${uit.binnenS} s, het spel loopt na ${uit.poortS} s`);
    for (const g in uit.groepen) console.log('  ' + g.padEnd(16) + String(uit.groepen[g].n).padStart(6) + uit.groepen[g].MB.toFixed(1).padStart(9) + ' MB');
  }
  if (TEKENEN){
    await page.evaluate(() => {
      godMode = true; const C = pvp.coop; C.fase = 'wacht'; C.klok = 1e9;
      window.__t = null;
      // het knipvak bijhouden (de omhullende van het pad bij clip), zodat 'schermen' telt wat er echt getekend wordt
      let pad = null, knip = null; const stapel = [], P = CanvasRenderingContext2D.prototype, punt = (x, y) => { const m = ctx.getTransform(), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; pad = pad ? [Math.min(pad[0], X), Math.min(pad[1], Y), Math.max(pad[2], X), Math.max(pad[3], Y)] : [X, Y, X, Y]; };
      const om = (n, f) => { const o = ctx[n] || P[n]; ctx[n] = function(...a){ if (window.__t) f(...a); return o.apply(this, a); }; };
      om('save', () => stapel.push(knip)); om('restore', () => { knip = stapel.length ? stapel.pop() : null; }); om('beginPath', () => { pad = null; });
      om('rect', (x, y, w, h) => { punt(x, y); punt(x + w, y + h); }); om('moveTo', punt); om('lineTo', punt);
      for (const n of ['arc', 'ellipse', 'bezierCurveTo', 'quadraticCurveTo', 'arcTo', 'roundRect']) om(n, () => { pad = [-1e9, -1e9, 1e9, 1e9]; });
      om('clip', q => { const v = q instanceof Path2D || !pad ? null : pad; if (v) knip = knip ? [Math.max(knip[0], v[0]), Math.max(knip[1], v[1]), Math.min(knip[2], v[2]), Math.min(knip[3], v[3])] : v; });
      const oud = ctx.drawImage;   // het spel heeft zijn eigen drawImage op het speelveld
      ctx.drawImage = function(im, ...a){
        if (window.__t && im){
          const m = this.getTransform(), [x, y, w, h] = a.length === 8 ? a.slice(4) : a.length === 4 ? a : [a[0], a[1], im.naturalWidth || im.width, im.naturalHeight || im.height];
          const X = [m.a * x + m.c * y + m.e, m.a * (x + w) + m.c * (y + h) + m.e], Y = [m.b * x + m.d * y + m.f, m.b * (x + w) + m.d * (y + h) + m.f], cw = this.canvas.width, ch = this.canvas.height;
          const K = knip || [0, 0, cw, ch], br = Math.max(0, Math.min(cw, K[2], Math.max(...X)) - Math.max(0, K[0], Math.min(...X))), ho = Math.max(0, Math.min(ch, K[3], Math.max(...Y)) - Math.max(0, K[1], Math.min(...Y)));
          const k = /savanne\/grond\//.test(im.src || '') ? 'klei' : 'rest', q = window.__t[k]; q.n++; q.opp += br * ho / (cw * ch);
        }
        return oud.call(this, im, ...a);
      };
      const lus = loop, grond = sceneGrond; window.__m = null; window.__g = null;
      window.sceneGrond = function(y){ if (!window.__g) return grond(y); ctx.getImageData(0, 0, 1, 1); const t0 = performance.now(); grond(y); ctx.getImageData(0, 0, 1, 1); window.__g.push(performance.now() - t0); };
      window.loop = function(t){ const t0 = performance.now(); lus(t); if (window.__m){ ctx.getImageData(0, 0, 1, 1); window.__m.push(performance.now() - t0); } };
    });
    uit.tekenen = {};
    for (const v of ['dag', 'maan']){
      if (!(await page.evaluate(v => { const K = mpcKaart(); if (v !== 'dag' && K.versies && !K.versies.includes(v)) return false; mpcVersieZet(v); return true; }, v))) continue;
      await page.waitForTimeout(1200);
      for (const [naam, x] of PLEKKEN){
        const r = await page.evaluate(async x => {
          const beeld = () => new Promise(o => requestAnimationFrame(o));
          for (const q of MPC_LIJSTEN) if (q.k !== 'jasusis') q.l().length = 0;
          world = x; ph = 0; pvh = 0; onGround = true;
          for (let i = 0; i < 15; i++){ world = x; await beeld(); }
          window.__m = []; for (let i = 0; i < 25; i++){ world = x; await beeld(); }
          const m = window.__m.sort((a, b) => a - b); window.__m = null;
          window.__g = []; for (let i = 0; i < 15; i++){ world = x; await beeld(); } const g = window.__g.sort((a, b) => a - b); window.__g = null;
          window.__t = { klei: { n: 0, opp: 0 }, rest: { n: 0, opp: 0 } }; for (let i = 0; i < 5; i++){ world = x; await beeld(); }
          const t = window.__t; window.__t = null;
          return { ms: +m[m.length >> 1].toFixed(1), grondMs: +g[g.length >> 1].toFixed(1), kleiN: Math.round(t.klei.n / 5), kleiOpp: +(t.klei.opp / 5).toFixed(1), restN: Math.round(t.rest.n / 5), restOpp: +(t.rest.opp / 5).toFixed(1) };
        }, x);
        uit.tekenen[v + ' ' + naam] = r;
        console.log(`  ${(v + ' ' + naam).padEnd(16)} ${String(r.ms).padStart(6)} ms per beeld, de grond ${String(r.grondMs).padStart(5)} ms   klei ${r.kleiN} keer (${r.kleiOpp} schermen)   de rest ${r.restN} keer (${r.restOpp} schermen)`);
        if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, KAART + '_' + v + '_' + naam + '.png') }); }
      }
    }
  }
  uit.mis = [...new Set(mis)];
  if (uit.mis.length) console.log('  404: ' + uit.mis.join(', '));
  if (bronnen.size) fouten.add('vraagt de png terwijl er een webp is (tools/decor_webp.py): ' + [...bronnen].join(', '));
  if (fouten.size) console.log('  FOUT: ' + [...fouten].join(' | '));
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(uit, null, 1));
  await browser.close(); srv.close(); process.exit(fouten.size ? 1 : 0);
});
