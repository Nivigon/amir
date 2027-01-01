// De quests (QST) en het nieuwe Kill Book (BOEK) in Stad 30, zie notities/quests.md:
//   node tools/quest_test.js [map voor de afdrukken] [--deel quest|log]
// quest: Bibi Shani's Bitter Medicine van het ! tot de beloning. log: het questlog (verbergen, opgeven), het Kill Book met zijn tabbladen, Nederlands, opnieuw beginnen.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), di = args.indexOf('--deel'), deel = di >= 0 ? args.splice(di, 2)[1] : null, map = args[0] || null, ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } }), fouten = [];
  p.on('pageerror', e => fouten.push(e.message)); p.on('response', r => { if (r.status() === 404) fouten.push('404 ' + r.url()); });
  let goed = true; const kijk = (ok, w, x) => { if (!ok) goed = false; console.log((ok ? 'OK   ' : 'FOUT ') + w + (!ok && x !== undefined ? ' ' + JSON.stringify(x) : '')); };
  const ev = (f, a) => p.evaluate(f, a), wacht = ms => p.waitForTimeout(ms), druk = async k => { await p.keyboard.press(k); await wacht(150); };
  const schiet = async n => { if (map){ fs.mkdirSync(map, { recursive: true }); await p.screenshot({ path: path.join(map, 'quest_' + n + '.png') }); } };
  const loop = async (toets, f) => { await p.keyboard.down(toets); await p.waitForFunction(f, null, { timeout: 25000 }).catch(() => kijk(false, 'aangekomen: ' + f)); await p.keyboard.up(toets); await wacht(300); };
  const Q = () => ev(() => qst.medicijn);
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'commit' });
    await p.waitForFunction(() => document.readyState === 'complete' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(1000);
    await ev(() => { setLevel(STAD_LEVELS.indexOf(STAD_30), STAD_LEVELS); beginPlay('medium'); });
    await p.waitForFunction(() => running && !laadWacht, null, { timeout: 120000 }); await wacht(1000);
    if (!deel || deel === 'quest'){
      kijk(await ev(() => shani.plek === 'sb' && qstTeken('shani') === '!' && !snakes.length), 'Shani staat buiten met een gouden !, nog geen slang');
      await loop('ArrowLeft', () => shaniKanPraten());
      await p.keyboard.press('e'); await wacht(100); await p.keyboard.press('e'); await wacht(50);
      kijk(await ev(() => !!qv && paused), 'E opent het venster, het spel staat stil, en een tweede E telt nog niet');
      await wacht(600); await schiet('vraag'); await druk('Escape'); kijk((await Q()).fase === 'nieuw' && await ev(() => !qv && !paused), 'Escape: niet nu');
      await druk('e'); await wacht(600); await druk('e'); kijk((await Q()).fase === 'bezig' && await ev(() => snakes.length === 1 && snakes[0].slaapt > 0), 'aangenomen: een slang, en hij slaapt');
      kijk(await ev(() => qstTeken('shani') === '?g' && /Find the snake/.test(qsEl.innerText)), 'grijs ? en de regel rechtsboven');
      const x = await ev(() => snakes[0].x);
      await loop('ArrowRight', () => Math.abs(world - snakes[0].x) < 1.6 * CHAR_H * nowScale());
      kijk(Math.abs(await ev(() => snakes[0].x) - x) < 5, 'hij ligt nog waar hij lag');
      for (let i = 0; i < 20 && await ev(() => snakes.some(s => s.state !== 'dying')); i++){ await ev(() => { facing = snakes[0].x > world ? 1 : -1; if (Math.abs(snakes[0].x - world) > 1.1 * CHAR_H * nowScale()) world += facing * 30; }); await p.keyboard.press(' '); await wacht(400); }
      await wacht(600); kijk((await Q()).stap === 1 && await ev(() => losTassen.some(t => t.d && t.d.ding === 'slangtand')), 'de slang is dood en laat zijn tand vallen', await Q());
      await ev(() => { world = losTassen.find(t => t.d.ding === 'slangtand').x; }); await wacht(300); await druk('e'); await wacht(300);
      kijk((await Q()).fase === 'klaar' && await ev(() => buitHeb('slangtand') && invGebruikt() === 0 && invVast('slangtand')), 'tand gepakt: kost geen plek en is niet weg te gooien', await Q());
      await loop('ArrowLeft', () => shaniKanPraten()); const g = await ev(() => goud);
      await druk('e'); await wacht(600); await druk('s'); await druk('e'); kijk((await Q()).fase === 'klaar', 'zonder keuze kun je niet inleveren');
      await druk('d'); await druk('e'); await schiet('beloning'); await druk('e'); await wacht(500);
      const r = await ev(() => ({ f: qst.medicijn.fase, goud, tas: { ...islotTas }, tand: buitHeb('slangtand') })); kijk(r.f === 'gedaan' && r.goud === g + 25 && r.tas.tgZwart === 1 && !r.tand, '25 goud en het gekozen ding, de tand is weg', r);
    }
    if (!deel || deel === 'log'){
      await ev(() => restart()); await wacht(600); kijk((await Q()).fase === 'nieuw', 'opnieuw beginnen zet de quest terug');
      await ev(() => qvOpen('medicijn')); await wacht(600); await p.click('#questvenster [data-op=ja]'); await wacht(200); kijk((await Q()).fase === 'bezig', 'aannemen met de muis');
      await druk('l'); await schiet('log'); kijk(await ev(() => qbAan && paused && /1 of 10/.test(qbEl.innerText)), 'L: het questlog, 1 van 10');
      await druk('d'); await druk('e'); kijk(!(await Q()).volg && !(await ev(() => qsEl.innerText)), 'Hide from screen: de regel is weg');
      await druk('d'); await druk('e'); kijk(await ev(() => qbZeker), 'Give up quest: eerst de vraag'); await druk('Escape'); kijk(await ev(() => qbAan && !qbZeker), 'Escape: toch niet');
      await druk('d'); await druk('d'); await druk('e'); await druk('a'); await druk('e'); kijk((await Q()).fase === 'nieuw' && await ev(() => !snakes.length), 'opgegeven: de slang is weg en Shani vraagt het opnieuw', await Q());
      await druk('k'); kijk(await ev(() => !qbAan && kbOpen && kbNb), 'K: van het questlog naar het nieuwe Kill Book');
      await ev(() => { const o = kbO(); KB.soorten.forEach(s => { o.g[s.id] = 1; o.t[s.id] = 1203; }); kbBewaar(); kbToon(); });
      kijk(await ev(() => [...document.querySelectorAll('.kbtab')].map(t => t.innerText.replace('!', '').trim()).join()) === 'Beasts,Outlaws,Elites', 'drie tabbladen, Items nog niet');
      await druk('a'); await druk('s'); kijk(await ev(() => kbOpTab && kbTab === 'mens'), 'A: naar de tabbladen, S: Outlaws'); await schiet('tabblad');
      await druk('d'); const eerst = await ev(() => kbKeus); await druk('s'); kijk(await ev(k => !kbOpTab && kbKeus !== k, eerst), 'D: terug in de lijst, S: de volgende');
      const over = await ev(() => { const uit = []; kbGids = id => !!kbVan(id).zwak; for (const t of ['en', 'nl']){ taalZet(t); for (const s of KB.soorten){ kbKies(s.id); const R = kbEl.querySelector('.kbrechts'), L = kbEl.querySelector('.kblijst');
        if (R.lastElementChild.getBoundingClientRect().bottom > R.getBoundingClientRect().bottom || L.scrollHeight > L.clientHeight + 1) uit.push(t + ' ' + s.id); } } return uit; });
      kijk(!over.length, 'elke bladzijde past, Engels en Nederlands', over);
      kijk(await ev(() => /Schurken/.test(kbEl.innerText)), 'Nederlands: Schurken'); await ev(() => taalZet('en')); await druk('k');
      kijk(await ev(() => !kbOpen && !paused), 'K sluit, het spel loopt');
    }
  } catch (e){ kijk(false, 'afgebroken: ' + e.message); await schiet('fout'); }
  kijk(!fouten.length, 'geen fouten of 404', fouten.slice(0, 5));
  await b.close(); srv.close(); process.exit(goed ? 0 : 1);
});
