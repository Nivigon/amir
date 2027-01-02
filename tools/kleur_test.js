// De outfits op kleur voor het spel begint (KLEURMOET, KLEURMIS): start een potje, tekent daarna elk frame dat Amir kan tonen en
// speelt even met de toetsen. Een frame zonder zijn outfit is FOUT. Ook met trage kaarten (de poort moet dicht blijven) en met
// kaarten die niet binnenkomen (Try again, Play anyway).
//
//   node tools/kleur_test.js [--deel stok|tweede|speer|torch|sandbox|arena|gates|traag|vast|val] [--shots map]     Exitcode 1 bij een misser
//
// Online (twee spelers, ook wie terugkomt) telt tools/mptest.js KLEURMIS in elk venster.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const arg = n => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1]; }, shots = arg('--shots'), deel = arg('--deel');
let mis = 0; const meld = (ok, t, wat) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (ok || wat === undefined ? '' : '  ' + JSON.stringify(wat).slice(0, 600))); };
const KAART = /_zones\.png|_lijf\.png|_boven\.png|amir_vacht\/.*\.png|\/(pf|sp|ar)_[kl]\d+\.png/;
let traag = 0, dicht = null;                       // ms vertraging op de kleurkaarten, en welke er helemaal niet komen
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), kaal = u.replace(/\.\d+_\d+_\d+_\d+\.png$/, '.png');   // kaal: een bijgesneden sprite (snij/) telt als zijn volle plaatje
  if (dicht && dicht.test(kaal)){ r.writeHead(503); r.end(); return; }
  const go = () => fs.readFile(path.join(ROOT, u), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(u)] || 'application/octet-stream' }); r.end(d); });
  if (traag && KAART.test(kaal)) setTimeout(go, traag); else go();
});
// in de pagina: elk frame dat Amir met dit wapen kan tonen een keer tekenen, zoals het spel het doet (broekBeeld)
function alles(){
  const kl = broekNu(), uit = { kl: kl && kl.id, frames: 0, kaal: [], geenLos: [] }, voor = KLEURMIS.n;
  const zie = new Set(), stok = !(kl && kl.skin), D = MK_LOS.data;
  const L = [...SKIN.imgs]; if (stok) for (const set in stokBank || {}) L.push(...[].concat(stokBank[set]));
  for (const im of L){
    if (!im || !im._skinRel || zie.has(im._skinRel) || !imgReady(im)) continue;
    if (stok ? /speer|idle_sp|rol\/(met|worp|monnik)|sneakaanval|combo|stofsweep/.test(im._skinRel) || !VACHT_BAK.lijst.has(im._skinRel) : !SKIN.lijst.mkuki.has(im._skinRel)) continue;
    zie.add(im._skinRel);
    for (const s of stok ? [null] : [null, 'pathfinder', 'piercer', 'ardhi']){
      const v = KLEURMIS.n, b = broekBeeld(im, im, kl, null, s ? { s, w: 0, g: 0 } : null); uit.frames++;
      if (KLEURMIS.n > v) uit.kaal.push((s || '') + ' ' + im._skinRel);
      else if (!stok && D.frames[im._skinRel] && b !== mkLosCv) uit.geenLos.push((s || '') + ' ' + im._skinRel);
    }
  }
  uit.mis = KLEURMIS.n - voor; return uit;
}
srv.listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const open = async (opslag = {}) => {
    const c = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 720 } });
    await c.addInitScript(o => { for (const k in o) localStorage.setItem(k, o[k]); }, { 'amir.chromebook': '1', 'amir.rol': 'designer', ...opslag });
    const p = await c.newPage(); p.setDefaultTimeout(200000);
    p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
    p.on('console', m => { if (/liep vast/.test(m.text())) meld(false, m.text()); });   // warmBouw of stokSkinWarm: dan staat er niets klaar
    await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof mpSoloOpen === 'function' && typeof MPC_WINKEL !== 'undefined');
    await p.evaluate(() => { if (tlogRol() !== 'designer') tlogZet(TLOG.rolKey, 'designer'); pp.bezit = Object.keys(PP.prijs); });
    return p;
  };
  const city = async (p, wapen, outfit, tint) => {
    await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(400);
    if (wapen === 'vuur') await p.click('#mpwpvuur');
    await p.evaluate(([w, o, t]) => { if (w !== 'vuur'){ pvp.wapen[0] = w; if (w === 'stok') stokLaad(); mpBroekPas(); mpBroekZet(o); } if (t) pvp.huid[0] = t; mpStart(); }, [wapen, outfit, tint]);
  };
  const klaar = p => p.waitForFunction(() => running && !laadWacht && startEl.classList.contains('off'));
  const speel = async (p, n = 14) => { const T = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'KeyF', 'ArrowDown', 'KeyV', 'KeyC']; for (let i = 0; i < n; i++){ const k = T[i % T.length]; await p.keyboard.down(k); await p.waitForTimeout(180); await p.keyboard.up(k); } };
  const goed = async (p, naam) => {
    const mist = await p.evaluate(() => ({ n: KLEURMIS.n, wat: KLEURMIS.wat }));
    const a = await p.evaluate(alles);
    meld(a.frames > 150 && !a.mis && !a.geenLos.length && !mist.n, naam + ': ' + a.frames + ' frames van ' + a.kl + ', allemaal op kleur', { mist, ...a, kaal: a.kaal.slice(0, 8), geenLos: a.geenLos.slice(0, 8) });
    await p.evaluate(() => { godMode = true; }); await speel(p);
    const n = await p.evaluate(() => ({ n: KLEURMIS.n, wat: KLEURMIS.wat })); meld(!n.n, naam + ': en tijdens het spelen', n);
  };
  const D = {
    stok: async () => {
      const p = await open(); await city(p, 'stok', 'firedancer', 'ebony'); await klaar(p); await goed(p, 'City Survival, stokken');
      await p.evaluate(() => { losseStokken.push({ x: world - 9000, h: 0, t: 0 }); window.__o = setInterval(() => { stokKwijt = true; }, 5); }); await speel(p, 21);
      const n = await p.evaluate(() => { clearInterval(__o); return { n: KLEURMIS.n, wat: KLEURMIS.wat }; }); meld(!n.n, 'ontwapend: speerloos bukken en sluipen', n);
      // de teller zelf: haal een lapje weg en laat de kaart onderweg zijn, dan moet hij tellen
      const t = await p.evaluate(() => { const kl = broekNu(), im = stokBank.idle[0], r = im._skinRel; broekLapCache.get(kl.id).n.delete(r); VACHT_BAK.beeld.set(r, new Image()); broekBeeld(im, im, kl); return KLEURMIS.n; });
      meld(t === 1, 'de teller ziet een frame zonder kleur', t); await p.context().close();
    },
    tweede: async () => {                         // een nieuw potje nadat er stokken gekocht zijn: hun bank bestaat dan al bij het laden
      const p = await open(); await p.evaluate(() => { stokSkinLaad('klauw'); }); await city(p, 'stok', 'firedancer'); await klaar(p);
      const k = await p.evaluate(() => { const C = broekLapCache.get(broekNu().id); return Object.values(stokSkinBank.klauw).flat().filter(im => im && VACHT_BAK.lijst.has(im._skinRel) && !(C && C.n.has(im._skinRel))).length; });
      meld(!k, 'tweede potje: ook de Lion Claw staat op kleur', k); await goed(p, 'tweede potje, stokken'); await p.context().close();
    },
    speer: async () => {
      const p = await open(); await city(p, 'speer', 'mk3'); await klaar(p); await goed(p, 'City Survival, speer (vier soorten)'); await p.context().close();
    },
    torch: async () => {
      const p = await open(); await city(p, 'vuur'); await klaar(p);
      const t = await p.evaluate(() => ({ aan: vuurAan(), sets: Object.keys(va.data.sets).reduce((n, s) => n + va.data.sets[s].b.length, 0), klaar: va.doek.size }));
      meld(t.aan && t.klaar >= t.sets, 'City Survival, Torch: alle ' + t.sets + ' beelden staan klaar', t); await p.context().close();
    },
    traag: async () => {                          // elke kaart 0,3 s later (zes tegelijk), en een poort die op plaatjes al na 6 s opgeeft: eerst begon het spel dan zonder kleur
      traag = 300;
      for (const [w, o] of [['stok', 'dawnbreaker'], ['speer', 'mk5']]){ const p = await open(); await p.evaluate(() => { Object.assign(LAAD, { max: 6, bak: 8, stil: 1, hard: 12, coopMin: 2 }); }); await city(p, w, o); await klaar(p); await goed(p, 'trage kaarten, ' + w); await p.context().close(); }
      traag = 0;
    },
    vast: async () => {                           // een deel komt niet binnen: niet beginnen, wel een knop, en daarna alsnog goed
      dicht = /_lijf\.png/;
      const p = await open(); await p.evaluate(() => { Object.assign(LAAD, { max: 6, bak: 8, stil: 1, hard: 12, coopMin: 2 }); KLEURMOET.vast = 5; });
      await city(p, 'speer', 'mk3'); await p.waitForFunction(() => document.getElementById('laadvast').classList.contains('on'));
      const a = await p.evaluate(() => ({ wacht: laadWacht, n: KLEURMOET.n })); meld(a.wacht, 'kaarten weg: het spel begint niet, en er staat een knop', a);
      if (shots) await p.screenshot({ path: path.join(shots, 'laad_vast.png') });
      await p.waitForFunction(() => document.getElementById('laadtoch').style.display === '' && document.getElementById('laadvast').classList.contains('on'));
      meld(await p.evaluate(() => laadWacht), 'na twee keer proberen ook Play anyway, en nog steeds niet begonnen');
      if (shots) await p.screenshot({ path: path.join(shots, 'laad_toch.png') });
      // via de code: hij vraagt ook uit zichzelf opnieuw, en dan is de knop al weg
      dicht = null; await p.evaluate(() => document.getElementById('laadopnieuw').click()); await klaar(p); await goed(p, 'na Try again'); await p.context().close();
      dicht = /_lijf\.png/;
      const q = await open(); await q.evaluate(() => { Object.assign(LAAD, { max: 6, bak: 8, stil: 1, hard: 12, coopMin: 2 }); KLEURMOET.vast = 2; });
      await city(q, 'speer', 'mk3'); await q.waitForFunction(() => document.getElementById('laadtoch').style.display === '' && document.getElementById('laadvast').classList.contains('on')); await q.click('#laadtoch'); await klaar(q); await q.waitForTimeout(600);
      meld(await q.evaluate(() => KLEURMIS.n > 0 && NA_WARM.rij.some(t => t.moet)), 'Play anyway begint, telt het mee, en blijft kleuren'); dicht = null; await q.context().close();
    },
    val: async () => {                            // alleen de kleurkaarten van de val (NEER) komen niet: toch beginnen, zonder knop, en later alsnog op kleur
      dicht = /\/neer\/neer_\d+_zones\.png/;
      const p = await open(), stand = () => p.evaluate(() => { const C = mkLapCache.get(broekNu().id); return { val: neerBank.mk.length, kleur: neerBank.mk.filter(im => C && C.get(im)).length, rest: NA_WARM.rij.filter(t => t.later).length, poging: KLEURMOET.n }; });
      await city(p, 'speer', 'mk3'); await klaar(p);
      const a = await stand(); meld(a.poging === 0 && a.kleur === 0 && a.rest === a.val, 'de val zonder kaarten: het spel begint vanzelf, zonder Try again', a);
      dicht = null; await p.waitForFunction(() => !NA_WARM.rij.some(t => t.later), null, { timeout: 90000 }).catch(() => {});
      const b = await stand(); meld(b.kleur === b.val, 'en de val komt in het spel alsnog op kleur', b); await p.context().close();
    },
  };
  for (const [k, a, g] of [['sandbox', false, false], ['arena', true, false], ['gates', true, true]]) D[k] = async () => {
    const p = await open({ 'amir.mphuid': 'ebony' }); await p.evaluate(([a, g]) => startSandbox(a, g), [a, g]);
    await p.waitForFunction(() => running && !laadWacht);
    for (const stok of [false, true]){
      await p.evaluate(s => { STOK_AAN = s; }, stok); await p.waitForTimeout(500);
      await goed(p, k + ', ' + (stok ? 'stokken' : 'speer') + ' met huidtint');
    }
    await p.context().close();
  };
  for (const k in D) if (!deel || deel.split(',').includes(k)){ const t = Date.now(); try { await D[k](); } catch (e){ meld(false, k + ' liep vast: ' + String(e.message).split('\n')[0]); } console.log('     (' + k + ': ' + Math.round((Date.now() - t) / 1000) + ' s)'); }
  await browser.close(); srv.close(); console.log(mis ? mis + ' missers' : 'alles goed'); process.exit(mis ? 1 : 0);
});
