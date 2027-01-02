#!/usr/bin/env node
// Speelt de les met de stokken (STOK_LES, The Patient Lion) uit met een simpele speler in Chromium, op vaste 60 fps: twee slagen,
// blokken, de counter, het ritme, de lage slag, de grondklap en het gevecht, tot voorbij de fakkels. Meldt per station wanneer de
// gids verder ging en wat hij riep. FOUT als hij ergens langer dan 75 s blijft hangen, of bij een fout in de console.
//   node tools/stokles_test.js               uitspelen
//   node tools/stokles_test.js --shots map   beelden van de gids, het voordoen en elke oefening (het spel staat dan even stil)
//   node tools/stokles_test.js --fout        in elke oefening eerst de fout maken waar hij iets over zegt
//   node tools/stokles_test.js --vanaf 3     begin bij dit station (2 twee slagen, 3 blok, 4 counter, 5 ritme, 6 lage slag, 7 grondklap, 8 gevecht)
//   node tools/stokles_test.js --tot 5       stop na dit station (met --vanaf: delen naast elkaar)
//   node tools/stokles_test.js --debug       elke seconde de stand
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

const ROOT = path.dirname(__dirname);
const args = process.argv.slice(2);
const na = (n, std) => args.includes(n) ? args[args.indexOf(n) + 1] : std;
const SHOTS = na('--shots', null);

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
  const B = window.__tt = { log: [], klaar: false, fout: null, t: 0, foto: null, gehad: {}, station: -1, faal: '' };
  const toets = (k, neer) => { if (k !== 'f' && !!keys[k] === neer) return; dispatchEvent(new KeyboardEvent(neer ? 'keydown' : 'keyup', { key: k })); };
  const tik = k => { dispatchEvent(new KeyboardEvent('keydown', { key: k })); dispatchEvent(new KeyboardEvent('keyup', { key: k })); };
  const los = () => { for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'c']) toets(k, false); };
  const meld = (...r) => B.log.push([r[0], B.t.toFixed(1), ...r.slice(1)]);
  // een foto, een keer per naam: het spel staat stil tot hij er is
  const foto = naam => { if (opties.shots && !B.gehad[naam]){ B.gehad[naam] = 1; B.foto = naam; } };
  const eens = (naam, doe) => { if (!opties.fout || B.gehad['fout ' + naam]) return false; B.gehad['fout ' + naam] = 1; meld('met opzet fout', naam); doe(); return true; };
  let reeks = [];
  // rechts van de pop gaan staan: wie te dichtbij staat loopt eerst een stuk terug, zodat hij daarna vanzelf naar links kijkt
  let terug = false;
  const bijPop = x => { if (world < x + 110) terug = true; else if (world > x + 260) terug = false; toets('ArrowRight', terug); toets('ArrowLeft', !terug && world > x + 190); return !terug && world <= x + 190; };
  const lopen = (x, marge) => {                          // naar een plek; true als hij er is
    if (world > x + marge){ toets('ArrowRight', false); toets('ArrowLeft', true); return false; }
    if (world < x - marge){ toets('ArrowLeft', false); toets('ArrowRight', true); return false; }
    toets('ArrowLeft', false); toets('ArrowRight', false); return true;
  };
  const kijk = d => {                                    // naar de goede kant kijken (d < 0 is links); true als dat al zo is
    if ((facing === 1 ? 1 : -1) === Math.sign(d)) return true;
    const k = d < 0 ? 'ArrowLeft' : 'ArrowRight'; los(); reeks = [[2, k, true], [2, k, false]]; return false;
  };
  const slag = () => { reeks = [[14, 'f', 'tik']]; };
  const twee = () => { los(); reeks = [[22, 'f', 'tik'], [6, 'f', 'tik'], [50, 'f', 'tik']]; };
  const sprong = () => { los(); reeks = [[18, 'ArrowUp', true], [1, 'ArrowUp', false], [10, null], [2, 'ArrowDown', true], [20, 'f', 'tik'], [80, 'ArrowDown', false]]; };
  const vrij = () => atkFrame < 0 && atkCooldown <= 0 && onGround && hurt <= 0;
  window.__ttStap = () => {
    if (B.klaar || laadWacht || !running) return;
    B.t += 1 / 60;
    if (won){ meld('gewonnen'); B.klaar = true; return; }
    if (B.t > 500){ B.fout = 'te lang'; B.klaar = true; return; }
    const m = mentor;
    if (!m || !m.spoor) return;
    if (opties.vanaf && !B.vanafGedaan){                 // eerst de pop van station 1, dan meteen naar station N
      if (!B.vanafPop){ B.vanafPop = true; m.i = opties.vanaf === 7 ? 6 : 1; m.fase = 'wacht'; m.eis = {}; m.t = 0; m.rust = 0; return; }
      if (!rolDoelen.some(d => d.pop)) return;
      B.vanafGedaan = true; m.i = opties.vanaf; m.fase = 'wacht'; m.eis = {}; m.t = 0; world = opties.vanaf >= 8 ? -3150 : -1700; if (opties.vanaf >= 8) m.rust = 6;
      if (opties.vanaf > 2) for (let i = 0; i < opties.vanaf; i++){ const l = m.def.stations[i].leer; if (l) leerZiet(l); }
    }
    if (opties.tot != null && m.i > opties.tot){ B.klaar = true; return; }
    if (m.i !== B.station){ B.station = m.i; B.sindsT = B.t; B.log.push(['station', B.t.toFixed(1), m.i, Math.round(world)]); }
    if (m.faalT > 0 && m.faal !== B.faal){ B.faal = m.faal; meld('gids', m.faal); }
    if (m.faalT <= 0) B.faal = '';
    if (m.fase === 'ok' && m.ok !== B.ok){ B.ok = m.ok; meld('ok', m.ok); }
    if (m.i === 0 && B.t > 3) foto('0_begin');
    if (m.fase === 'demo' && m.t > 0.3){
      const im = mentorFrame(), s = im && m.spoor.beelden[im[2]] || '';
      for (const [stuk, nr] of [['slag2', 10], ['blok', 11], ['draaislag', 6], ['laag', 17], ['grondklap', 24]]) if (s.includes('/' + stuk + '_') && +s.match(/_(\d+)\./)[1] >= nr) foto('voordoen_' + stuk);
    }
    if (opties.debug && Math.round(B.t * 60) % 60 === 0){
      const b = bandieten[bandieten.length - 1];
      meld('dbg', Math.round(world), 'st ' + m.i, m.fase, 'deel ' + m.deel, JSON.stringify(m.eis), 'atk ' + atkStok + atkFrame, 'blok ' + stokBlok.f, 'gk ' + gkKoelT.toFixed(1), 'ban ' + bandieten.length + (b ? ' ' + b.state + '@' + Math.round(b.x) + ' hp ' + b.hp : ''), 'sl ' + JSON.stringify(m.sl || null), 'toets ' + Object.keys(keys).filter(k => keys[k]).join('+'), 'hurt ' + hurt, 'gids ' + Math.round(mentorX()));
    }
    if (B.t - B.sindsT > 75){ B.fout = 'vast in station ' + m.i + ' fase ' + m.fase + ' op x ' + Math.round(world); B.klaar = true; return; }
    if (reeks.length){
      const r = reeks[0];
      if (!r.gedaan){ r.gedaan = true; if (r[1]){ if (r[2] === 'tik') tik(r[1]); else toets(r[1], r[2]); } }
      if (--r[0] <= 0) reeks.shift();
      return;
    }
    const st = mentorStation();
    if (!st) return;
    if (m.fase === 'klaar' || m.i === m.def.stations.length - 1){ foto('9_einde'); toets('ArrowLeft', true); return; }
    const oefent = m.fase === 'wacht' && m.deel >= mentorDelen(st).length - 1 && !leerWacht(m, st);
    const pop = rolDoelen.find(d => d.pop);
    if (oefent && st.eis === 'popReeks'){
      if (!vrij() || !bijPop(pop.x) || !kijk(-1)) return;
      foto('2_pop');
      if (eens('een slag', () => { slag(); reeks.push([110, null]); })) return;
      twee(); return;
    }
    if (oefent && st.eis === 'popKlap'){
      if (!vrij() || gkKoelT > 0) return;
      if (!B.gehad['fout ver'] && opties.fout){ if (!lopen(pop.x + 480, 70) || !kijk(-1)) return; eens('ver', sprong); return; }
      if (!bijPop(pop.x) || !kijk(-1)) return;
      foto('7_poppen'); sprong(); reeks.splice(5, 0, [14, null], [1, 'x', false]); B.klapFoto = true; return;
    }
    if (oefent && st.eis === 'golven'){
      const s = snakes.filter(q => !mentorSlangDood(q) && Math.abs(q.x - world) < 900).sort((a, b) => Math.abs(a.x - world) - Math.abs(b.x - world))[0];
      if (!s){ los(); return; }
      const d = s.x - world;
      if (!vrij() || !kijk(d)) return;
      foto('6_slang');
      if (Math.abs(d) < 270){ los(); reeks = [[10, 'ArrowDown', true], [40, 'f', 'tik'], [20, 'ArrowDown', false]]; }
      return;
    }
    const b = st.sles ? sparBan() : st.mannen ? bandieten.filter(q => q.state !== 'dood' && q.state !== 'weg').sort((p, q) => Math.abs(p.x - world) - Math.abs(q.x - world))[0] : null;
    if (oefent && (st.sles || st.mannen)){
      if (!b){ los(); return; }
      const d = b.x - world, soort = st.mannen ? 'ritme' : st.sles.soort;
      if (b.sparNaarHuis > 0) { los(); return; }
      if (Math.abs(d) < 400) foto(m.i + '_partner');
      if (stokBlok.gevangen && stokBlokOp()) foto(m.i + '_gevangen');
      if (soort !== 'blok' && (stokBlok.gevangen && stokBlokOp() || stokBlok.venster > 0) && Math.abs(d) < 320){ tik('f'); toets('c', false); reeks = [[30, null]]; return; }
      if (b.stokStun > 0){ if (b.stokStun < 1.8) foto(m.i + '_sterretjes'); los(); if (st.mannen && vrij() && Math.abs(d) < 200 && kijk(d)) slag(); return; }
      if (b.state === 'slag' && Math.abs(d) < 420){
        if (!kijk(d)) return;
        if (!B.gehad['fout geraakt' + m.i] && opties.fout && st.sles){ if (b.frame > BAN.klap) eens('geraakt' + m.i, () => {}); return; }
        toets('c', true); return;
      }
      if (keys['c']){ if (b.state !== 'slag') toets('c', false); return; }
      if (!vrij()) return;
      if (soort !== 'ritme' && Math.abs(d) < 200 && eens('te vroeg' + m.i, () => { if (kijk(d)) slag(); })) return;
      if (soort === 'ritme' && Math.abs(d) < 230 && kijk(d) && (st.mannen || (m.sl && m.sl.slag < 2))){ slag(); reeks[0][0] = 22; if (!st.mannen || b.hp > 1) reeks.push([14, 'f', 'tik']); return; }
      los(); return;
    }
    if (oefent && st.doelen && pop){ los(); }
    const doel = m.fase === 'demo' && m.i > 0 && m.i < 7 ? world : st.vrij && m.fase === 'wacht' ? world : mentorX() + 150;
    toets('ArrowRight', false); toets('ArrowLeft', world > doel + 10);
  };
}

