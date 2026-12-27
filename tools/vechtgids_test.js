// De gids How to fight (VECHTGIDS): de popup en het kaartje van elke stam in de lobby, elk filmpje speelt, de toetsen, sluiten bij de start,
// samen met anderen, Nederlands, en of alles past op een klein en een groot scherm.
//   node tools/vechtgids_test.js [uitmap]   (standaard /tmp/vechtgids)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), D = (process.argv[2] || '/tmp/vechtgids') + '/'; fs.mkdirSync(D, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0);
let mis = 0; const meld = (o, t) => { console.log((o ? 'OK   ' : 'FOUT ') + t); if (!o) mis++; };
(async () => {
  const b = await chromium.launch();
  const nieuw = async (width, height, ls = {}) => {
    const p = await (await b.newContext({ viewport: { width, height } })).newPage(); p.fout = []; p.film = [];
    p.on('pageerror', e => p.fout.push(e.message)); p.on('response', r => { if (r.status() === 404) p.fout.push('404 ' + r.url()); });
    p.on('request', r => { if (r.url().includes('/design/vechtgids/')) p.film.push(path.basename(r.url())); });
    await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
    await p.addInitScript(o => { for (const k in o) if (localStorage.getItem(k) == null) localStorage.setItem(k, o[k]); }, { 'amir.tester': 'proef', 'amir.rol': 'tester', ...ls });
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof vgOpen === 'function' && typeof mpSoloOpen === 'function'); await p.waitForTimeout(1000);
    await p.evaluate(() => { mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; }); }); await p.waitForTimeout(400); return p;
  };
  const speelt = p => p.waitForFunction(() => { const v = document.querySelector('#vechtgids video'); return v && v.videoWidth === 1280 && v.currentTime > 0.05; }, null, { timeout: 15000 }).then(() => true, () => false);
  const past = p => p.evaluate(() => { const d = document.querySelector('#vechtgids .gdoos').getBoundingClientRect(), t = document.querySelector('#vechtgids .gtekst').getBoundingClientRect(), v = document.querySelector('#vechtgids .gbeeld').getBoundingClientRect();
    return d.top >= 0 && d.bottom <= innerHeight && d.left >= 0 && d.right <= innerWidth && t.bottom <= d.bottom + 1 && t.top >= v.bottom - 1 && Math.abs(v.width / v.height - 16 / 9) < 0.02; });
  const binnen = p => p.evaluate(() => { const r = document.getElementById('mpamir').getBoundingClientRect(), k = document.getElementById('vgkaart').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && k.left >= r.left && k.right <= r.right && k.height > 20; });
  const vol = async () => {
    const p = await nieuw(1366, 768);
    for (const [id, map, naam] of [['stok', 'sticks', 'Bhubesi'], ['speer', 'spear', 'Mkuki']]){
      await p.click('#mpwp' + id); await p.mouse.move(5, 5); await p.waitForFunction(() => document.querySelector('#vgkaart video').currentTime > 0.1, null, { timeout: 15000 });
      meld(await p.evaluate(([m, n]) => { const k = document.getElementById('vgkaart'); return k.disabled && k.querySelector('video').src.endsWith(m + '/card.webm') && k.querySelector('b').textContent === n; }, [map, naam]) && await binnen(p), naam + ': zijn filmpje speelt, en het kaartje opent nog niets'); }
    p.film.length = 0;
    for (const [id, titel] of [['speer', 'Mkuki, the spear tribe'], ['stok', 'Bhubesi, the induku stick tribe'], ['vuur', 'Mwenge, the torch tribe']]){
      await p.hover('#mpwp' + id); await p.waitForFunction(() => { const v = document.querySelector('#stampop video'); return v.currentTime > 0.1 && v.videoWidth === 528; }, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
      meld(await p.evaluate(t => { const e = document.getElementById('stampop'), r = e.getBoundingClientRect(); return e.classList.contains('on') && e.querySelector('b').textContent === t && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; }, titel), 'popup ' + titel); await p.screenshot({ path: D + 'popup_' + id + '.png' }); }
    await p.mouse.move(5, 5); await p.waitForTimeout(300); meld(await p.evaluate(() => { const e = document.getElementById('stampop'); return !e.classList.contains('on') && e.querySelector('video').paused && pvp.wapen[0] === 'speer'; }), 'muis weg: popup dicht, en hij koos niets');
    await p.click('#mpwpvuur'); await p.waitForFunction(() => document.querySelector('#vgkaart video').currentTime > 0.1, null, { timeout: 15000 });
    await p.mouse.move(5, 5); meld(await binnen(p) && [...new Set(p.film)].join() === 'card.webm', 'Mwenge: het kaartje speelt, en alleen kaartjes zijn geladen'); await p.waitForTimeout(1500); await p.screenshot({ path: D + 'lobby.png' });
    await p.click('#vgkaart'); const n = await p.evaluate(() => VECHTGIDS.vuur.zetten.length);
    for (let i = 0; i < n; i++){ const s = await speelt(p), q = await p.evaluate(() => [vg.nr, document.querySelector('#vechtgids h2').textContent]); if (!s || q[0] !== i) meld(false, 'filmpje ' + i + ' ' + q);
      if (i === 5) await p.screenshot({ path: D + 'gids.png' }); if (i < n - 1) await p.keyboard.press('ArrowDown'); }
    meld(true, n + ' filmpjes doorlopen met de pijl'); meld(await past(p), 'past op 1366x768');
    await p.keyboard.press('ArrowDown'); meld(await p.evaluate(() => vg.nr === 0), 'na de laatste weer de eerste');
    await p.click('.gzet:nth-of-type(4)'); meld(await p.evaluate(() => vg.nr === 3) && await speelt(p), 'klikken kiest'); await p.screenshot({ path: D + 'gids2.png' });
    meld(await p.evaluate(() => document.querySelector('#vgkaart video').paused), 'het kaartje staat stil onder de gids');
    await p.keyboard.press('Escape'); meld(await p.evaluate(() => !vg.open && !startEl.inert && pvp && pvp.fase === 'lobby' && document.activeElement.id === 'vgkaart'), 'Esc: terug in de lobby');
    await p.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'ep'; })); await p.waitForTimeout(200); meld(await p.isVisible('#vgkaart'), 'ook in Co-op Episode');
    await p.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; })); await p.click('#vgkaart'); await p.evaluate(() => mpStart()); await p.waitForTimeout(1500);
    meld(await p.evaluate(() => !vg.open && !startEl.inert && document.querySelector('#vgkaart video').paused), 'de start sluit de gids en stopt het kaartje'); meld(!p.fout.length, 'geen fouten ' + p.fout.join(' | '));
  };
  const samen = async () => {
    const p = await nieuw(1366, 768); await p.click('#mpwpvuur');
    await p.evaluate(() => { pvp.solo = false; pvp.spelers = [0, 1, 2]; pvp.naam[1] = 'Kofi'; pvp.broek[1] = 'mk3'; pvp.broek[2] = 'mk1'; pvp.klaarVan = { 1: true }; pvp.wapen[1] = pvp.wapen[2] = 'speer'; mpLobbyToon(); mpWapenToon(); mpKnoppen(); });
    await p.waitForTimeout(2000); await p.hover('#mpwpstok'); await p.waitForTimeout(700); await p.screenshot({ path: D + 'samen.png' }); await p.mouse.move(5, 5); meld(await binnen(p), 'met drie spelers past het kaartje op 1366x768');
    await p.setViewportSize({ width: 1280, height: 640 }); await p.waitForTimeout(300); await p.screenshot({ path: D + 'samen_klein.png' }); meld(await binnen(p), 'en op 1280x640');
    for (const [b0, h] of [[1366, 768], [1280, 720], [1280, 640]]){ await p.setViewportSize({ width: b0, height: h }); await p.click('#mpwpspeer'); await p.hover('#mpwpvuur'); await p.waitForTimeout(500); await p.screenshot({ path: D + 'mkuki_' + h + '.png' });
      meld(await p.evaluate(() => ['mpamir', 'stampop'].every(i => { const r = document.getElementById(i).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })), 'Mkuki samen, met de popup, op ' + b0 + 'x' + h); }
    await p.click('#mpwpvuur');
    await p.click('#vgkaart'); meld(await speelt(p) && await past(p), 'de gids op 1280x640'); await p.screenshot({ path: D + 'gids_klein.png' }); meld(!p.fout.length, 'geen fouten ' + p.fout.join(' | '));
  };
  const nl = async () => {
    const p = await nieuw(1920, 1080, { 'amir.taal': 'nl' }); await p.click('#mpwpvuur'); await p.waitForTimeout(500);
    meld(await p.evaluate(() => /Zo vecht je/.test(document.getElementById('vgkaart').textContent) && /aanvallen/.test(document.getElementById('vgkaart').textContent)), 'Nederlands: het kaartje');
    await p.click('#vgkaart'); await p.keyboard.press('ArrowUp'); meld(await speelt(p) && await past(p) && await p.evaluate(() => /sneller/.test(document.querySelector('#vechtgids .gtekst p').textContent)), 'Nederlands en 1920x1080'); await p.screenshot({ path: D + 'gids_groot.png' });
    meld(!p.fout.length, 'geen fouten ' + p.fout.join(' | '));
  };
  await Promise.all([vol(), samen(), nl()].map(q => q.catch(e => meld(false, e.message.split('\n')[0]))));
  await b.close(); process.exit(mis ? 1 : 0);
})();
