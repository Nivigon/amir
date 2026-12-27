// De gids How to fight (VECHTGIDS): de popup en het kaartje van elke stam in de lobby, de core kit (het hele filmpje, elke ability, de namen in
// beeld), de verdieping (elke kaart, groot), de toetsen, sluiten bij de start, de filmpjes van de upgrades in de winkel, samen met anderen, Nederlands, of alles past op een klein en een groot scherm,
// en de pijl naar het kaartje (VG_PIJL) met een nagebootste Sheet.
//   node tools/vechtgids_test.js [uitmap] [--deel vol|stammen|samen|nl|winkel|pijl]   (standaard /tmp/vechtgids)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), D = (process.argv.slice(2).find(a => !a.startsWith('--')) || '/tmp/vechtgids') + '/'; fs.mkdirSync(D, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0);
let mis = 0; const meld = (o, t) => { console.log((o ? 'OK   ' : 'FOUT ') + t); if (!o) mis++; };
(async () => {
  const b = await chromium.launch();
  const nieuw = async (width, height, ls = {}, sheet = null) => {
    const p = await (await b.newContext({ viewport: { width, height } })).newPage(); p.fout = []; p.film = [];
    p.on('console', m => { if (m.text().startsWith('past niet')) console.log(m.text()); }); p.on('pageerror', e => p.fout.push(e.message)); p.on('response', r => { if (r.status() === 404) p.fout.push('404 ' + r.url()); });
    p.on('request', r => { if (r.url().includes('/design/vechtgids/')) p.film.push(path.basename(r.url())); });
    await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
    if (sheet) await p.route('**/script.google.com/**', r => r.fulfill({ json: sheet.vraag(r.request()) }));
    await p.addInitScript(o => { for (const k in o) if (localStorage.getItem(k) == null) localStorage.setItem(k, o[k]); }, { 'amir.tester': 'proef', 'amir.rol': 'tester', ...ls });
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof vgOpen === 'function' && typeof mpSoloOpen === 'function'); await p.waitForTimeout(1000);
    await p.evaluate(() => { mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; }); }); await p.waitForTimeout(400); return p;
  };
  const speelt = p => p.waitForFunction(() => { const v = document.querySelector('#vechtgids video'); return v && v.videoWidth === 1280 && v.currentTime > 0.05; }, null, { timeout: 15000 }).then(() => true, () => false);
  // alles binnen de doos, en geen tekst die over de rand van zijn kaart loopt
  const past = p => p.evaluate(() => { const q = s => [...document.querySelectorAll('#vechtgids ' + s)], d = q('.gdoos')[0].getBoundingClientRect();
    const buiten = q('.gdoos *').filter(e => { const r = e.getBoundingClientRect(); return !e.closest('.gbeeld') && r.width && (r.bottom > d.bottom + 1 || r.right > d.right + 1 || r.top < d.top - 1); }), over = q('.gzet, .gkaart, .gstam, .gin').filter(e => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2);
    const goed = d.top >= 0 && d.bottom <= innerHeight && d.left >= 0 && d.right <= innerWidth && !buiten.length && !over.length; if (!goed) console.log('past niet: ' + buiten.concat(over).map(e => e.className + ' ' + e.textContent.slice(0, 40)).join(' | ')); return goed; });
  const binnen = p => p.evaluate(() => { const r = document.getElementById('mpamir').getBoundingClientRect(), k = document.getElementById('vgkaart').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && k.left >= r.left && k.right <= r.right && k.height > 20; });
  const vol = async () => {
    const p = await nieuw(1366, 768);
    for (const [id, map, naam] of [['stok', 'sticks', 'Bhubesi'], ['speer', 'spear', 'Mkuki']]){
      await p.click('#mpwp' + id); await p.mouse.move(5, 5); await p.waitForFunction(() => document.querySelector('#vgkaart video').currentTime > 0.1, null, { timeout: 15000 });
      meld(await p.evaluate(([m, n]) => { const k = document.getElementById('vgkaart'); return !k.disabled && k.querySelector('video').src.endsWith(m + '/card.webm') && k.querySelector('b').textContent === 'How to fight'; }, [map, naam]) && await binnen(p), naam + ': zijn filmpje speelt, en het kaartje opent de gids'); }
    p.film.length = 0;
    for (const [id, titel] of [['speer', 'Mkuki, the spear tribe'], ['stok', 'Bhubesi, the induku stick tribe'], ['vuur', 'Mwenge, the torch tribe']]){
      await p.hover('#mpwp' + id); await p.waitForFunction(() => { const v = document.querySelector('#stampop video'); return v.currentTime > 0.1 && v.videoWidth === 528; }, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
      meld(await p.evaluate(t => { const e = document.getElementById('stampop'), r = e.getBoundingClientRect(); return e.classList.contains('on') && e.querySelector('b').textContent === t && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; }, titel), 'popup ' + titel); await p.screenshot({ path: D + 'popup_' + id + '.png' }); }
    await p.mouse.move(5, 5); await p.waitForTimeout(300); meld(await p.evaluate(() => { const e = document.getElementById('stampop'); return !e.classList.contains('on') && e.querySelector('video').paused && pvp.wapen[0] === 'speer'; }), 'muis weg: popup dicht, en hij koos niets');
    await p.click('#mpwpvuur'); await p.waitForFunction(() => document.querySelector('#vgkaart video').currentTime > 0.1, null, { timeout: 15000 });
    await p.mouse.move(5, 5); meld(await binnen(p) && [...new Set(p.film)].join() === 'card.webm', 'Mwenge: het kaartje speelt, en alleen kaartjes zijn geladen'); await p.waitForTimeout(1500); await p.screenshot({ path: D + 'lobby.png' });
    await p.click('#vgkaart'); meld(await speelt(p) && await past(p) && await p.evaluate(() => vg.nr === -1 && document.querySelector('#vechtgids video').src.endsWith('/kern.webm') && document.querySelector('.gheel').matches('.weg')), 'de core kit: het hele filmpje, past op 1366x768'); await p.screenshot({ path: D + 'gids.png' });
    const stand = () => p.evaluate(() => [vg.nr, document.querySelector('#vechtgids .gnaam').textContent, [...document.querySelectorAll('.gzet')].findIndex(b => b.matches('.on'))].join());
    const naar = s => p.evaluate(s => new Promise(k => { const v = document.querySelector('#vechtgids video'); v.pause(); v.onseeked = () => { v.ontimeupdate(); k(); }; v.currentTime = s; }), s);
    const zien = []; for (const s of [2, 5, 7.5, 9, 11, 12.6, 15]){ await naar(s); zien.push(await stand()); }
    meld(zien.join(' ') === '-1,Fire leap,0 -1,Small fire,1 -1,Shoulder slam,2 -1,Tap,3 -1,Slam,3 -1,Fire roll,-1 -1,Drink,4', 'de namen en de kaarten lopen mee: ' + zien.join(' '));
    for (let i = 0; i < 5; i++){ await p.click('.gzet:nth-of-type(' + (i + 1) + ')'); if (!await speelt(p) || +(await stand()).split(',')[0] !== i || +(await stand()).split(',')[2] !== i) meld(false, 'ability ' + i + ' ' + await stand()); }
    meld(true, 'vijf abilities, elk met zijn eigen filmpje'); await p.click('.gheel'); meld((await stand()).startsWith('-1'), 'Full core kit gaat terug');
    await p.click('.gzet:nth-of-type(2)'); await speelt(p); await p.evaluate(() => { const v = document.querySelector('#vechtgids video'); v.currentTime = v.duration - 0.1; }); await p.waitForFunction(() => document.querySelector('#vechtgids .gnaam').textContent === 'Big fire', null, { timeout: 8000 });
    meld(await speelt(p) && await p.evaluate(() => document.querySelector('#vechtgids video').src.endsWith('/big_fire.webm')), 'Fire breath: na Small fire komt Big fire'); await p.screenshot({ path: D + 'gids2.png' });
    await p.click('.gzet:nth-of-type(2)'); meld((await stand()).startsWith('-1'), 'nog een klik op de kaart gaat ook terug'); await p.keyboard.press('ArrowRight'); meld((await stand()).startsWith('0'), 'de pijl kiest de eerste ability');
    await p.click('.gdoor'); const n = await p.evaluate(() => VECHTGIDS.vuur.diep.length); meld(n === 6 && await past(p), 'de verdieping past');
    for (let i = 0; i < n; i++){ await p.hover('.gkaart:nth-of-type(' + (i + 1) + ')'); if (!await speelt(p) || await p.evaluate(() => vg.nr) !== i || await p.evaluate(() => document.querySelectorAll('#vechtgids video').length) !== 1) meld(false, 'kaart ' + i); if (i === 1) await p.screenshot({ path: D + 'diep.png' }); }
    meld(await p.evaluate(() => [...document.querySelectorAll('.gkaart img')].every(i => i.naturalWidth)), n + ' kaarten: het filmpje speelt onder de muis, met een plaatje als hij stilstaat');
    await p.click('.gkaart:nth-of-type(2)'); meld(await speelt(p) && await past(p) && await p.evaluate(() => vg.groot && document.querySelector('#vechtgids h2').textContent === 'Fire lane'), 'een klik maakt hem groot'); await p.screenshot({ path: D + 'groot.png' });
    await p.keyboard.press('ArrowRight'); meld(await p.evaluate(() => vg.groot && vg.nr === 2), 'de pijl gaat groot verder'); await p.click('.gdoor'); meld(await p.evaluate(() => !vg.groot && vg.scherm === 'diep'), 'terug naar de kaarten'); await p.click('.gdoor'); meld(await p.evaluate(() => vg.scherm === 'core' && vg.nr === -1), 'terug naar de core kit');
    meld(await p.evaluate(() => document.querySelector('#vgkaart video').paused), 'het kaartje staat stil onder de gids');
    await p.keyboard.press('Escape'); meld(await p.evaluate(() => !vg.open && !startEl.inert && pvp && pvp.fase === 'lobby' && document.activeElement.id === 'vgkaart'), 'Esc: terug in de lobby');
    await p.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'ep'; })); await p.waitForTimeout(200); meld(await p.isVisible('#vgkaart'), 'ook in Co-op Episode');
    await p.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; })); await p.click('#vgkaart'); await p.evaluate(() => mpStart()); await p.waitForTimeout(1500);
    meld(await p.evaluate(() => !vg.open && !startEl.inert && document.querySelector('#vgkaart video').paused), 'de start sluit de gids en stopt het kaartje'); meld(!p.fout.length, 'geen fouten ' + p.fout.join(' | '));
  };
  // Mkuki en Bhubesi: het hele filmpje met de namen op tijd, elke ability, de verdieping, in het Engels en het Nederlands, ook op 1280x640
  const stammen = async () => {
    await Promise.all(['en', 'nl'].map(async taal => { const p = await nieuw(1366, 768, { 'amir.taal': taal });
      for (const [w, map, tijden, eis] of [['speer', 'spear', [2, 6, 8, 10, 12, 13.8], 'Stab and shove,0 Throw,1 Blinding Sweep,3 Full Circle,4 Low sweep,2 ,-1'], ['stok', 'sticks', [1, 2.3, 4, 5.4, 7, 9], 'Two strikes,0 Block,1 The counter,2 ,-1 Ground slam,4 ,-1']]){
        await p.click('#mpwp' + w); await p.click('#vgkaart'); const uit = map + '_' + taal; await p.waitForFunction(() => [...document.querySelectorAll('#vechtgids img')].every(i => i.naturalWidth), null, { timeout: 15000 }).catch(() => {});
        meld(await speelt(p) && await past(p) && await p.evaluate(m => vg.nr === -1 && document.querySelector('#vechtgids video').src.endsWith(m + '/kit.webm') && document.querySelectorAll('.gtab').length === 3 && [...document.querySelectorAll('#vechtgids img')].every(i => i.naturalWidth), map), uit + ': de core kit past, met drie tabs');
        const zien = []; for (const t of tijden) zien.push(await p.evaluate(t => new Promise(k => { const v = document.querySelector('#vechtgids video'); v.pause(); v.onseeked = () => { v.ontimeupdate(); k(document.querySelector('.gnaam').textContent + ',' + [...document.querySelectorAll('.gzet')].findIndex(b => b.matches('.on'))); }; v.currentTime = t; }), t));
        meld(zien.join(' ') === eis, uit + ': de namen op tijd: ' + zien.join(' ')); await p.evaluate(t => new Promise(k => { const v = document.querySelector('#vechtgids video'); v.onseeked = () => { v.ontimeupdate(); k(); }; v.currentTime = t; }), tijden[3]); await p.screenshot({ path: D + uit + '.png' });
        for (let i = 0; i < 5; i++){ await p.click('.gzet:nth-of-type(' + (i + 1) + ')'); if (!await speelt(p) || await p.evaluate(() => vg.nr) !== i) meld(false, uit + ' ability ' + i); }
        await p.click('.gzet:nth-of-type(5)'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowRight'); meld(await p.evaluate(() => vg.nr === -1), uit + ': vijf abilities, en de pijlen gaan rond');
        const n = await p.evaluate(w => VECHTGIDS[w].diep.length, w); meld(await p.locator('#vechtgids .gdoor').count() === (n ? 1 : 0), uit + ': ' + n + ' filmpjes in de verdieping, de knop klopt');
        if (n){ await p.click('.gdoor'); meld(await past(p), uit + ': de verdieping past'); for (let i = 0; i < n; i++){ await p.hover('.gkaart:nth-of-type(' + (i + 1) + ')'); if (!await speelt(p) || await p.evaluate(() => vg.nr) !== i) meld(false, uit + ' kaart ' + i); }
          meld(await p.evaluate(() => [...document.querySelectorAll('.gkaart img')].every(i => i.naturalWidth)), uit + ': elke kaart heeft een plaatje'); await p.screenshot({ path: D + uit + '_diep.png' }); await p.click('.gkaart:nth-of-type(1)'); meld(await speelt(p) && await past(p), uit + ': groot'); }
        await p.click('.gtab:nth-of-type(1)'); await p.setViewportSize({ width: 1280, height: 640 }); await p.evaluate(w => vgOpen(w, 'core'), w); meld(await past(p), uit + ': past op 1280x640'); await p.setViewportSize({ width: 1366, height: 768 }); await p.keyboard.press('Escape'); }
      meld(!p.fout.length, taal + ': geen fouten ' + p.fout.join(' | ')); }));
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
    meld(await p.evaluate(() => /Zo vecht je/.test(document.getElementById('vgkaart').textContent) && /6 filmpjes/.test(document.getElementById('vgkaart').textContent)), 'Nederlands: het kaartje');
    await p.click('#vgkaart'); meld(await speelt(p) && await past(p) && await p.evaluate(() => /Adem. Brand. Breek/.test(document.querySelector('#vechtgids').textContent)), 'Nederlands en 1920x1080'); await p.screenshot({ path: D + 'gids_groot.png' }); await p.click('.gdoor'); meld(await past(p), 'de verdieping in het Nederlands');
    meld(!p.fout.length, 'geen fouten ' + p.fout.join(' | '));
  };
  const winkel = async () => {
    const p = await nieuw(1366, 768); await p.click('#mpwpvuur'); await p.evaluate(() => mpStart()); await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan(), null, { timeout: 90000 });
    await p.evaluate(() => { for (const l of MPC_LIJSTEN) l.l().length = 0; pvp.coop.goud = 160; mpcWinkelIn(false); }); await p.waitForFunction(() => pvp.coop.inWinkel && winkelKlaar(), null, { timeout: 60000 }); await p.waitForTimeout(3000);
    await p.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 40; onGround = true; jump = null; winkelUIOpen(); }); await p.waitForFunction(() => wkkAan(), null, { timeout: 30000 }); await p.waitForTimeout(1000);
    meld(await p.evaluate(() => wkkCats().some((c, i) => { const j = wkkLijst(c.k).findIndex(e => e.q.k === 'stoot'); if (j < 0) return false; wkkKies(i, j); return wkkKeus().q.k === 'stoot'; })), 'winkel: Shoulder slam gevonden');
    await p.evaluate(() => wkkKies(null, null, MPC_WINKEL.find(q => q.k === 'stootsterk'))); await p.waitForTimeout(500); await p.hover('#wkkups .aan'); await p.waitForTimeout(300);
    meld(await p.evaluate(() => !WKK_FILM.aan && !document.querySelector('#wkktip video') && !document.getElementById('wkktip').matches('.weg')), 'winkel: de filmpjes staan uit, de gewone uitleg onder de muis blijft'); await p.screenshot({ path: D + 'winkel_uit.png' });
    await p.mouse.move(5, 5); await p.evaluate(() => { WKK_FILM.aan = true; });   // en aangezet werken ze nog
    for (const [k, films] of [['stootsterk', 'strong'], ['stootbeide', 'shoulder,shoulder'], ['stootvaart', 'momentum']]){
      await p.evaluate(k => wkkKies(null, null, MPC_WINKEL.find(q => q.k === k)), k); await p.waitForFunction(() => { const v = document.querySelectorAll('#wkktip video'); return v.length && [...v].every(q => q.currentTime > 0.1); }, null, { timeout: 15000 }).catch(() => {});
      const u = await p.evaluate(() => { const e = document.getElementById('wkktip'), r = e.getBoundingClientRect(), d = document.querySelector('.wkk-doek').getBoundingClientRect(); return { films: [...e.querySelectorAll('video')].filter(v => v.currentTime > 0).map(v => v.src.split('/').pop().slice(0, -5)).join(), past: !e.matches('.weg') && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= d.right }; });
      meld(u.films === films && u.past, 'winkel ' + k + ': ' + JSON.stringify(u)); await p.screenshot({ path: D + 'winkel_' + k + '.png' }); }
    await p.evaluate(() => wkkKies(null, null, null)); meld(await p.evaluate(() => document.getElementById('wkktip').matches('.weg') && !document.querySelector('#wkktip video')), 'winkel: het filmpje weg zonder upgrade'); meld(!p.fout.length, 'geen fouten ' + p.fout.join(' | '));
  };
  // de Sheet zoals het Apps Script hem bijhoudt (notities/play-points.md): pin, saldo, bezit, en de regels van de log
  const maakSheet = (punten, bezit = ['titel:~tomcadeau1']) => { const S = { punten, bezit, pin: '1234', log: [], min: punten, vraag: q => {
    if (q.method() === 'GET'){ const u = new URL(q.url()).searchParams; if (u.get('actie') !== 'pp') return { ok: false }; return u.get('pin') === S.pin ? { ok: true, punten: S.punten, bezit: S.bezit, pin: S.pin } : { ok: false, fout: 'pin' }; }
    const m = JSON.parse(q.postData());
    if (m.soort === 'pp_geef'){ S.punten += m.punten; return { ok: true, punten: S.punten, bezit: S.bezit }; }
    if (m.soort === 'pp_koop'){ if (m.pin !== S.pin) return { ok: false, fout: 'pin' }; if (S.bezit.includes(m.item)) return { ok: true, punten: S.punten, bezit: S.bezit };
      if (S.punten < 1 || !/^titel:.{1,32}$/.test(m.item)) return { ok: false, fout: 'saldo' }; S.punten--; S.bezit = S.bezit.concat(m.item); return { ok: true, punten: S.punten, bezit: S.bezit }; }
    S.log.push(m); return { ok: true }; } }; return S; };
  const pijl = async () => {
    const pin = { 'amir.pppin.proef': '1234' }, merk = S => S.bezit.filter(x => x.includes('gids')).map(x => x.slice(12)).join(), logt = S => S.log.filter(r => r.soort === 'gids').map(r => r.wat).join();
    const ziet = p => p.waitForFunction(() => document.getElementById('vgpijl').offsetWidth > 0, null, { timeout: 6000 }).then(() => true, () => false);
    const stil = p => p.waitForTimeout(1500).then(() => p.evaluate(() => document.getElementById('vgpijl').offsetWidth > 0 && getComputedStyle(document.querySelector('#vgpijl svg')).animationName === 'none')), wijst = async p => await ziet(p) && !await stil(p);
    const uit = p => p.evaluate(() => { const r = document.getElementById('vgpijl').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth / 2; });
    const opnieuw = async p => { await p.waitForTimeout(2200); await p.evaluate(() => { pvpStop(); showMenu('menuMain'); }); await p.waitForTimeout(400); await p.evaluate(() => mpSoloOpen()); };
    const bestaand = async () => { const S = maakSheet(7), p = await nieuw(1366, 768, pin, S);
      meld(await wijst(p) && await uit(p), 'bestaande tester, eerste keer: de pijl beweegt'); await p.waitForTimeout(600); await p.screenshot({ path: D + 'pijl.png' }); await opnieuw(p);
      meld(await wijst(p), 'tweede keer: de pijl'); await opnieuw(p); meld(await wijst(p), 'derde keer: nog steeds, want hij opende de gids niet');
      meld(merk(S) === 'pijl 1,pijl 2' && S.punten === 7 && logt(S) === 'pijl 1,pijl 2', 'in de Sheet: ' + merk(S) + ' | log ' + logt(S) + ' | saldo ' + S.punten);
      const q = await nieuw(1366, 768, pin, S); meld(await wijst(q), 'ander apparaat, zelfde tester: de pijl beweegt'); await q.click('#vgkaart'); for (let i = 0; i < 50 && !S.bezit.includes('titel:~gids geopend'); i++) await q.waitForTimeout(200);
      await p.waitForTimeout(500); await p.evaluate(() => { pvpStop(); showMenu('menuMain'); }); await p.waitForTimeout(400); await p.evaluate(() => { pp.t = 0; mpSoloOpen(); });   // pp.t: het spel vraagt de Sheet hooguit eens per 15 s
      meld(await stil(p), 'gids geopend op het andere apparaat: ook hier stil ' + await p.evaluate(() => JSON.stringify([vgPijlStand(), vgp.rust, pp.fout]))); meld(!p.fout.length && !q.fout.length, 'geen fouten ' + p.fout.concat(q.fout).join(' | ')); };
    const opent = async () => { const S = maakSheet(0), p = await nieuw(1280, 640, { ...pin, 'amir.taal': 'nl' }, S);
      meld(await ziet(p) && await uit(p) && await p.textContent('#vgpijl') === 'Bekijk hoe je speelt', 'Nederlands, 1280x640: de pijl'); await p.waitForTimeout(500); await p.screenshot({ path: D + 'pijl_klein.png' });
      await p.click('#vgpijl'); meld(await speelt(p), 'een klik op de pijl opent de gids'); await p.waitForTimeout(1500); await p.keyboard.press('Escape'); await p.waitForTimeout(300); meld(await stil(p), 'daarna staat hij stil'); await p.screenshot({ path: D + 'pijl_stil.png' }); await opnieuw(p); meld(await stil(p), 'en de volgende keer ook');
      meld(S.bezit.includes('titel:~gids geopend') && S.punten === 0 && /geopend/.test(logt(S)), 'met 0 punten, in de Sheet: ' + merk(S) + ' | log ' + logt(S) + ' | saldo ' + S.punten); };
    const los = async () => { const p = await nieuw(1366, 768); meld(await ziet(p), 'geen verbinding: de pijl komt toch');
      await p.evaluate(() => { pvp.solo = false; pvp.spelers = [0, 1, 2]; pvp.naam[1] = 'Kofi'; pvp.broek[1] = 'mk3'; pvp.broek[2] = 'mk1'; pvp.klaarVan = { 1: true }; pvp.wapen[1] = pvp.wapen[2] = 'speer'; mpLobbyToon(); mpWapenToon(); mpKnoppen(); });
      await p.waitForTimeout(1800); meld(await p.evaluate(() => { const r = document.getElementById('vgpijl').getBoundingClientRect(), k = document.getElementById('vgkaart').getBoundingClientRect(); return r.width && r.left >= k.left && r.right <= k.right && r.bottom <= k.bottom; }), 'met teamgenoten: op het kaartje'); await p.screenshot({ path: D + 'pijl_samen.png' });
      await p.setViewportSize({ width: 1280, height: 640 }); await p.waitForTimeout(400); await p.screenshot({ path: D + 'pijl_samen_klein.png' }); meld(await binnen(p), 'ook op 1280x640'); };
    await Promise.all([bestaand(), opent(), los()]);
  };
  const di = process.argv.indexOf('--deel'), delen = { vol, stammen, samen, nl, winkel, pijl };
  await Promise.all((di > 0 ? [delen[process.argv[di + 1]]()] : [vol(), stammen(), samen(), nl(), winkel(), pijl()]).map(q => q.catch(e => meld(false, e.message.split('\n')[0]))));
  await b.close(); process.exit(mis ? 1 : 0);
})();
