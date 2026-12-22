// De arena met twee lagen in Stad 19 (ARN_BRES), gespeeld met echte toetsen: de knoppen Breach en Rubble, via de drie richels
// omhoog, over de looprand naar links, door de bres omlaag, en er in beide richtingen overheen springen.
// Meldt OK of FOUT en maakt schermafdrukken.   node tools/bres_test.js [uitmap] [--deel klim|1|1k|2|2k|zak]
// De delen (de klim, bres 1 en 2 met puin, 1k en 2k zonder puin, de knikkerzak) mogen naast elkaar draaien; zonder --deel alles.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const di = process.argv.indexOf('--deel'), DEEL = di > 0 ? process.argv[di + 1] : null, wil = d => !DEEL || DEEL === d;
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(os.tmpdir(), 'bres');
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); return ok; };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => { fouten++; console.log('FOUT pagina:', e.message); });
  p.on('response', r => { if (r.status() === 404 && !/favicon/.test(r.url())){ fouten++; console.log('FOUT 404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const tot = (f, a, ms) => p.waitForFunction(f, a, { timeout: ms, polling: 'raf' }).then(() => true, () => false);
  const stand = () => p.evaluate(() => { const m = arnMaat(nowScale()); return { px: Math.round((world - m.L) / m.k), h: +(ph / CHAR_H).toFixed(2), grond: onGround }; });
  const zet = (px, h) => p.evaluate(([px, h]) => { world = arnMaat(nowScale()).wx(px); ph = h * CHAR_H; pvh = 0; onGround = true; jump = null; valVan = ph; }, [px, h]);
  const voorbij = (toets, px, ms) => tot(([px, d]) => { const m = arnMaat(nowScale()), x = (world - m.L) / m.k; return d < 0 ? x <= px : x >= px; }, [px, toets === 'ArrowLeft' ? -1 : 1], ms);
  const loopTot = async (toets, px, ms = 9000) => { await p.keyboard.down(toets); const ok = await voorbij(toets, px, ms); await p.keyboard.up(toets); return ok; };
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(500);
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_19), STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => !laadWacht && running && am, null, { timeout: 120000 });
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  await wacht(500);
  const knop = id => p.evaluate(id => { const e = document.getElementById(id); return e && e.style.display !== 'none' ? e.textContent : null; }, id);
  const kies = async (bres, puin) => {
    for (let i = 0; i < 5 && await p.evaluate(() => arnBresKeus.bres) !== bres; i++) await p.click('#bresknop');
    if (puin != null && await p.evaluate(() => arnBresKeus.puin) !== puin) await p.click('#puinknop');
  };
  const LOOP = await p.evaluate(() => arnPlats(nowScale())[0].topH / CHAR_H);

  if (wil('klim')){
    // de vloer loopt tot de onderrand (arnZak): geen kale rand, bij elke zoom van de camera
    await zet(1900, 0); await wacht(2500);
    const rand = await p.evaluate(() => ({ zoom: viewZoom(), camY, over: H - (H * 0.82 + camY + H * 0.18 * viewZoom()) }));
    meld(rand.zoom < 1 && Math.abs(rand.over) < 1, 'de vloer sluit aan op de onderrand van het scherm ' + JSON.stringify(rand)); await foto('onderrand');
    meld(await knop('bresknop') === 'Breach: off' && await knop('puinknop') === 'Rubble: on', 'de knoppen staan er: ' + await knop('bresknop') + ', ' + await knop('puinknop'));
    meld(await p.evaluate(() => arnPlats(nowScale()).length === 1), 'zonder bres is de looprand heel');
    // omhoog: elke stap loopt naar de afzet en springt met de richting vast tot boven het doel
    await zet(2650, 0); await wacht(400);
    let mis = '';
    for (const [h, kant, afzet, doel] of [[0.56, null], [1.12, 'ArrowLeft', 2595, 2350], [1.68, 'ArrowRight', 2325, 2600], [LOOP, null]]){
      if (kant){ await p.keyboard.down(kant); await voorbij(kant, afzet, 3000); }
      await p.keyboard.down('ArrowUp');
      if (kant){ await voorbij(kant, doel, 2500); await p.keyboard.up(kant); }
      const ok = await tot(h => onGround && Math.abs(ph / CHAR_H - h) < 0.03, h, 2500);
      await p.keyboard.up('ArrowUp');
      if (!ok){ mis = 'stap naar ' + h + ' mislukt: ' + JSON.stringify(await stand()); break; }
      await wacht(300); if (h === 1.12) await foto('richels');
    }
    meld(!mis, 'met toetsen via de drie richels op de looprand ' + (mis || JSON.stringify(await stand())));
    // het rondje: over de looprand naar links en door de bres omlaag
    await kies(1, true); await loopTot('ArrowLeft', 1400, 12000); await tot(() => onGround && ph < 1, null, 3000);
    const s = await stand(); meld(s.h === 0 && s.px < 1535 && s.px > 1250, 'het rondje: over de looprand naar links en door de bres omlaag (' + JSON.stringify(s) + ')');
  }
  for (const [deel, bres, puin] of [['1', 1, true], ['1k', 1, false], ['2', 2, true], ['2k', 2, false]]){
    if (!wil(deel)) continue;
    const naam = 'bres ' + bres + (puin ? ' met puin' : ' zonder puin'), f = 'bres' + bres + (puin ? '' : '_kaal') + '_';
    await kies(bres, puin);
    const G = await p.evaluate(() => arnMeta.bressen[arnBresNu].gat);
    meld(await tot(([n, v]) => imgReady(arnImgs[arnMeta.bressen[n][v][0]]) && imgReady(arnImgs[arnMeta.bresVolk[0]]), [bres, puin ? 'vol' : 'kaal'], 8000), naam + ': de laag is geladen (' + await knop('bresknop') + ', ' + await knop('puinknop') + ')');
    meld(await p.evaluate(() => arnPlats(nowScale()).length === 2), naam + ': de looprand is twee stukken, gat ' + G);
    await zet(G[1] + 200, 0); await wacht(1300); await foto(f + 'beneden');
    meld(await loopTot('ArrowLeft', G[0] - 60) && (await stand()).h === 0, naam + ': beneden loop je er vrij onderdoor, ook langs het puin');
    await zet(G[1] + 200, LOOP); await wacht(1300); await foto(f + 'boven');
    await p.keyboard.down('ArrowLeft');
    const voor = await p.evaluate(() => lives), los = await tot(() => !onGround, null, 5000), viel = await stand();
    await p.keyboard.up('ArrowLeft'); await foto(f + 'val');
    const land = await tot(() => onGround && ph < 1, null, 3000);
    meld(los && land && viel.px < G[1] + 5 && viel.px > G[0], naam + ': lopend val je door het gat op de arenavloer (los op ' + viel.px + ', geland ' + JSON.stringify(await stand()) + ')');
    meld(await p.evaluate(() => lives) === voor && voor > 0, naam + ': de val kost geen leven (' + voor + ')');
    for (const [toets, van, rand, over] of [['ArrowLeft', G[1] + 420, G[1] + 25, G[0]], ['ArrowRight', G[0] - 260, G[0] - 25, G[1]]]){
      await zet(van, LOOP); await wacht(300);         // rennend: lopend haal je bres 1 net niet
      await p.keyboard.down('Shift'); await p.keyboard.down(toets); await voorbij(toets, rand, 6000);
      await p.keyboard.down('ArrowUp'); await tot(() => !onGround, null, 1000); await p.keyboard.up('ArrowUp');
      if (toets === 'ArrowLeft'){ await voorbij(toets, (G[0] + G[1]) / 2, 1500); await foto(f + 'sprong'); }
      await tot(() => onGround, null, 3000);
      const s = await stand(); await p.keyboard.up(toets); await p.keyboard.up('Shift');
      meld(Math.abs(s.h - LOOP) < 0.03 && (toets === 'ArrowLeft' ? s.px < over + 5 : s.px > over - 5), naam + ': eroverheen springen (rennend) naar ' + (toets === 'ArrowLeft' ? 'links' : 'rechts') + ' (' + JSON.stringify(s) + ')');
    }
  }
  if (wil('zak')){
    await kies('zak');                               // elke start van het level een knikker; elk viertal heeft elke bres twee keer
    const rij = await p.evaluate(() => { arnBresZak = []; const l = []; for (let i = 0; i < 40; i++){ arnReset(); l.push(arnBresNu); } return l; });
    meld(rij.every((x, i) => i % 4 || rij.slice(i, i + 4).sort().join('') === '1122'), 'bag: ' + rij.join('') + ' (' + await knop('bresknop') + ')');
    await p.evaluate(() => { const m = arnMaat(nowScale()); world = m.wx(1000); ph = 0; const h = makeHyena(m.wx(1900), 1, { laughed: false, lachT: Infinity }); h.base = 0; h.wacht = 0; zichtZet(h, null); h.zWacht = false; hyenas.push(h); window._heel = setInterval(() => { invuln = 1; }, 50); });
    meld(await tot(() => hyenas.some(h => { const m = arnMaat(nowScale()); return (h.x - m.L) / m.k < 1290 && (h.base || 0) < 1; }), null, 20000), 'een hyena beneden rent onder de bres door (' + await p.evaluate(() => { const m = arnMaat(nowScale()); return JSON.stringify(hyenas.map(h => [h.state, Math.round((h.x - m.L) / m.k), h.base])); }) + ')');
    await p.evaluate(() => { hyenas.length = 0; });
    await kies(0); await zet(1420, LOOP); await wacht(600);
    meld((await stand()).h > 2 && await p.evaluate(() => arnPlats(nowScale()).length === 1), 'Breach: off: de looprand draagt weer overal'); await foto('uit');
  }
  console.log(fouten ? fouten + ' FOUT' : 'alles OK', '- schermafdrukken in', UIT);
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
