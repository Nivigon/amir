// De eigen toetsen (TOETS, notities/toetsen.md): toetsen kiezen in Settings met echte toetsaanslagen, wisselen, weghalen, bewaren, en in een
// straat kijken of Amir op de nieuwe toets loopt, springt en slaat en niet meer op de oude; de toetsnamen in beeld en in de zinnen.
//   node tools/toetsen_test.js [uitmap]      meldt OK of FOUT, exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/toetsen';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
  await p.addInitScript(() => { setInterval(() => { const k = document.getElementById('laadstart'); if (k && k.classList.contains('klaar') && !k.disabled) k.click(); }, 300); });
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html', zeg = (f, a) => p.evaluate(f, a), wacht = ms => p.waitForTimeout(ms);
  const klaar = async () => { await p.waitForFunction(() => typeof wijkSpeel === 'function' && typeof mpSoloOpen === 'function' && typeof toetsLijst === 'function', null, { timeout: 90000 }); await wacht(1000); };
  const foto = n => p.screenshot({ path: path.join(UIT, n + '.png') });
  await p.goto(url, { waitUntil: 'domcontentloaded' }); await klaar();
  // 1. standaard verandert er niets
  meld(await zeg(() => !toetsEigen && tz('Press [F] or Q') === 'Press [F] or Q' && tk('S+F') === 'S+F' && localStorage.getItem('amir.toetsen') === null), 'zonder keuze: alles standaard');
  // 2. Settings, met echte toetsen
  await zeg(() => { rolEl && rolEl.classList && rolEl.classList.remove('on'); INSTEL.tab = 'toets'; instelOpen('besturing'); }); await wacht(300); await foto('1_standaard');
  const knop = (naam, i) => p.locator('#toetslijst > div', { has: p.locator('span:first-child', { hasText: new RegExp('^' + naam + '$') }) }).locator('button').nth(i);
  const kies = async (naam, i, toets) => { await knop(naam, i).click(); await p.keyboard.press(toets); await wacht(60); };
  const st = id => zeg(id => toetsNu[id].join(), id), tekst = () => zeg(() => document.getElementById('toetsmeld').textContent.replace(/\u2060/g, ''));
  await knop('Strike, hold to throw', 0).click(); await wacht(50); await foto('2_wacht'); await p.keyboard.press('Escape');
  meld(await zeg(() => instelAan && !toetsLuister) && await st('slag') === 'f', 'Escape stopt alleen het wachten');
  await kies('Strike, hold to throw', 0, 'j'); meld(await st('slag') === 'j', 'slaan op J');
  await kies('Pick up, open, talk', 0, 'f'); meld(await st('pak') === 'f', 'pakken op F');
  await kies('Dive roll', 0, 'f'); meld(await st('rol') === 'f' && await st('pak') === 'v' && /Swapped.* V\.$/.test(await tekst()), 'een bezette toets wisselt: ' + await tekst()); await foto('3_gewisseld');
  await kies('Shove', 1, 'j'); meld(await st('duw') === 'x' && /only key/.test(await tekst()), 'de enige toets van iets anders pak je niet af'); await p.keyboard.press('Escape');
  await kies('Crouch', 0, 'Enter'); meld(/browser/.test(await tekst()), 'Enter mag niet'); await p.keyboard.press('Backspace'); meld(await st('buk') === 's', 'Backspace haalt er een weg');
  await kies('Crouch', 0, 'Backspace'); meld(await st('buk') === 's' && /at least one/.test(await tekst()), 'de laatste toets blijft'); await p.keyboard.press('Escape');
  await kies('Run left', 0, 'g'); await kies('Quick slot 1', 0, 'Space'); meld(await st('vak1') === 'space' && !(await st('spring')).includes('space'), 'spatie op snelvak 1, en weg bij springen');
  await knop('Jump', 0).click(); await p.keyboard.press('Space'); await wacht(60); meld(!await zeg(() => toetsLuister), 'spatie kiezen drukt de knop niet nog eens in');
  await kies('Quick slot 1', 0, '4');
  meld(await zeg(() => TOETS_ACT.flatMap(a => toetsNu[a.id]).every((t, i, L) => L.indexOf(t) === i)), 'geen toets staat dubbel');
  const voor = await zeg(() => JSON.stringify(TOETS_ACT.map(a => toetsNu[a.id]))); await p.reload({ waitUntil: 'domcontentloaded' }); await klaar();
  meld(await zeg(() => JSON.stringify(TOETS_ACT.map(a => toetsNu[a.id]))) === voor, 'bewaard na herladen');
  // 3. de zinnen en opschriften: slaan J, pakken V, rollen F, hurken S, links G en A
  const zin = await zeg(() => [['Press [F], then hold F. Press E, roll V', 'Press [J], then hold J. Press V, roll F'], ['You found an amulet, I said. A man.', 'You found an amulet, I said. A man.'], ['Druk op E bij de deur', 'Druk op V bij de deur'],
    ['Hover or hold Shift for details', 'Hover or hold Shift for details'], ['Tap down twice', 'Tap S twice'], ['Ctrl+E', 'Ctrl+E'], ['to go down', 'to go down'], ['hold [DOWN]', 'hold [S]']].filter(([a, b]) => { const u = toetsTekst(a), n = toetsTekst(u); return u.replace(/\u2060/g, '') !== b || n !== u; }));
  meld(!zin.length, 'zinnen ' + JSON.stringify(zin)); meld(await zeg(() => tk('S+F') + tk('\u2193') + MENTOR_TOETS.E + MENTOR_TOETS.DOWN) === 'S+JSVS', 'opschriften');
  // 4. in een straat: loopt, springt, slaat en rolt hij op de nieuwe toets
  await zeg(() => { wantSound = false; try { localStorage.setItem('amir.lang', 'en'); } catch (e) {} mpSoloOpen(); wijkModusOpen = () => true; wijkModusZet('normal'); wijkSpeel(0); document.getElementById('wijkga').click(); });
  await p.waitForFunction(() => !laadWacht && running && !paused && pvp && pvp.coop && pvp.coop.fase === 'ep', null, { timeout: 90000 }); await wacht(1500);
  await zeg(() => { window.__k = []; addEventListener('keydown', e => __k.push(e.key)); addEventListener('keyup', e => __k.push('-' + e.key)); for (const n of ['startJump', 'thrPress', 'rolStart']){ const f = window[n]; window[n] = function(){ __k.push(n); return f.apply(this, arguments); }; } });
  const druk = async (t, ms = 120) => { await zeg(() => { __k.length = 0; }); const x = await zeg(() => world); await p.keyboard.down(t); await wacht(ms); const los = await zeg(() => world); await p.keyboard.up(t); await wacht(40); return { k: await zeg(() => __k.slice()), dx: los - x }; };
  let u = await druk('g', 500); meld(Math.abs(u.dx) > 5 && u.k.includes('ArrowLeft') && u.k.includes('-ArrowLeft') && await zeg(() => !keys.ArrowLeft), 'G loopt naar links (' + Math.round(u.dx) + ') en laat los');
  u = await druk('ArrowLeft', 400); meld(Math.abs(u.dx) < 5, 'pijl links loopt niet meer (' + Math.round(u.dx) + ')'); await wacht(300);
  u = await druk('Space'); meld(u.k.includes('startJump'), 'spatie springt: ' + u.k); await wacht(900);
  u = await druk('j'); meld(u.k.includes('thrPress'), 'J slaat'); await wacht(900);
  u = await druk('f'); meld(u.k.includes('rolStart') && !u.k.includes('thrPress'), 'F rolt en slaat niet'); await wacht(900);
  u = await druk('e'); meld(u.k.includes('Unidentified'), 'E doet niets meer: ' + u.k);
  await p.keyboard.down('g'); await p.keyboard.down('a'); await p.keyboard.up('g'); meld(await zeg(() => !!keys.a), 'twee toetsen voor links: de andere blijft'); await p.keyboard.up('a');
  await p.keyboard.down('s'); await p.keyboard.down('Shift'); await p.keyboard.up('s'); await p.keyboard.up('Shift'); meld(await zeg(() => !keys.s && !keys.S), 'hurken blijft niet hangen');
  await zeg(() => flashHint('Press E at the door, hold F to throw', 9000)); await wacht(400); meld((await zeg(() => hintEl.textContent)).replace(/\u2060/g, '') === 'Press V at the door, hold J to throw', 'de balk onderin');
  await foto('4_straat');
  // de schermen: openen en sluiten met de eigen toets, en de pijltjes kiezen er gewoon
  await zeg(() => { toetsNu.boek = ['p']; toetsNu.links = ['g']; toetsNu.buk = ['arrowright']; toetsNu.rechts = ['d']; toetsToepas(); });
  await p.keyboard.press('p'); await wacht(500); meld(await zeg(() => kbOpen), 'P opent het Kill Book'); await zeg(() => { const f = KeyboardEvent.prototype.stopImmediatePropagation; KeyboardEvent.prototype.stopImmediatePropagation = function(){ __k.push(this.key); return f.call(this); }; __k.length = 0; }); await p.keyboard.press('ArrowRight'); await wacht(200);
  meld(await zeg(() => __k.includes('ArrowRight')) && await zeg(() => MENUBALK.find(v => v.k === 'kill').el.querySelector('kbd').textContent === 'P'), 'pijl rechts blijft daar pijl rechts, en er staat P op de knop'); await foto('7_boek'); await p.keyboard.press('p'); await wacht(500); meld(await zeg(() => !kbOpen), 'P sluit het'); await p.keyboard.press('k'); await wacht(300); meld(await zeg(() => !kbOpen), 'K doet niets meer');
  // 5. terug naar standaard, in het Nederlands
  await p.keyboard.press('Escape'); await wacht(300); await zeg(() => { taalZet('nl'); INSTEL.tab = 'toets'; instelOpen('besturing'); }); await wacht(300); await foto('5_nederlands');
  await p.locator('#instd').click(); await wacht(100); meld(await zeg(() => !toetsEigen && localStorage.getItem('amir.toetsen') === null && hintEl.textContent === 'Press E at the door, hold F to throw'), 'Back to default: alles terug, ook de tekst'); await foto('6_terug');
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await wacht(400); meld(await zeg(() => !instelAan && !paused), 'Escape sluit Settings en de pauze'); await wacht(600);
  u = await druk('f'); meld(u.k.includes('thrPress'), 'F slaat weer');
  console.log(fouten ? fouten + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
