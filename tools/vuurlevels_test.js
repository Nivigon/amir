// De reeks Mwenge (VUUR_LEVELS): opent hem via het Test Lab, speelt elk level kort vanaf zijn kaart en kijkt of de
// goede versie van de vuurspuwer aanstaat. node tools/vuurlevels_test.js [map voor de afdrukken] [level 1 tot 7]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(), fouten = new Set(); let mis = 0;
  const rit = async i => {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
    page.on('pageerror', e => fouten.add('fout: ' + e.message));
    page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
    await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
    await page.waitForFunction(() => typeof VUUR_LEVELS !== 'undefined'); await page.waitForTimeout(1500);
    await page.evaluate(i => { showMenu('menuLab'); document.getElementById('btnVuur').click(); document.getElementById('cardsVuur').children[i].click(); }, i);
    if (shots && i === 0){ await page.waitForTimeout(400); await page.screenshot({ path: path.join(shots, 'menu.png') }); }
    await page.evaluate(() => document.getElementById('btnplayVuur').click());
    await page.waitForTimeout(500); if (shots) await page.screenshot({ path: path.join(shots, 'na_play_' + (i + 1) + '.png') });
    await page.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); if (!running) beginPlay('normal'); });
    await page.waitForFunction(() => running && !laadWacht && imgReady(stokBank.rennen[5]), null, { timeout: 60000 }); await page.waitForTimeout(800);
    const K = page.keyboard;
    await K.down('Shift'); await K.down('ArrowLeft'); await page.waitForTimeout(200); await K.down('f'); await page.waitForTimeout(600);
    if (shots) await page.screenshot({ path: path.join(shots, 'level_' + (i + 1) + '.png') });
    const r = await page.evaluate(() => ({ naam: level.name, aan: vsAan(), soort: vsSoort(), rol: vsRolMag(), ontwerp: vsOntwerp(), fakkel: vsFakkel(), embers: vsEmbers.length, plassen: vsPlassen.length, contact: vsPlassen.some(p => p.contact), sandbox }));
    await K.up('f'); await K.up('ArrowLeft'); await K.up('Shift');
    const mis0 = mis;
    if (i === 5){                                  // de keuze aan het begin: de rol door vuur geeft de klap rondom, of een slok en met F vast meteen de Blast
      for (const w of ['klap', 'slok']){
        const u = await page.evaluate(async w => {
          const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 4) await raf(); return !!f(); };
          duoKeuze.vuurRol = w; vsReset(); invuln = 99; for (const [, o] of islotVijanden()) o.x -= 90000; await tot(() => onGround && !jump && !rol && !vsVast()); rolKoel = 0;
          vsKoolZet(facing === 1 ? 1 : -1, ph); vsMond = 1; await tot(() => vsKool.some(p => p.t >= 0)); d('keydown', 'v'); await raf(); d('keyup', 'v'); const rolt = await tot(() => rol);
          d('keydown', 'f'); await tot(() => !rol); const na = { mond: +vsMond.toFixed(2), gloed: vsGloed > 0 }; const laadt = await tot(() => vsLaad || w === 'klap'); await tot(() => w === 'klap' || vsLaad && vsLaad.t > 0.3); d('keyup', 'f');
          if (w === 'klap'){ await raf(); d('keydown', 'f'); await raf(); d('keyup', 'f'); }
          const komt = await tot(() => w === 'klap' ? vsKlap && vsKlap.K === VS.klap.sterk : vsBlast); await tot(() => !vsVast()); for (const [, o] of islotVijanden()) o.x += 90000;
          return { rolt, ...na, laadt, komt };
        }, w);
        r['rol_' + w] = u; if (!u.rolt || !u.komt || !u.laadt || (w === 'slok' ? u.gloed || u.mond < 1.9 || u.mond > 2.3 : !u.gloed || u.mond > 1.3)) mis++;
      }
      await page.evaluate(() => { duoKeuze.vuurRol = 'klap'; });
    }
    if (i === 5){                                  // slaan in de ren: de klap breekt het rennen af (zoals met de stokken), hij gaat precies zo ver als staand, en rent daarna verder
      const u = await page.evaluate(async () => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = {};
        const tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 5) await raf(); return !!f(); }, wacht = async t => { const t0 = vsKlok; while (vsKlok - t0 < t) await raf(); }, tik = async () => { d('keydown', 'f'); await raf(); d('keyup', 'f'); };
        invuln = 999; for (const q of MPC_LIJSTEN) q.l().length = 0;
        const klap = async () => { const x = world, sets = []; while (vsKlap){ const n = vsKlap.slag + ':' + vaNu.set; if (vsKlap.t > 0.1 && !sets.includes(n)) sets.push(n); await raf(); } return { ver: +((x - world) / A).toFixed(2), sets: sets.join(' ') }; };
        for (const hoe of ['staand', 'lopend', 'sprint']){
          await tot(() => !vsVast() && onGround && !jump); world = 0; d('keydown', 'ArrowLeft'); await wacht(0.1); if (hoe === 'staand') d('keyup', 'ArrowLeft'); if (hoe === 'sprint') d('keydown', 'Shift'); await wacht(1);
          await tik(); await tot(() => vsKlap); const een = await klap(); await wacht(0.6); const weer = vaNu.set === 'ren'; await wacht(0.5);
          await tik(); await tot(() => vsKlap); const x1 = world; await tot(() => vsKlap && vsKlap.t > 0.4); await tik(); await tot(() => !vsKlap || vsKlap.slag === 2); const twee = await klap(); twee.ver = +((x1 - world) / A).toFixed(2);
          uit[hoe] = { een, twee, weer }; d('keyup', 'ArrowLeft'); d('keyup', 'Shift'); await wacht(0.3);
        }
        await tot(() => !vsVast()); world = 0; await wacht(0.2); for (const q of MPC_LIJSTEN) q.l().length = 0; sbSpawn('bandiet', -1, playerX() - 3 * A); const o = islotVijanden()[0][1]; o.x = playerX() - 3 * A; o.hp = o.maxHp = 5; o.rust = 99;   // en hij raakt wie voor hem staat
        d('keydown', 'Shift'); d('keydown', 'ArrowLeft'); await tot(() => playerX() - o.x < 1.4 * A); await tik(); await tot(() => vsKlap); await tot(() => !vsKlap); d('keyup', 'ArrowLeft'); d('keyup', 'Shift'); uit.hp = o.hp;
        return uit;
      });
      r.renslag = u; const S = u.staand;
      for (const q of [u.lopend, u.sprint]) if (Math.abs(q.een.ver - S.een.ver) > 0.08 || Math.abs(q.twee.ver - S.twee.ver) > 0.08 || !q.weer || q.een.sets !== S.een.sets) mis++;
      if (u.hp !== 4.25) mis++;
      if (shots){ await K.down('Shift'); await K.down('ArrowLeft'); await page.waitForTimeout(400); await K.press('f', { delay: 40 }); await page.waitForFunction(() => vsKlap && vsKlap.t > 0.34); await page.screenshot({ path: path.join(shots, 'level_6_sprint.png') }); await K.up('ArrowLeft'); await K.up('Shift'); }
    }
    if (i === 6){                                  // de korte Blast: 1 schade op elke afstand, en hij wankelt; de rol gaat door het hele vuur, langs wie erin staat
      const u = await page.evaluate(async () => {
        const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), uit = { spuw: [] };
        const tot = async f => { const t = vsKlok; while (!f() && vsKlok - t < 5) await raf(); return !!f(); }, leeg = () => { for (const q of MPC_LIJSTEN) q.l().length = 0; };
        const zet = ver => { sbSpawn('bandiet', -1, playerX() - ver * A); const o = islotVijanden().at(-1)[1]; o.x = playerX() - ver * A; o.hp = o.maxHp = 5; o.rust = 0; return o; };
        const klaar = () => tot(() => !vsVast() && !vsKlap && onGround && !jump && !rol);
        invuln = 999;
        for (const ver of [0.6, 1.2, 1.9]){ await klaar(); leeg(); world = 0; facing = -1; vsMond = 5; await raf(); d('keydown', 'f'); await tot(() => vsLaad && vsLaad.t > 0.3); const o = zet(ver); d('keyup', 'f'); await tot(() => o.hp < 5); uit.spuw.push([5 - o.hp, o.rust > 0.6]); await tot(() => !vsVast()); }
        await klaar(); leeg(); world = 0; facing = -1; rolKoel = 0; vsMond = 5; await raf();
        d('keydown', 'ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); d('keyup', 'ArrowUp'); d('keydown', 'f'); await raf(); d('keyup', 'f'); await tot(() => vsKool.some(p => p.t > 0.3)); await klaar();
        const eind = vsKool[vsKool.length - 1].x, o = zet(0); o.x = vsKool[3].x; o.rust = 99; facing = -1; uit.van = +(playerX() / A).toFixed(2); d('keydown', 'v'); await raf(); d('keyup', 'v'); uit.rolt = await tot(() => rol); await tot(() => !rol);
        uit.naar = +(playerX() / A).toFixed(2); uit.voorbij = +((eind - playerX()) / A).toFixed(2); uit.vijand = +((o.x - playerX()) / A).toFixed(2); uit.gloed = vsGloed > 0; uit.gewond = hurt > 0;
        leeg(); vsKool.length = 0; rolKoel = 0; await raf(); const x = world; d('keydown', 'v'); await raf(); d('keyup', 'v'); await tot(() => rol); await tot(() => !rol); uit.gewoon = Math.round(x - world);
        return uit;
      });
      r.zeven = u; if (!u.spuw.every(q => q[0] === 1 && q[1]) || !u.rolt || u.voorbij < 0.3 || u.voorbij > 1 || u.vijand < 0.3 || !u.gloed || u.gewond || Math.abs(u.gewoon - 340) > 12) mis++;
    }
    if (i === 4){                                  // de backjump verkoolt de grond, en de fontein komt
      const tot = f => page.waitForFunction(f, null, { timeout: 15000 }).then(() => true, () => false);
      await page.evaluate(() => { vsMond = 5; invuln = 99; }); await page.waitForTimeout(500); await K.press('ArrowUp'); await tot(() => !onGround && jump && jump.phase === 'air'); await K.press('f');
      r.kool = await tot(() => vsKool.length > 3 && !vsMuren.length); if (shots) await page.screenshot({ path: path.join(shots, 'level_5_kool.png') });
      await tot(() => onGround && !jump && !vsVast()); await page.evaluate(() => { vsMond = 5; }); await K.down('c'); await K.press('f', { delay: 30 }); r.fontein = await tot(() => !!vsFontein); await K.up('c');
      if (!r.kool || !r.fontein) mis++;
    }
    const e = [['embers', false], ['drank', false], ['contact', false], ['contact', true], ['contact', true], ['geen', true], ['geen', true]][i];
    const ok = mis === mis0 && r.aan && r.ontwerp === (i >= 4) && r.fakkel === (i >= 4 ? 'zwaar' : 'snel') && !r.sandbox && r.soort === e[0] && r.rol === e[1] && (i >= 5 ? !r.plassen && !r.embers : i ? r.plassen > 1 && r.contact === (i > 1) : r.embers > 1);
    if (!ok) mis++; console.log(ok ? 'OK  ' : 'MIS ', JSON.stringify(r)); await page.close();
  };
  const een = Number(process.argv[3]);              // alleen dit level (1 tot 7), anders alle zeven
  if (een) await rit(een - 1); else { await Promise.all([0, 1].map(rit)); await Promise.all([2, 3].map(rit)); await Promise.all([4, 5].map(rit)); await rit(6); }
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten'); await browser.close(); srv.close(); process.exit(mis || fouten.size ? 1 : 0);
});
