// Andre opnieuw bakken uit de losse lagen (karakters/andre/bron/lagen/), met compose() van de animeer-tool zelf.
//   node tools/andre_bak.js controle        bakt een paar bestaande frames na en meldt het verschil met wat er staat
//   node tools/andre_bak.js - slag1,slag2   bakt alleen die animaties (- is de gewone map)
//   node tools/andre_bak.js [uitmap]        bakt alle animaties (het lijf overal even groot, MAAT) en sprV (sprong met
//                                           de wapens op de rug), standaard naar karakters/andre/; daar gaan ook `maat`,
//                                           `kruin` en `voet` in andre.json mee
//   node tools/andre_bak.js [uitmap] --alleen duw,hit    alleen deze animaties
// Uitleg: notities/andre.md, "Opnieuw bakken".
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), LAGEN = path.join(ROOT, 'karakters/andre/bron/lagen');
const los = process.argv[2] === '--alleen' ? 2 : 3;   // zonder uitmap mag --alleen vooraan staan
const lijst = process.argv[los] === '--alleen' ? process.argv[los + 1] : process.argv[3];
const ALLEEN = lijst ? lijst.split(',') : null;
const UIT = process.argv[2] && !['controle', '-', '--alleen'].includes(process.argv[2]) ? process.argv[2] : path.join(ROOT, 'karakters/andre');
// Grok tekende het lijf niet in elke clip even groot. MAAT: zoveel keer groter bakken, per animatie of per frame, zodat hoofd
// en lijf overal zo groot zijn als in idle (de maat, 1). Gemeten aan het hoofd in elk los lijfframe (22-12-2026); bij sprO, het
// begin van pak en het eind van duw telt de lengte van het lijf mee. Schild en mace houden hun eigen maat.
const MAAT = {
  loop: 0.968,
  ren: 0.953,
  gvrij: 1.044,
  hit: [1.121, 1.124, 1.126, 1.116, 1.1, 1.092, 1.094, 1.099, 1.102, 1.104, 1.108, 1.11],
  pak: [1.04, 1.059, 1.064, 1.063, 1.063, 1.065, 1.07, 1.073, 1.074, 1.075, 1.069, 1.07, 1.094, 1.113, 1.12, 1.13, 1.137, 1.136, 1.129, 1.124, 1.124, 1.122],
  renA: [1.1, 1.091, 1.075, 1.067, 1.073, 1.089, 1.11, 1.121, 1.124, 1.128, 1.122, 1.107],
  duw: [1.133, 1.137, 1.134, 1.127, 1.121, 1.118, 1.113, 1.109, 1.13, 1.146, 1.119, 1.1, 1.099, 1.094, 1.089, 1.087, 1.085, 1.083, 1.081, 1.079, 1.078, 1.076, 1.074, 1.072, 1.077, 1.084, 1.076, 1.062],
  bangB: [1.044, 1.074, 1.083, 1.092, 1.109, 1.118, 1.116, 1.114, 1.121, 1.135, 1.146, 1.143, 1.133, 1.139, 1.144, 1.128, 1.108, 1.09, 1.071, 1.051],
  slag1: 1.044, slag2: 1.044, slag3: 1.044, slag4: 1.044, slag5: 1.044,   // al op hoofdmaat van de vechthouding gezet
  brul: [1.044, 1.066, 1.093, 1.108, 1.114, 1.117, 1.115, 1.114, 1.112, 1.111, 1.109, 1.107, 1.106, 1.104, 1.091, 1.067, 1.053, 1.044],
  sprA: [0.966, 0.966, 0.977, 0.995, 0.996, 0.991, 0.999, 1.006, 1.006, 1, 0.985, 0.971, 0.961, 0.953, 0.948],
  sprH: [1.041, 1.03, 1.023, 1.02, 1.019, 1.019, 1.025, 1.035, 1.04, 1.033, 1.012, 0.987, 0.965, 0.953, 0.948],
  sprL: [1.178, 1.135, 1.114, 1.093, 1.061, 1.033, 1.011, 0.991, 0.972, 0.956, 0.944, 0.941],
  sprO: [0.972, 1.002, 1.011, 1.01, 1.01, 1.01, 1.01, 1.01, 1.01, 1.01, 1.018, 1.044]
};
// het vak dat een frame wordt (px, gerekend vanaf het lijfframe van 540 x 480): x, y, breedte, hoogte. Ruim genoeg dat
// niets de rand raakt. De slagen zwaaien veel verder uit: die hebben elk een eigen vak (w, h, ax en ground bij de animatie)
const VAK = [-14, -142, 584, 640];
const VAKKEN = {
  slag1: [-132, -76, 806, 550], slag2: [-180, -228, 718, 698], slag3: [-180, -76, 926, 546], slag4: [-138, -84, 808, 558], slag5: [-158, -274, 794, 756]
};
const vak = a => VAKKEN[a] || VAK;
// KLEUR: Grok tekende de clips van de schildduw met een paarse cape, een roze broek en een te rode huid. Alleen het lijf gaat
// terug naar de kleuren van de vechthouding; schild, mace en schouderstuk zijn losse lagen en blijven zoals ze zijn. Per
// kanaal (r, g, b): zoveel keer r, g en b plus een vaste waarde (0 tot 1), gepast op duw_00 tegen gvrij_00, dezelfde pose.
const KLEUR = { duw: [[0.758, 0.519, -0.285, 0.037], [0.036, 0.775, 0.168, 0.037], [-0.235, 0.661, 0.52, 0.037]] };
// GELIJK: Grok legde in duw_07 een rode gloed over zijn gezicht en arm; dat frame krijgt het beeld van duw_06 (bijna dezelfde pose)
const GELIJK = { duw: { 7: 6 } };
const bronVan = (a, i) => GELIJK[a] && GELIJK[a][i] != null ? GELIJK[a][i] : i;
const maat = (a, i) => Array.isArray(MAAT[a]) ? MAAT[a][i] : MAAT[a] || 1;
// sprV: bron en frame van het lijf; leun: hoeveel graden de romp voorover leunt (de wapens op de rug draaien mee);
// baard: de sliert zoveel px verschoven tot onder de kin en leer: een eigen vlak voor het borststuk (px in het gebakken
// plaatje), want in de sprong met wapens zat dat achter het schild en liep het over de hand
const SPRV = [
  { a: 'sprH', i: 1, leun: 14 }, { a: 'sprH', i: 2, leun: 24 }, { a: 'sprH', i: 4, leun: 28 }, { a: 'sprH', i: 7, leun: 24 },
  { a: 'sprH', i: 8, leun: 12, leer: [[196, 228], [226, 226], [232, 262], [214, 272], [206, 280], [204, 292], [197, 262]] },
  { a: 'sprH', i: 9, leun: 6 },
  { a: 'sprA', i: 7, leun: 9, baard: [-11, -15], leer: [[209, 263], [232, 263], [250, 273], [250, 299], [211, 299]] },
  { a: 'sprA', i: 9, leun: 12, baard: [-19, -25], leer: [[211, 266], [232, 266], [252, 274], [252, 298], [213, 298]] },
  { a: 'sprA', i: 11, leun: 14, baard: [-25, -28], leer: [[212, 262], [232, 262], [250, 272], [252, 294], [214, 294]] },
  { a: 'sprA', i: 12, leun: 16, baard: [-22, -14], leer: [[212, 258], [232, 260], [250, 270], [250, 284], [214, 284]] },
  { a: 'sprA', i: 13, leun: 18, baard: [-20, -12], leer: [[212, 255], [232, 259], [250, 268], [250, 282], [214, 284]] },
  { a: 'sprA', i: 14, leun: 18, baard: [-25, -17], leer: [[212, 254], [232, 259], [250, 267], [250, 282], [214, 282]] }
];
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/f/') ? path.join(LAGEN, 'frames', u.slice(3)) : u.startsWith('/i/') ? path.join(LAGEN, 'items', u.slice(3)) : path.join(LAGEN, 'tool/index.html');
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': f.endsWith('.png') ? 'image/png' : 'text/html' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), TS = JSON.parse(fs.readFileSync(path.join(LAGEN, 'andre_tool_stand.json'), 'utf8')), stand = TS.init;
  const opzet = async () => {
  const p = await b.newPage();
  p.on('pageerror', e => console.log('fout in de tool:', e.message));
  await p.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
  await p.waitForFunction(() => typeof compose === 'function' && typeof S !== 'undefined');
  await p.evaluate(init => {
    const di = CanvasRenderingContext2D.prototype.drawImage;   // een vergroot lijf heeft een marge rondom, anders snijdt W x H het af
    CanvasRenderingContext2D.prototype.drawImage = function(im, x, y, w, h, ...r){ const m = im.marge; return m && !r.length && w ? di.call(this, im, x - m, y - m, w + 2 * m, h + 2 * m) : di.apply(this, arguments); };
    S.frames = init; SCHADE = 0; el('leer').checked = true;
    window.laad = src => new Promise((ok, nee) => { const i = img(src); if (ready(i)) return ok(i); i.addEventListener('load', () => ok(i)); i.addEventListener('error', () => nee(new Error(src))); });
    window.kruin = async src => {                 // het midden van de kruin in het lijfframe (px)
      const i = await laad(src), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(i, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H).data;
      for (let y = 0; y < H; y++){ let a = -1, e = -1; for (let q = 0; q < W; q++) if (d[(y * W + q) * 4 + 3] > 128){ if (a < 0) a = q; e = q; } if (e - a >= 12) return [(a + e) / 2, y]; }
    };
    window.bak = async (a, i, wat, VAK) => {
      const f = D.anims.find(q => q.id === a).frames[i], fr = clone(S.frames[a][i]); let F = f;
      anim = a; cf = i;
      if (wat && wat.groot !== 1){                 // het lijf groter om de voeten (in de lucht om de kruin); de wapens houden hun maat, de hand schuift mee
        const k = wat.groot, im = await laad(f.src), c = document.createElement('canvas'), M = 130; c.width = W + 2 * M; c.height = H + 2 * M;
        const x = c.getContext('2d'), [ax, gy] = wat.om; x.imageSmoothingQuality = 'high';
        x.translate(ax + M, gy + M); x.scale(k, k); x.drawImage(im, -ax, -gy, W, H);
        if (wat.kleur){
          const vak = x.getImageData(0, 0, c.width, c.height), q = vak.data, K = wat.kleur;
          for (let j = 0; j < q.length; j += 4) if (q[j + 3]){ const R = q[j], G = q[j + 1], B = q[j + 2]; for (let n = 0; n < 3; n++) q[j + n] = K[n][0] * R + K[n][1] * G + K[n][2] * B + K[n][3] * 255; }
          x.putImageData(vak, 0, 0);
        }
        const src = 'groot:' + a + i; IMGS[src] = await createImageBitmap(c); IMGS[src].marge = M; IMGS[src].complete = true; IMGS[src].naturalWidth = W; F = { ...f, src };
        const sx = v => (ax + (v * W - ax) * k) / W, sy = v => (gy + (v * H - gy) * k) / H, pt = q => [sx(q[0]), sy(q[1])];
        for (const id in fr.L){ const L = fr.L[id]; if (!L.on) continue;
          if (id === 'schild' || id === 'mace'){ const d = gripPt(L, id), gx = L.cx + d[0] / W, g2 = L.cy + d[1] / H; L.cx = sx(gx) - d[0] / W; L.cy = sy(g2) - d[1] / H; }
          else { L.cx = sx(L.cx); L.cy = sy(L.cy); L.w *= k; } }
        for (const v in fr.body || {}) for (const st of fr.body[v]){ st.p = st.p.map(pt); st.s *= k; }
        if (fr.bv && fr.bv.p){ fr.bv.p = fr.bv.p.map(pt); if (fr.bv.x) fr.bv.x = fr.bv.x.map(P => P && P.map(pt)); }
      }
      if (wat && wat.rug != null){                 // de wapens op de rug: de plek van idle_00, om de kruin gedraaid met de romp
        const ri = S.frames.idle[0], k0 = await kruin(D.anims.find(q => q.id === 'idle').frames[0].src), k1 = await kruin(F.src), t = -wat.rug * Math.PI / 180;
        for (const id of ['schild', 'mace']){
          const L = fr.L[id] = clone(ri.L[id]), dx = L.cx * W - k0[0], dy = L.cy * H - k0[1];
          L.cx = (k1[0] + dx * Math.cos(t) - dy * Math.sin(t)) / W; L.cy = (k1[1] + dx * Math.sin(t) + dy * Math.cos(t)) / H; L.rot -= wat.rug;
          if (fr.im) delete fr.im[id + '|basis'];
          if (fr.anc) delete fr.anc[id];
        }
        if (fr.im) delete fr.im['baard|basis'];     // de sliert zat deels achter het schild: nu heel
        if (wat.baard){ fr.L.baard.cx += wat.baard[0] / W; fr.L.baard.cy += wat.baard[1] / H; }
        const g = wat.groot || 1;                    // SPRV wijst het leer aan in het oude vak (120, 74), niet vergroot
        if (wat.leer) fr.bv = { p: wat.leer.map(q => [(wat.om[0] + (q[0] + 10 - wat.om[0]) * g) / W, (wat.om[1] + (q[1] - 106 - wat.om[1]) * g) / H]), key: true };
        fr.order = ri.order;
      }
      if (!F.src.startsWith('groot:')) await laad(F.src);
      for (const id in fr.L) if (fr.L[id].on) await laad(itemImg(id, fr.L[id].angle).e.src);
      const c = document.createElement('canvas'); c.width = SW; c.height = SH; compose(c.getContext('2d', { willReadFrequently: true }), fr, F, false);
      const u = document.createElement('canvas'); u.width = VAK[2]; u.height = VAK[3]; u.getContext('2d').drawImage(c, -OX - VAK[0], -OY - VAK[1]);
      return u.toDataURL('image/png').split(',')[1];
    };
  }, stand);
  return p;
  };
  const p = await opzet();
  const bak = async (a, i, wat, q = p, v = vak(a)) => Buffer.from(await q.evaluate(([a, i, w, v]) => bak(a, i, w, v), [a, i, wat, v]), 'base64');
  // waar het lijf om groeit, in het lijfframe: de grond onder het anker (270, 462), of in de lucht de kruin uit andre.json
  const J = path.join(ROOT, 'karakters/andre/andre.json'), D = JSON.parse(fs.readFileSync(J, 'utf8'));
  // een nieuwe animatie uit de stand: ms, en de stap (rootX) en sprong (liftY) mee vergroot met het lijf, anders glijden de voeten
  for (const a of TS.anims) if (!D.anims[a.id]) D.anims[a.id] = { naam: a.name, n: a.frames.length, frames: a.frames.map((f, i) => {
    const n = { ms: f.ms }, k = maat(a.id, i); if (a.frames.some(q => q.rootX)) n.rootX = Math.round(f.rootX * k); if (a.frames.some(q => q.liftY)) n.liftY = Math.round(f.liftY * k); return n; }) };
  const om = (a, i) => { const f = D.anims[a].frames[i]; return f.kruin ? [f.kruin[0] - D.ax + 270, f.kruin[1] - D.ground + 462] : [270, 462]; };
  const pad2 = n => String(n).padStart(2, '0');
  if (process.argv[2] === 'controle'){
    for (const [a, i, wat] of [['renA', 0], ['renA', 5], ['sprA', 9], ['sprH', 4], ['idle', 0], ['ren', 3], ['duw', 12]].map(q => [...q, { groot: maat(...q), om: om(...q), kleur: KLEUR[q[0]] }])){
      const nieuw = (await bak(a, i, wat)).toString('base64'), oud = fs.readFileSync(path.join(ROOT, 'karakters/andre', a, a + '_' + pad2(i) + '.png')).toString('base64');
      const v = await p.evaluate(async ([A, B]) => {
        const px = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
        const a = await px(A), b = await px(B); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i + 3] - b[i + 3]) > 24 || (a[i + 3] > 200 && Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 48)) n++; return n;
      }, [nieuw, oud]);
      console.log((v < 50 ? 'OK   ' : 'FOUT ') + a + '_' + pad2(i) + ': ' + v + ' pixels anders');
    }
  } else {
    const schrijf = (a, i, d) => { fs.mkdirSync(path.join(UIT, a), { recursive: true }); fs.writeFileSync(path.join(UIT, a, a + '_' + pad2(i) + '.png'), d); };
    const werk = [];
    for (const a in stand) for (let i = 0; i < stand[a].length; i++) { const j = bronVan(a, i); werk.push([a, i, a, j, { groot: maat(a, j), om: om(a, j), kleur: KLEUR[a] }]); }
    SPRV.forEach((v, i) => werk.push(['sprV', i, v.a, v.i, { groot: maat(v.a, v.i), om: om('sprV', i), rug: v.leun, baard: v.baard, leer: v.leer }]));
    if (ALLEEN) werk.splice(0, werk.length, ...werk.filter(w => ALLEEN.includes(w[0])));
    const n = werk.length, paginas = [p, await opzet(), await opzet()];
    await Promise.all(paginas.map(async q => { for (let w; (w = werk.shift());) schrijf(w[0], w[1], await bak(w[2], w[3], w[4], q)); }));
    // andre.json: het vak, en waar het lijf staat, van de vorige bak naar deze (nog een keer draaien verandert niets)
    const nx = 270 - VAK[0], ng = 462 - VAK[1], dx = nx - D.ax, dy = ng - D.ground;
    for (const a in D.anims) D.anims[a].frames.forEach((f, i) => {
      const k = a === 'sprV' ? maat(SPRV[i].a, SPRV[i].i) : maat(a, bronVan(a, i)), q = k / (f.maat || 1);
      if (f.kruin){ f.voet = Math.round(f.kruin[1] + (f.voet - f.kruin[1]) * q) + dy; f.kruin = [f.kruin[0] + dx, f.kruin[1] + dy]; }
      if (k !== 1) f.maat = k; else delete f.maat;
    });
    for (const a in VAKKEN) if (D.anims[a]) Object.assign(D.anims[a], { w: VAKKEN[a][2], h: VAKKEN[a][3], ax: 270 - VAKKEN[a][0], ground: 462 - VAKKEN[a][1] });
    D.w = VAK[2]; D.h = VAK[3]; D.ax = nx; D.ground = ng;
    fs.writeFileSync(path.join(UIT, 'andre.json'), JSON.stringify(D, null, 1));
    console.log('gebakken: ' + n + ' frames in ' + UIT);
  }
  await b.close(); srv.close();
});
