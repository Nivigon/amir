// Het Kill Book (KB, notities/kill-book.md) en de knoppen in de menubalk: de toetsen, een scherm tegelijk, de kaartjes, silhouet, gedood en guide,
// de guides na The Snake Pit en The Back Streets, de knikkerzak, elites zonder tekst, per testernaam, het hoofdmenu en de tab Guides in de shop.
// stuk: de gescheurde bladzijde van Rainibe (KBS): kans, kist, tas, account, gaten, de film en het Apps Script uit notities/play-points.md.
//   node tools/killbook_test.js [--deel spel|menu|tel|stuk] [uitmap]   (standaard /tmp/killbook, beelden op 1920x1080). Samen: node tools/mptest.js --killbook --spelers 2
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
    ok(await p.evaluate(() => { const k = document.getElementById('mbkaart'), r = k.getBoundingClientRect(); return k.classList.contains('on') && [...k.children].map(e => e.textContent).join('|') === 'Kill Book|K|' + KB.uitleg.join('\n') && r.right <= innerWidth && !document.querySelector('.mbvak[title]') && !!document.querySelector('.mbvak').getAttribute('aria-label'); }), 'het kaartje, zonder title');
    await p.hover('.mbvak:last-child'); await p.waitForTimeout(200); await p.screenshot({ path: D + 'stap1_tas.png', clip: { x: 1500, y: 860, width: 420, height: 220 } });
    await p.hover('.mbvak:nth-child(2)'); await p.waitForTimeout(200); await p.screenshot({ path: D + 'stap1_questlog.png', clip: { x: 1500, y: 860, width: 420, height: 220 } });
    ok(await p.evaluate(() => [...document.getElementById('mbkaart').children].map(e => e.textContent).join('|') === 'Questlog|L|Your current mission'), 'het kaartje van het questlog');
    await p.mouse.move(900, 300); await T('k'); let z = await zien(p); ok(z.boek && !z.tas && z.p, 'K opent, het spel staat stil', z);
    await p.waitForTimeout(400); await p.screenshot({ path: D + 'stap2_leeg.png' });
    ok(await p.evaluate(() => { const r = document.querySelector('.kbboek').getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.right <= innerWidth; }), 'de schedel en het boek vallen binnen het beeld');
    ok(await p.evaluate(() => document.querySelectorAll('.kbvak.dicht').length === KB.soorten.length), 'alles nog een silhouet');
    ok(await p.evaluate(() => document.querySelector('.kbrechts h2').textContent === 'What is the Kill Book?'), 'een leeg boek legt eerst uit wat het is');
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
    await p.evaluate(() => { kbO().z.bandit = [KB.zak, 20]; banLaad(); const m = makeBandiet(world - 300, -1); m.base = terrainH(world - 300); bandieten.push(m); vijandDood(false, m); vijandDood(false, m); }); await p.mouse.move(900, 300);
    await p.waitForTimeout(700); await p.screenshot({ path: D + 'stap2_melding.png' });
    ok(await p.evaluate(() => kbO().g.bandit === 1 && kbLicht() && document.getElementById('kbmeld').textContent === 'New entry: Bandit' && kbO().z.bandit[0] === KB.zak - 1), 'een kill: bladzijde, melding, knop, een knikker (ook als hij twee keer meldt)', await p.evaluate(() => [kbO().g.bandit, kbLicht(), document.getElementById('kbmeld').textContent, kbO().z.bandit, kbRij.length, kbO().s]));
    await T('k'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => kbKeus === 'bandit' && !kbLicht() && !kbO().n.bandit && document.querySelector('.kbrechts h2').textContent === 'Bandit' && !document.querySelector('.kbwat')), 'het boek opent op de nieuwe, zonder beschrijving');
    await p.screenshot({ path: D + 'stap2_gedood.png' }); await T('k');
    // de zak: precies een op KB.zak, en daarna geen meer
    const zak = await p.evaluate(() => { let n = 0; delete kbO().z.whip; while (!kbO().b.whip && n < 100){ kbGedood('whip'); n++; } return n; }); ok(zak >= 1 && zak <= 40, 'de guide valt binnen een zak van 40', zak);
    // elites: beeld en naam, geen tekst, geen zak
    const el = await p.evaluate(() => { for (const id of ['guard', 'reinier', 'nondo']) for (let i = 0; i < 90; i++) kbGedood(id); kbOpenen(); return ['guard', 'reinier', 'nondo'].map(id => { kbKies(id); return [kbGids(id), !!kbO().z[id], document.querySelectorAll('.kbrechts p:not(.kbkeer)').length, document.querySelector('.kbrechts h2').textContent]; }); });
    ok(el.every(e => !e[0] && !e[1]) && el[0][2] === 0 && el[2][2] === 0 && el[2][3] === "N'dondo", 'Elite Guard en N\'dondo: alleen beeld en naam', el);
    ok(await p.evaluate(() => { kbKies('reinier'); return !!document.querySelector('.kbrechts .kbgat') && document.querySelector('.kbkeer').textContent === 'Killed 90 times \u00B7 1 of 7 pieces'; }), 'Rainibe: een gescheurde bladzijde'); await p.waitForTimeout(300); await p.screenshot({ path: D + 'stap2_elite.png' }); await T('k');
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
    // het kaartje bij mouse-over, ook op een smal scherm en in het Nederlands, en de bladzijde met uitleg
    for (const [w, h, t] of [[1920, 1080, 'en'], [1280, 600, 'nl'], [900, 600, 'en']]){ await p.setViewportSize({ width: w, height: h }); await p.evaluate(t => taalZet(t), t); await p.mouse.move(5, 5); await p.hover('#btnkillbook'); await p.waitForTimeout(150); await p.screenshot({ path: D + 'menu_kaartje_' + w + '.png' });
      ok(await p.evaluate(() => { const r = kbTipEl.getBoundingClientRect(), b = document.getElementById('btnkillbook').getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && (r.left >= b.right || r.bottom <= b.top); }), 'het kaartje in het hoofdmenu past en ligt niet over de knop, ' + w + ' ' + t); }
    await p.setViewportSize({ width: 1920, height: 1080 }); await p.evaluate(() => { taalZet('en'); kbO().g.hyena = 1; });
    await p.click('#btnkillbook'); await p.waitForTimeout(400); await p.screenshot({ path: D + 'menu_boek.png' });
    const uitleg = await p.evaluate(() => { const uit = [], R = document.querySelector('.kbrechts'); for (const g of [false, true]) for (const t of ['nl', 'en']){ pp.gidsen = g; taalZet(t); kbToon(); uit.push([R.querySelector('h2').textContent, R.scrollHeight <= R.clientHeight, /Shop|winkel/.test(R.textContent) === g]); } return uit; });
    ok(uitleg.every(u => u[1] && u[2]) && uitleg[0][0] === 'Wat is het Kill Book?' && uitleg[1][0] === 'What is the Kill Book?', 'het boek opent op de uitleg, en die past in beide talen', uitleg);
    ok(await p.evaluate(() => { document.querySelector('.kbvak[data-id=hyena]').click(); const a = document.querySelector('.kbrechts h2').textContent; document.querySelector('.kbvraag').click(); return a === 'Hyena' && document.querySelector('.kbrechts h2').textContent === 'What is the Kill Book?' && !kbTipEl.classList.contains('on'); }), 'klik op een vijand: zijn bladzijde, het vraagteken: terug naar de uitleg');
    await p.keyboard.press('ArrowUp'); ok(await p.evaluate(() => kbKeus === KB.soorten[KB.soorten.length - 1].id), 'pijl omhoog vanaf de uitleg: de laatste vijand');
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
  const stuk = async () => {
    // het Apps Script komt letterlijk uit notities/play-points.md, met een nagebootste Sheet
    const js = fs.readFileSync(path.join(ROOT, 'notities/play-points.md'), 'utf8').match(/```js\n(\/\/ ---- het Kill Book[\s\S]*?)```/)[1], rij = { pin: '1234', punten: 5, bezit: [] }, post = [];
    const ppStuk = new Function('ppNorm', 'ppMetLock', 'ppTab', 'ppZoek', 'ppLees', 'ppSchrijf', 'ppUit', js + '; return ppStuk;')(n => String(n || '').toLowerCase(), f => f(), () => 0, (s, n) => n === 'proef' ? 1 : -1, () => ({ ...rij, bezit: rij.bezit.slice() }), (s, r, o) => { rij.bezit = o.bezit; }, o => ({ ok: true, punten: o.punten, bezit: o.bezit }));
    const sheet = async p => { await p.unroute('**/script.google.com/**'); await p.route('**/script.google.com/**', r => { const q = r.request(); let a = { ok: true, pin: '1234', punten: rij.punten, bezit: rij.bezit };
      if (q.method() === 'POST'){ const m = JSON.parse(q.postData()); if (m.soort === 'pp_stuk'){ post.push(m.item); a = ppStuk(m); } } r.fulfill({ contentType: 'application/json', body: JSON.stringify(a) }); }); };
    ok(!ppStuk({ naam: 'proef', pin: '1234', item: 'stuk:reinier:8' }).ok && !ppStuk({ naam: 'proef', pin: '9', item: 'stuk:reinier:1' }).ok && !rij.bezit.length, 'het Apps Script weigert een vreemd stuk en een foute pin');
    const p = await nieuw(); await p.setViewportSize({ width: 1280, height: 720 }); await sheet(p);
    await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(600); await p.evaluate(() => { pvp.inst.kaart = 'ishmul'; mpStart(); });
    await p.waitForFunction(() => pvp && pvp.coop && pvp.solo && running && !laadWacht, null, { timeout: 60000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => { godMode = true; const C = pvp.coop; C.fase = 'wacht'; C.klok = 1e9; C.rij = []; });
    // een op acht, en de zak loopt door na het potje
    const zak = await p.evaluate(() => { const uit = []; for (let i = 0; i < 80; i++) uit.push(kbStukTrek('reinier') ? 1 : 0); return { per: Array.from({ length: 10 }, (_, i) => uit.slice(i * 8, i * 8 + 8).reduce((a, b) => a + b)), bewaard: !!JSON.parse(localStorage.getItem(kbDataKey)).z.stuk_reinier }; });
    ok(zak.per.every(n => n === 1) && zak.bewaard, 'precies een op acht kisten, en de zak is bewaard', zak);
    // waar ze niet vallen, en niet zonder testernaam
    ok(await p.evaluate(() => { const R = pvp.regels, k = R.kaart, m = R.modus, uit = []; R.kaart = 'karavaan'; uit.push(kbStukMag()); R.kaart = 'heist'; uit.push(kbStukMag()); R.kaart = 'w1'; R.modus = 'ep'; uit.push(kbStukMag()); R.kaart = 'c1'; uit.push(kbStukMag()); R.kaart = 'r0'; const c = kbStukMag(); R.kaart = k; R.modus = m;
      const rol = tlogRol; tlogRol = () => ''; const gast = kbStukIemand('reinier'); tlogRol = rol; return uit.every(q => q) && !c && kbStukMag() && !gast; }), 'overal: Survival, The Raid, The Heist, The Back Streets en een campaign, maar niet in een testlevel of zonder testernaam');
    const wereld = await p.evaluate(() => { const n = () => losTassen.filter(t => t.d && t.d.stuk).length, kill = k => { mpcKill({ mpSoort: k, x: world, base: ph }); const m = n(); for (const t of losTassen.filter(t => t.d && t.d.stuk)) losTasWeg(t.id); return m; }; let een = 0, dier = 0; for (let i = 0; i < 1000; i++) een += kill('bandiet'); delete kbO().z.wereld_reinier; for (let i = 0; i < 20; i++) dier += kill('slang') + kill('reinier'); return { een, dier, zak: !!kbO().z.wereld_reinier }; });
    ok(wereld.een === 2 && !wereld.dier && !wereld.zak, 'een op 500 menselijke vijanden, niet van dieren en elites', wereld);
    // andere kisten en de Mystery Bag: elk een eigen zak; de zak is alleen voor mij, dus nooit een rol
    const elders = await p.evaluate(() => { const veeg = () => { const n = losTassen.filter(t => t.d && t.d.stuk).length; for (const t of losTassen.slice()) losTasWeg(t.id); return n; }; veeg();
      const zet = kisten; let goud = 0, nando = 0, bag = 0, van = 0;
      for (let i = 0; i < 50; i++){ kisten = [kistMaak({ x: world, goud: 1 })]; mpcKistOpen(0, pvp.mij); goud += veeg(); }
      for (let i = 0; i < 50; i++) nando += buitRol('nando').stuk ? 1 : 0;
      kisten = zet; const toon = misZakToon; misZakToon = v => { if (v.some(x => x.s === 'stuk')) bag++; }; for (let i = 0; i < 20; i++) misZakOpen(); misZakToon = toon;
      const s = kbO().s.reinier || 0, L = lrollen.length; misZakToon([{ s: 'stuk', v: 'reinier' }], 0); buitPak(buitUI, 0); van = kbStukken('reinier') - s; const rol = lrollen.length - L; buitUIDicht(); const na = kbStukken('reinier') - s; kbO().s = {}; buitZet('stuk', null); kbO().k = {}; kbO().f = {}; pp.bezit = []; veeg(); return { samen: goud + nando, bag, van, na, rol }; });
    ok(elders.samen === 4 && elders.bag === 2 && elders.van === 1 && elders.na === 1 && !elders.rol, 'een op 25 andere kisten, een op 10 Mystery Bags, en die is meteen van mij zonder rol', elders);
    await p.evaluate(() => { for (const t of losTassen.slice()) losTasWeg(t.id); });
    // de kist
    await p.evaluate(() => { pvp.regels.coop.stukZeker = true; const L = buitRol(''); pvp.regels.coop.stukZeker = false; Object.assign(L, { ward: null, tas: 0, bijl: false, brief: 0 }); buitKistZet({ x: Math.round(world), h: ph, loot: L, direct: true }, false); });
    await p.waitForTimeout(2200); await p.evaluate(() => kistE()); await p.waitForFunction(() => !!buitUI); await p.waitForTimeout(300); await p.screenshot({ path: D + 'stuk_kist.png' });
    ok(await p.evaluate(() => /Torn page of Rainibe/.test(document.getElementById('kistvakken').textContent)), 'het stuk ligt als eigen vak in de kist');
    const plek = await p.evaluate(() => { const n = invGebruikt(); [...document.querySelectorAll('.kistvak')].find(b => /Torn/.test(b.textContent)).click(); return invGebruikt() - n; }); await p.waitForTimeout(1700); await p.screenshot({ path: D + 'stuk_gevonden.png' });
    ok(plek === 0 && await p.evaluate(() => kbStukken('reinier') === 1 && kbInBoek('reinier') === 0 && invLijst().includes('stuk_reinier') && nieuwTasLicht()), 'gepakt: in de tas, zonder een plek te kosten');
    await p.waitForFunction(() => pp.bezit.includes('stuk:reinier:1'), null, { timeout: 5000 }).catch(() => {}); ok(rij.bezit.join() === 'stuk:reinier:1', 'meteen in de Sheet', rij.bezit);
    // in de tas: geen Drop, wachten bij vijanden, en dan vliegt het
    await p.evaluate(() => buitUIDicht()); await p.keyboard.press('i'); await p.waitForTimeout(300); const vak = '.invvak[aria-label="Torn page of Rainibe"]';
    await p.hover(vak); await p.waitForTimeout(200); await p.screenshot({ path: D + 'stuk_tas.png' }); await p.evaluate(() => { window.__leven = buitVijandenLeven; buitVijandenLeven = () => true; }); await p.click(vak);
    ok(await p.evaluate(() => /First kill all enemies/.test(document.getElementById('invuitleg').textContent) && kbInBoek('reinier') === 0 && document.getElementById('invweg').classList.contains('weg')), 'met vijanden: wachten, en geen Drop');
    await p.evaluate(() => { buitVijandenLeven = __leven; }); await p.click(vak); await p.waitForTimeout(550); await p.screenshot({ path: D + 'stuk_vlucht.png' });
    await p.waitForFunction(() => kbLicht(), null, { timeout: 5000 }); ok(await p.evaluate(() => kbInBoek('reinier') === 1 && !invLijst().includes('stuk_reinier') && !document.querySelector('.kbfilm') && invUIAan), 'het vliegt naar het boek, en de knop licht op'); await p.keyboard.press('i');
    // de bladzijde met een tot zes stukken, in twee talen; het silhouet links
    await p.evaluate(() => { kbO().g.reinier = 1; kbO().t.reinier = 12; }); await p.keyboard.press('k'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => kbKeus === 'reinier' && document.querySelector('.kbkeer').textContent === 'Killed 12 times \u00B7 1 of 7 pieces' && document.querySelector('.kbvak.kies').classList.contains('schim')), 'het boek opent op zijn bladzijde');
    ok(await p.evaluate(() => KBS.rij.join() === 'k,t3,t0,p2,p1,p0,t2'), 'eerst zijn naam, dan twee keer tekst, dan zijn beeld, als laatste zijn zwakke plek');
    for (const [n, t] of [[1, 'en'], [2, 'en'], [3, 'en'], [4, 'en'], [6, 'en'], [4, 'nl']]){ await p.evaluate(([n, t]) => { kbO().s.reinier = n; pp.bezit = []; taalZet(t); kbToon(); }, [n, t]); await p.waitForTimeout(150); await p.screenshot({ path: D + 'stuk_' + n + t + '.png' });
      ok(await p.evaluate(n => { const g = document.querySelectorAll('.kbgat clipPath path').length, r = document.querySelector('.kbrechts'); return g === 7 - n && r.querySelector('.kblore').offsetTop + r.querySelector('.kblore').offsetHeight <= r.clientHeight && document.querySelector('.kbvak.kies').classList.contains('schim') === n < 6; }, n), n + ' stukken (' + t + '): ' + (7 - n) + ' gaten, en de tekst past'); }
    ok(await p.evaluate(() => { const o = kbO(); delete o.g.reinier; o.s = {}; pp.bezit = []; kbToon(); const dicht = [document.querySelector('.kbrechts h2').textContent, kbStukken('reinier'), kbStand(kbVan('reinier'))].join(); const T = o.t.reinier; kbGedood('reinier'); o.t.reinier = T; kbToon();
      const na = [document.querySelector('.kbrechts h2').textContent, kbStukken('reinier'), kbInBoek('reinier')].join(); kbStukKrijg('reinier'); const twee = kbStukken('reinier'); buitZet('stuk', null); return dicht === '???,0,' && na === 'Rainibe, War Veteran,1,1' && twee === 2; }), 'de eerste kill geeft altijd zijn naam, en het volgende stuk is dan het tweede');
    await p.evaluate(() => { taalZet('en'); kbO().s.reinier = 6; kbO().v.reinier = 6; kbO().l = 0; kbO().n = {}; kbBewaar(); kbDicht(); });
    // het laatste stuk: de film midden in beeld, en dan naar de knop
    await p.evaluate(() => { kbStukKrijg('reinier'); }); ok(await p.evaluate(() => kbStukken('reinier') === 7 && !kbStukWil(0, 'reinier') && !kbStukTrek('reinier') && !kbGids('reinier') && kbO().f.reinier === 1), 'zeven: er valt er geen meer, en het boek wacht nog op de klik');
    await p.waitForTimeout(1300); await p.keyboard.press('i'); await p.waitForTimeout(250); await p.click(vak); await p.waitForFunction(() => !!kbFilmNu, null, { timeout: 3000 });
    ok(await p.evaluate(() => !invUIAan && paused), 'de tas gaat dicht en het spel staat stil');
    // stilzetten op vaste momenten: een momentopname van een lopende film klopt nooit precies
    for (const t of [0.35, 1.1, 1.7, 1.93, 1.96, 2.4, 3.4, 4.1]){ await p.evaluate(t => { const m = kbFilmNu; if (!window.__tk){ __tk = m.teken; m.teken = () => {}; } m.t = 0; __tk(t); }, t); await p.screenshot({ path: D + 'film_' + t.toFixed(2) + '.png' }); }
    ok(await p.evaluate(() => { const m = kbFilmNu; m.t = 0; __tk(1.93); const a = +document.querySelector('.kbstuk .gr').style.opacity; __tk(1.96); const b = +document.querySelector('.kbheel .na').style.opacity; m.teken = __tk; return a > 0.9 && b > 0.95; }), 'de gloed loopt door als ze elkaar raken');
    await p.keyboard.press('Escape'); await p.waitForFunction(() => !kbFilmNu, null, { timeout: 5000 });
    ok(await p.evaluate(() => kbGids('reinier') && kbLicht() && !paused && !document.querySelector('.kbfilm') && !kbO().f.reinier && !pauseEl.classList.contains('on')), 'na de film: het boek licht op, het spel loopt');
    await p.keyboard.press('k'); await p.waitForTimeout(400); await p.screenshot({ path: D + 'stuk_heel.png' });
    ok(await p.evaluate(() => !document.querySelector('.kbgat') && !kbFilmNu && kbKeus === 'reinier' && document.querySelector('.kbkeer').textContent === 'Killed 12 times' && !document.querySelector('.kbvak.kies').classList.contains('schim')), 'de bladzijde is heel, zonder scheuren'); await p.keyboard.press('k');
    // niet geklikt en het potje voorbij: vanzelf in het boek, met de film daar; een ander apparaat krijgt de stukken uit de Sheet
    await p.waitForFunction(() => pp.bezit.filter(b => /^stuk/.test(b)).length === 7, null, { timeout: 8000 }).catch(() => {}); ok(rij.bezit.length === 7, 'alle zeven in de Sheet', rij.bezit);
    await p.evaluate(() => { kbO().f.reinier = 1; kbO().v.reinier = 6; buitZet('stuk', { reinier: 1 }); running = false; kbOpenen(); }); ok(await p.evaluate(() => !!kbFilmNu && kbFilmNu.inBoek && kbKeus === 'reinier'), 'niet geklikt: de film in het boek zelf'); await p.waitForTimeout(700); await p.screenshot({ path: D + 'film_boek.png' });
    await p.waitForFunction(() => !kbFilmNu, null, { timeout: 9000 }); ok(await p.evaluate(() => kbGids('reinier') && !document.querySelector('.kbgat')), 'daarna heel');
    const q = await nieuw(); await sheet(q); await q.evaluate(() => { showMenu('menuMain'); kbOpenen(); }); await q.waitForFunction(() => kbStukken('reinier') === 7, null, { timeout: 5000 }).catch(() => {}); ok(await q.evaluate(() => kbGids('reinier') && !kbFilmNu), 'een ander apparaat: dezelfde stukken');
    const d = await nieuw({ 'amir.rol': 'designer' }); await d.evaluate(() => { showMenu('menuMain'); kbO().g.reinier = 1; kbOpenen(); kbKies('reinier'); }); await d.click('.kbproef button:nth-child(3)'); ok(await d.evaluate(() => kbInBoek('reinier') === 6), 'de designer zet de stukken zelf'); await d.waitForTimeout(200); await d.screenshot({ path: D + 'stuk_designer.png' });
    await d.click('.kbproef button:nth-child(4)'); ok(await d.evaluate(() => !!kbFilmNu), 'en speelt de film'); await d.keyboard.press('Escape'); ok(await d.evaluate(() => !kbOpen && !kbFilmNu), 'Esc sluit het boek en de film');
    const f = p.fouten.concat(q.fouten, d.fouten); ok(!f.length, 'stukken zonder fouten', f);
  };
  await Promise.all([['spel', spel], ['menu', menu], ['tel', tel], ['stuk', stuk]].filter(d => !deel || d[0] === deel).map(d => d[1]()));
  await br.close(); srv.close(); console.log(fout ? fout + ' FOUT' : 'alles goed'); process.exit(fout ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
