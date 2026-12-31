// Drinken leren in straat 1 van The Back Streets (DRANK): de slang komt, het beeld staat stil, hij bijt een leven af en vlucht,
// de kalebas oppakken, de tas openen en sluiten, de kaart, Q op de balk, en drinken. Met echte toetsen. Meldt OK of FOUT.
//   node tools/drank_test.js [uitmap] [--film] [--nl]     --film: 30 beelden per seconde in de uitmap
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv.slice(2).find(a => !a.startsWith('--')) || '/tmp/drank', FILM = process.argv.includes('--film');
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0, nf = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: process.argv.includes('--laag') ? { width: 1536, height: 702 } : { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
  // een klok die alleen loopt als wij dat zeggen, zodat elk beeld een zestigste is
  await p.addInitScript(() => { let vt = 1000, vrij = true; const rij = []; performance.now = () => vt; window.requestAnimationFrame = f => { rij.push(f); return rij.length; };
    const doe = () => { vt += 1000 / 60; for (const f of rij.splice(0)) f(vt); }; setInterval(() => { if (vrij) doe(); }, 4); window.__vast = () => { vrij = false; }; window.__doe = n => { while (n--) doe(); };
    setInterval(() => { const k = document.getElementById('laadstart'); if (k && k.classList.contains('klaar') && !k.disabled) k.click(); }, 300); });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html?invles', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof wijkSpeel === 'function' && typeof mpSoloOpen === 'function', null, { timeout: 60000 }); await p.waitForTimeout(1200);
  const zeg = (f, a) => p.evaluate(f, a);
  if (process.argv.includes('--nl')) await zeg(() => { TAAL.nu = 'nl'; });
  await zeg(() => { wantSound = false; try { localStorage.setItem('amir.lang', 'en'); } catch (e) {} mpSoloOpen(); wijkModusOpen = () => true; wijkModusZet('normal'); wijkSpeel(0); document.getElementById('wijkga').click(); });
  await p.waitForFunction(() => !laadWacht && running && !paused && pvp && pvp.coop && pvp.coop.fase === 'ep', null, { timeout: 90000 }); await p.waitForTimeout(800);
  await zeg(() => window.__vast());
  const stap = async n => { for (let i = 0; i < n; i += 2){ await zeg(() => window.__doe(2)); if (FILM) await p.screenshot({ path: path.join(UIT, 'f' + String(nf++).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 88 }); } };
  const tot = async (f, max) => { for (let i = 0; i < max; i += 4){ if (await zeg(f)) return true; await stap(4); } return zeg(f); };
  const foto = n => p.screenshot({ path: path.join(UIT, n + '.png') });
  const fase = () => zeg(() => drankS ? drankS.fase : 'klaar');
  const q = () => zeg(() => BALK.some(v => v.id === 'kalebas' && v.el && v.el.classList.contains('on')));
  await stap(30);
  meld(await fase() === 'wacht' && !await q() && await zeg(() => invOpSlot()), 'begin: geen Q op de balk en de tas op slot');
  const vol = await zeg(() => lives);
  await p.keyboard.down('ArrowLeft'); meld(await tot(() => drankS.fase === 'aan', 300), 'de slang komt'); await stap(20); await p.keyboard.up('ArrowLeft');
  meld(!/gourd up there|kalebas daarboven/.test(await zeg(() => hintEl.textContent)) && !/Q drink/.test(await zeg(() => hintEl.textContent)), 'nog geen tip over een kalebas of Q');
  meld(await tot(() => drankS.fase === 'stil', 400), 'het beeld staat stil'); await stap(20);
  const x0 = await zeg(() => [world, drankS.slang.x]); await p.keyboard.down('ArrowRight'); await stap(16); await p.keyboard.up('ArrowRight');
  const x1 = await zeg(() => [world, drankS.slang && drankS.slang.x, drankS.fase]); meld(x1[0] === x0[0] && x1[1] === x0[1], 'en er beweegt niets, ook Amir niet (' + x0 + ' / ' + x1 + ')'); await foto('1_stil');
  meld(await tot(() => drankS.fase === 'beet', 120) && await zeg(() => lives) === vol - 1, 'de beet kost een leven (' + vol + ' naar ' + await zeg(() => lives) + ')'); await stap(30); await foto('2_vlucht');
  meld(await tot(() => drankS.fase === 'pak', 300) && await zeg(() => !snakes.some(s => s.state !== 'gone')), 'de slang is weg, de kalebas ligt er'); await stap(50); await foto('3_kalebas');
  await p.keyboard.press('q'); await stap(4); meld(await zeg(() => lives) === vol - 1 && !await q(), 'Q doet nog niets');
  await p.keyboard.down('ArrowLeft'); meld(await tot(() => drankS.fase === 'tas', 300) && await zeg(() => hppotionCarry) === 1, 'opgepakt'); await p.keyboard.up('ArrowLeft'); await stap(60); await foto('4_open_tas');
  await p.keyboard.press('i'); await stap(30); meld(await zeg(() => invUIAan && paused && document.getElementById('invnaam').textContent.length > 0 && !!document.querySelector('.invvak.kies')), 'I: de tas is open en de kalebas staat gekozen'); await stap(50); await foto('5_tas');
  await p.keyboard.press('i'); await stap(50); meld(await fase() === 'kaart' && !await q() && await zeg(() => /on/.test(leerEl.className)), 'tas dicht: de kaart, en het vak is er nog niet'); await foto('6_kaart');
  meld(await tot(() => drankS.fase === 'drink', 400) && await q(), 'nu staat Q op de balk'); await stap(60); await foto('7_drink');
  await p.keyboard.press('q'); await stap(6); meld(await fase() === 'klaar' && await zeg(() => lives) === vol && await zeg(() => hppotionCarry) === 0, 'gedronken: weer ' + vol + ' levens'); await stap(70); await foto('8_klaar');
  meld(await zeg(() => localStorage.getItem(DRANK.key) === '1' && !invOpSlot()), 'onthouden, en de tas blijft open');
  await zeg(() => { runReset(); }); meld(await fase() === 'klaar' && await q(), 'opnieuw: de les komt niet nog eens');
  console.log(fouten ? 'FOUT: ' + fouten : 'alles goed'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
