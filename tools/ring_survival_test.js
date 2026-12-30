// Het vinkje van de designer in Survival solo voor de Iron Ring en 30 health (beginRing, mpcBeginRing).   node tools/ring_survival_test.js [uitmap]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2];
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (i === undefined ? '' : '  ' + JSON.stringify(i))); };
if (UIT) fs.mkdirSync(UIT, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, async () => {
  const b = await chromium.launch();
  const rit = async (rol, aan) => {
    const naam = rol + (aan ? '' : ' zonder vinkje'), c = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage();
    const foto = async n => { if (UIT) await p.screenshot({ path: path.join(UIT, n + '.png') }); };
    p.on('pageerror', e => meld(false, naam + ', fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
    await p.route('**/script.google.com/**', r => r.abort());
    await p.addInitScript(r => localStorage.setItem('amir.rol', r), rol);
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof mpSoloOpen === 'function' && document.readyState === 'complete', null, { timeout: 90000 }); await p.waitForTimeout(800);
    const vink = await p.evaluate(aan => { mpSoloOpen(); mpWapenZet('speer'); mpBlokOpen = 'winkel'; mpLobbyToon();
      const l = [...document.querySelectorAll('#mplobby label.mprij')].find(q => /Iron Ring/.test(q.textContent)); if (!l) return null;
      const i = l.querySelector('input'); if (i.checked !== aan) i.click();
      [...document.querySelectorAll('#mplobby label.mprij')].find(q => /Iron Ring/.test(q.textContent)).scrollIntoView({ block: 'center' }); return pvp.inst.coop.beginRing; }, aan);
    meld(rol === 'designer' ? vink === aan : vink === null, naam + ': het vinkje in de lobby', vink); if (vink) await foto('lobby');
    if (rol === 'tester') await p.evaluate(() => { pvp.inst.coop.beginRing = true; });   // ook met een bewaard vinkje krijgt een tester niets
    await p.evaluate(() => mpStart());
    const wacht = async () => { await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 90000 }); await p.waitForTimeout(600); };
    const krijgt = rol === 'designer' && aan;
    const klap = n => p.evaluate(n => { for (let i = 0; i < n; i++){ invuln = 0; hurtPlayer(true, 1); } const e = document.getElementById('lives'); return { lives, tel: getComputedStyle(e, '::before').content, ring: ringOm('ijzer'), ooit: DSV.ooit }; }, n);
    await wacht(); let r = await klap(1);
    meld(krijgt ? r.lives === 2.1 && r.ring && r.ooit && r.tel.includes('21 / 30') : r.lives === 2 && !r.ring && r.tel === 'none', naam + ': een klap', r);
    if (krijgt){
      await p.waitForTimeout(500); await foto('spel');
      await p.evaluate(() => invUIOpen()); await p.waitForTimeout(1200); await foto('tas'); await p.evaluate(() => invUIDicht());
      r = await p.evaluate(() => { const u = []; ringAf(0); invuln = 0; hurtPlayer(true, 1); u.push(lives); ringOmdoen('ijzer'); invuln = 0; hurtPlayer(true, 1); u.push(lives, tlog.potje ? tlog.potje.effect.ijzerRing : null); return u; });
      meld(r[0] === 1.1 && r[1] === 0.2, 'ring af kost 10, weer om 9', r);
      r = await p.evaluate(() => { lives = 2.1; const C = pvp.coop; C.goud = 50; C.inWinkel = true; const q = MPC_WINKEL.find(q => q.k === 'kalebas'), u = []; mpcWinkelKoop(q); u.push(lives, C.goud); mpcUndo(); u.push(lives, C.goud); C.inWinkel = false; return u; });
      meld(r[0] === 3 && r[2] === 2.1 && r[3] === 50, 'een kalebas vult tot vol en Undo haalt precies dat eraf', r);
      await p.evaluate(() => mpCoopOpnieuw()); await p.waitForTimeout(300); await wacht(); r = await klap(1);
      meld(r.lives === 2.1 && r.ring && r.ooit, 'ook na opnieuw starten', r);
    }
    await c.close();
  };
  for (const [rol, aan] of [['designer', true], ['designer', false], ['tester', true]]) await rit(rol, aan);   // achter elkaar: naast elkaar laadt het te traag (samen zo'n twee minuten)
  console.log(mis ? mis + ' FOUT' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
