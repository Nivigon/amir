#!/usr/bin/env node
// Speelt The Blind Strike (TUT_4) uit met een simpele speler in Chromium, op vaste 60 fps: de blind sweep en de rol-worp op
// de oefenpop, het reageren, de combo en de proefbandiet, tot onder de toegangspoort door. Meldt per station wanneer de
// gids verder ging, en wat hij riep. FOUT als hij ergens langer dan 60 s blijft hangen, of bij een fout in de console.
//   node tools/blindstrike_test.js               uitspelen
//   node tools/blindstrike_test.js --shots map   bij elk nieuw station (en bij de proef) een schermafdruk
//   node tools/blindstrike_test.js --fout        bij de proef eerst een gewone steek en een rol-worp zonder stof (moet afketsen)
//   node tools/blindstrike_test.js --over        de perfecte worp overslaan met E in plaats van hem te gooien
//   node tools/blindstrike_test.js --vanaf 6     begin bij dit station (6: reageren, 7 en 8: de combo)
//   node tools/blindstrike_test.js --tot 5       stop na dit station (met --vanaf: delen naast elkaar, zoals 0-4, 5-7 en vanaf 8)
//   node tools/blindstrike_test.js --fc          Test 115: de versie met Full Circle (stations 2 en 3 de draai op de pop, 11 de bandiet
//                                               die eerst moet missen; --fout steekt daar te vroeg, --over slaat hem over)
//   node tools/blindstrike_test.js --oefen 0    Practice your skills: oefening 0 tot en met 5, drie keer goed en dan E (terug naar de lijst)
//   node tools/blindstrike_test.js --debug       elke seconde de stand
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

