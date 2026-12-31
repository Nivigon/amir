// De Nederlandse tips (TAAL, notities/taal.md): staat het spel op Nederlands, is dan elke zin van The Back Streets, de les met
// The First Knot, The Snake Pit en de gids vertaald, en past hij in zijn vak. Opent elke straat, leest wat er op het scherm staat en meldt
// welke zinnen nog Engels zijn. Wisselt ook van taal tijdens het spel. Maakt schermafdrukken en meldt OK of FOUT.
//   node tools/taal_test.js [uitmap]   (standaard /tmp/taal)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/taal';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });   // laag en smal: hier loopt een zin het eerst uit zijn vak
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' }), wacht = ms => p.waitForTimeout(ms);
  const tot = (f, ms) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof wijkSpeel === 'function' && typeof mpSoloOpen === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => taalZet('nl'));
  // 1. de bron: elke zin voor de speler heeft een vertaling, en de toetsblokjes blijven staan
  const bron = await p.evaluate(() => {
    const uit = [], toets = s => (s.match(/\[[A-Z]+\]/g) || []).sort().join(), naam = new Set(['REVIVE']);
    let n = 0;
    const kijk = (waar, s) => { if (!s) return; n++; const t = taalZin(s); if (t === s && !['Checkpoint', 'Perfect?', 'Nightfang', 'Moonwind Vipers', 'Stoneglow', 'The Hyena', 'The Scorpion', 'Start'].includes(s)) uit.push(waar + ': ' + s); else if (toets(t) !== toets(s)) uit.push(waar + ' (toetsen): ' + s); if (t.includes('\u2014')) uit.push(waar + ' (streep): ' + t); };
    WIJK_LEVELS.forEach((lv, i) => { const w = 'straat ' + (i + 1), N = lv.nieuw || {};
      (N.regels || []).length && kijk(w + ' intro', N.regels.join(' ')); (N.tips || []).forEach(t => kijk(w + ' laadtip', t)); (N.slagen || []).forEach(S => { kijk(w + ' slag', S.kop); kijk(w + ' slag', S.zin); }); kijk(w + ' tip na een val', N.tip);
      (lv.tips || []).forEach(t => kijk(w + ' tip', t.t)); kijk(w + ' speerpunt', lv.truc && lv.truc.tekst); kijk(w + ' kado', lv.kado && lv.kado.tekst); kijk(w + ' bonus', lv.bonus && lv.bonus.tekst);
      (lv.hinderlagen || []).forEach(h => { kijk(w + ' hinderlaag', h.vecht || 'FIGHT!'); (h.shots || []).forEach(s => kijk(w + ' banner', s.t)); });
    });
    for (const k in KNOOP.tekst) kijk('amulet', KNOOP.tekst[k]); kijk('amulet', KNOOP.sfeer);
    for (const a of [3, 2, 1]){ kijk('amulet', 'Blocks ' + a + '% of all hits. A blocked hit costs you no life.'); kijk('amulet', 'Blocks ' + a + '% of all hits. A blocked hit costs you no life. Your Gris-gris is tied to it and adds 10%.'); }
    // de gids: alles wat een zin is in zijn verhaal
    const loop = (w, o, sleutel) => { if (typeof o === 'string'){ if (/[.!?\]]$/.test(o) && /^[A-Z]/.test(o)) kijk(w + ' gids ' + sleutel, o); }
      else if (o && typeof o === 'object') for (const k in o) if (!/stem|geluid|img|src|muziek/i.test(k)) loop(w, o[k], k); };
    for (const lv of TUT_LEVELS) if (lv.mentor) loop(lv.name, lv.mentor, '');
    loop('rem', MENTOR.rem.zeg, 'rem'); loop('rolles', ROL_LES, 'rolles');
    for (const k in POP_KNOP) POP_KNOP[k].forEach(s => { if (!/^\[/.test(s) && s !== 'Roll') kijk('knop', s); });
    // The Snake Pit: de kaarten, het menu, de banners en alles wat Mchanga zegt
    const alles = (w, o) => { if (typeof o === 'string') kijk(w, o); else if (o && typeof o === 'object') Object.values(o).forEach(q => alles(w, q)); };
    alles('Mchanga', AM_LES.tekst); alles('Mchanga stem', AM.tekst);
    for (const R of AM_LES.dieren.concat(AM_LES.rondes)){ alles('ronde', [R.naam, R.pag, R.win]); }
    for (const k in AM_LES.kaarten){ const K = AM_LES.kaarten[k]; alles('kaart ' + k, [K.zin, K.doe, K.na, K.tips || [], (K.tips || []).map(q => AM_LES.tekst.nogEens + ' ' + q)]); }
    alles('menu', ['How to beat it', 'How to beat them', 'Not yet', 'Fight!', 'The beasts', 'A lesson', 'The Challenge', 'Into the Back Streets', 'Open the city gate', 'How do I get up there?', 'Hyena: another gate  (new)', 'Easy  ✓', 'Hard  (title: Snake Stiller)  ✓']);
    alles('banner', ['Beast 1 of 4', 'Round 2 of 3', 'Round 2 of 3 is coming', 'The snakes are next', 'Round won!', 'Snake Pit conquered!', 'Challenge won!', 'Hard  |  Title earned: Snake Stiller', 'Stoneglow  |  The Challenge is open']);
    return { n, uit };
  });
  bron.uit.forEach(t => console.log('     nog Engels: ' + t));
  meld(!bron.uit.length, bron.n + ' zinnen in de bron nagekeken, ' + bron.uit.length + ' nog Engels');
  // 2. wat er echt op het scherm staat: losse Engelse woorden, en tekst die buiten zijn vak loopt
  const lees = wat => p.evaluate(wat => {
    const EN = /\b(the|you|your|and|with|then|when|he|his|are|not|this|that|street|cleared|waiting|loading|wait|throw|stab|jump|again|life|lives|round|fell|press|hold|block|title)\b/i;
    const NAAM = /The Back Streets|Play Points Shop|Survival|Nightmare|Ishmul|The First Knot|The Hyena|The Scorpion|The Nightfang|Moonwind Vipers|The Stoneglow|The Snake Pit|Cage Man|Whip Man|Shield Bandit/g, uit = [], kaal = WIJK_LEVELS.flatMap(l => [l.name, l.name.replace(/^[^:]*: /, ''), (l.nieuw || {}).naam, (l.kado || {}).naam, (l.bonus || {}).naam]).filter(Boolean);
    const namen = [...document.querySelectorAll('.wkado b, #laadnaam, #laadraid h2, #laadraid h3, #laadraid b, #invkaart b')].map(q => q.textContent);
    for (const w of wat){ const el = document.querySelector(w); if (!el || !el.getClientRects().length) continue;
      const loop = document.createTreeWalker(el, 4), zien = getComputedStyle(el);
      for (let t; (t = loop.nextNode());){ const o = t.parentElement, s = t.nodeValue.trim(); if (!s || !o.getClientRects().length || namen.includes(o.textContent) || o.closest('kbd')) continue;
        let k = s; for (const q of kaal) k = k.split(q).join(''); if (EN.test(k.replace(NAAM, ''))) uit.push('Engels ' + w + ': ' + s);
        const r = document.createRange(); r.selectNodeContents(t); const q = r.getBoundingClientRect(), v = o.getBoundingClientRect();
        if (q.left < -1 || q.right > innerWidth + 1 || q.right > v.right + 2 && getComputedStyle(o).display !== 'inline') uit.push('buiten het vak ' + w + ': ' + s + ' (' + Math.round(q.right) + ' van ' + Math.round(Math.min(v.right, innerWidth)) + ')'); }
    }
    return uit;
  }, wat);
  const scherm = async (naam, wat) => { const u = await lees(wat); u.forEach(t => console.log('     ' + t)); meld(!u.length, naam); };
  const WIJK_N = await p.evaluate(() => WIJK_LEVELS.length);
  for (let i = 0; i < WIJK_N; i++){
    const w = 'straat ' + (i + 1), m = i === WIJK_N - 1 ? 'nightmare' : 'normal';
    await p.evaluate(([i, m]) => { if (pvp) mpNaarLobby(); wijkModusOpen = () => true; wijkModusZet(m); wijkSpeel(i); }, [i, m]); await wacht(400);
    await scherm(w + ': het startpaneel', ['#wijkui']); if (!i) await foto('paneel_start');
    await p.evaluate(() => document.getElementById('wijkga').click()); await wacht(900);
    await scherm(w + ': het laadscherm', ['#laad']);
    if (!await tot(() => { const k = document.getElementById('laadstart'); return k && k.classList.contains('klaar') && !k.disabled; }, 120000)){ meld(false, w + ': de knop Start komt'); continue; }
    await wacht(300); await scherm(w + ': het laadscherm met Start', ['#laad']);
    if (await p.evaluate(() => !!(WIJK_LEVELS[wijkS.i].nieuw.slagen && wijkModus() !== 'nightmare')))
      meld(await p.evaluate(() => { const im = [...document.querySelectorAll('.slag img')], S = WIJK_LEVELS[wijkS.i].nieuw.slagen, k = document.getElementById('laadstart').getBoundingClientRect(), ul = document.querySelector('.wijktekst ul').getBoundingClientRect(), kop = document.querySelector('.wijktekst .ws').getBoundingClientRect();
        return im.length === S.length && im.every((q, i) => q.naturalWidth === S[i].ms.length * 440 && q.getAnimations().length === 2) && document.querySelectorAll('.slag kbd').length === S.length && kop.top >= 0 && ul.bottom <= innerHeight && (ul.bottom <= k.top || ul.left >= k.right); }), w + ': de voorbeelden bij de tips bewegen en passen'); await foto('laad' + (i + 1));
    await p.evaluate(() => document.getElementById('laadstart').click());
    if (!await tot(() => !laadWacht && running && pvp && pvp.coop && pvp.coop.fase === 'ep', 60000)){ meld(false, w + ' begint'); continue; }
    await p.evaluate(() => { clearInterval(window._v); window._v = setInterval(() => { invuln = 1; }, 40); }); await wacht(700);
    await scherm(w + ': het spel (banner, stand, tip)', ['#pvphud', '#hint']); if (!i) await foto('spel');
    // elke tip en banner van deze straat, een voor een in beeld
    const zinnen = await p.evaluate(() => { const l = WIJK_LEVELS[wijkS.i]; return { t: (l.tips || []).map(q => q.t), b: [...new Set((l.hinderlagen || []).flatMap(h => [...(h.shots || []).map(s => s.t), h.vecht || 'FIGHT!']).filter(Boolean))] }; });
    let u = [];
    for (const t of zinnen.t){ await p.evaluate(t => flashHint(t, 3000), t); await wacht(120); u.push(...await lees(['#hint'])); if (await p.evaluate(() => hintEl.getBoundingClientRect().bottom > document.getElementById('pvpscore').getBoundingClientRect().top)) u.push('over de stand: ' + t); }
    if (zinnen.t.length) await foto('tip' + (i + 1));
    for (const t of zinnen.b){ await p.evaluate(t => pvpBanner(t, 2), t); await wacht(120); u.push(...await lees(['#pvphud'])); }
    u.forEach(t => console.log('     ' + t)); meld(!u.length, w + ': ' + zinnen.t.length + ' tips en ' + zinnen.b.length + ' banners in beeld');
    if (i === 0){                                     // van taal wisselen tijdens het spel
      const s = await p.evaluate(async t => { const wacht = ms => new Promise(r => setTimeout(r, ms)), nu = () => [document.getElementById('hint').textContent, document.getElementById('pvpbanner').textContent, document.getElementById('pvpscore').textContent].join(' | ');
        flashHint(t, 9000); pvpBanner('Behind you!', 8); await wacht(200); const a = nu(); taalZet('en'); await wacht(200); const e = nu(); taalZet('nl'); await wacht(200); return { a, e, b: nu() }; }, zinnen.t[0]);
      meld(s.a === s.b && s.a !== s.e && /^See the gourd|^[A-Z].*Behind you!/.test(s.e), 'wisselen tijdens het spel: ' + s.e.slice(0, 60) + ' <> ' + s.a.slice(0, 60));
    }
    await p.evaluate(() => wijkToon('dood')); await wacht(400); await scherm(w + ': het paneel na een val', ['#wijkui']); if (!i) await foto('paneel_val');
    await p.evaluate(() => wijkToon('klaar')); await wacht(400); await scherm(w + ': het paneel als hij gehaald is', ['#wijkui']); if (!i || i === WIJK_N - 1) await foto('paneel_klaar' + (i + 1));
  }
  // 3. de les met The First Knot: de tas, het kaartje, de buff
  await p.evaluate(() => { if (pvp) mpNaarLobby(); localStorage.removeItem(WIJK.key); wijkModusZet('easy'); wijkSpeel(0); document.getElementById('wijkga').click(); });
  await tot(() => { const k = document.getElementById('laadstart'); return k && k.classList.contains('klaar') && !k.disabled; }, 120000); await p.evaluate(() => document.getElementById('laadstart').click());
  await tot(() => !laadWacht && running && pvp && pvp.coop && pvp.coop.fase === 'ep', 60000); await wacht(600);
  await p.evaluate(() => { knoopPak(); invUIOpen(); }); await wacht(400); await scherm('de tas met het amulet erin', ['#invui']);
  await p.click('.invvak[aria-label="The First Knot"]').catch(() => meld(false, 'het amulet is aan te klikken')); await wacht(300); await scherm('het amulet gekozen', ['#invui']); await foto('amulet');
  meld(await p.evaluate(() => /^Houdt 3% van alle klappen tegen\./.test(document.getElementById('invuitleg').textContent) && document.getElementById('invkort').textContent.startsWith('Houdt 3%')), 'de uitleg met 3%, ook op het bord');
  await p.click('#invgebruik'); await wacht(300); await scherm('het amulet om', ['#invui']);
  meld(await p.evaluate(() => document.getElementById('invkort').textContent === taalZin(KNOOP.tekst.om)), 'de melding na Aandoen');
  await p.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true })); }); await wacht(200); await foto('amulet_om');
  await p.click('#invgebruik'); await wacht(300); await scherm('het amulet af', ['#invui']); await p.click('#invgebruik'); await p.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift', bubbles: true })); invUIDicht(); }); await wacht(500);
  const buff = () => p.evaluate(() => [...document.querySelectorAll('#buffrij [data-uitleg]')].map(q => q.dataset.uitleg).join());
  const bNl = await buff(); await p.evaluate(() => taalZet('en')); await wacht(300); const bEn = await buff(); await p.evaluate(() => taalZet('nl')); await wacht(300);
  meld(/^Houdt 3%/.test(bNl) && /^Blocks 3%/.test(bEn) && await buff() === bNl, 'de buff wisselt mee: ' + bNl);
  // 4. de gids: de wolk is de ondertitel bij zijn Engelse stem
  for (const n of [0, 1, 2]){
    await p.evaluate(n => { if (pvp) mpNaarLobby(); setLevel(n, TUT_LEVELS); runReset(); beginPlay('normal'); }, n); await tot(() => !laadWacht && running && !paused, 120000);
    const ok = await tot(() => mentor && mentor.wolkTekst && mentor.wolkPlek, 30000); await wacht(600); await foto('gids' + (n + 1));
    const s = await p.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)), nl = mentor.wolkTekst; taalZet('en'); await w(200); const en = mentor.wolkTekst; taalZet('nl'); await w(100);
      // elke zin in zijn wolk: hoeveel regels, en past die in beeld
      const k = Math.max(0.75, Math.min(1.25, H / 720)), fs = Math.round(MENTOR.wolk.font * k), hoog = []; let langst = 0;
      const loop = o => { if (typeof o === 'string'){ if (/^[A-Z].*[.!?\]]$/.test(o)){ const r = mentorWolkRegels(tz(o), MENTOR.wolk.max * k, fs), e = mentorWolkRegels(o, MENTOR.wolk.max * k, fs).length; langst = Math.max(langst, r.length); if (r.length > 4 || r.length > e + 1 || r.some(q => q.b > MENTOR.wolk.max * k + 2)) hoog.push(r.length + '/' + e + ' ' + tz(o)); } } else if (o && typeof o === 'object') Object.values(o).forEach(loop); };
      loop(mentor.def); return { nl, en, hoog, langst, naam: level.name };
    });
    s.hoog.forEach(t => console.log('     lange wolk: ' + t));
    meld(ok && s.nl && s.nl !== s.en && !s.hoog.length, s.naam + ': ' + s.en + ' <> ' + s.nl + ' (hooguit ' + s.langst + ' regels)');
  }
  // 5. The Snake Pit: de kaart van elk dier, het venster van Mchanga en zijn ondertitel
  await p.evaluate(() => { try { localStorage.setItem(AM_LES.dierSleutel, '0'); } catch (e) {} setLevel(TUT_LEVELS.indexOf(TUT_3), TUT_LEVELS); runReset(); beginPlay('normal'); }); await tot(() => !laadWacht && running && am && amLesS, 120000);
  await tot(() => am.fase === 'vraag', 30000); await wacht(1500); await foto('pit_praat');
  for (const [i, dier] of [[0, 'hyena'], [2, 'scorp'], [0, 'zwart'], [1, 'knock'], [2, 'fosfor']]){
    await p.evaluate(([i, dier]) => { if (AM_LES.dieren[i].dier === dier) amDierPraat(i); else { amLesS.r = i; amLesS.dier = null; amLesS.ch = null; amRondePraat(AM_LES.rondes[i], []); } dierKaartToon(); }, [i, dier]); await wacht(900);
    await scherm('de kaart van ' + dier, ['#dierkaart']); await foto('kaart_' + dier);
    const past = await p.evaluate(() => { const a = document.querySelector('#dierkaart .dktekst'), k = document.querySelector('#dierkaart .dkstart').getBoundingClientRect(), e = a.lastElementChild.getBoundingClientRect(), b = a.firstElementChild.getBoundingClientRect(); return b.top >= 0 && (e.bottom <= k.top || e.left >= k.right); });
    meld(past, 'de kaart van ' + dier + ' past boven de knop Start');
    const w = await p.evaluate(() => { const nu = () => document.querySelector('#dierkaart .dkzin').textContent + document.querySelectorAll('#dierkaart li').length + document.querySelectorAll('#dierkaart li kbd').length, a = nu(); taalZet('en'); const e = nu(); taalZet('nl'); return { a, e, b: nu() }; });
    meld(w.a === w.b && w.a !== w.e && w.e.slice(-2) === w.a.slice(-2), 'de kaart wisselt mee van taal, met dezelfde toetsen');
    await p.evaluate(() => dierKaartNee()); await wacht(200);
  }
  await p.evaluate(() => { amDierPraat(1); am.pag = amPaginas().length - 1; amTkZet(amPaginas()[am.pag], 0); amTkAf(); }); await wacht(500); await foto('pit_menu');
  // hooguit vier regels in het venster (amPaneel kapt af), met en zonder keuzes, en de ondertitel binnen beeld
  const pit = await p.evaluate(() => {
    const uit = [], echt = amTekstRegels, T = AM_LES.tekst; let max = 0;
    const meet = (s, k) => { let n = 0; amTekstRegels = (a, w) => { const r = echt(a, w); n = r.length; return r; }; amPaneel(tz(s), 999, k ? { opties: k.map(q => tz(q.t)), cur: 0, klaar: 1 } : null, !k); amTekstRegels = echt; max = Math.max(max, n); if (n > 4) uit.push(n + ' regels: ' + tz(s)); };
    const plat = o => typeof o === 'string' ? [o] : Object.values(o).flatMap(plat);
    for (const s of plat(T).concat(AM_LES.dieren.concat(AM_LES.rondes).flatMap(R => [...R.pag, R.win]))) meet(s, null);
    for (const s of [T.klaar, T.chDood, T.chNa, T.hoofd, T.hoofdTerug, T.ch[2]]) meet(s, s === T.klaar ? amLesVecht().concat([{ t: 'How to beat it' }]) : s === T.ch[2] ? amChKeuzes() : amLesHoofd());
    for (const s of [T.terug, T.weer, T.verder, T.dierKies]) meet(s, [AM_NEE].concat(AM_LES.dieren.map(R => ({ t: R.naam + '  (new)' }))));
    meet(T.stad[2], [AM_NEE, { t: 'Open the city gate' }, { t: 'How do I get up there?' }]); meet(T.klim[4], [AM_NEE, { t: 'Open the city gate' }]);
    return { uit, max };
  });
  pit.uit.forEach(t => console.log('     te lang: ' + t)); meld(!pit.uit.length, 'alles wat Mchanga zegt past in zijn venster (hooguit ' + pit.max + ' regels)');
  // drie keer vallen: de ondertitel is Nederlands
  await p.evaluate(() => { amDierPraat(2); amLesRondeStart(); }); await wacht(1200); await foto('pit_banner');
  const val = await p.evaluate(async () => { const uit = []; for (let k = 0; k < 3; k++){ amDierVang(); uit.push(am.tk.tekst); await new Promise(r => setTimeout(r, 300)); if (k < 2) am.fase = 'vecht'; } am.tk.t = 99; return uit; }); await wacht(400); await foto('pit_val');
  meld(/^Terug!/.test(val[0]) && /^Rol door/.test(val[1]) && /^Sta op, kleintje! Gooi/.test(val[2]), 'na een val: ' + val.join(' | '));
  // 6. op Engels staat er weer precies de bron
  meld(await p.evaluate(() => { taalZet('en'); const t = WIJK_LEVELS[0].tips[0].t; return tz(t) === t && tz('FIGHT!') === 'FIGHT!'; }), 'op Engels verandert er niets');
  console.log(fouten ? fouten + ' fouten' : 'alles goed'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
