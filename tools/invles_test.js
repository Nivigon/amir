// The First Knot en de les met de tas (KNOOP): de tas op slot in de tutorials en in straat 1, het amulet vinden na de eerste
// bandiet, de tas openen, alleen het amulet gloeit, Equip, een tegengehouden klap, de kans per modus uit de knikkerzak, en
// iedereen die vrij hoort te zijn. De les zelf speelt met echte toetsen en muisklikken. Maakt schermafdrukken, meldt OK of FOUT.
//   node tools/invles_test.js [uitmap]   (standaard /tmp/invles)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv.slice(2).find(a => !a.startsWith('--')) || '/tmp/invles';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  await p.addInitScript(() => { window.__auto = true; let n = 0; setInterval(() => { const b = document.getElementById('laadstart'); n = b && b.classList.contains('klaar') && !b.disabled ? n + 1 : 0; if (n >= 4 && window.__auto){ n = 0; b.click(); } }, 250); });   // Start op het laadscherm van een straat: vanzelf
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404){ fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' }), wacht = ms => p.waitForTimeout(ms);
  const tot = (f, ms) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  const zeg = f => p.evaluate(f);
  const open = async zoek => { await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html' + (zoek || ''), { waitUntil: 'domcontentloaded', timeout: 300000 });
    await p.waitForFunction(() => typeof wijkSpeel === 'function' && typeof mpSoloOpen === 'function', null, { timeout: 120000 }); await wacht(1500); };
  const speelt = () => tot(() => !laadWacht && running && !dead && !paused && pvp && pvp.coop && pvp.coop.fase === 'ep', 120000);
  const straat = async (i, m) => { await p.evaluate(([i, m]) => { if (pvp) mpNaarLobby(); wijkModusOpen = () => true; wijkModusZet(m); wijkSpeel(i); document.getElementById('wijkga').click(); }, [i, m]); const ok = await speelt(); await wacht(700); return ok; };
  const vers = () => zeg(() => { localStorage.removeItem(KNOOP.key); localStorage.removeItem(WIJK.key); localStorage.removeItem(DRANK.key); knoopLesStand = null; drankLes = null; });
  const hint = () => zeg(() => hintEl.classList.contains('gone') ? '' : hintEl.textContent);
  await open(); await vers();

  // de vier tutorials: op slot
  for (const n of [0, 1, 2, 3]){
    await p.evaluate(n => { try { localStorage.setItem(AM_LES.sleutel, '9'); } catch (e) {} setLevel(n, TUT_LEVELS); runReset(); beginPlay('normal'); }, n);
    await tot(() => !laadWacht && running && !paused, 120000); await wacht(900);
    await p.keyboard.press('i'); await wacht(500);
    const s = await zeg(() => ({ naam: level.name, open: invUIAan, paused, tas: MENUBALK.some(v => v.k === 'tas' && v.el && v.el.offsetWidth > 0), rest: MENUBALK.filter(v => v.k !== 'tas' && v.el && v.el.offsetWidth > 0).length }));
    meld(!s.open && !s.paused && !s.tas && s.rest === 2 && await hint() === await zeg(() => KNOOP.tekst.slotTut), s.naam + ': I doet de tas niet open, en zegt waarom');
    if (n === 0 || n === 3) await foto('0' + (n + 1) + '_slot_tutorial');
  }

  // straat 1, nieuwe speler
  meld(await straat(0, 'easy'), 'straat 1 begint');
  await p.keyboard.press('i'); await wacht(500);
  meld(await zeg(() => !invUIAan && !paused) && await hint() === await zeg(() => KNOOP.tekst.slotStraat), 'straat 1: de tas is nog op slot'); await foto('05_slot_straat');
  await zeg(() => mpCoopOpnieuw()); await wacht(200); await p.keyboard.press('Enter'); await speelt(); await wacht(400);
  meld(await zeg(() => invOpSlot() && !knoopStand()), 'opnieuw beginnen voor het amulet: nog steeds op slot');
  await zeg(() => { window._taai = setInterval(() => { invuln = 1; }, 50); world = -1650; });
  meld(await tot(() => bandieten.some(o => o.hp > 0), 8000), 'de eerste bandiet is er'); await wacht(400);
  await zeg(() => { for (const q of MPC_LIJSTEN) if (!q.los){ const l = q.l(); for (const o of l.slice()) if (mpcLeeft(o)){ mpcKill(o); l.splice(l.indexOf(o), 1); } } world = -1900; ph = 0; }); await wacht(900);
  meld(await zeg(() => losTassen.filter(t => t.d.knoop).length === 1 && scorps.every(o => Math.abs(o.x - world) > 1000)), 'het amulet ligt er, de schorpioen is nog ver weg (' + await zeg(() => scorps.map(o => Math.round(world - o.x)).join()) + ' px)'); await foto('06_amulet_ligt');
  await p.keyboard.down('ArrowLeft'); const pak = await tot(() => knoopStand() === 'tas', 9000); await p.keyboard.up('ArrowLeft');
  meld(pak, 'eroverheen gelopen: hij heeft het'); await wacht(500); await foto('07_gevonden');
  meld(await tot(() => hintEl.textContent === KNOOP.tekst.vind && !hintEl.classList.contains('gone'), 8000), 'de melding: open je tas');
  await wacht(300); await foto('08_melding');
  meld(await zeg(() => scorps.every(o => Math.abs(o.x - world) > KNOOP.rust) && nieuwTasLicht() && document.getElementById('menubalk').classList.contains('on')), 'de tasknop is er en licht op, de schorpioen nog niet bij hem (' + await zeg(() => scorps.map(o => Math.round(world - o.x)).join()) + ' px)');
  await zeg(() => { gifCarry = 1; hppotionCarry = 1; buitZet('nieuw', Object.assign({}, nieuwIn(), { gif: 1 })); });
  await p.keyboard.press('i'); await wacht(700);
  meld(await zeg(() => invUIAan && paused && document.getElementById('invkort').textContent === KNOOP.tekst.tas), 'I: de tas is open, het spel staat stil, en het bord zegt wat je doet');
  meld(await zeg(() => { const n = [...document.querySelectorAll('.invvak.nieuw')]; return n.length === 1 && n[0].getAttribute('aria-label') === KNOOP.naam; }), 'alleen het amulet gloeit'); await foto('09_tas');
  await p.click('.invvak[aria-label="The First Knot"]'); await wacht(400);
  meld(await zeg(() => document.getElementById('invuitleg').textContent === 'Blocks 3% of all hits. A blocked hit costs you no life.' && document.getElementById('invgebruik').textContent === 'Equip' && document.getElementById('invweg').classList.contains('weg')), 'aangeklikt: de uitleg met 3%, Equip, en geen Drop'); await foto('10_aangeklikt');
  await p.click('#invgebruik'); await wacht(400);
  meld(await zeg(() => knoopAan() && document.getElementById('invkort').textContent === KNOOP.tekst.om && !document.querySelector('.invvak.nieuw[aria-label="The First Knot"]')), 'Equip: in het amuletvak, en de melding'); meld(await zeg(() => !document.querySelector('.invvak.nieuw')), 'na het omdoen gloeit er niets anders in de tas'); await foto('11_om');
  await p.click('#invgebruik'); await wacht(200); meld(await zeg(() => knoopStand() === 'tas'), 'Take off: terug in de tas');
  await p.click('#invgebruik'); await wacht(200); meld(await zeg(() => knoopAan()), 'en weer om');
  await p.keyboard.press('i'); await wacht(400); meld(await zeg(() => !invUIAan && !paused && buffs.has('knoop')), 'dicht: het spel gaat verder, het amulet staat bij de buffs');

  // een klap
  const klap = blok => p.evaluate(blok => { clearInterval(window._taai); buitZakken['knoop' + knoopKans()] = [blok]; invuln = 0; const l = lives; hurtPlayer(true); return l - lives; }, blok);
  meld(await klap(true) === 0, 'tegengehouden: geen leven kwijt'); await zeg(() => { window._toon = setInterval(() => { knoopBlokT = performance.now() - 280; }, 5); }); await wacht(150); await foto('12_geblokt'); await zeg(() => clearInterval(window._toon));   // even stilgezet, want de foto is traag
  meld(await zeg(() => pvp.banner === KNOOP.tekst.blok), 'en je ziet het'); await wacht(1500);
  meld(await klap(false) === 1, 'niet tegengehouden: een leven kwijt'); await wacht(1500);
  const zak = await zeg(() => { const uit = {}, m0 = wijkModus(); for (const m of WIJK.standen){ wijkModusZet(m); buitZakken = {}; const wv = wantSound, l = lives; wantSound = false; let n = 0; for (let i = 0; i < 1000; i++){ invuln = 0; lives = 3; dead = false; hurtPlayer(true); if (lives === 3) n++; } wantSound = wv; lives = 3; uit[m] = n; } wijkModusZet(m0); invuln = 1; return JSON.stringify(uit); });
  meld(zak === '{"easy":30,"normal":20,"nightmare":10}', 'op 1000 klappen precies 3%, 2% en 1% (' + zak + ')');

  // een val: hij houdt het, en de tas blijft open
  await zeg(() => { invuln = 1; for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; world = -3000; }); await tot(() => wijkS.cp === -2800, 4000);
  await zeg(() => { invuln = 0; lives = 0; amirSterf(); }); await tot(() => wijkS.soort === 'dood', 30000); await p.keyboard.press('Enter'); await speelt(); await wacht(400);
  meld(await zeg(() => knoopAan() && !invOpSlot() && !losTassen.some(t => t.d.knoop) && buffs.has('knoop')), 'na een val vanaf het checkpoint: nog om, de tas open');
  await straat(0, 'nightmare'); meld(await zeg(() => !knoopStand() && !invOpSlot() && losTassen.some(t => t.d.knoop)), 'straat 1 opnieuw: hij ligt er weer, maar de tas blijft open');
  await p.keyboard.press('i'); await wacht(300); meld(await zeg(() => invUIAan), 'en I werkt meteen'); await p.keyboard.press('i');

  // vallen midden in de les, en het amulet overslaan
  await vers(); await straat(0, 'easy');
  await zeg(() => { invuln = 9; world = -2600; ph = 260; }); await wacht(400);
  meld(await zeg(() => knoopStand() === 'tas' && !invOpSlot()), 'eroverheen gesprongen: hij heeft het toch');
  await zeg(() => { world = -3000; invuln = 9; }); await tot(() => wijkS.cp === -2800, 4000);
  await zeg(() => { invuln = 0; lives = 0; amirSterf(); }); await tot(() => wijkS.soort === 'dood', 30000); await p.keyboard.press('Enter'); await speelt(); await wacht(400);
  meld(await zeg(() => knoopStand() === 'tas' && !invOpSlot() && nieuwTasLicht()), 'gevallen zonder hem om te doen: nog in de tas, de knop licht op, geen slot');
  meld(await straat(1, 'normal') && await zeg(() => knoopStand() === 'tas' && nieuwTasLicht()), 'door naar straat 2 zonder hem om te doen: in de tas, en hij gloeit');
  await zeg(() => { invUIOpen(); }); await p.click('.invvak[aria-label="The First Knot"]'); await wacht(200);
  meld(await zeg(() => /Blocks 2%/.test(document.getElementById('invuitleg').textContent)), 'Normal: de uitleg zegt 2%'); await p.click('#invgebruik'); await p.keyboard.press('i');
  await straat(2, 'nightmare'); meld(await zeg(() => knoopAan() && knoopUitleg().startsWith('Blocks 1% ')), 'daarna heb je hem in elke straat meteen om, op Nightmare 1%');

  // de Gris-gris uit straat 5
  await zeg(() => { const o = wijkLees(); for (let i = 0; i < 5; i++) o.uit[i] = ['easy']; wijkBewaar(o); }); await straat(5, 'easy');
  meld(await zeg(() => knoopKans() === 13 && /adds 10%/.test(knoopUitleg())), 'met de Gris-gris uit straat 5: samen 13%, een trekking');
  await zeg(() => { invUIOpen(); INV_UITRUST[1] && document.querySelectorAll('#invuitrust .invuit')[1].click(); }); await wacht(400); await foto('13_grisgris'); await p.keyboard.press('i');

  // wie vrij is
  await vers(); await zeg(() => { const o = wijkLees(); o.uit[0] = ['easy']; wijkBewaar(o); setLevel(0, TUT_LEVELS); if (pvp) mpNaarLobby(); setLevel(0, TUT_LEVELS); runReset(); beginPlay('normal'); });
  await tot(() => !laadWacht && running && !paused, 120000); await wacht(500); await p.keyboard.press('i'); await wacht(300);
  meld(await zeg(() => tutAan() && invUIAan), 'straat 1 al gehaald: de tas gaat ook in de tutorials open'); await p.keyboard.press('i');
  await vers(); await zeg(() => { setLevel(levels.length - 1, levels); runReset(); beginPlay('normal'); }).catch(() => {});
  meld(await zeg(() => { const wl = levelList; levelList = []; const r = invSlotKijk(); levelList = wl; const sb = sandbox; sandbox = true; const s = invSlotKijk(); sandbox = sb; return !r && !s; }), 'een ander level en de sandbox: nooit op slot');
  await vers(); meld(await zeg(() => { levelList = PVP_LEVELS; pvp = { solo: false, wijk: false, fase: 'coop', coop: {}, regels: { modus: 'ep', kaart: 'w0', wijk: 'easy' } }; wijkS = wijkNieuw(0); const samen = !invSlotKijk(); pvp.solo = true; const alleen = invSlotKijk(), w = JSON.stringify([samen, alleen, sandbox, knoopLes(), wijkLees().uit, tlogRol(), wijkAan()]); pvp = null; return samen && alleen ? '' : w; }).then(w => { if (w) console.log(w); return !w; }), 'samen in straat 1: open, alleen: op slot');
  // na een tutorial meteen Survival solo
  await vers(); await zeg(() => { mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; }); mpStart(); });
  await tot(() => !laadWacht && running && pvp && pvp.coop, 120000); await wacht(800); await p.keyboard.press('i'); await wacht(300);
  meld(await zeg(() => invUIAan && !knoopStand() && !buitLijst().includes('knoop') && !buffs.has('knoop')), 'Survival solo voor een nieuwe speler: de tas open, zonder amulet'); await zeg(() => { invUIDicht(); pvpStop(); });
  // nakijken: ?invles
  await zeg(() => { localStorage.setItem(KNOOP.key, '2'); const o = wijkLees(); o.uit[0] = ['easy']; wijkBewaar(o); localStorage.setItem(TLOG.rolKey, 'designer'); });
  await open(); await straat(0, 'easy'); meld(await zeg(() => !invOpSlot()), 'een designer: vrij');
  await open('?invles'); await straat(0, 'easy'); meld(await zeg(() => invOpSlot() && losTassen.some(t => t.d.knoop)), '?invles: de les begint opnieuw, ook voor een designer');
  console.log(fouten ? fouten + ' fouten' : 'alles goed'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
