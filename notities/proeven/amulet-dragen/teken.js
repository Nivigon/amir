// Voorbeeldcode: het amulet op Amirs borst (zie notities/amulet-dragen.md). Getest op alle frames met index.html hiernaast.
// Alles in de pixels van het frame (W x H), dus voor het spiegelen en schalen dat het spel daarna doet.
//
// d: de regel uit karakters/amir/amulet/amulet.json (frames[sleutel]); im: amulet/slang.png of amulet/schorpioen.png;
// masker: amulet/masker/<sleutel>.png als d.m, anders null (waar een arm of vuist voor het amulet langs gaat)
const AMULET_DRAAG = { verhouding: 1.48, knoop: 0.3885 };   // hoogte gedeeld door breedte; de knoop als deel van de hoogte

// waar het amulet in het frame ligt: midden, maat, hoek
function amuletVak(d, W, H){ const w = d.w * W; return { x: d.x * W, y: d.y * H, w, h: w * AMULET_DRAAG.verhouding, r: d.r * Math.PI / 180, f: !!d.f }; }

// het koord (alleen bij de stokken, d.k): twee dunne koordjes van de knoop naar het punt waar ze achter de vacht verdwijnen
function amuletKoord(g, d, W, H){
  if (!d.k) return;
  const v = amuletVak(d, W, H), l = (AMULET_DRAAG.knoop - 0.5) * v.h, u = v.w / 29;
  const K = [v.x - l * Math.sin(v.r), v.y + l * Math.cos(v.r)], P = [d.k[0] * W, d.k[1] * H];
  const lang = Math.hypot(P[0] - K[0], P[1] - K[1]); if (lang < 1.5 * u) return;
  const nx = -(P[1] - K[1]) / lang, ny = (P[0] - K[0]) / lang;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
  for (const z of [-1, 1]) for (const [kl, br] of [[[12, 11, 12], 1.25], [[50, 48, 52], 0.7]]){
    const q = g.createLinearGradient(K[0], K[1], P[0], P[1]), e = Math.max(0.5, 1 - 2.2 * u / lang), c = 'rgba(' + kl.join(',') + ',';
    q.addColorStop(0, c + '1)'); q.addColorStop(e, c + '1)'); q.addColorStop(1, c + '0)');
    g.beginPath(); g.moveTo(K[0] + z * 0.5 * u, K[1] + 0.4 * u);
    g.bezierCurveTo(K[0] + z * 1.1 * u, K[1] - lang * 0.36, P[0] + (K[0] - P[0]) * 0.4 - nx * z * 0.9 * u, P[1] + (K[1] - P[1]) * 0.4 - ny * z * 0.9 * u, P[0] + z * 0.4 * u, P[1]);
    g.strokeStyle = q; g.lineWidth = br * u; g.stroke();
  }
  g.restore();
}

// het amulet met koord en masker op een eigen doek (cv, zo groot als het frame); teken dat doek daarna op zijn laag
function amuletLaag(cv, W, H, d, im, masker){
  if (cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; }
  const g = cv.getContext('2d'), v = amuletVak(d, W, H);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  g.imageSmoothingQuality = 'high';
  amuletKoord(g, d, W, H);
  g.save(); g.translate(v.x, v.y); g.rotate(v.r); if (v.f) g.scale(-1, 1);
  g.drawImage(im, -v.w / 2, -v.h / 2, v.w, v.h); g.restore();
  if (masker){ g.globalCompositeOperation = 'destination-out'; g.drawImage(masker, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  return cv;
}
// De laag (d.l):  'v' = over het hele frame;  'a' = achter het hele frame (g.globalCompositeOperation = 'destination-over');
// 'o' = alleen Mkuki, in mkLosBeeld: na het lijf (en de pleister _gesp.png), voor de speer en _boven.png.
