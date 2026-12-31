// De kaart van een nieuwe ability in de lessen (LEER): het vak staat er eerst niet, dan de kaart, en daarna het vak op de actiebalk.
// Loopt elk station met `leer` langs, in het Engels, en de lage zwaai ook in het Nederlands. Ongeveer een minuut.
// node tools/leer_test.js [map voor de afdrukken] [--les 0, 1 of 2] [--laag] (een laag venster, 1536x702)      Exitcode 1 bij een misser. De drie lessen kunnen naast elkaar
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), A = process.argv.slice(2).filter(a => a !== '--laag'), L = A.indexOf('--les'), les = L < 0 ? null : Number(A.splice(L, 2)[1]), uit = A[0];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  if (uit) fs.mkdirSync(uit, { recursive: true });
  const b = await chromium.launch();
  for (const [naam, n, ids, nl] of [['The First Hunt', 0, ['rol']], ['The Spear', 1, ['zwaai', 'worp'], true], ['The Blind Strike', 2, ['stof', 'fullcircle', 'rolworp']]]){
    if (les != null && les !== n) continue;
    const p = await b.newPage({ viewport: process.argv.includes('--laag') ? { width: 1536, height: 702 } : { width: 1280, height: 720 } });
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
      if (n === 0) meld(!begin.length, naam + ': de balk is nog helemaal leeg');
      meld(await p.evaluate(ids => ids.every(i => !leerMag(i)), ids), naam + ': alles wat je hier leert zit nog op slot');
      // echt proberen, met de toets: de speer in de hand, stilstaan op de grond
      const probeer = id => p.evaluate(async id => {
        const wacht = ms => new Promise(r => setTimeout(r, ms)), T = (k, neer) => dispatchEvent(new KeyboardEvent(neer ? 'keydown' : 'keyup', { key: k }));
        for (let i = 0; i < 40 && (atkFrame >= 0 || swFrame >= 0 || swRecover > 0 || atkCooldown > 0 || rol || thr || stofA || shoveA || rolKoel > 0 || !onGround); i++) await wacht(100);
        spear = spearFound = true; spearX = null; jav = null; snakes.length = 0; stofKoel = 0; swLading = sweepMax(); let ja = false;
        const kijk = async n => { for (let i = 0; i < n; i++){ await wacht(16); ja = ja || !!(id === 'rol' ? rol : id === 'worp' ? thr : id === 'zwaai' ? swFrame >= 0 : stofA); } };
        if (id === 'rol'){ T('v', true); await kijk(10); T('v', false); }
        else { if (id !== 'worp'){ T('ArrowDown', true); await wacht(250); }
          T('f', true); await kijk(id === 'zwaai' ? 3 : 30); T('f', false); await kijk(15); T('ArrowDown', false); }
        await wacht(300); return ja;
      }, id);
      for (const id of ids){
        const echt = ['rol', 'worp', 'zwaai', 'stof'].includes(id);
        if (echt) meld(!await probeer(id), naam + ': ' + id + ' doet nog niets');
        await p.evaluate(id => { const m = mentor, S = m.def.stations, i = S.findIndex(s => s.leer === id); let k = -1;
          for (let j = 0; j < i; j++) if (S[j].seg != null) k = S[j].seg;
          m.rust = k; m.seg = -1; m.i = i; m.fase = 'wacht'; m.eis = {}; m.t = 0; m.stemI = -1; m.leerT = null; world = mentorX() + 150; }, id);
        await p.waitForFunction(() => mentor.stemI === mentor.i, null, { timeout: 20000 });
        meld(await p.evaluate(() => mentor.leerT == null && !!mentorTekstNu()), naam + ': eerst praat de gids, nog zonder kaart (' + id + ')');
        await p.waitForFunction(() => mentor.leerT > 1, null, { timeout: 20000 });
        const K = await p.evaluate(id => ({ aan: leerEl.className.replace(' plat', ''), naam: leerEl.querySelector('b').textContent, goed: tz(LEER[id].naam), wolk: mentorTekstNu() }), id);
        meld(/^on( zij)?$/.test(K.aan) && K.naam === K.goed && !!K.wolk && !(await vakken()).includes(id) && await p.evaluate(id => !leerMag(id), id), naam + ': de kaart "' + K.naam + '", zijn tekst staat erbij en het vak is er nog niet');
        if (uit) await p.screenshot({ path: path.join(uit, id + '_' + taal + '.png') });
        await p.waitForFunction(() => mentor.leerI === mentor.i, null, { timeout: 20000 }); await p.waitForTimeout(200);
        const N = await p.evaluate(id => ({ weg: leerEl.className === '', wolk: mentorTekstNu(), mag: leerMag(id), vak: BALK.some(v => v.id === id) }), id);
        meld(N.weg && !!N.wolk && N.mag && (await vakken()).includes(id) === N.vak, naam + ': daarna mag het, ' + (N.vak ? 'staat het vak op de balk' : 'zonder vak op de balk') + ' en praat de gids');
        if (echt) meld(await probeer(id), naam + ': en nu werkt ' + id);
        if (uit) await p.screenshot({ path: path.join(uit, id + '_' + taal + '_na.png') });
      }
      const ring = await p.evaluate(() => { const uit = []; ctx.save(); for (const t of ['That is the Full Circle. Gold', 'Trick two: the roll throw. First', 'Verblind hem: zand in de ogen, dan de rolworp.']) uit.push(mentorWolkRegels(t, 380, 19).flatMap(r => r.delen).filter(d => d.abil).length); ctx.restore(); return uit.join(); });
      if (n === 2) meld(ring === '1,1,2', naam + ': de namen in de tekst krijgen een balkje (' + ring + ')');
    }
    await p.close();
  }
  await b.close(); srv.close(); console.log(mis ? mis + ' misser(s)' : 'alles goed'); process.exit(mis ? 1 : 0);
});
