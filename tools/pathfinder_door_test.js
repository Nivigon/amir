// Proefrit voor de Pathfinder (zie "de Pathfinder Spear" in notities/speer.md), in de sandbox: een echte worp op drie
// bandieten op een rij. Hij gaat door de eerste, met een rake knikker ook door de tweede (drie geraakt), zonder alleen
// door de eerste (twee geraakt). Daarna Marked Prey (de doorboorde is prooi, de volgende treffer een leven extra) en
// Open Wound (de doorboorde bloedt, een tik na WOND.tussen, een steek scheurt de rest open). En een schildbandiet houdt hem tegen.
// Lashproof: zonder slaat de zweepman de worp uit de lucht, met raakt de worp hem.
// De steek gaat door de eerste heen en raakt de tweede (niet door een schild), en slangen en schorpioenen houden de worp niet op.
// node tools/pathfinder_door_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/TUNNEL/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() === 404) fouten.add('404: ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => { sbPathfinder = true; pfStap(0); pfLaad(); });

  // drie bandieten op een rij voor Amir (links), stil, met genoeg leven; dan een vlakke worp met de Pathfinder
  const zet = () => page.evaluate(() => {
    for (const b of bandieten) b.x += 99999;
    const w = world, rij = [];
    for (const dx of [-420, -560, -700]){ const b = makeBandiet(w + dx, 1); b.state = 'idle'; b.hp = b.maxHp = 6; b.hpBalk = true; b.face = 1; bandieten.push(b); rij.push(b); }
    window._rij = rij;
  });
  const werp = () => page.evaluate(() => {
    const scale = nowScale(), V = JAV.tiles * JAV.tile * CHAR_H * scale;
    const x = world - 120;
    jav = { x, h: ph + (THR_GROUND - THR_TIP.y) * THR_S * 0.75, vx: -V, vh: 0, dir: -1, state: 'vlucht', sa: Math.PI, t: 0,
            wob: 0, sag: 0, stand: false, hit: false, blauw: 'pathfinder', x0: x, vol: false };
    javLost = 0; spearFound = false;
  });
  const geraakt = () => page.evaluate(() => window._rij.map(b => 6 - b.hp));

  // 1. met een rake knikker: door twee heen, drie geraakt
  await zet(); await page.waitForTimeout(300);
  await page.evaluate(() => { speerKansReset(); speerZakken['pathfinder.derde'] = [true]; });
  await werp(); await page.waitForTimeout(120); await schiet('door');
  await page.waitForTimeout(1200);
  let g = await geraakt();
  ok('rake knikker: alle drie geraakt', g.every(v => v >= 1), g);
  await schiet('na_drie');

  // 2. zonder: door de eerste, de tweede houdt hem op
  await zet(); await page.waitForTimeout(300);
  await page.evaluate(() => { speerZakken['pathfinder.derde'] = [false]; });
  await werp(); await page.waitForTimeout(1200);
  g = await geraakt();
  ok('niet-rake knikker: twee geraakt, de derde niet', g[0] >= 1 && g[1] >= 1 && g[2] === 0, g);

  // 3. Marked Prey: de doorboorde is prooi, de volgende treffer een leven extra en dan is het merkteken weg
  await page.evaluate(() => { sbPfMerk = true; });
  await zet(); await page.waitForTimeout(300);
  await page.evaluate(() => { speerZakken['pathfinder.derde'] = [false]; });
  await werp(); await page.waitForTimeout(700); await schiet('prooi');
  const m = await page.evaluate(() => {
    const [a, b] = window._rij, voor = a.hp, prooi = [!!a.prooi, !!b.prooi];
    a.inv = 0; hitBandiet(a);
    return { prooi, verloor: voor - a.hp, na: !!(a.prooi && a.prooi.t > PROOI.flits) };
  });
  ok('Marked Prey: de doorboorde is prooi, de laatste niet', m.prooi[0] && !m.prooi[1], m.prooi);
  ok('Marked Prey: de volgende treffer kost twee levens, dan weg', m.verloor === 2 && !m.na, m);
  await page.evaluate(() => { sbPfMerk = false; });

  // 4. Open Wound: de doorboorde bloedt, een tik na WOND.tussen, en een steek scheurt de rest open
  await page.evaluate(() => { sbPfWond = true; });
  await zet(); await page.waitForTimeout(300);
  await page.evaluate(() => { speerZakken['pathfinder.derde'] = [false]; });
  await werp(); await page.waitForTimeout(300);
  const w0 = await page.evaluate(() => { const a = window._rij[0]; return { wond: !!a.bloedt, hp: a.hp, laatste: !!window._rij[1].bloedt }; });
  ok('Open Wound: de doorboorde bloedt, de laatste niet', w0.wond && !w0.laatste, w0);
  await page.waitForTimeout(1600); await schiet('wond');
  const w1 = await page.evaluate(() => { const a = window._rij[0]; return { hp: a.hp, n: a.bloedt && a.bloedt.n }; });
  ok('Open Wound: na ' + 1.5 + ' s een tik', w1.hp === w0.hp - 1 && w1.n === 1, { w0, w1 });
  const w2 = await page.evaluate(() => { const a = window._rij[0], voor = a.hp; a.inv = 0; worpTref = false; hitBandiet(a); return { verloor: voor - a.hp, n: a.bloedt ? a.bloedt.n : 0 }; });
  ok('Open Wound: een steek scheurt de wond open (een treffer plus de tik die over was)', w2.verloor === 2 && w2.n === 0, w2);
  await page.evaluate(() => { sbPfWond = false; });

  // 5. een schildbandiet met schild houdt hem tegen
  const sch = await page.evaluate(() => typeof makeSchildman === 'function');
  if (sch){
    await page.evaluate(() => {
      for (const b of bandieten) b.x += 99999;
      const w = world, s = makeSchildman(w - 420, 1); schildmannen.push(s);
      const b = makeBandiet(w - 640, 1); b.state = 'idle'; b.hp = b.maxHp = 6; bandieten.push(b);
      window._sch = s; window._achter = b;
    });
    await page.waitForTimeout(300);
    await werp(); await page.waitForTimeout(1200);
    const r = await page.evaluate(() => ({ achter: 6 - window._achter.hp, door: !!(jav && jav.pfDoor && jav.pfDoor.geraakt.length) }));
    ok('schild: hij gaat niet door, de bandiet erachter blijft heel', r.achter === 0 && !r.door, r);
  } else console.log('--   geen makeSchildman: schildtest overgeslagen');

  // 6. Lashproof: de zweepman slaat de Pathfinder uit de lucht, behalve met Lashproof
  const zweep = async (aan) => {
    await page.evaluate(aan => {
      sbPfZweep = aan;
      for (const b of bandieten) b.x += 99999; for (const s of schildmannen) s.x += 99999; for (const z of zweepmannen) z.x += 99999;
      const z = makeZweepman(world - 760, -1, false); z.base = 0; zweepmannen.push(z); window._z = z;
    }, aan);
    await page.waitForFunction(() => zwmData, null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const voor = await page.evaluate(() => {
      window._z.face = 1; window._z.zWacht = false; window._neer = 0;
      if (!window._neerOrig){ window._neerOrig = zwmSpeerNeer; zwmSpeerNeer = function(){ window._neer++; return window._neerOrig.apply(this, arguments); }; }
      return window._z.hp;
    });
    await werp();
    await page.waitForTimeout(1400);
    return page.evaluate(voor => ({ geraakt: voor - window._z.hp, neer: window._neer }), voor);
  };
  const z0 = await zweep(false);
  ok('zonder Lashproof: de zweepman slaat hem uit de lucht', z0.geraakt === 0 && z0.neer === 1, z0);
  const z1 = await zweep(true); await schiet('lashproof');
  ok('met Lashproof: de worp raakt de zweepman', z1.geraakt >= 1 && z1.neer === 0, z1);
  // en met Open Wound erbij: hij heeft zijn eigen bloed (s.wond, zwmBloedRaak), dat mag de bloedklok (s.bloedt) niet raken
  await page.evaluate(() => { sbPfWond = true; });
  const z2 = await zweep(true);
  await page.waitForTimeout(3000);
  const z3 = await page.evaluate(() => ({ eraf: window._z.maxHp - window._z.hp, bloedt: !!window._z.bloedt }));
  ok('Open Wound op de zweepman: na de worp twee tikken, dan klaar', z2.geraakt >= 1 && z3.eraf >= z2.geraakt + 1 && !z3.bloedt, { z2, z3 });
  await page.evaluate(() => { sbPfWond = false; });
  await page.evaluate(() => { sbPfZweep = false; });

  // 7. de steek gaat door de eerste heen en raakt wie erachter staat; de worp gaat door slangen en schorpioenen
  const ruim = () => page.evaluate(() => { for (const l of [bandieten, schildmannen, zweepmannen, snakes, scorps]) for (const b of l) b.x += 99999;
    jav = null; jav2 = null; javLost = 0; spearFound = true; spear = true; spearX = null; });
  const steek = async (o) => {
    await ruim();
    await page.evaluate(o => {
      sbPathfinder = o.soort === 'pathfinder'; speerBlauw = o.soort === 'pathfinder' ? 'pathfinder' : false; pfStap(0);
      facing = -1; shoveDoel = () => null; fcOpenDoel = () => null;
      const w = world, k = nowScale(), rij = [];   // dx in maten van Amir (251 is een Amir)
      for (const d of o.dx){ const dx = d * k; const s = o.schild && !rij.length ? makeSchildman(w + dx, 1) : makeBandiet(w + dx, 1); s.state = 'idle'; if (!o.schild || rij.length){ s.hp = s.maxHp = 6; s.hpBalk = true; bandieten.push(s); } else schildmannen.push(s); s.face = 1; rij.push(s); }
      window._rij = rij;
      window._vast = rij.map(s => s.x); window._px = playerX();
      window._pin = setInterval(() => rij.forEach((s, i) => { if (s.state !== 'dood') s.x = window._vast[i] + playerX() - window._px; }), 4);   // ze staan stil: hier telt alleen het bereik
      atkCooldown = 0; atkFrame = -1;
      startAttack();
    }, o);
    await page.waitForTimeout(260); await schiet('steek_' + o.soort); await page.waitForTimeout(440);
    return page.evaluate(() => { clearInterval(window._pin); return window._rij.map(b => 6 - b.hp); });
  };
  const afst = await page.evaluate(() => BAN_SCHEID * banScale() / nowScale());   // zo ver staan twee bandieten uit elkaar
  ok('(afstand tussen twee bandieten, in Amir)', true, +(afst / 251).toFixed(2));
  const s1 = await steek({ soort: 'pathfinder', dx: [-250, -250 - afst, -250 - 2 * afst] });
  ok('steek: de eerste en de tweede geraakt, elk een keer, de derde niet', s1[0] === 1 && s1[1] === 1 && s1[2] === 0, s1);
  const s2 = await steek({ soort: 'gewoon', dx: [-250, -250 - afst] });
  ok('steek met een gewone speer: alleen een', s2[0] + s2[1] === 1, s2);
  const s3 = await steek({ soort: 'pathfinder', dx: [-250, -250 - afst], schild: true });
  ok('steek op een schild: niet door', s3[1] === 0, s3);
  await steek({ soort: 'pathfinder', dx: [] });
  const klein = await (async () => {
    await ruim();
    await page.evaluate(() => { sbPathfinder = true; speerZakken['pathfinder.derde'] = [false];
      const w = world, a = makeSnake('groen'); a.x = w - 380; a.side = -1; a.base = 0; snakes.push(a);
      const c = makeScorp(w - 480, -1); c.base = 0; scorps.push(c);
      window._rij = [-620, -760, -900].map(dx => { const b = makeBandiet(w + dx, 1); b.state = 'idle'; b.hp = b.maxHp = 6; b.hpBalk = true; bandieten.push(b); return b; });
      window._kl = [a, c]; });
    await page.waitForTimeout(100);
    await page.evaluate(() => { const V = JAV.tiles * JAV.tile * CHAR_H * nowScale(), x = world - 120;
      jav = { x, h: 45, vx: -V, vh: 160, dir: -1, state: 'vlucht', sa: Math.PI, t: 0, wob: 0, sag: 0, stand: false, hit: false, blauw: 'pathfinder', x0: x, vol: false }; spearFound = false; });
    await page.waitForTimeout(1200);
    return page.evaluate(() => ({ klein: window._kl.map(s => s.state), rij: window._rij.map(b => 6 - b.hp) }));
  })();
  ok('worp: door slang en schorpioen heen, en daarna nog twee bandieten', klein.klein.every(s => s === 'dying' || s === 'gone' || s === 'dood') && klein.rij[0] >= 1 && klein.rij[1] >= 1 && klein.rij[2] === 0, klein);

  for (const f of fouten) console.log(f);
  console.log(fout || fouten.size ? 'NIET alles OK' : 'alles OK');
  await browser.close(); srv.close(); process.exit(fout || fouten.size ? 1 : 0);
});
