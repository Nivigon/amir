#!/usr/bin/env node
'use strict';
// Kijkt na of de strook kleigrond (Ishmul, The Heist, The Caravan) er met sgDekVakken precies zo uitziet als wanneer alles over
// elkaar getekend wordt. Op de naad tussen twee tegels en op de rand van een strook (losse kolommen van een pixel breed) rekent de browser een half pixel soms een paar
// kleurstappen anders uit zodra het knipvak anders is; hooguit acht zulke kolommen met hooguit 8 van de 255 telt als gelijk. Tekent in hetzelfde potje hetzelfde stilstaande beeld twee keer, met en zonder, en telt de verschillen.
//   node tools/kleigrond_gelijk.js [--kaart ishmul|heist|karavaan] [--breed 1440 --hoog 810] [--dpr 1]      Exitcode 1 bij een verschil
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
srv.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] });
  const page = await browser.newPage({ viewport: { width: +arg('--breed', 1440), height: +arg('--hoog', 810) }, deviceScaleFactor: +arg('--dpr', 1), serviceWorkers: 'block' });
  let mis = 0; page.on('pageerror', e => { mis++; console.log('FOUT in de pagina: ' + e.message); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await page.waitForFunction(() => typeof MP_ISHMUL_LEVEL !== 'undefined');
  await page.evaluate(k => { const lv = JSON.parse(JSON.stringify(MPC_KAARTEN[k].level())); for (const q of ['kind', 'stadLopers', 'dadelVerkoper', 'karavaan', 'stadswachten']) delete lv[q]; setLevel(0, [lv]); beginPlay('medium'); }, arg('--kaart', 'ishmul'));
  await page.waitForFunction(() => running && !laadWacht && stadOnderAan() && tintSavanne, null, { timeout: 120000 }); await page.waitForTimeout(800);
  const uit = await page.evaluate(async () => {
    const beeld = () => new Promise(o => requestAnimationFrame(o)), echt = sgDekVakken, grond = sceneGrond, uit = [];
    godMode = true; let n = 0, tel = false; const di = ctx.drawImage; ctx.drawImage = function(im, ...a){ if (tel && /savanne\/grond\//.test(im.src || '')) n++; return di.call(this, im, ...a); };
    for (const x of [-3500, -3700, -3850.3, -3950, -4000.4, -4060.7, -4200, -4380.6, -4500]){
      for (let i = 0; i < 12; i++){ world = x; ph = 0; await beeld(); }
      const R = { x };
      // de hele grond twee keer in hetzelfde beeld, elk op een schoon doek met dezelfde stand van de camera
      await new Promise(klaar => { window.sceneGrond = function(gy){
        const pak = f => { window.sgDekVakken = f; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#7fa8c8'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); n = 0; tel = true; grond(gy); tel = false; return [ctx.getImageData(0, 0, cv.width, cv.height).data, n]; };
        const [a, na] = pak(() => null), [b, nb] = pak(echt), [c] = pak(() => null); let zelf = 0; for (let i = 0; i < a.length; i++) if (a[i] !== c[i]) zelf++; let max = 0, m = 0; const kol = {}, rij = {};
        for (let i = 0; i < a.length; i++){ const d = Math.abs(a[i] - b[i]); if (d){ m++; if (d > max) max = d; const px = i >> 2, kx = px % cv.width, ky = (px / cv.width) | 0; kol[kx] = (kol[kx] || 0) + 1; rij[ky] = (rij[ky] || 0) + 1; } }
        const tijd = f => { window.sgDekVakken = f; const l = []; for (let i = 0; i < 15; i++){ const t0 = performance.now(); grond(gy); ctx.getImageData(0, 0, 1, 1); l.push(performance.now() - t0); } return l.sort((p, q) => p - q)[7]; };
        Object.assign(R, { zelf, kn: Object.keys(kol).length, max, m, na, nb, ta: tijd(() => null), tb: tijd(echt), kol: Object.entries(kol).slice(0, 8).join(' '), rij: Object.keys(rij).length ? Object.keys(rij)[0] + '..' + Object.keys(rij).pop() : '' }); window.sceneGrond = grond; window.sgDekVakken = echt; klaar(); }; });
      uit.push(R);
    }
    return uit;
  });
  for (const r of uit){ const ok = r.max === 0 || (r.kn <= 8 && r.max <= 8); if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + `x ${r.x}: ${ok ? (r.max ? 'gelijk op ' + r.m + ' bytes op een tegelnaad of strookrand na (max ' + r.max + ' van 255)' : 'pixel voor pixel gelijk') : 'max ' + r.max + ' op ' + r.m + ' bytes'}, kleigrond ${r.na} keer wordt ${r.nb} keer, de hele grond ${r.ta.toFixed(1)} ms wordt ${r.tb.toFixed(1)} ms` + (r.zelf ? ` (twee keer de oude weg verschilt zelf al op ${r.zelf} bytes)` : '') + (ok ? '' : `; kolommen ${r.kol}, rijen ${r.rij}`)); }
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