(async () => {
  const srv = await server();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = [];
  page.on('pageerror', e => { fouten.push('pagina: ' + e.message); console.log('FOUT pagina: ' + (e.stack || e.message)); });
  page.on('console', m => { if (m.type() === 'error' && !/ERR_TUNNEL|ERR_NAME|ERR_INTERNET|status of 404/.test(m.text())) fouten.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() === 404 && !/snij\/maten/.test(r.url())) fouten.push('404: ' + r.url()); });
  await page.addInitScript(() => {
    let vt = 1000;
    window.requestAnimationFrame = cb => setTimeout(function beeld(){
      if (window.__tt && window.__tt.foto){ setTimeout(beeld, 20); return; }   // stil tot de foto er is
      vt += 1000 / 60; cb(vt);
      if (window.__ttStap){ try { window.__ttStap(); } catch (e){ console.error('stokles_test: ' + e.message); } }
    }, 0);
  });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof STOK_LES !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => { setLevel(STOK_LEVELS.indexOf(STOK_LES), STOK_LEVELS); runReset(); beginPlay('normal'); });
  await page.waitForTimeout(800);
  const tot = na('--tot', null);
  await page.evaluate(speler, { debug: args.includes('--debug'), fout: args.includes('--fout'), shots: !!SHOTS, tot: tot == null ? null : +tot, vanaf: +na('--vanaf', 0) });
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  let gemeld = 0;
  for (;;){
    await page.waitForTimeout(100);
    const s = await page.evaluate(n => ({ k: __tt.klaar, foto: __tt.foto, log: __tt.log.slice(n) }), gemeld);
    gemeld += s.log.length;
    for (const r of s.log) console.log(r.join('\t'));
    if (s.foto){ await page.screenshot({ path: path.join(SHOTS, s.foto + '.png') }); await page.evaluate(() => { __tt.foto = null; }); }
    if (s.k) break;
  }
  const B = await page.evaluate(() => ({ t: __tt.t, fout: __tt.fout }));
  for (const f of new Set(fouten)) console.log('FOUT ' + f);
  if (B.fout) console.log('FOUT: ' + B.fout);
  else if (!fouten.length) console.log('OK: klaar in ' + B.t.toFixed(1) + ' s');
  await browser.close(); srv.close();
  process.exit(B.fout || fouten.length ? 1 : 0);
})();
