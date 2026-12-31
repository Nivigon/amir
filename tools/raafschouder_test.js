// Ring of Ravens: de raaf op de schouder van de vuurspuwer (ROSA), in het testlevel Mwenge 14 en met de sandboxknop. Met de echte toetsen.
// node tools/raafschouder_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(), fouten = new Set(); let mis = 0;
  const meld = (ok, wat) => { console.log((ok ? 'ok   ' : 'MIS  ') + wat); if (!ok) mis++; };
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), K = page.keyboard;
  page.on('pageerror', e => fouten.add('fout: ' + e.message)); page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined'); await page.waitForTimeout(1500);
  const speel = async i => {
    await page.evaluate(i => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[i].click(); document.getElementById('btnplayVuur').click(); }, i);
    await page.waitForTimeout(500); await page.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); if (!running) beginPlay('normal'); });
    await page.waitForFunction(() => running && !laadWacht && vuurAan(), null, { timeout: 90000 }); await page.waitForTimeout(500);
  };
  await speel(13);
  meld(await page.evaluate(() => !!rosaImgs && Object.values(rosaImgs).every(imgReady)), 'de beelden van de raaf zijn binnen als het level begint');
  meld(await page.evaluate(() => level.name === 'Mwenge 14: Ring of Ravens' && rosaAan() && vsBash() && !vsBashKeuze()), 'Mwenge 14 start met de raaf en de basiskit');
  meld(await page.evaluate(() => { const D = rosa.data; return Object.keys(va.data.sets).filter(n => n !== 'renslag').every(n => D.sets[n] && D.sets[n].length === va.data.sets[n].b.length && D.sets[n].every(e => D.vak[e[4] ? 'v' + Math.abs(e[4]) : 'r' + e[2]])); }), 'elk beeld van elke set heeft een plek en een plaatje');
  meld(await page.evaluate(() => ROSA.open.concat(ROSA.slag, ROSA.dicht).every(n => rosa.data.vak['v' + n])), 'elk vleugelbeeld bestaat');
  await page.evaluate(() => { for (const [, o] of islotVijanden()) o.x -= 90000; });
  if (shots) await page.screenshot({ path: path.join(shots, 'staan.png') });
  meld(await page.evaluate(() => rosaVleugel(rosaPlek(vaNu.set, vaNu.f)) === 0), 'staand zijn zijn vleugels dicht');
  await K.down('ArrowUp'); await page.waitForTimeout(260);
  meld(await page.evaluate(() => !onGround && rosaVleugel(rosaPlek(vaNu.set, vaNu.f)) < 0), 'in de sprong fladdert hij'); await K.up('ArrowUp');
  await page.waitForFunction(() => onGround && rosaNu.dicht > 0.4); meld(await page.evaluate(() => rosaVleugel(rosaPlek(vaNu.set, vaNu.f)) === 0), 'na de landing gaan ze weer dicht');
  await K.press('v'); await page.waitForFunction(() => vaNu.set === 'rol' && vaNu.f > 8, null, { timeout: 5000 });
  if (shots) await page.screenshot({ path: path.join(shots, 'rol.png') });
  meld(await page.evaluate(() => rosaPlek('rol', vaNu.f)[4] !== 0), 'in de rol vliegt hij los'); await page.waitForFunction(() => !rol);
  await K.down('ArrowLeft'); await page.waitForTimeout(500); await K.up('ArrowLeft'); await page.waitForTimeout(900);
  meld(await page.evaluate(() => [rosaNu.u, rosaNu.q, rosaNu.ox, rosaNu.oy].every(n => Number.isFinite(n) && Math.abs(n) < 2)), 'na het rennen komt zijn lijf weer tot rust');
  // de jager: opvliegen, duiken op een vijand, en terug
  await page.waitForFunction(() => onGround && rosaJ.fase === 'zit'); await page.evaluate(() => { rosaJ.kraN = 0; });
  await page.waitForFunction(() => rosaJ.kraT > 0.05, null, { timeout: 4000 }).then(() => meld(true, 'op zijn schouder krast hij'), () => meld(false, 'op zijn schouder krast hij'));
  const soorten = await page.evaluate(() => { const uit = [], gehad = {}; for (const k of ['schildman_makkelijk', 'hyena1', 'reinier2', 'bandiet']) sbSpawn(k, 1, world + 3 * islotA()); for (const [k, o] of vsVijanden()){ if (gehad[k]) continue; gehad[k] = 1; const hp = o.hp; rosaJ.van = [vsLijfX(o) - 100, 300]; rosaJ.x = vsLijfX(o); rosaJ.h = 200; rosaRaak(k, o); uit.push([k, +(hp - o.hp).toFixed(2)]); } return uit; });
  meld(soorten.length > 1 && soorten.every(([, d]) => d >= 0 && d <= 0.35) && soorten.filter(([, d]) => d === 0.35).length > 2, 'zijn klap doet hooguit 0,35 bij elke soort: ' + soorten.map(q => q.join(' ')).join(', '));
  await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; level.spawns = []; invuln = 9999; invulnStil = 9999; rosaJ.duiken = 0; for (const [k, d] of [[-1, 3], [1, 3]]) sbSpawn('bandiet', k, world + k * d * islotA()); for (const o of bandieten) o.hp = o.maxHp = 9; window.__f = new Set(); window.__i = setInterval(() => __f.add(rosaJ.fase), 5); });
  await page.waitForFunction(() => rosaJ.duiken >= 1, null, { timeout: 30000 }).catch(() => {}); if (shots) await page.screenshot({ path: path.join(shots, 'duik.png') });
  meld(await page.evaluate(() => rosaJ.duiken >= 1 && bandieten.some(o => Math.abs(o.hp - 8.65) < 0.01)), 'in een gevecht duikt hij op een bandiet: 0,35 eraf');
  await page.evaluate(() => { bandieten.length = 0; });
  await page.waitForFunction(() => rosaJ.fase === 'zit', null, { timeout: 40000 }).catch(() => {});
  meld(await page.evaluate(() => { clearInterval(__i); return rosaJ.fase === 'zit' && ['op', 'cirkel', 'aanloop', 'duik', 'klap', 'klim', 'land'].every(f => __f.has(f)); }), 'na het gevecht zit hij weer op de schouder');
  // hij vliegt al op als een vijand hem ziet: elke soort uit een level (met zicht), een eind weg
  for (const k of ['hyena', 'slang', 'schorpioen', 'bandiet']){
    await page.evaluate(k => { for (const q of MPC_LIJSTEN) q.l().length = 0; rosaJaagWeg(); rosaJ.schouder = null; const A = islotA(), x = world - (k === 'slang' || k === 'schorpioen' ? 3 : 6) * A;
      const o = k === 'hyena' ? makeHyena(x, -1, { laughed: false, lachT: Infinity }) : k === 'slang' ? makeSnake('groen') : k === 'schorpioen' ? makeScorp(x, -1) : makeBandiet(x, -1);
      o.x = x; o.base = terrainH(x); if (k === 'slang') o.side = -1; zichtZet(o, null); (k === 'hyena' ? hyenas : k === 'slang' ? snakes : k === 'schorpioen' ? scorps : bandieten).push(o); }, k);
    const op = await page.waitForFunction(() => rosaJ.fase !== 'zit', null, { timeout: 6000 }).then(() => true, () => false);
    meld(op, 'hij vliegt op als dit dier of deze mens Amir ziet: ' + k);
  }
  await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; const x = world - 3 * islotA(), o = makeBandiet(x, -1); o.base = terrainH(x); zichtZet(o, { rug: true }); o.sDraai = 0; bandieten.push(o); rosaJaagWeg(); });
  await page.waitForTimeout(1500); meld(await page.evaluate(() => !bandieten[0].zWacht || rosaJ.fase === 'zit'), 'een bandiet die niets merkte laat hij met rust');
  // een laag plafond: onder dat van de kelder (446) blijft hij met zijn vleugels eronder, nog lager of in een kamer jaagt hij niet
  const onder = h => page.evaluate(async h => { bandieten.length = 0; rosaJaagWeg(); rosaJ.schouder = null; const oud = level.zwevers, A = islotA(); level.zwevers = [{ r: world + 3000, l: world - 3000, h: 700, onder: h, look: 'hout' }];
    const x = world - 3 * A, o = makeBandiet(x, -1); o.base = terrainH(x); o.vrij = true; o.zWacht = false; o.hp = o.maxHp = 9; bandieten.push(o); let top = 0, los = false;
    for (let t = performance.now(); performance.now() - t < 5000;){ await new Promise(r => requestAnimationFrame(r)); if (rosaJ.fase !== 'zit'){ los = true; if (rosaJ.fase !== 'op') top = Math.max(top, rosaJ.h / A); } }
    level.zwevers = oud; bandieten.length = 0; return { top, los }; }, h);
  { const a = await onder(446), b = await onder(420); meld(a.los && a.top < 1.65, 'onder het plafond van de kelder vliegt hij eronder: hoogste punt ' + a.top.toFixed(2) + ' Amir'); meld(!b.los, 'is er minder ruimte, dan blijft hij op de schouder'); }
  meld(await page.evaluate(() => { const k = kamerNu; kamerNu = () => ({}); try { return raafDak(world) === 0; } finally { kamerNu = k; } }), 'in een kamer met diepte is er geen ruimte om te jagen');
  await page.evaluate(() => { bandieten.length = 0; amirSterf(); }); await page.waitForTimeout(700); meld(await page.evaluate(() => dead && vaBeeld && vaBeeld._vaNaam.startsWith('vuur|neer|')), 'hij valt mee als Amir doodgaat');
  await speel(12); meld(await page.evaluate(() => !rosaAan()), 'Mwenge 13 heeft geen raaf');
  await page.evaluate(() => { startSandbox(); }); await page.waitForTimeout(1500); await page.evaluate(() => document.getElementById('sbraaf').click());
  await page.waitForFunction(() => vuurAan() && rosaAan(), null, { timeout: 60000 }).then(() => meld(true, 'de sandboxknop Raven zet hem aan'), () => meld(false, 'de sandboxknop Raven zet hem aan'));
  await page.waitForTimeout(600); if (shots) await page.screenshot({ path: path.join(shots, 'sandbox.png') });
  await page.evaluate(() => document.getElementById('sbraaf').click()); meld(await page.evaluate(() => !rosaAan()), 'en weer uit');
  meld(!fouten.size, 'geen fouten in de console ' + [...fouten].join(' | '));
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
