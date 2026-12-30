// De kist van een elite (buitRol, BUIT): 600 kisten van Reinier. Precies 1 op 3 een ding van Kivuli, daarvan 1 op 4 een groot, en wat eruit komt is altijd
// een echt ding. Bewaakt ook dat geen twee lotingen dezelfde zak delen (zoals 'item' van 22 tot 30-12-2026). Duurt een paar seconden.
// node tools/buit_kans_test.js      Exitcode 1 bij een misser
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'); let mis = 0;
const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + '  ' + JSON.stringify(i)); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': /\.html/.test(q.url) ? 'text/html' : 'application/octet-stream' }); r.end(e ? '' : d); })).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof buitRol === 'function');
  const r = await p.evaluate(() => {
    const zakken = {}, dubbel = new Set(), echt = buitTrek;
    buitTrek = (naam, kn) => { const s = JSON.stringify([...kn].sort()); if (zakken[naam] && zakken[naam] !== s) dubbel.add(naam); zakken[naam] = s; return echt(naam, kn); };
    buitZakken = {}; const L = Array.from({ length: 600 }, () => buitRol()); for (let i = 0; i < 60; i++) buitRol('nando'); buitTrek = echt; buitZakken = {};
    const d = L.filter(x => x.item !== null).map(x => x.item), per = {}; for (const k of d) per[k] = (per[k] || 0) + 1;
    return { ding: d.length, groot: d.filter(k => ISLOT.basis[k]).length, vreemd: d.filter(k => !ISLOT.dingen.includes(k)).length, extra: L.every(x => x.item || x.kalebas >= 1 + BUIT.extra), per, dubbel: [...dubbel] };
  });
  meld(r.ding === 200, '600 kisten: 200 keer een ding (1 op 3)', r.ding); meld(r.groot === 50, 'daarvan 50 keer een groot (1 op 4)', r.groot);
  meld(!r.vreemd && r.extra, 'altijd een echt ding, en anders een kalebas extra', r.per); meld(!r.dubbel.length, 'geen twee lotingen in dezelfde zak', r.dubbel);
  console.log(mis ? mis + ' FOUT' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