// draait in de pagina: elk beeld een beslissing, als een speler met toetsen. Een `reeks` is een rij [beelden, toets, neer]
function speler(opties){
  const B = window.__tt = { log: [], klaar: false, fout: null, t: 0, shot: 0, station: -1, faal: '' };
  // F staat niet in keys (het spel houdt zelf atkKeyHeld bij): die altijd echt indrukken en loslaten
  const toets = (k, neer) => { if (k !== 'f' && !!keys[k] === neer) return; dispatchEvent(new KeyboardEvent(neer ? 'keydown' : 'keyup', { key: k })); };
  const tik = k => { dispatchEvent(new KeyboardEvent('keydown', { key: k })); dispatchEvent(new KeyboardEvent('keyup', { key: k })); };
  const los = () => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowDown']) toets(k, false); };
  let reeks = [], wacht = 0;
  // de blind sweep: bukken, F vasthouden (langer dan STOF.houdT), los
  const stof = () => { los(); reeks = [[4, 'ArrowDown', true], [24, 'f', true], [2, 'f', false], [40, 'ArrowDown', false]]; };   // F na 4 beelden bukken, 24 vast
  // de rol-worp: V, en halverwege de rol F (vanaf rolframe 13)
  const rolWorp = () => { los(); reeks = [[30, 'v', 'tik'], [1, 'f', 'tik'], [70, null]]; };   // F een halve seconde na V
  const steek = () => { los(); reeks = [[1, 'f', 'tik'], [30, null]]; };
  // naar een plek lopen; true als hij er is (en dan naar links kijkt). Een reeks drukt de toets aan het begin van zijn stap
  // en wacht dan zoveel beelden
  // altijd van rechts aankomen, dan kijkt hij vanzelf naar links (naar de pop en de bandiet): staat hij links van de
  // plek, dan eerst voorbij naar rechts en terug, anders draait hij om en om op zijn plek
  let terug = false;
  const naar = (x, marge) => {
    marge = marge || 40;
    if (terug || world < x - marge){ terug = world < x + 80; toets('ArrowLeft', false); toets('ArrowRight', terug); if (terug) return false; }
    if (world > x + marge){ toets('ArrowRight', false); toets('ArrowLeft', true); return false; }
    toets('ArrowLeft', false); toets('ArrowRight', false);
    if (facing > 0){ tik('ArrowLeft'); wacht = 2; return false; }
    return true;
  };
  const st0proef = () => { const st = mentorStation(); return st && st.proef; };
  window.__ttStap = () => {
    if (opties.oefen && B.stop && !running && document.getElementById('menuOefen').classList.contains('on')){ B.klaar = true; return; }
    if (B.klaar || laadWacht || !running) return;
    B.t += 1 / 60;
    if (won){ B.log.push(['gewonnen', B.t.toFixed(1)]); B.klaar = true; return; }
    if (B.t > 600){ B.fout = 'te lang'; B.klaar = true; return; }
    const m = mentor;
    if (!m || !m.spoor) return;
    // --vanaf N: eerst de pop van station 1 neerzetten, dan meteen naar station N (om een oefening los te proberen)
    if (opties.vanaf && !B.vanafGedaan){
      if (!B.vanafPop){ B.vanafPop = true; m.i = 1; m.fase = 'wacht'; m.eis = {}; m.t = 0; return; }
      if (!rolDoelen.some(d => d.pop)) return;
      B.vanafGedaan = true; m.i = opties.vanaf; m.fase = 'wacht'; m.eis = {}; m.t = 0; world = -1500;
    }
    if (opties.tot != null && m.i > opties.tot){ B.klaar = true; return; }
    if (m.i !== B.station){ B.station = m.i; B.sindsT = B.t; B.log.push(['station', m.i, B.t.toFixed(1), Math.round(world)]); B.shot++; }
    if (m.faalT > 0 && m.faal !== B.faal){ B.faal = m.faal; B.log.push(['gids', B.t.toFixed(1), m.faal]); }
    if (m.faalT <= 0) B.faal = '';
    if (m.fase === 'ok' && m.ok !== B.ok){ B.ok = m.ok; B.log.push(['ok', B.t.toFixed(1), m.ok]); }
    // een schermafdruk als het wolkje met de knoppen boven de pop verandert
    const K = popKnoppen(), kn = K ? K.join(' ') : ''; if (kn !== B.kn){ B.kn = kn; if (kn){ B.log.push(['knoppen', B.t.toFixed(1), kn]); B.shot++; } }
    const ban = bandieten.find(b => b.proef);
    const H = proefHulp() && ban ? (ban.verblind > 0 ? 'worp' : 'stof') : '';   // het wolkje boven de proefbandiet
    if (H !== B.hulp){ B.hulp = H; if (H){ B.log.push(['hulp boven de bandiet', B.t.toFixed(1), H]); B.shot++; } }
    if (opties.debug && Math.round(B.t * 60) % 60 === 0) B.log.push(['dbg', B.t.toFixed(0), Math.round(world), m.i, m.fase, JSON.stringify(m.eis), spear, spearX && Math.round(spearX), stofKoel.toFixed(1), m.rf && m.rf.fase, m.cb && m.cb.fase, ban && (ban.state + '@' + Math.round(ban.x) + ' blind ' + (ban.verblind || 0).toFixed(1)), Object.keys(keys).filter(k => keys[k]).join('+'), 'vast ' + amirVast(), 'stofA ' + !!stofA, 'rol ' + !!rol + '/' + !!rolW, 'reeks ' + reeks.length, 'wacht ' + wacht, 'face ' + facing, 'atk ' + atkKeyHeld, 'thr ' + !!thr, 'duck ' + duckT.toFixed(1), 'zh ' + !!zwaaiHoud, 'hurt ' + hurt]);
    if (opties.debug && st0proef() && jav && jav.rol && Math.round(B.t * 60) % 3 === 0) B.log.push(['jav', B.t.toFixed(2), Math.round(jav.x), Math.round(jav.h), jav.state, Math.round(world), ban && Math.round(ban.x), ban && ban.state, ban && (ban.verblind || 0).toFixed(2), ban && ban.inv]);
    if (B.t - B.sindsT > 60){ B.fout = 'vast in station ' + m.i + ' fase ' + m.fase + ' op x ' + Math.round(world); B.klaar = true; return; }
    if (reeks.length){                                  // een reeks toetsen afwerken
      const r = reeks[0];
      if (!r.gedaan){ r.gedaan = true; if (r[1]) { if (r[2] === 'tik') tik(r[1]); else toets(r[1], r[2]); } }
      if (--r[0] <= 0) reeks.shift();
      return;
    }
    if (wacht > 0){ wacht--; return; }
    const st = mentorStation();
    if (!st) return;
    // Practice your skills: na drie keer goed stoppen met E
    if (opties.oefen && (m.lusN || 0) >= 2 && spear && m.fase === 'wacht'){
      if (B.lusZ !== m.lusN){ B.lusZ = m.lusN; B.sindsT = B.t; }
      if (m.speerT > 1.2){ B.stop = true; B.log.push(['stop: E', B.t.toFixed(1)]); los(); reeks = [[60, 'e', 'tik']]; }
      return;
    }
    // de speer oprapen
    // ligt de speer achter de bandiet en staat hij dichtbij: rol langs hem heen (een rol gaat door hem heen)
    if (!spear && spearX != null && st.proef && ban && ban.state !== 'dood' && Math.sign(spearX - world) === Math.sign(ban.x - world)
        && Math.abs(ban.x - world) < 260 && Math.abs(spearX - world) > Math.abs(ban.x - world) && !rol){
      const k = spearX < world ? 'ArrowLeft' : 'ArrowRight';
      los(); reeks = [[2, k, true], [40, 'v', 'tik'], [1, k, false]]; return;
    }
    if (!spear && spearX != null){
      if (Math.abs(world - spearX) > 20){ toets(world > spearX ? 'ArrowLeft' : 'ArrowRight', true); toets(world > spearX ? 'ArrowRight' : 'ArrowLeft', false); return; }
      los(); tik('e'); wacht = 30; return;
    }
    const pop = rolDoelen.find(d => d.pop);
    const wachtend = m.fase === 'wacht' && m.deel >= mentorDelen(st).length - 1;
    if (pop && wachtend && spear && stofKoel <= 0 && st.eis === 'popStof'){ if (naar(pop.x + 330)) stof(); return; }
    if (pop && wachtend && spear && st.eis === 'popDuwSteek'){   // vlak bij hem: duwen, en op afstand steken
      if (atkFrame < 0 && atkCooldown <= 0 && Math.abs(pop.duwV || 0) < 60 && naar(Math.max(pop.x + 75, world > pop.x + 75 && world < pop.x + 260 && B.geduwd ? world : 0) || pop.x + 75, 25)){ B.geduwd = !B.geduwd; steek(); }
      return;
    }
    if (pop && wachtend && st.eis === 'rol' && !m.eis.rol){ if (naar(pop.x + 560)) { los(); reeks = [[60, 'v', 'tik']]; } return; }
    if (pop && wachtend && spear && st.eis === 'popRol' && !m.eis.popRol){ if (naar(pop.x + 560)) rolWorp(); return; }
    // Turn and throw: dichtbij beginnen, naar rechts wegrollen, dan links vasthouden en F; met --fout eerst zonder het pijltje terug
    if (pop && wachtend && spear && st.eis === 'popContra' && !m.eis.popContra){
      if (!naar(pop.x + 180)) return;
      const mis = opties.fout && !B.contraMis; B.contraMis = true;
      B.log.push([mis ? 'terug: zonder pijltje' : 'terug: rol en gooi', B.t.toFixed(1), Math.round(world - pop.x)]);
      los(); reeks = [[2, 'ArrowRight', true], [20, 'v', 'tik'], [1, 'ArrowRight', false], [10, 'ArrowLeft', !mis], [1, 'f', 'tik'], [12, 'ArrowLeft', false], [70, null]]; return;
    }
    // de perfecte worp: F op het tikje voor de landing (rolframe 21 t/m 23, dus 0,63 tot 0,72 s na V); met --fout eerst
    // een keer te vroeg en een keer goed maar niet perfect, om de antwoorden van de gids te zien
    if (pop && wachtend && spear && st.eis === 'popPerfect'){
      if (!naar(pop.x + 560)) return;
      if (opties.over){ los(); reeks = [[45, null], [30, 'e', 'tik']]; return; }
      const n = B.perfectN = (B.perfectN || 0) + 1;
      const tel = opties.fout && n === 1 ? 8 : opties.fout && n === 2 ? 30 : 40;
      B.log.push(['perfect: F na ' + tel + ' beelden', B.t.toFixed(1)]);
      los(); reeks = [[tel, 'v', 'tik'], [1, 'f', 'tik'], [70, null]]; return;
    }
    if (pop && st.reflex && m.rf && spear){
      if (m.rf.fase === 'roep'){ if (naar(pop.x + 370, 30)) { if (m.rf.roep === 'stof') stof(); else rolWorp(); } return; }
      naar(pop.x + 370, 30); return;   // binnen STOF.bereik (420)
    }
    if (pop && st.combo && m.cb && spear && m.deel >= mentorDelen(st).length - 1){
      if (m.cb.fase === 'wacht' && stofKoel <= 0){ if (naar((pop.x0 != null ? pop.x0 : pop.x) + 380, 25) && (!pop.heen || Math.abs(pop.x - world) < 410)) stof(); return; }
      if (m.cb.fase === 'open' && st.combo.draai){     // Full Circle: naar hem toe en steken
        if (atkFrame < 0 && atkCooldown <= 0 && naar(pop.x + 170, 25)){ B.log.push(['draai: steek', B.t.toFixed(1), Math.round(world - pop.x)]); steek(); }
        return;
      }
      if (m.cb.fase === 'open'){                       // meteen rollen vanaf de plek, zoals een mens het doet
        const d = world - pop.x;                         // eerst een paar stappen terug: de rol neemt je 340 px mee
        if (d < 470){ toets('ArrowLeft', false); toets('ArrowRight', true); return; }
        // links vasthouden en dan V: de rol gaat naar links, ook als hij nog naar rechts keek
        B.log.push(['combo: rol-worp', B.t.toFixed(1), Math.round(world - pop.x)]);
        los(); reeks = [[2, 'ArrowLeft', true], [30, 'v', 'tik'], [1, 'f', 'tik'], [1, 'ArrowLeft', false], [70, null]]; return;
      }
      naar((pop.x0 != null ? pop.x0 : pop.x) + 380); return;
    }
    // Test 115: de bandiet die eerst moet missen. Rol door hem heen als hij uithaalt, draai om en steek
    if (st.spar){
      const b = sparBan();
      if (opties.over && wachtend && b && mentor.speerT > 1){ B.log.push(['spar: overslaan', B.t.toFixed(1)]); los(); reeks = [[30, 'e', 'tik']]; return; }
      if (mentor.sp && mentor.sp.fase === 'vraag' && mentor.sp.t > 3.2 && wachtend){   // de vraag: een keer op echte snelheid trainen, dan door
        if (atkFrame < 0){ B.log.push([mentor.sp.echt ? 'vraag: door' : 'vraag: trainen', B.t.toFixed(1)]); B.shot++; los(); reeks = [[2, mentor.sp.echt ? 'e' : 'f', 'tik'], [30, 'x', false]]; }
        return;
      }
      if (!b || !wachtend || rol || !onGround){ los(); return; }
      const d = b.x - world, k = d < 0 ? 'ArrowLeft' : 'ArrowRight';
      if (sparOpen(b)){
        if (Math.sign(d) !== (facing === 1 ? 1 : -1) || Math.abs(d) > 185){ toets(d < 0 ? 'ArrowRight' : 'ArrowLeft', false); toets(k, true); return; }
        if (atkFrame < 0 && atkCooldown <= 0){ B.log.push(['spar: steek', B.t.toFixed(1), Math.round(d), 'open ' + ((b.fcOpenTot - bavKlok) / 1000).toFixed(1)]); B.shot++; steek(); }
        return;
      }
      if (opties.fout && !B.sparFout && Math.abs(d) < 330 && Math.sign(d) === (facing === 1 ? 1 : -1)){ B.sparFout = true; B.log.push(['spar: te vroeg', B.t.toFixed(1)]); steek(); return; }
      if (b.state === 'slag' && b.frame < BAN.klap && b.frame > 5){ B.log.push(['spar: rol', B.t.toFixed(1), Math.round(d), 'frame ' + b.frame]); los(); reeks = [[2, k, true], [3, 'v', 'tik'], [40, k, false]]; return; }
      los(); if (Math.sign(d) !== (facing === 1 ? 1 : -1)) reeks = [[2, k, true], [1, k, false]];
      return;
    }
    // de proef: de bandiet komt; stof zodra hij dichtbij is en je aankijkt, dan de rol-worp terwijl hij blind is
    if (st.proef && ban && ban.state !== 'dood' && m.proefWakker){
      const d = world - ban.x;
      if (opties.fout && !B.foutGedaan && spear && d < 220 && d > 0){ B.foutGedaan = 1; B.log.push(['proef: steek', B.t.toFixed(1)]); steek(); return; }
      if (opties.fout && B.foutGedaan === 1 && spear){   // op afstand wachten tot hij weer ziet (PROEF.blind), dan de rol-worp
        if (d < 520){ toets('ArrowLeft', false); toets('ArrowRight', true); return; }
        toets('ArrowRight', false);
        if (ban.verblind > 0) return;
        B.foutGedaan = 2; B.log.push(['proef: rol-worp zonder stof', B.t.toFixed(1), Math.round(d)]);
        los(); reeks = [[2, 'ArrowLeft', true], [30, 'v', 'tik'], [1, 'f', 'tik'], [1, 'ArrowLeft', false], [70, null]]; return;
      }
      if (!spear) return;                               // hij ligt ergens: eerst oprapen (hierboven, als de bandiet niet te dichtbij is)
      if (ban.verblind > 0){
        // blind dwaalt hij heen en weer (stofDwaal); komt hij jouw kant op, dan meer afstand, anders rol je erlangs
        // (binnen STOF.dwaalBreed rond vbThuis): rol van ver genoeg, anders rol je erlangs
        if (world - (ban.vbThuis != null ? ban.vbThuis : ban.x) < 600){ toets('ArrowLeft', false); toets('ArrowRight', true); return; }
        B.log.push(['proef: rol-worp', B.t.toFixed(1), Math.round(d)]);
        los(); reeks = [[2, 'ArrowLeft', true], [30, 'v', 'tik'], [1, 'f', 'tik'], [1, 'ArrowLeft', false], [70, null]];
        return;
      }
      if (stofKoel <= 0 && d < 100 && d > -300 && !rol){ los(); reeks = [[2, 'ArrowRight', true], [40, 'v', 'tik'], [1, 'ArrowRight', false]]; return; }   // hij staat te dichtbij: wegrollen naar rechts
      if (Math.sign(ban.x - world) !== facing && Math.abs(d) < 400){ los(); reeks = [[3, ban.x < world ? 'ArrowLeft' : 'ArrowRight', true], [1, ban.x < world ? 'ArrowLeft' : 'ArrowRight', false]]; return; }   // eerst naar hem toe kijken
      if (stofKoel <= 0 && d > 80 && d < 380 && ban.face > 0){ B.log.push(['proef: stof', B.t.toFixed(1), Math.round(d)]); stof(); return; }
      los(); return;
    }
    // naar de gids, tot net achter hem; aan het eind door de poort
    if (st.proef && !m.proefWakker){ naar(mentorX() + 150, 30); return; }
    const doel = st.vrij ? world : mentorX() + 150;
    if (m.i === m.def.stations.length - 1 || m.fase === 'klaar' || (st.proef && m.fase === 'ok')){ toets('ArrowRight', false); toets('ArrowLeft', toegangSt.open >= TOEGANG.open); return; }
    if (world > doel + 10) toets('ArrowLeft', true); else toets('ArrowLeft', false);
  };
}

