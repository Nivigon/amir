// Proefrit voor de gloed van het amulet (WARD_VORM, wardTeken) en het venster als het wakker wordt (wardOntwaakt), in de
// sandbox: per soort half vol (buffrij en tasscherm), vol, op de grond, wakker met het venster (Enter sluit), en of de
// meter geen trage filters telt; de zeldzaamheid in de tas (ZELD: het amulet blauw, Kovu paars). node tools/amulet_gloed_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/status of 404|ERR_TUNNEL|ERR_PROXY|net::ERR/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && /shani|items/.test(r.url())) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async (naam, el) => { if (!shots) return; fs.mkdirSync(shots, { recursive: true }); const p = path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png');
    if (el) await (await page.$(el)).screenshot({ path: p }); else await page.screenshot({ path: p }); };
  // brandt er iets in een doekje: de som van het licht (rood + groen + blauw) van de niet-doorzichtige punten
  const licht = sel => page.evaluate(s => { const c = document.querySelector(s); if (!c || !c.width) return -1;
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let som = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 20){ som += d[i] + d[i + 1] + d[i + 2]; n++; } return n ? Math.round(som / n) : 0; }, sel);
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(500);

  // dormant in het vak: een doekje in de buffrij
  await page.evaluate(() => { document.querySelector('.sbward[data-ward="slang"]').click(); wardEquip(); });
  await page.waitForTimeout(300);
  const dof = await licht('#buffrij canvas.wardc');
  ok('dormant: het amulet als doekje in de buffrij', dof > 0, dof);
  // per soort half vol
  const halfLicht = {};
  for (const b of ['zwart', 'knock', 'fosfor', 'schorpioen']){
    await page.evaluate(b => { const s = b === 'schorpioen' ? 'schorpioen' : 'slang', st = Object.assign(wardNieuw(s), { b, aan: true }); st.n = Math.floor(wardDoel(st) / 2); wardZet(st); }, b);
    await page.waitForTimeout(250);
    halfLicht[b] = await licht('#buffrij canvas.wardc');
    await schiet('buffrij_half_' + b, '#buffrij');
  }
  ok('half vol: in elke soort brandt het (en het doekje is er)', Object.values(halfLicht).every(v => v > 0), halfLicht);
  // vol tegen 0: feller
  const helder = async n => { await page.evaluate(n => { const st = wardNu(); st.n = n; wardZet(st); }, n); await page.waitForTimeout(250); return licht('#buffrij canvas.wardc'); };
  const l0 = await helder(0), lv = await helder(15);
  ok('vol brandt feller dan 0 (de schorpioen)', lv > l0, { l0, lv });
  // het tasscherm: het vak met het doekje
  await page.evaluate(() => invUIOpen()); await page.waitForTimeout(300);
  const vak = await licht('#invuitrust canvas.wardc');
  ok('tasscherm: het amuletvak tekent het doekje', vak > 0, vak);
  await schiet('tasscherm');
  await page.evaluate(() => invUIDicht());
  // op de grond: met de gloed van zijn stand
  await page.evaluate(() => { const st = wardNu(); wardZet(null); losTasLeg(Math.round(world + facing * 160), Math.round(ph), { ward: Object.assign({}, st, { aan: false }) }); });
  await page.waitForTimeout(400);
  await schiet('grond');
  await page.evaluate(() => { losTassen.length = 0; });
  // wakker: het venster (na de vang, even later), het spel wacht, Enter sluit
  await page.evaluate(() => { wardZet(Object.assign(wardNieuw('slang'), { b: 'fosfor', aan: true, n: 12 })); document.getElementById('sbwardwakker').click(); });
  ok('wakker: het venster gaat open', await page.waitForFunction(() => wardOntwaaktAan && document.getElementById('wardui').classList.contains('on'), null, { timeout: 5000 }).then(() => true, () => false));
  await page.waitForTimeout(500);
  const vi = await page.evaluate(() => ({ naam: document.getElementById('wardunaam').textContent, wat: document.getElementById('warduwat').textContent, paused }));
  ok('het venster: de naam, wat het doet, het spel wacht', vi.naam === 'Serpent Ward' && /Stoneglow/.test(vi.wat) && vi.paused, vi);
  const groot = await licht('#wardui canvas.wardc');
  ok('het venster: het grote amulet brandt', groot > 0, groot);
  await schiet('venster');
  await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok('Enter sluit, het spel loopt weer', await page.evaluate(() => !wardOntwaaktAan && !paused && !document.getElementById('wardui').classList.contains('on')));
  // de schorpioen wakker
  await page.evaluate(() => { wardZet(Object.assign(wardNieuw('schorpioen'), { b: 'schorpioen', aan: true, n: 15 })); document.getElementById('sbwardwakker').click(); });
  await page.waitForFunction(() => wardOntwaaktAan, null, { timeout: 5000 }); await page.waitForTimeout(500);
  await schiet('venster_schorpioen');
  await page.keyboard.press('Escape');
  // de zeldzaamheid in de tas (ZELD): het amulet blauw (rare), in de tas en in het vak; Kovu paars (epic)
  await page.waitForFunction(() => !wardOntwaaktAan && !paused, null, { timeout: 3000 }).catch(() => {});
  await page.evaluate(() => { wardZet(Object.assign(wardNieuw('slang'), { b: 'knock', n: 5 })); kovuUitlegGezien = true;
    if (!sbStokken) document.getElementById('sbstokken').click(); if (!sbKovu) document.getElementById('sbkovu').click(); });
  await page.waitForTimeout(800);
  await page.evaluate(() => { invUIOpen(); const i = invLijst().findIndex(x => /^ward/.test(x)); invKeus = i; invUIToon(); });
  await page.waitForTimeout(400);
  const z1 = await page.evaluate(() => ({ vak: !!document.querySelector('#invvakken .invvak.zeld-rare canvas.wardc'), naam: document.getElementById('invnaam').className,
    kovu: !!document.querySelector('#invsperen .invspeer.stok.zeld-epic') }));
  ok('in de tas: het amulet blauw met de naam in blauw, Kovu paars', z1.vak && z1.naam === 'zeld-rare' && z1.kovu, z1);
  await schiet('tas_zeldzaam', '#invui .invscherm');
  await page.evaluate(() => { document.getElementById('invgebruik').click(); });
  await page.waitForTimeout(300);
  await page.evaluate(() => { invUit = 'amulet'; invKeus = -1; invSpeer = -1; invUIToon(); });
  const z2 = await page.evaluate(() => ({ vak: !!document.querySelector('#invuitrust .invuit.zeld-rare'), naam: document.getElementById('invnaam').className }));
  ok('Equip: het amuletvak blauw', z2.vak && z2.naam === 'zeld-rare', z2);
  await page.evaluate(() => { invSpeer = 0; invUit = null; invUIToon(); });
  ok('Kovu aangeklikt: zijn naam paars', await page.evaluate(() => document.getElementById('invnaam').className === 'zeld-epic'));
  await schiet('vak_zeldzaam', '#invui .invscherm');
  await page.evaluate(() => invUIDicht());
  // de meter: geen trage filters van de gloed
  await page.evaluate(() => { filterTraagTot = 0; }); await page.waitForTimeout(1500);
  const traag = await page.evaluate(() => filterTraagTot);
  ok('geen trage filters (blur) per beeld', traag === 0, traag);
  for (const f of fouten) ok(f, false);
  console.log(fout ? fout + ' FOUT' : 'alles OK');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
