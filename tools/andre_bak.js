// Andre opnieuw bakken uit de losse lagen (karakters/andre/bron/lagen/), met compose() van de animeer-tool zelf.
//   node tools/andre_bak.js controle        bakt een paar bestaande frames na en meldt het verschil met wat er staat
//   node tools/andre_bak.js [uitmap]        bakt renA (lijf groter) en sprV (sprong met de wapens op de rug)
//                                           (standaard naar karakters/andre/)
// Uitleg: notities/andre.md, "Opnieuw bakken".
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), LAGEN = path.join(ROOT, 'karakters/andre/bron/lagen');
const UIT = process.argv[2] && process.argv[2] !== 'controle' ? process.argv[2] : path.join(ROOT, 'karakters/andre');
const RENA = 1.13;                                // zoveel kleiner tekende Grok het lijf in renA dan in ren en gvrij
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
  const b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', e => console.log('fout in de tool:', e.message));
  await p.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
  await p.waitForFunction(() => typeof compose === 'function' && typeof S !== 'undefined');
  const stand = JSON.parse(fs.readFileSync(path.join(LAGEN, 'andre_tool_stand.json'), 'utf8')).init;
  await p.evaluate(init => {
    S.frames = init; SCHADE = 0; el('leer').checked = true;
    window.laad = src => new Promise((ok, nee) => { const i = img(src); if (ready(i)) return ok(i); i.addEventListener('load', () => ok(i)); i.addEventListener('error', () => nee(new Error(src))); });
    window.kruin = async src => {                 // het midden van de kruin in het lijfframe (px)
      const i = await laad(src), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(i, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H).data;
      for (let y = 0; y < H; y++){ let a = -1, e = -1; for (let q = 0; q < W; q++) if (d[(y * W + q) * 4 + 3] > 128){ if (a < 0) a = q; e = q; } if (e - a >= 12) return [(a + e) / 2, y]; }
    };
    window.bak = async (a, i, wat) => {
      const f = D.anims.find(q => q.id === a).frames[i], fr = clone(S.frames[a][i]); let F = f;
      anim = a; cf = i;
      if (wat && wat.groot){                       // het lijf groter om de voeten; de wapens houden hun maat, de hand schuift mee
        const k = wat.groot, im = await laad(f.src), c = document.createElement('canvas'); c.width = W; c.height = H;
        const x = c.getContext('2d'), ax = 260 + 120 - OX, gy = 568 + 74 - OY; x.imageSmoothingQuality = 'high';
        x.translate(ax, gy); x.scale(k, k); x.drawImage(im, -ax, -gy, W, H);
        const src = 'groot:' + a + i; IMGS[src] = await createImageBitmap(c); IMGS[src].complete = true; IMGS[src].naturalWidth = W; F = { ...f, src };
        const sx = v => (ax + (v * W - ax) * k) / W, sy = v => (gy + (v * H - gy) * k) / H, pt = q => [sx(q[0]), sy(q[1])];
        for (const id in fr.L){ const L = fr.L[id]; if (!L.on) continue;
          if (id === 'schild' || id === 'mace'){ const d = gripPt(L, id), gx = L.cx + d[0] / W, g2 = L.cy + d[1] / H; L.cx = sx(gx) - d[0] / W; L.cy = sy(g2) - d[1] / H; }
          else { L.cx = sx(L.cx); L.cy = sy(L.cy); L.w *= k; } }
        for (const v in fr.body || {}) for (const st of fr.body[v]){ st.p = st.p.map(pt); st.s *= k; }
        if (fr.bv && fr.bv.p){ fr.bv.p = fr.bv.p.map(pt); if (fr.bv.x) fr.bv.x = fr.bv.x.map(P => P && P.map(pt)); }
      }
      if (wat && wat.rug != null){                 // de wapens op de rug: de plek van idle_00, om de kruin gedraaid met de romp
        const ri = S.frames.idle[0], k0 = await kruin(D.anims.find(q => q.id === 'idle').frames[0].src), k1 = await kruin(f.src), t = -wat.rug * Math.PI / 180;
        for (const id of ['schild', 'mace']){
          const L = fr.L[id] = clone(ri.L[id]), dx = L.cx * W - k0[0], dy = L.cy * H - k0[1];
          L.cx = (k1[0] + dx * Math.cos(t) - dy * Math.sin(t)) / W; L.cy = (k1[1] + dx * Math.sin(t) + dy * Math.cos(t)) / H; L.rot -= wat.rug;
          if (fr.im) delete fr.im[id + '|basis'];
          if (fr.anc) delete fr.anc[id];
        }
        if (fr.im) delete fr.im['baard|basis'];     // de sliert zat deels achter het schild: nu heel
        if (wat.baard){ fr.L.baard.cx += wat.baard[0] / W; fr.L.baard.cy += wat.baard[1] / H; }
        if (wat.leer) fr.bv = { p: wat.leer.map(q => [(q[0] + 120 - OX) / W, (q[1] + 74 - OY) / H]), key: true };
        fr.order = ri.order;
      }
      if (!F.src.startsWith('groot:')) await laad(F.src);
      for (const id in fr.L) if (fr.L[id].on) await laad(itemImg(id, fr.L[id].angle).e.src);
      const c = document.createElement('canvas'); c.width = SW; c.height = SH; compose(c.getContext('2d', { willReadFrequently: true }), fr, F, false);
      const u = document.createElement('canvas'); u.width = 530; u.height = 605; u.getContext('2d').drawImage(c, -120, -74);
      return u.toDataURL('image/png').split(',')[1];
    };
  }, stand);
  const bak = async (a, i, wat) => Buffer.from(await p.evaluate(([a, i, w]) => bak(a, i, w), [a, i, wat]), 'base64');
  const pad2 = n => String(n).padStart(2, '0');
  if (process.argv[2] === 'controle'){
    for (const [a, i, wat] of [['renA', 0, { groot: RENA }], ['renA', 5, { groot: RENA }], ['sprA', 9], ['sprH', 4], ['idle', 0], ['ren', 3]]){
      const nieuw = (await bak(a, i, wat)).toString('base64'), oud = fs.readFileSync(path.join(ROOT, 'karakters/andre', a, a + '_' + pad2(i) + '.png')).toString('base64');
      const v = await p.evaluate(async ([A, B]) => {
        const px = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 530; c.height = 605; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, 530, 605).data; };
        const a = await px(A), b = await px(B); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i + 3] - b[i + 3]) > 24 || (a[i + 3] > 200 && Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 48)) n++; return n;
      }, [nieuw, oud]);
      console.log((v < 50 ? 'OK   ' : 'FOUT ') + a + '_' + pad2(i) + ': ' + v + ' pixels anders');
    }
  } else {
    const schrijf = (a, i, d) => { fs.mkdirSync(path.join(UIT, a), { recursive: true }); fs.writeFileSync(path.join(UIT, a, a + '_' + pad2(i) + '.png'), d); };
    for (let i = 0; i < stand.renA.length; i++) schrijf('renA', i, await bak('renA', i, { groot: RENA }));
    for (let i = 0; i < SPRV.length; i++) schrijf('sprV', i, await bak(SPRV[i].a, SPRV[i].i, { rug: SPRV[i].leun, baard: SPRV[i].baard, leer: SPRV[i].leer }));
    console.log('gebakken: renA ' + stand.renA.length + ', sprV ' + SPRV.length + ' in ' + UIT);
  }
  await b.close(); srv.close();
});