(async () => {
  const srv = await server();
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = [];
  page.on('pageerror', e => { fouten.push('pagina: ' + e.message); console.log('FOUT pagina: ' + (e.stack || e.message)); });   // meteen: een fout in het beeld zet het spel stil
  page.on('console', m => { if (m.type() === 'error' && !/ERR_TUNNEL|ERR_NAME|ERR_INTERNET/.test(m.text())) fouten.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() === 404) fouten.push('404: ' + r.url()); });
  await page.addInitScript(() => {
    let vt = 1000;
    window.requestAnimationFrame = cb => setTimeout(() => {
      vt += 1000 / 60; cb(vt);
      if (window.__ttStap){ try { window.__ttStap(); } catch (e){ console.error('blindstrike_test: ' + e.message); } }
    }, 0);
  });
  await page.goto(url);
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TUT_LEVELS !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(([fc, oef]) => { if (oef != null) setLevel(oef, OEF_LEVELS); else if (fc) setLevel(TEST_LEVELS.indexOf(TEST_115), TEST_LEVELS); else setLevel(TUT_LEVELS.indexOf(TUT_4), TUT_LEVELS); runReset(); beginPlay('normal'); }, [args.includes('--fc'), args.includes('--oefen') ? Number(args[args.indexOf('--oefen') + 1]) : null]);
  await page.waitForTimeout(800);
  await page.evaluate(speler, { debug: args.includes('--debug'), fout: args.includes('--fout'), oefen: args.includes('--oefen'), over: args.includes('--over'),
    tot: args.includes('--tot') ? Number(args[args.indexOf('--tot') + 1]) : null,
    vanaf: args.includes('--vanaf') ? Number(args[args.indexOf('--vanaf') + 1]) : 0 });
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  let shot = 0, gemeld = 0;
  for (;;){
    await page.waitForTimeout(300);
    const s = await page.evaluate(n => ({ k: window.__tt.klaar, n: window.__tt.shot, log: window.__tt.log.slice(n) }), gemeld);
    gemeld += s.log.length;
    for (const r of s.log) console.log(r.join('\t'));                  // meteen melden, dan zie je ook iets als je hem afbreekt
    if (SHOTS && s.n > shot){
      shot = s.n;
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(SHOTS, 'blind_' + String(shot).padStart(2, '0') + '.png') });
    }
    if (s.k) break;
  }
  const B = await page.evaluate(() => window.__tt);
  for (const f of fouten) console.log('FOUT ' + f);
  if (B.fout) console.log('FOUT: ' + B.fout);
  else if (!fouten.length) console.log('OK: uitgespeeld in ' + B.t.toFixed(1) + ' s');
  await browser.close(); srv.close();
  process.exit(B.fout || fouten.length ? 1 : 0);
})();
