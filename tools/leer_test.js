// De kaart van een nieuwe ability in de lessen (LEER): het vak staat er eerst niet, dan de kaart, en daarna het vak op de actiebalk.
// Loopt elk station met `leer` langs, in het Engels, en de lage zwaai ook in het Nederlands. Ongeveer een minuut.
// node tools/leer_test.js [map voor de afdrukken]      Exitcode 1 bij een misser
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), uit = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  if (uit) fs.mkdirSync(uit, { recursive: true });
  const b = await chromium.launch();
  for (const [naam, n, ids, nl] of [['The First Hunt', 0, ['rol']], ['The Spear', 1, ['zwaai', 'worp'], true], ['The Blind Strike', 2, ['stof', 'fullcircle', 'rolworp']]]){
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => meld(false, naam + ': fout in de pagina: ' + e.message));
    p.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
    await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof TUT_LEVELS !== 'undefined'); await p.waitForTimeout(1200);
    const vakken = () => p.evaluate(() => BALK.filter(v => v.el && v.el.classList.contains('on')).map(v => v.id));
    for (const taal of nl ? ['en', 'nl'] : ['en']){
      await p.evaluate(([n, taal]) => { if (taal === 'nl') taalZet('nl'); setLevel(n, TUT_LEVELS); runReset(); beginPlay('normal'); }, [n, taal]);
      await p.waitForFunction(() => !laadWacht && mentor && mentor.spoor && running, null, { timeout: 60000 }); await p.waitForTimeout(500);
      const begin = await vakken(); meld(!ids.some(i => begin.includes(i)), naam + ': aan het begin staat er nog geen vak voor ' + ids.join(', ') + ' (' + begin + ')');
      if (n === 0) meld(!begin.includes('zwaai') && !begin.includes('worp'), naam + ': zonder speer geen lage zwaai en geen worp op de balk');
      for (const id of ids){
        await p.evaluate(id => { const m = mentor, S = m.def.stations, i = S.findIndex(s => s.leer === id); let k = -1;
          for (let j = 0; j < i; j++) if (S[j].seg != null) k = S[j].seg;
          m.rust = k; m.seg = -1; m.i = i; m.fase = 'wacht'; m.eis = {}; m.t = 0; world = mentorX() + 150; }, id);
        await p.waitForFunction(() => mentor.leerT > 1, null, { timeout: 20000 });
        const K = await p.evaluate(id => ({ aan: leerEl.className, naam: leerEl.querySelector('b').textContent, goed: tz(LEER[id].naam), wolk: mentorTekstNu() }), id);
        meld(K.aan === 'on' && K.naam === K.goed && !K.wolk && !(await vakken()).includes(id), naam + ': de kaart "' + K.naam + '", de gids zwijgt en het vak is er nog niet');
        if (uit) await p.screenshot({ path: path.join(uit, id + '_' + taal + '.png') });
        await p.waitForFunction(() => mentor.leerI === mentor.i, null, { timeout: 20000 }); await p.waitForTimeout(200);
        const N = await p.evaluate(() => ({ weg: leerEl.className === '', wolk: mentorTekstNu() }));
        meld(N.weg && !!N.wolk && (await vakken()).includes(id), naam + ': daarna staat het vak op de balk en praat de gids');
        if (uit) await p.screenshot({ path: path.join(uit, id + '_' + taal + '_na.png') });
      }
      const ring = await p.evaluate(() => { const uit = []; ctx.save(); for (const t of ['That is the Full Circle. Gold', 'Trick two: the roll throw. First', 'Verblind hem: zand in de ogen, dan de rolworp.']) uit.push(mentorWolkRegels(t, 380, 19).flatMap(r => r.delen).filter(d => d.abil).length); ctx.restore(); return uit.join(); });
      if (n === 2) meld(ring === '1,1,2', naam + ': de namen in de tekst krijgen een balkje (' + ring + ')');
    }
    await p.close();
  }
  await b.close(); srv.close(); console.log(mis ? mis + ' misser(s)' : 'alles goed'); process.exit(mis ? 1 : 0);
});
