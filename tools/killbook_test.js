// Het Kill Book (KB, notities/kill-book.md) en de knoppen in de menubalk: de toetsen, een scherm tegelijk, de kaartjes, silhouet, gedood en guide,
// de guides na The Snake Pit en The Back Streets, de knikkerzak, elites zonder tekst, per testernaam, het hoofdmenu en de tab Guides in de shop.
//   node tools/killbook_test.js [--deel spel|menu|tel] [uitmap]   (standaard /tmp/killbook, beelden op 1920x1080). Samen: node tools/mptest.js --killbook --spelers 2
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), A = process.argv.slice(2), i0 = A.indexOf('--deel'), deel = i0 >= 0 ? A.splice(i0, 2)[1] : '';
const D = (A[0] || '/tmp/killbook') + '/'; fs.mkdirSync(D, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0);
let fout = 0; const ok = (o, t, i) => { console.log((o ? 'OK   ' : 'FOUT ') + t + (o || i === undefined ? '' : '  ' + JSON.stringify(i))); if (!o) fout++; };
(async () => {
  const br = await chromium.launch();
  const nieuw = async (ls, gidsen) => {
    const c = await br.newContext({ viewport: { width: 1920, height: 1080 } }), p = await c.newPage(); p.fouten = []; p.koop = [];
    p.setDefaultTimeout(60000);
    p.on('pageerror', e => p.fouten.push(e.message)); p.on('response', r => { if (r.status() === 404) p.fouten.push('404 ' + r.url()); });
    const st = { punten: 62, bezit: ['titel:~tomcadeau1'] };
    await p.route('**/script.google.com/**', r => { const q = r.request(); let m = {}; if (q.method() === 'POST'){ try { m = JSON.parse(q.postData()); } catch (e) {} }
      if (m.soort === 'pp_koop'){ p.koop.push(m.item); st.punten -= 5; st.bezit.push(m.item); }
      r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, pin: '1234', ...st, ...(gidsen ? { gidsen: 1 } : {}) }) }); });
    await p.addInitScript(o => { for (const k in o) if (localStorage.getItem(k) == null) localStorage.setItem(k, o[k]); }, { 'amir.tester': 'proef', 'amir.rol': 'tester', 'amir.invles': '2', ...ls });
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => typeof kbOpenen === 'function' && typeof ppMenuOpen === 'function' && document.readyState === 'complete'); await p.waitForTimeout(800);
    return p;
  };
  const start = async p => { await p.evaluate(() => { wijkS = wijkNieuw(0); wijkBegin(0, true); }); await p.waitForFunction(() => { const b = document.getElementById('laadstart'); return laadWacht && b.classList.contains('klaar') && !b.disabled; }, null, { timeout: 120000 }); await p.waitForTimeout(1000); await p.evaluate(() => document.getElementById('laadstart').click()); await p.waitForFunction(() => running && !laadWacht && menuBalkAan, null, { timeout: 120000 }); await p.waitForTimeout(500); await p.evaluate(() => { godMode = true; }); };
  const zien = p => p.evaluate(() => ({ boek: kbOpen, log: misLogAan, tas: invUIAan, p: paused }));

  const spel = async () => {
    const p = await nieuw(); await start(p); const T = t => p.keyboard.press(t);
    ok(await p.evaluate(() => [...document.querySelectorAll('.mbvak')].map(b => b.querySelector('kbd').textContent).join() === 'K,L,I' && [...document.querySelectorAll('.mbvak')].every(b => b.offsetWidth > 0)), 'de knoppen: Kill Book, questlog, tas');
    await p.hover('.mbvak:first-child'); await p.waitForTimeout(400); await p.screenshot({ path: D + 'stap1_knoppen.png' });
    ok(await p.evaluate(() => { const k = document.getElementById('mbkaart'), r = k.getBoundingClientRect(); return k.classList.contains('on') && [...k.children].map(e => e.textContent).join('|') === 'Kill Book|K|Every enemy you have killed' && r.right <= innerWidth && !document.querySelector('.mbvak[title]') && !!document.querySelector('.mbvak').getAttribute('aria-label'); }), 'het kaartje, zonder title');
    await p.hover('.mbvak:last-child'); await p.waitForTimeout(200); await p.screenshot({ path: D + 'stap1_tas.png', clip: { x: 1500, y: 860, width: 420, height: 220 } });
    await p.hover('.mbvak:nth-child(2)'); await p.waitForTimeout(200); await p.screenshot({ path: D + 'stap1_questlog.png', clip: { x: 1500, y: 860, width: 420, height: 220 } });
    ok(await p.evaluate(() => [...document.getElementById('mbkaart').children].map(e => e.textContent).join('|') === 'Questlog|L|Your current mission'), 'het kaartje van het questlog');
    await p.mouse.move(900, 300); await T('k'); let z = await zien(p); ok(z.boek && !z.tas && z.p, 'K opent, het spel staat stil', z);
    await p.waitForTimeout(400); await p.screenshot({ path: D + 'stap2_leeg.png' });
    ok(await p.evaluate(() => { const r = document.querySelector('.kbboek').getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.right <= innerWidth; }), 'de schedel en het boek vallen binnen het beeld');
    ok(await p.evaluate(() => document.querySelectorAll('.kbvak.dicht').length === KB.soorten.length), 'alles nog een silhouet');
    await T('k'); z = await zien(p); ok(!z.boek && !z.p, 'K sluit', z);
    await T('k'); await T('Escape'); z = await zien(p); ok(!z.boek && !z.p && await p.evaluate(() => !pauseEl.classList.contains('on')), 'Esc sluit, zonder pauzemenu', z);
    await T('i'); await T('k'); z = await zien(p); ok(z.boek && !z.tas, 'van de tas naar het boek', z);
    await T('i'); z = await zien(p); ok(!z.boek && z.tas && z.p, 'van het boek naar de tas', z); await T('i');
    await p.click('.mbvak:first-child'); await p.click('.mbvak:last-child'); z = await zien(p); ok(!z.boek && z.tas, 'klikken: hooguit een open', z); await T('i');
    z = await zien(p); ok(!z.boek && !z.tas && !z.p, 'alles dicht, het spel loopt', z);
    // het questlog: leeg, en hooguit een van de drie open
    await T('l'); await p.waitForTimeout(900); z = await zien(p); ok(z.log && !z.p && await p.evaluate(() => /no missions/.test(document.querySelector('#mislog .x').textContent) && LICHT.aan), 'L: het lege questlog', z); await p.screenshot({ path: D + 'stap1_log.png' });
    await T('k'); z = await zien(p); ok(z.boek && !z.log, 'van het questlog naar het boek', z); await T('l'); z = await zien(p); ok(!z.boek && z.log && !z.p, 'van het boek naar het questlog', z);
    await T('i'); z = await zien(p); ok(z.tas && !z.log, 'van het questlog naar de tas', z); await T('l'); z = await zien(p); ok(!z.tas && z.log && !z.p, 'van de tas naar het questlog', z);
    await T('Escape'); z = await zien(p); ok(!z.log && !z.p, 'Esc sluit het questlog', z);
    // een echte kill: de bladzijde, de melding en de knop
    await p.evaluate(() => { banLaad(); const m = makeBandiet(world - 300, -1); m.base = terrainH(world - 300); bandieten.push(m); vijandDood(false, m); vijandDood(false, m); }); await p.mouse.move(900, 300);
    await p.waitForTimeout(700); await p.screenshot({ path: D + 'stap2_melding.png' });
    ok(await p.evaluate(() => kbO().g.bandit === 1 && kbLicht() && document.getElementById('kbmeld').textContent === 'New entry: Bandit' && kbO().z.bandit[0] === KB.zak - 1), 'een kill: bladzijde, melding, knop, een knikker (ook als hij twee keer meldt)');
    await T('k'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => kbKeus === 'bandit' && !kbLicht() && !kbO().n.bandit && document.querySelector('.kbrechts h2').textContent === 'Bandit' && !document.querySelector('.kbwat')), 'het boek opent op de nieuwe, zonder beschrijving');
    await p.screenshot({ path: D + 'stap2_gedood.png' }); await T('k');
    // de zak: precies een op KB.zak, en daarna geen meer
    const zak = await p.evaluate(() => { let n = 0; delete kbO().z.whip; while (!kbO().b.whip && n < 100){ kbGedood('whip'); n++; } return n; }); ok(zak >= 1 && zak <= 40, 'de guide valt binnen een zak van 40', zak);
    // elites: beeld en naam, geen tekst, geen zak
    const el = await p.evaluate(() => { for (const id of ['guard', 'reinier', 'nondo']) for (let i = 0; i < 90; i++) kbGedood(id); kbOpenen(); return ['guard', 'reinier', 'nondo'].map(id => { kbKies(id); return [kbGids(id), !!kbO().z[id], document.querySelectorAll('.kbrechts p:not(.kbkeer)').length, document.querySelector('.kbrechts h2').textContent]; }); });
    ok(el.every(e => !e[0] && !e[1] && e[2] === 0) && el[2][3] === "N'dondo", 'elites: alleen beeld en naam', el); await p.waitForTimeout(300); await p.screenshot({ path: D + 'stap2_elite.png' }); await T('k');
    // de soorten uit het spel
    ok(await p.evaluate(() => { const t = (l, o, w) => { l.push(o); const r = kbSoort(o); l.pop(); return r === w; };
      return t(snakes, { kind: 'groen' }, 'sand') && t(snakes, { kind: 'zwart' }, 'nightfang') && t(snakes, { kind: 'knock' }, 'moonwind') && t(fosforSlangen, {}, 'stoneglow') && t(scorps, {}, 'scorpion') && t(hyenas, {}, 'hyena')
        && t(bandieten, { elite: true }, 'guard') && t(bandieten, { chaser: true }, 'chaser') && t(bandieten, { joy: true }, null) && t(schildmannen, {}, 'shield') && t(kruisbogen, {}, 'crossbow') && t(zweepmannen, {}, 'whip') && t(kooimannen, {}, 'cage') && t(jasusis, {}, 'jasusi')
        && t(reinieren, { nando: true }, 'nondo') && t(reinieren, {}, 'reinier') && kbSoort({}) === null; }), 'elke vijand op zijn bladzijde');
    // The Snake Pit en een straat
    await p.evaluate(() => { slangZet('les1'); }); ok(await p.evaluate(() => !kbGids('hyena')), 'na een ronde van The Snake Pit nog niets');
    await p.evaluate(() => { slangZet('les3'); }); ok(await p.evaluate(() => KB.soorten.filter(s => s.groep === 'beest').every(s => kbGids(s.id)) && !kbGids('bandit')), 'The Snake Pit uit: alle beesten');
    await p.evaluate(() => { wijkToon('klaar'); }); await p.waitForTimeout(2200); await p.screenshot({ path: D + 'stap3_straat.png' });
    ok(await p.evaluate(() => kbGids('bandit') && !kbGids('chaser') && /Guide: Bandit/.test(document.getElementById('wijkui').textContent)), 'straat 1 uit: de guide van de bandiet, op het paneel');
    await T('k'); ok(!(await zien(p)).boek, 'niet over het paneel'); await p.evaluate(() => wijkDicht());
    await p.evaluate(() => { kbO().g.hyena = 1; kbOpenen(); kbKies('hyena'); }); await p.mouse.move(100, 1000); await p.waitForTimeout(300); await p.screenshot({ path: D + 'stap2_guide.png' });
    const past = await p.evaluate(() => KB.soorten.map(s => { kbO().t[s.id] = 1234; kbKies(s.id); const r = document.querySelector('.kbrechts'), l = document.querySelector('.kblijst'); return r.scrollHeight <= r.clientHeight && l.scrollHeight <= l.clientHeight ? '' : s.id; }).filter(Boolean)); ok(!past.length, 'elke bladzijde past', past);
    // de volste bladzijde: de guide wel, maar nog nooit gedood (een regel erbij), in beide talen
    const krap = await p.evaluate(() => { const o = kbO(), g = o.g, b = o.b, uit = []; o.g = {}; o.b = {}; KB.soorten.forEach(s => { o.b[s.id] = 1; });
      for (const t of ['en', 'nl']){ taalZet(t); for (const s of KB.soorten){ kbKies(s.id); const r = document.querySelector('.kbrechts'); if (r.scrollHeight > r.clientHeight) uit.push(t + ' ' + s.id + ' ' + (r.scrollHeight - r.clientHeight)); } }
      o.g = g; o.b = b; taalZet('en'); kbToon(); return uit; }); ok(!krap.length, 'elke bladzijde past ook als je hem nog niet doodde', krap);
    // op Nederlands: de koppen en de telling vertaald, elke bladzijde past nog, en [V] is een toetsje
    const nl = await p.evaluate(() => { const b = kbVan('bandit'), oud = b.zwak; taalZet('nl'); b.zwak = 'Roll [V].'; kbKies('bandit'); const r = document.querySelector('.kbrechts'), l = document.querySelector('.kblijst');
      const uit = { kop: r.querySelector('.kbzwak b').textContent, toets: r.querySelector('.kbzwak kbd').textContent, tel: / van \d+ verslagen$/.test(document.querySelector('.kbtel').textContent) }; b.zwak = oud;
      uit.past = KB.soorten.filter(s => { kbKies(s.id); return r.scrollHeight > r.clientHeight || l.scrollHeight > l.clientHeight; }).map(s => s.id); return uit; });
    ok(nl.kop === 'Zwakke plek' && nl.toets === 'V' && nl.tel && !nl.past.length, 'het boek op Nederlands', nl); await p.evaluate(() => kbKies('bandit')); await p.screenshot({ path: D + 'stap2_nl.png' }); await p.evaluate(() => { taalZet('en'); kbKies('hyena'); });
    const breed = await p.evaluate(() => { KB.soorten.forEach(s => { kbO().g[s.id] = 1; kbO().t[s.id] = 1234; }); kbToon(); const m = document.createRange(); return [...document.querySelectorAll('.kbvak')].filter(b => { m.selectNodeContents(b.children[1]); return m.getBoundingClientRect().width > b.getBoundingClientRect().width - 4; }).map(b => b.dataset.id); }); ok(!breed.length, 'elke naam past in zijn vakje', breed); await p.screenshot({ path: D + 'stap2_vol.png' });
    await p.setViewportSize({ width: 1280, height: 600 }); await p.waitForTimeout(300); await p.screenshot({ path: D + 'klein.png' }); await p.evaluate(() => kbDicht());
    ok(!p.fouten.length, 'geen fouten en geen 404', p.fouten);
  };
  // de killteller: wie doodde wie, de logregel, en terug uit de Sheet. Het Apps Script komt letterlijk uit notities/kill-book.md, met een nagebootste Sheet
  const tel = async () => {
    const rijen = [], cache = {}, js = fs.readFileSync(path.join(ROOT, 'notities/kill-book.md'), 'utf8').match(/```js\n([\s\S]*?)```/)[1];
    const sh = { getLastRow: () => rijen.length, appendRow: r => rijen.push(r.slice()), setFrozenRows(){},
      getRange: (r, k, n, b) => ({ getValues: () => rijen.slice(r - 1, r - 1 + n).map(x => x.slice(k - 1, k - 1 + b)), setValues: v => v.forEach((x, i) => x.forEach((w, j) => { rijen[r - 1 + i][k - 1 + j] = w; })) }) };
    let er = false; const S = new Function('SpreadsheetApp', 'CacheService', 'NOTITIE_SHEET', 'ppNorm', 'ppTekst', 'ppMetLock', js + '; return { kbRegel, kbLijst };')(
      { openById: () => ({ getSheetByName: () => er ? sh : null, insertSheet: () => { er = true; return sh; } }) }, { getScriptCache: () => ({ get: k => cache[k], put: (k, v) => { cache[k] = v; } }) }, 'x',
      n => String(n || '').toLowerCase().replace(/\s+/g, '').slice(0, 20), v => String(v), f => f());
    const log = [], sheet = async p => { await p.unroute('**/script.google.com/**'); await p.route('**/script.google.com/**', r => { const q = r.request(), u = new URL(q.url()); let a = { ok: true, punten: 5, bezit: [], pin: '1234' };
      if (q.method() === 'POST'){ const m = JSON.parse(q.postData()); log.push(m); S.kbRegel(m); S.kbRegel(m); } else if (u.searchParams.get('actie') === 'killbook') a = S.kbLijst({ naam: u.searchParams.get('naam') });
      r.fulfill({ contentType: 'application/json', body: JSON.stringify(a) }); }); };
    const p = await nieuw(); await p.setViewportSize({ width: 800, height: 450 }); await sheet(p); await start(p);   // klein beeld: het laden gaat dan veel sneller
    await p.waitForFunction(() => tlog.potje);
    await p.evaluate(() => { banLaad(); for (let i = 0; i < 3; i++){ const m = makeBandiet(world - 300, -1); bandieten.push(m); vijandDood(false, m); } bandieten.length = 0; });
    const wie = await p.evaluate(() => { godMode = false; const uit = {}, klap = (l, o, f) => { l.push(o); invuln = 0; tlog.dader = null; f(o); l.splice(l.indexOf(o), 1); return tlog.dader; }; lives = 99; const raak = k => o => { tlogHint(k, o); hurtPlayer(true, 0); };
      uit.chaser = klap(bandieten, { chaser: true }, raak('bandieten')); uit.guard = klap(bandieten, { elite: true }, raak('bandieten')); uit.moonwind = klap(snakes, { kind: 'knock' }, raak('snakes'));
      invuln = 0; tlog.dader = 'cage'; hurtPlayer(true, 0); uit.niemand = tlog.dader; tlogHint('x', 'cage'); invuln = 1; hurtPlayer(true, 0); invuln = 0; hurtPlayer(true, 0); uit.gemist = tlog.dader; return uit; });
    ok(wie.chaser === 'chaser' && wie.guard === 'guard' && wie.moonwind === 'moonwind' && wie.niemand === null && wie.gemist === null, 'de laatste klap hoort bij de goede vijand, een gemiste hint niet', wie);
    await p.evaluate(() => { knoopVang = grisGrisVang = () => false; invuln = 0; lives = 1; tlogHint('kooimannen', 'cage'); hurtPlayer(true, 1); });
    ok(await p.evaluate(() => dead && kbO().d.cage === 1 && kbO().t.bandit === 3), 'dood door de kooiman: geteld');
    await p.waitForFunction(() => !tlogRij().length && !tlog.potje, null, { timeout: 20000 }); const kb = log.map(m => m.kb).filter(Boolean);
    ok(kb.length === 1 && JSON.stringify(kb[0]) === '{"k":{"bandit":3},"d":{"cage":1}}', 'een keer mee in de logregel', kb);
    ok(rijen.length === 3 && rijen[1].slice(0, 4).join() === 'proef,bandit,3,0' && rijen[2].slice(0, 4).join() === 'proef,cage,0,1', 'het tabblad: opgeteld, een dubbele regel telt niet', rijen);
    S.kbRegel({ sleutel: 'amir-tester-2026', tester: 'Proef', rid: 'b', kb: { k: { bandit: 1234 } } });
    const q = await nieuw(); await sheet(q); await q.evaluate(() => { showMenu('menuMain'); kbO().t.bandit = 2; kbOpenen(); }); await q.waitForFunction(() => kbO().t.bandit === 1237, null, { timeout: 5000 }).catch(() => {});
    ok(await q.evaluate(() => { kbKies('bandit'); return kbO().t.bandit === 1237 && kbO().g.bandit === 1 && kbO().d.cage === 1 && !kbO().g.cage && document.querySelector('.kbkeer').textContent === 'Killed 1,237 times'; }), 'een ander apparaat: het totaal uit de Sheet');
    await q.waitForTimeout(400); await q.screenshot({ path: D + 'teller.png' });
    ok(await q.evaluate(() => { kbKies('cage'); return !document.querySelector('.kbkeer') && !/killed you/i.test(kbEl.textContent); }), 'hoe vaak hij jou doodde staat er niet');
    const f = p.fouten.concat(q.fouten); ok(!f.length, 'teller zonder fouten', f);
  };
  const menu = async () => {
    // wie de straat en de les al had krijgt de guides ook, en het hoofdmenu opent het boek
    const p = await nieuw({ 'amir.wijk': JSON.stringify({ modus: 'easy', punten: {}, uit: { 0: ['easy'], 6: ['easy'] } }), 'amir.slangGehaald': '["les1","les2","les3"]', 'amir.killbook.ander': '{"g":{"cage":1}}' }, true);
    await p.evaluate(() => showMenu('menuMain')); await p.waitForTimeout(300); await p.screenshot({ path: D + 'menu.png' });
    await p.click('#btnkillbook'); await p.waitForTimeout(400); await p.screenshot({ path: D + 'menu_boek.png' });
    ok(await p.evaluate(() => kbOpen && !paused && kbGids('jasusi') && kbGids('bandit') && kbGids('sand') && !kbGids('whip') && !kbO().g.cage), 'uit het hoofdmenu; oude voortgang telt, een andere naam niet');
    await p.keyboard.press('Escape'); ok(await p.evaluate(() => !kbOpen && document.getElementById('menuMain').classList.contains('on')), 'Esc: terug in het hoofdmenu');
    await p.click('#btnppmenu'); await p.waitForSelector('[data-tab=gids]'); await p.click('[data-tab=gids]'); await p.waitForTimeout(800); await p.screenshot({ path: D + 'stap3_shop.png' });
    ok(await p.evaluate(() => document.querySelectorAll('.ppkaart').length === 13 && !/Rainibe|N'dondo|Elite/.test(document.querySelector('.ppvak').textContent)), 'de tab Guides: 13, zonder elites');
    await p.click('[data-kies=whip]'); await p.click('.ppdoe .ja'); await p.waitForTimeout(500); await p.click('[data-doe=koop]'); await p.waitForTimeout(900);
    ok(p.koop.join() === 'gids_whip' && await p.evaluate(() => kbGids('whip') && pp.punten === 57), 'kopen: de guide van de Whip Man', p.koop); await p.screenshot({ path: D + 'stap3_gekocht.png' });
    const q = await nieuw({}, false); await q.evaluate(() => ppMenuOpen()); await q.waitForTimeout(2500); ok(await q.evaluate(() => pp.punten === 62 && !document.querySelector('[data-tab=gids]')), 'zonder het nieuwe script: geen tab');
    const d = await nieuw({ 'amir.rol': 'designer' }); ok(await d.evaluate(() => { kbOpenen(); return kbGids('cage') && !kbGids('reinier') && !kbLicht(); }), 'de designer: alle guides, geen elites');
    const f = p.fouten.concat(q.fouten, d.fouten); ok(!f.length, 'menu zonder fouten', f);
  };
  await Promise.all([['spel', spel], ['menu', menu], ['tel', tel]].filter(d => !deel || d[0] === deel).map(d => d[1]()));
  await br.close(); srv.close(); console.log(fout ? fout + ' FOUT' : 'alles goed'); process.exit(fout ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
