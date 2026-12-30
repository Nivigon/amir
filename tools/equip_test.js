// Het draagscherm (EQ, Test 121).   node tools/equip_test.js [speer|stok|vuur] [uitmap] [breed hoog] [klein]
// klein: met de kleine spriteset, en dan moet Amir op het doek toch de grote frames krijgen (eqGroot).
// Zonder wapen: alle drie na elkaar. Met een uitmap ook beelden van het scherm in elke stand.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), [WAPEN, UIT, BR, HO, SET] = process.argv.slice(2);
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
let mis = 0; const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (i === undefined ? '' : '  ' + JSON.stringify(i))); };
if (UIT) fs.mkdirSync(UIT, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +BR || 1280, height: +HO || 720 } });
  p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404 && !(SET && r.url().includes('/klein/'))) meld(false, '404 ' + r.url()); });
  await p.route('**/script.google.com/**', r => r.abort());
  if (SET) await p.addInitScript(s => localStorage.setItem('amir.beeld', s), SET);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_121 !== 'undefined' && document.readyState === 'complete');
  const klik = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('niet gevonden: ' + s); e.click(); }, sel);
  const tas = soort => p.evaluate(s => { const i = invLijst().findIndex(k => k.startsWith(s)); if (i < 0) throw new Error('niet in de tas: ' + s); document.querySelectorAll('#invvakken .invvak')[i].click(); }, soort);
  const bord = () => p.evaluate(() => { const t = i => document.getElementById(i).textContent, k = document.getElementById('invgebruik'); return { naam: t('invnaam'), soort: t('eqsoort'), kort: t('invkort'), zin: t('eqzin'), knop: k.classList.contains('weg') ? '' : k.textContent }; });
  const past = () => p.evaluate(() => [...document.querySelectorAll('#inveq .past')].map(e => e.dataset.k).join());
  for (const wapen of WAPEN ? [WAPEN] : ['speer', 'stok', 'vuur']){
    console.log('--- ' + wapen);
    const foto = async (n, ms = 700) => { if (UIT){ await p.waitForTimeout(ms); await p.screenshot({ path: path.join(UIT, wapen + '_' + n + '.png') }); } };
    await p.evaluate(w => { duoKeuze.wapen = w; duoKeuze.kovuNaast = 'hout'; duoKeuze.kit = w === 'vuur' ? { zwarefakkel: 1 } : {}; kovuUitlegGezien = true; setLevel(TEST_LEVELS.indexOf(TEST_121), TEST_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); }, wapen);
    await p.waitForFunction(() => running && !laadWacht && !paused, null, { timeout: 100000 }); await p.waitForTimeout(600);
    meld(await p.evaluate(() => { for (const L of straatVijanden()) L.length = 0; for (const L of [snakes, scorps]) L.length = 0; rosaJaagWeg(); return true; }), 'geen vijanden');
    await p.waitForTimeout(500); meld(await p.evaluate(() => rosaZit() && (vsAan() || rosaSpeerNu && rosaSpeerNu.set === 'zit')), 'Waridi zit op zijn schouder'); await foto('spel');
    await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(700); await foto('rent', 0); await p.keyboard.up('ArrowLeft'); await p.waitForTimeout(500);
    meld(await p.evaluate(() => ringOm('raaf') && ringOm('ijzer') && trkOm('grisgris') && wardNu().s === 'slang' && tasNiveau() === 4 && grisGrisKans() === 0.1), 'je begint met alles om');
    await p.evaluate(() => invUIOpen());
    await p.waitForFunction(() => { const c = document.getElementById('eqcv'); if (!c || !c.width) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 400) if (d[i]) return true; return false; }, null, { timeout: 20000 }).then(() => meld(true, 'Amir staat op het doek'), () => meld(false, 'Amir staat niet op het doek'));
    meld(await p.waitForFunction(() => { const F = eqAmir(eqCv.t); return F && (F.im.naturalWidth || F.im.width) === F.B.W; }, null, { timeout: 15000 }).then(() => true, () => false), 'Amir staat er in zijn grote frames');
    let r = await bord(); meld({ speer: 'Plainswalker', stok: 'Homefinder', vuur: 'Baobab Smoke' }[wapen] === r.naam && r.soort.startsWith('Blessing'), 'de Blessing heet naar de outfit', r); await foto('zegen', 1500);
    await tas('ward_'); r = await bord(); meld(r.knop === 'Swap' && r.zin === 'ReplacesDormant Serpent Ward4 / 7' && await past() === 'amulet', 'Scorpion Ward gekozen: het vak licht op, en wat hij vervangt', r); await foto('ruil');
    await klik('#invgebruik'); meld(await p.evaluate(() => wardNu().s === 'schorpioen' && wardImmuun('schorpioen') && invUit === 'amulet' && invLijst().filter(k => k.startsWith('ward_')).length === 1), 'geruild, en schorpioenen doen je niets'); await foto('geruild', 900);
    r = await bord(); meld(r.knop === 'Take off', 'het vak heeft Take off', r);
    await klik('#inveq [data-k=ring0]'); await klik('#invgebruik'); r = await bord(); meld(await p.evaluate(() => !ringOm('raaf') && ringStand().aan[0] === null) && r.naam === 'Empty ring slot' && r.kort === 'Something in your bag fits here.', 'de raaf af: een leeg vak, en de tas wijst aan wat past', r); await foto('ring_af', 350);
    await klik('#inveq [data-k=ring1]'); await klik('#invgebruik'); await tas('ring_raaf'); r = await bord(); meld(await past() === 'ring0,ring1' && r.knop === 'Equip', 'twee lege ringvakken', r);
    await klik('#inveq [data-k=ring1]'); meld(await p.evaluate(() => ringStand().aan[1] === 'raaf' && !ringStand().aan[0]), 'klik op een vak dat oplicht: de ring zit daar'); await foto('rosa_landt', 500);
    await tas('ring_ijzer'); await klik('#invgebruik');
    meld(await p.evaluate(() => { buitZet('ringen', { tas: ['ijzer'], aan: ['raaf', 'raaf'] }); invKeus = invLijst().indexOf('ring_ijzer'); invUIToon(); return document.getElementById('invgebruik').classList.contains('weg') && document.getElementById('eqzin').textContent.endsWith('Choose one.'); }), 'twee volle ringvakken: je kiest er zelf een');
    await p.evaluate(() => { buitZet('ringen', { tas: [], aan: ['raaf', 'ijzer'] }); invKeus = -1; invUIToon(); });
    await klik('#inveq [data-k=trk0]'); await foto('trinket'); await klik('#invgebruik'); meld(await p.evaluate(() => !trkOm('grisgris') && grisGrisKans() === 0 && invLijst().includes('trk_grisgris')), 'Gris-gris af: hij werkt niet meer');
    await tas('trk_'); await klik('#inveq [data-k=trk1]'); meld(await p.evaluate(() => trkStand().aan[1] === 'grisgris' && grisGrisKans() === 0.1), 'en weer om, in het andere vak');
    await klik('#inveq [data-k=wapen]'); r = await bord(); meld({ speer: 'Spear', stok: "Kovu, War Veteran's Scar", vuur: 'Heavy Iron Torch' }[wapen] === r.naam, 'het wapen', r); await foto('wapen');
    if (wapen !== 'stok'){ await klik('#inveq [data-k=' + (wapen === 'speer' ? 'rug' : 'kalebas') + ']'); r = await bord(); meld(r.soort === (wapen === 'speer' ? 'On your back' : 'Hangs at your side'), 'het vak ernaast', r); await foto('ernaast'); }
    await klik('#inveq [data-k=tas]'); r = await bord(); meld(r.naam === "Hunter's Pack" && !r.knop, 'de tas', r); await foto('tas');
    // een volle tas: afdoen gaat niet, en je leest waarom
    await p.evaluate(() => { hppotionCarry += invMax() - invGebruikt(); invUIToon(); }); await klik('#inveq [data-k=ring0]'); await klik('#invgebruik'); r = await bord(); meld(await p.evaluate(() => ringOm('raaf')) && r.kort.startsWith('Your bag is full'), 'volle tas', r);
    const ov = await p.evaluate(() => { const q = document.querySelector('.invscherm').getBoundingClientRect(); return [q.left, q.top, innerWidth - q.right, innerHeight - q.bottom].map(Math.round); }); meld(ov.every(n => n >= 0), 'het past op het scherm', ov);
    await p.evaluate(() => invUIDicht());
  }
  if (UIT){                                          // hetzelfde scherm in het Nederlands
    await p.evaluate(() => { taalZet('nl'); invUIOpen(); }); await p.waitForTimeout(900); await p.screenshot({ path: path.join(UIT, 'nl.png') }); await p.evaluate(() => { invUIDicht(); taalZet('en'); }); }
  await p.evaluate(() => { setLevel(TEST_LEVELS.indexOf(TEST_120), TEST_LEVELS); duoKeuze.wapen = 'speer'; duoKeuzeDoor = true; beginPlay('normal'); }); await p.waitForFunction(() => running && !laadWacht, null, { timeout: 100000 });
  meld(await p.evaluate(() => { invUIOpen(); const o = !invUIEl.classList.contains('eq') && getComputedStyle(eqEl).display === 'none' && document.querySelectorAll('#invuitrust button').length === 4 && !wardNu(); invUIDicht(); return o; }), 'een ander level: het oude tasscherm');
  console.log(mis ? mis + ' FOUT' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
