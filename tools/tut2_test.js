#!/usr/bin/env node
// Speelt tutorial 2 (The Spear, TUT_2) uit met een simpele speler in Chromium, op vaste 60 fps, en meldt per station
// wanneer de gids verder ging. Faalt (FOUT) als hij ergens langer dan 60 s blijft hangen, of bij een fout in de console.
//   node tools/tut2_test.js               uitspelen
//   node tools/tut2_test.js --shots map   bij elk nieuw station en elke golf een schermafdruk
//   node tools/tut2_test.js --een         de golven een voor een (zonder op een dubbele zwaai te wachten)
//   node tools/tut2_test.js --weg         bij de eerste slang loopt hij weg van de gids: de slang moet toch komen
//   node tools/tut2_test.js --vanaf 14    begin bij dit station (14: de speerval)
//   node tools/tut2_test.js --kwijt       de eerste worp expres te ver: de gids moet een nieuwe speer geven
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

const ROOT = path.dirname(__dirname);
const args = process.argv.slice(2);
const SHOTS = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
                '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.css': 'text/css' };
function server(){
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT)){ res.writeHead(403); res.end(); return; }
      fs.readFile(p, (err, data) => {
        if (err){ res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
        res.end(data);
      });
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

// draait in de pagina: elk beeld een beslissing, als een speler met toetsen
function speler(opties){
  const B = window.__tt = { log: [], klaar: false, fout: null, t: 0, shot: 0, station: -1, golf: -1 };
  const toets = (k, neer) => { if (!!keys[k] === neer) return; dispatchEvent(new KeyboardEvent(neer ? 'keydown' : 'keyup', { key: k })); };
  const tik = k => { dispatchEvent(new KeyboardEvent('keydown', { key: k })); dispatchEvent(new KeyboardEvent('keyup', { key: k })); };
  let wachtF = 0;
  window.__ttStap = () => {
    if (B.klaar || laadWacht || !running) return;
    B.t += 1 / 60;
    if (won){ B.log.push(['gewonnen', B.t.toFixed(1)]); B.klaar = true; return; }
    if (B.t > 600){ B.fout = 'te lang'; B.klaar = true; return; }
    const m = mentor;
    if (!m || !m.spoor){ return; }
    if (m.i !== B.station){ B.station = m.i; B.sindsT = B.t; B.log.push(['station', m.i, B.t.toFixed(1), Math.round(world)]); B.shot++; }
    if (opties.debug && Math.round(B.t * 60) % 60 === 0) B.log.push(['dbg', B.t.toFixed(0), Math.round(world), m.fase, JSON.stringify(m.eis), Object.keys(keys).filter(k=>keys[k]).join('+'), facing, spear, spearX && Math.round(spearX), jav && (jav.state + '@' + Math.round(jav.x) + '/' + Math.round(jav.h)), !!thr, keys['f'], B.fT, snakes.map(s => s.state + '@' + Math.round(s.x) + '/' + s.side).join(' ')]);
    if (B.t - B.sindsT > 60){ B.fout = 'vast in station ' + m.i + ' fase ' + m.fase + ' op x ' + Math.round(world) + ' (deel ' + m.deel + ', eis ' + JSON.stringify(m.eis) + ', speer ' + spear + ' ' + (spearX == null ? '-' : Math.round(spearX)) + ', worp ' + (jav ? jav.state + ' ' + Math.round(jav.x) : '-') + ', kijkt ' + facing + ', slag ' + atkFrame + ', doelen ' + rolDoelen.map(d => Math.round(d.x) + '/' + Math.round(d.duwV || 0)).join(' ') + ')'; B.klaar = true; return; }
    if (m.terugI != null && m.terugI !== B.terug){ B.terug = m.terugI; B.log.push(['speer terug', B.t.toFixed(1), Math.round(spearX)]); }
    if (m.golf && m.golf.n !== B.golf){ B.golf = m.golf.n; B.log.push(['golf', m.golf.n, B.t.toFixed(1)]); B.shot++; }
    if (B.fT > 0 && --B.fT === 0){ dispatchEvent(new KeyboardEvent('keyup', { key: 'f' })); keys['f'] = false; wachtF = 40; return; }
    if (wachtF > 0){ wachtF--; return; }
    const st = mentorStation();
    const levend = snakes.filter(s => s.tutSlang && s.state !== 'dying' && s.state !== 'gone');
    const naast = levend.length ? levend.reduce((a, b) => Math.abs(a.x - world) < Math.abs(b.x - world) ? a : b) : null;
    // --weg: bij de eerste slang alvast naar rechts lopen, ver van de gids: hij moet toch komen, en de les gaat daarna door
    if (opties.weg && m.i === 1 && m.fase === 'wacht' && !naast && !m.eis.golven){ const r = world - mentorX() < 700; toets('ArrowLeft', false); toets('ArrowRight', r); return; }
    // een slang: omdraaien naar hem en uithalen als hij dichtbij is
    if (naast){
      toets('ArrowLeft', false);
      const rechts = naast.x > world, d = Math.abs(naast.x - world);
      if ((facing > 0) !== rechts){ toets(rechts ? 'ArrowRight' : 'ArrowLeft', true); wachtF = 2; return; }
      if (d > 260 && d < 420 && onGround){ toets(rechts ? 'ArrowRight' : 'ArrowLeft', true); return; }   // erop af
      toets('ArrowRight', false); toets('ArrowLeft', false);
      const laag = st && st.eis === 'golven' && st.golven.length > 1;
      if (laag){
        const al = levend.filter(s => Math.abs(s.x - world) < 255).length >= Math.min(2, levend.length);
        const tweeKanten = levend.some(s => s.x < world) && levend.some(s => s.x > world);
        if (!opties.een && !al && d > 100 && !tweeKanten){ toets('ArrowDown', false); toets(rechts ? 'ArrowRight' : 'ArrowLeft', true); return; }   // erin stappen tot ze allebei binnen de zwaai zijn
        toets('ArrowRight', false); toets('ArrowLeft', false);
        toets('ArrowDown', true);
        // twee: wachten tot de tweede ook in bereik is (behalve met --een)
        const tweede = levend.filter(s => Math.abs(s.x - world) < 255).length;
        if (d < 255 && (opties.een || tweede >= Math.min(2, levend.length) || d < 95)){ tik('f'); wachtF = 20; }
      } else {
        toets('ArrowDown', false);
        if (d < 230){ tik('f'); wachtF = 20; }
      }
      return;
    }
    if (!(st && st.eis === 'zwaai')) toets('ArrowDown', false);
    // de speer oprapen
    if (!spear && spearX != null){
      if (Math.abs(world - spearX) > 20){ toets(world > spearX ? 'ArrowLeft' : 'ArrowRight', true); return; }
      toets('ArrowLeft', false); toets('ArrowRight', false); tik('e'); wachtF = 30; B.plekI = -1; return;
    }
    // de speerval raakt je eerst expres, en dan leer je drinken
    if (st && st.eis === 'valRaak' && m.fase === 'wacht'){ const w = level.speervallen[0].st; toets('ArrowRight', false); toets('ArrowLeft', !w || w === 'wand'); if (w === 'wand' && world < -4850){ toets('ArrowLeft', false); toets('ArrowRight', true); wachtF = 40; } return; }
    if (st && st.eis === 'drink' && m.fase === 'wacht' && !m.eis.drink){ toets('ArrowLeft', false); if (leerMag('kalebas')){ B.log.push(['drinkt', lives, hppotionCarry]); tik('q'); B.log.push(['levens', lives]); wachtF = 30; } return; }
    // over het zegel terwijl de speer er nog niet zat: terug en nog een keer
    if (st && st.eis === 'ontwijk' && m.fase === 'wacht' && !m.eis.ontwijk && !rol && level.speervallen[0].st === 'wand'){ if (world < -4900) B.terugVal = true; if (world > -4650) B.terugVal = false; if (B.terugVal){ toets('ArrowLeft', false); toets('ArrowRight', true); return; } toets('ArrowRight', false); }
    // de speerval: trilt hij, dan rollen (de rol is 0,6 s onkwetsbaar)
    const val = level.speervallen && level.speervallen[0];
    if (val && val.st === 'tril' && val.t > 0.6 && !rol && Math.abs(world - val.x) < 900){ tik('v'); wachtF = 30; return; }
    // gooien: op zo'n 480 px van het doel, F een tel vasthouden
    if (st && st.eis === 'doel' && spear && rolDoelen.length && m.fase === 'wacht'){
      const doel = rolDoelen[0], d = world - doel.x, hoog = doel.h > 400;   // hoog: F lang vasthouden (de tweede trap)
      const verKwijt = opties.kwijt && !B.kwijtGedaan;
      if (verKwijt && !keys['f'] && facing < 0 && d >= 400){ B.kwijtGedaan = true; dispatchEvent(new KeyboardEvent('keydown', { key: 'f' })); keys['f'] = true; B.fT = 60; B.log.push(['kwijt-worp', B.t.toFixed(1)]); return; }
      const [dMin, dMax, dMid] = hoog ? [950, 1150, 1050] : [400, 560, 480];
      const d0 = world - (doel.x0 != null ? doel.x0 : doel.x);   // het bewegende doel: op zijn middenplek richten en wachten
      // naar de middenplek lopen en daar blijven staan (zonder heen en weer te pendelen op de rand van het bereik)
      if (B.plekI !== m.i){
        if (Math.abs(d0 - dMid) > 25){ const links = d0 > dMid; toets(links ? 'ArrowRight' : 'ArrowLeft', false); toets(links ? 'ArrowLeft' : 'ArrowRight', true); return; }
        B.plekI = m.i;
      }
      toets('ArrowLeft', false); toets('ArrowRight', false);
      if (facing > 0){ toets('ArrowLeft', true); wachtF = 2; return; }
      if (doel.heen && Math.abs(d - dMid) > 40) return;          // het bewegende doel: wachten tot het op de goede plek is
      if (!keys['f']){ dispatchEvent(new KeyboardEvent('keydown', { key: 'f' })); keys['f'] = true; B.fT = hoog ? 60 : 24; return; }
      return;
    }
    // de les met de oefenpop: dichtbij duwen, op steekafstand steken (SHOVE, popSteekStap)
    if (st && /^pop(Duw|Steek)/.test(st.eis || '') && m.fase === 'wacht' && rolDoelen.length){
      const k = nowScale(), d = (world - rolDoelen[0].x) / k, eis = st.eis;
      const duwNu = eis === 'popDuw' || (eis === 'popDuwSteek' && !(m.eis.popDuw > 0)) || (eis === 'popDuwSteek' && B.duwOud !== undefined && B.t - B.duwOud > 2.8);
      if (atkFrame >= 0 || shoveA || rolDoelen[0].duwV) { toets('ArrowLeft', false); toets('ArrowRight', false); return; }
      const [van, tot] = duwNu ? [25, 85] : [180, 320];
      if (d > tot){ toets('ArrowRight', false); toets('ArrowLeft', true); return; }
      // ruim naar achteren, anders brengt het omdraaien (een paar beelden links) hem weer te dichtbij en blijft hij pendelen
      if (d < van) B.achteruit = true; else if (d > van + (duwNu ? 10 : 50)) B.achteruit = false;
      if (B.achteruit){ toets('ArrowLeft', false); toets('ArrowRight', true); return; }
      toets('ArrowLeft', false); toets('ArrowRight', false);
      if (facing > 0){ toets('ArrowLeft', true); wachtF = 2; return; }
      if (m.deel < mentorDelen(st).length - 1) return;        // eerst laten uitpraten
      if (duwNu) B.duwOud = B.t;
      tik('f'); wachtF = 20; return;
    }
    // de lage zwaai in de lucht: bukken, een paar beelden later F, en na de zwaai weer omhoog
    if (st && st.eis === 'zwaai' && m.fase === 'wacht' && Math.abs(world - mentorX()) < 220 && onGround){
      toets('ArrowLeft', false);
      if (!keys['ArrowDown']){ toets('ArrowDown', true); B.zw = 8; return; }
      if (B.zw > 0){ if (--B.zw === 0){ tik('f'); wachtF = 40; } return; }
      toets('ArrowDown', false); return;
    }
    // loopt hij tegen iets aan (de rots), dan springt hij
    B.vastF = keys['ArrowLeft'] && Math.abs(world - (B.vorigX == null ? 1e9 : B.vorigX)) < 0.5 ? (B.vastF || 0) + 1 : 0; B.vorigX = world;
    if (B.vastF > 20 && onGround){ dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' })); B.springT = 12; B.vastF = 0; }
    if (B.springT > 0 && --B.springT === 0) dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' }));
    // naar de gids, tot net achter hem; daar wachten
    const doel = mentorX() + 150;
    if (world > doel + 10) toets('ArrowLeft', true); else toets('ArrowLeft', false);
    if (m.fase === 'klaar' || (m.i === m.def.stations.length - 1 && m.fase === 'wacht')) toets('ArrowLeft', true);   // het slot: naar de fakkels
  };
}

(async () => {
  const srv = await server();
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = [];
  page.on('pageerror', e => fouten.push('pagina: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_TUNNEL|ERR_NAME|ERR_INTERNET/.test(m.text())) fouten.push('console: ' + m.text()); });   // geen internet in de test: fonts en Updates van buiten tellen niet
  page.on('response', r => { if (r.status() === 404) fouten.push('404: ' + r.url()); });
  await page.addInitScript(() => {
    let vt = 1000;
    window.requestAnimationFrame = cb => setTimeout(() => {
      vt += 1000 / 60; cb(vt);
      if (window.__ttStap){ try { window.__ttStap(); } catch (e){ console.error('tut2_test: ' + e.message); } }
    }, 0);
  });
  await page.goto(url);
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TUT_LEVELS !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => { setLevel(1, TUT_LEVELS); runReset(); beginPlay('normal'); });
  await page.waitForTimeout(800);
  await page.evaluate(speler, { een: args.includes('--een'), debug: args.includes('--debug'), kwijt: args.includes('--kwijt'), weg: args.includes('--weg') });
  if (args.includes('--vanaf')){                             // meteen naar een later station
    await page.waitForFunction(() => mentor && mentor.spoor && !laadWacht, null, { timeout: 60000 });
    await page.evaluate(i => { const m = mentor, S = m.def.stations; let k = -1; for (let j = 0; j < i; j++) if (S[j].seg != null) k = S[j].seg;
      Object.assign(m, { rust: k, seg: -1, i, fase: 'wacht', eis: {}, t: 0, stemI: -1 }); world = mentorX() + 150; spear = spearFound = true; spearX = null; }, Number(args[args.indexOf('--vanaf') + 1]));
  }
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  let shot = 0;
  for (;;){
    await page.waitForTimeout(300);
    const s = await page.evaluate(() => ({ k: window.__tt.klaar, n: window.__tt.shot }));
    if (SHOTS && s.n > shot){
      shot = s.n;
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(SHOTS, 'tut2_' + String(shot).padStart(2, '0') + '.png') });
    }
    if (s.k) break;
  }
  const B = await page.evaluate(() => window.__tt);
  for (const r of B.log) console.log(r.join('\t'));
  for (const f of fouten) console.log('FOUT ' + f);
  if (B.fout) console.log('FOUT: ' + B.fout);
  else if (!fouten.length) console.log('OK: uitgespeeld in ' + B.t.toFixed(1) + ' s');
  await browser.close(); srv.close();
  process.exit(B.fout || fouten.length ? 1 : 0);
})();
