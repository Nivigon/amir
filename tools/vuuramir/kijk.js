// De eigen beelden van de vuurspuwer (VA) in het echte spel bekijken: elke actie met de echte toetsen, op een vaste klok
// (elk beeld is 1/60 s, hoe traag de computer ook is), op 1920x1080.
//   node tools/vuuramir/kijk.js <map voor de afdrukken> [actie ...] [--rechts] [--film]
// Zonder acties allemaal. --film: elk tweede beeld als jpg (map film), om er een opname van te maken.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), arg = process.argv.slice(2), shots = arg[0];
const RECHTS = arg.includes('--rechts'), FILM = arg.includes('--film'), LEVEL = +(arg.find(a => a.startsWith('--level=')) || '--level=5').slice(8), wil = arg.slice(1).filter(a => !a.startsWith('--'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  fs.mkdirSync(shots, { recursive: true }); if (FILM) fs.mkdirSync(path.join(shots, 'film'), { recursive: true });
  const browser = await chromium.launch(), fouten = new Set();
  const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  page.on('pageerror', e => fouten.add('fout: ' + e.message + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.addInitScript(() => {                 // de vaste klok: na __vast loopt het spel alleen nog op __stap
    const raf = requestAnimationFrame.bind(window), nu = performance.now.bind(performance); let rij = [], vast = false, t = 0;
    performance.now = () => vast ? t : nu();
    window.requestAnimationFrame = f => { if (vast){ rij.push(f); return rij.length; } return raf(x => { if (vast) rij.push(f); else f(x); }); };
    window.__vast = () => { t = nu(); vast = true; };
    window.__stap = n => { for (let i = 0; i < n; i++){ t += 1000 / 60; const r = rij; rij = []; for (const f of r) f(t); } };
  });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined'); await page.waitForTimeout(1500);
  await page.evaluate(i => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[i].click(); document.getElementById('btnplayVuur').click(); }, LEVEL - 1);
  await page.waitForTimeout(500); await page.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); if (!running) beginPlay('normal'); });
  await page.waitForFunction(() => running && !laadWacht && vuurAan(), null, { timeout: 180000 });
  await page.waitForTimeout(500); await page.evaluate(() => __vast()); await page.waitForTimeout(100);
  const K = page.keyboard; let film = 0; const meet = [];
  const foto = naam => page.screenshot({ path: path.join(shots, (RECHTS ? 'r_' : '') + naam + '.png') });
  const stap = async (n, naam) => { for (let i = 0; i < n; i++){
    await page.evaluate(() => __stap(1));
    meet.push(await page.evaluate(naam => [naam, vaNu.set, vaNu.f, +vaNu.t.toFixed(3), +world.toFixed(1), +ph.toFixed(1), islotVijanden().map(([, o]) => +(+o.hp).toFixed(2)).join()], naam));
    if (FILM && film++ % 2 === 0) await page.screenshot({ type: 'jpeg', quality: 88, path: path.join(shots, 'film', String(film >> 1).padStart(5, '0') + '.jpg') });
  } };
  const KANT = RECHTS ? 'ArrowRight' : 'ArrowLeft';
  const schoon = async ver => { await page.evaluate(([ver, r]) => {
    for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); level.spawns = []; world = -3000; facing = r ? 1 : -1; invuln = 99; invulnStil = 99; rolKoel = 0; lives = 5; hits = 0; const k = r ? 1 : -1;
    if (ver){ sbSpawn('bandiet', k, world + k * ver * islotA()); const o = islotVijanden()[0][1]; o.x = world + k * ver * islotA(); o.hp = o.maxHp = 9; o.rust = 99; }
  }, [ver, RECHTS]); await stap(50, 'rust'); };
  const druk = async (toets, n = 2, naam) => { await K.down(toets); await stap(n, naam); await K.up(toets); };
  const reeks = async (naam, tijden) => { let nu = 0; for (const t of tijden){ await stap(t - nu, naam); nu = t; await foto(naam + '_' + String(t).padStart(3, '0')); } };
  const A = {
    staan: async () => { await schoon(); await reeks('staan', [1, 30]); },
    slag1: async () => { await schoon(1.5); await druk('f', 2, 'slag1'); await reeks('slag1', [6, 12, 16, 19, 22, 27, 33, 42, 50, 62]); },
    slag2: async () => { await schoon(1.5); await druk('f', 2, 'slag2'); await stap(26, 'slag2'); await druk('f', 2, 'slag2'); await reeks('slag2', [8, 14, 18, 22, 26, 30, 32, 40, 54, 64]); },
    leegslag: async () => { await schoon(1.5); await page.evaluate(() => { vsLading = 0.05; }); await druk('f', 2, 'leegslag'); await reeks('leegslag', [12, 16, 19, 22, 27]); },   // terwijl zijn vuur nog laadt (Mwenge 8 en 9): een kleine vlam
    spuw: async () => { await schoon(1.8); await druk('f', 20, 'spuw'); await reeks('spuw', [2, 5, 8, 12, 18, 26, 34, 44]); },
    spuwvol: async () => { await schoon(2.6); await K.down('f'); await stap(56, 'spuwvol'); await foto('spuwvol_laden'); await K.up('f'); await reeks('spuwvol', [3, 8, 14, 20, 26, 36, 46]); },
    slok: async () => { await schoon(); await page.evaluate(() => { vsMond = 0; }); await K.down('c'); await reeks('slok', [4, 8, 12, 18, 30, 44]); await K.up('c'); await reeks('slokneer', [4, 10, 16, 22]); },
    lucht: async () => { await schoon(1.3); await K.down('ArrowUp'); await stap(14, 'lucht'); await K.up('ArrowUp'); await druk('f', 2, 'lucht'); await reeks('lucht', [1, 4, 8, 14, 20, 26, 30, 34, 38, 42, 48, 56, 66, 80]); },
    ren: async () => { await schoon(); await K.down(KANT); await reeks('ren', [3, 12, 24, 36, 48, 60]); await K.down('Shift'); await reeks('sprint', [3, 8, 14, 20, 26, 32, 62]); await K.up('Shift'); await K.up(KANT); await reeks('ren_stop', [2, 8, 20]); },
    klapren: async () => { await schoon(1.9); await druk('f', 2, 'klapren'); await stap(44, 'klapren'); await K.down(KANT); await reeks('klapren', [2, 6]); await K.up(KANT); },
    sprong: async () => { await schoon(); await K.down('ArrowUp'); await reeks('sprong', [1, 4, 7, 12, 18, 24, 30]); await K.up('ArrowUp'); await reeks('sprong_neer', [6, 12, 18, 24, 27, 30, 33, 37, 41, 46]); },
    sprongren: async () => { await schoon(); await K.down(KANT); await K.down('Shift'); await stap(20, 'sprongren'); await K.down('ArrowUp'); await reeks('sprongren', [4, 8, 14, 20, 26, 32, 38, 44, 50, 54, 58, 62]); await K.up('ArrowUp'); await K.up('Shift'); await K.up(KANT); await stap(40, 'sprongren'); },
    sprongterug: async () => { await schoon(1.3); await K.down('ArrowUp'); await reeks('sprongterug', [12]); await K.up('ArrowUp'); await druk('f', 1, 'sprongterug'); await reeks('sprongterug_f', [1, 2, 4, 40]); },
    rol: async () => { await schoon(); await druk('v', 2, 'rol'); await reeks('rol', [4, 10, 16, 22, 28, 34, 40, 46, 50, 54, 62]); },
    rolren: async () => { await schoon(); await K.down(KANT); await K.down('Shift'); await stap(20, 'rolren'); await druk('v', 2, 'rolren'); await reeks('rolren', [20, 48, 56, 70]); await K.up('Shift'); await K.up(KANT); await stap(10, 'rolren'); },
    bukken: async () => { await schoon(); await K.down('ArrowDown'); await reeks('bukken', [2, 6, 10, 14, 30, 90]); await K.up('ArrowDown'); await reeks('bukken_op', [3, 6, 9, 14]); },
    sluip: async () => { await schoon(); await K.down('ArrowDown'); await stap(24, 'sluip'); await K.down(KANT); await reeks('sluip', [2, 10, 20, 30, 40, 50, 60, 70, 160]); await K.up(KANT); await stap(20, 'sluip'); await druk('f', 2, 'sluip'); await K.up('ArrowDown'); await reeks('sluip_slag', [6, 14, 30, 60]); },
    kalm: async () => { await schoon(1.5); await reeks('kalm_vecht', [10]); await page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; }); await reeks('kalm', [140, 151, 155, 159, 163, 200, 280]); await page.evaluate(() => { sbSpawn('bandiet', -1, world - 2 * islotA()); }); await reeks('kalm_schrik', [1, 3, 5, 10]); },
    renslag: async () => { await schoon(2.6); await K.down(KANT); await K.down('Shift'); await stap(24, 'renslag'); await druk('f', 2, 'renslag'); await reeks('renslag', [2, 8, 14, 19, 24, 30, 36, 44]); await K.up('Shift'); await K.up(KANT); },
    dood: async () => { await schoon(); await page.evaluate(() => amirSterf()); await reeks('dood', [1, 8, 16, 24, 32, 40, 52, 66, 84, 100, 116, 134, 150]); await page.evaluate(() => { dead = false; neer = null; deadEl.classList.remove('on'); }); },
    sterk: async () => { await schoon(1.2); await page.evaluate(() => { vsGloed = 2; }); await druk('f', 2, 'sterk'); await reeks('sterk', [6, 14, 24, 32]); },
    fontein: async () => { await schoon(); await K.down('c'); await stap(3, 'fontein'); await druk('f', 2, 'fontein'); await reeks('fontein', [10, 28, 44]); await K.up('c'); await stap(80, 'fontein'); },
  };
  for (const naam in A) if (!wil.length || wil.includes(naam)) await A[naam]();
  fs.writeFileSync(path.join(shots, (RECHTS ? 'r_' : '') + 'meet.json'), JSON.stringify(meet));
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  await browser.close(); srv.close(); process.exit(fouten.size ? 1 : 0);
});
