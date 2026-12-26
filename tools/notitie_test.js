// De notities van de designer (NOTE) met een schermafdruk: T zonder, Shift+T met, de knop, plakken, een te volle wachtrij, en het
// stuk Apps Script uit notities/designer-notities.md met een nagemaakte Sheet en Drive. Er gaat niets naar de echte Sheet.
//   node tools/notitie_test.js [map]      met schermbeelden in [map]
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), map = process.argv[2];
if (map) fs.mkdirSync(map, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0;
const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
// het script uit de notitie, met net genoeg Google eromheen
const gas = { rijen: [], drive: [], stuk: false };
{
  const cel = (r, k, n = 1, m = 1) => ({ getValue: () => (gas.rijen[r - 1] || [])[k - 1] || '', setValue: v => { gas.rijen[r - 1][k - 1] = v; },
    setValues: v => v.forEach((q, i) => q.forEach((w, j) => { gas.rijen[r - 1 + i][k - 1 + j] = w; })), getValues: () => gas.rijen.slice(r - 1, r - 1 + n).map(q => q.slice(k - 1, k - 1 + m)) });
  const sh = { appendRow: r => gas.rijen.push(r.slice()), setFrozenRows(){}, getLastRow: () => gas.rijen.length, getRange: cel, setRowHeight(){}, setColumnWidth(){} };
  let er = false; const dmap = { createFile: b => { if (gas.stuk) throw new Error('geen Drive'); gas.drive.push(b); return { getUrl: () => 'https://drive/' + gas.drive.length }; } };
  Object.assign(gas, vm.createContext({ console, SpreadsheetApp: { openById: () => ({ getSheetByName: () => er ? sh : null, insertSheet: () => { er = true; return sh; } }),
      newCellImage: () => ({ setSourceUrl(u){ this.u = u; return this; }, build(){ return { beeld: this.u.slice(0, 22) }; } }) },
    DriveApp: { getFoldersByName: () => ({ hasNext: () => true, next: () => dmap }) }, Utilities: { base64Decode: s => Buffer.from(s, 'base64'), newBlob: (d, t, n) => ({ d, t, n }) },
    ContentService: { MimeType: {}, createTextOutput: s => ({ s, setMimeType(){ return this; } }) } }));
  const md = fs.readFileSync(ROOT + '/notities/designer-notities.md', 'utf8').split('```js').slice(1).map(q => q.split('```')[0]);
  gas.vm = vm.createContext(Object.fromEntries(Object.entries(gas).filter(([k]) => /App|Util|Content|console/.test(k))));
  vm.runInContext(md[1] + '\nfunction doPost(e){' + md[0] + '\n}', gas.vm);
}
const post = d => vm.runInContext('doPost', gas.vm)({ postData: { contents: d } }).s;
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1536, height: 702 } });
  p.on('pageerror', e => zeg(false, 'pagina: ' + e.message));
  let oud = false, dicht = false, n = 0;
  await p.route('https://script.google.com/**', r => { if (dicht) return r.abort(); if (r.request().method() === 'GET') return r.fulfill({ json: { ok: true, open: 3 } });
    const d = r.request().postData(); if (JSON.parse(d).soort !== 'notitie') return r.fulfill({ json: { ok: true } });
    n++; return r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: oud ? '{"ok":true,"open":4}' : post(d) }); });
  await p.addInitScript(() => localStorage.setItem('amir.rol', 'designer'));
  await p.goto('http://127.0.0.1:' + s.address().port + '/index.html');
  await p.waitForFunction(() => typeof noteFotoZet === 'function' && typeof kleiCoopStart === 'function', null, { timeout: 60000 }); await p.waitForTimeout(1000);
  const vak = () => p.evaluate(() => ({ open: noteEl.classList.contains('on'), foto: noteFotoAan, knop: noteEl.querySelector('.ft button').textContent, span: noteEl.querySelector('.kn span').textContent, tekst: noteEl.querySelector('textarea').value }));
  const klaar = k => { const t = Date.now(); return (async () => { while (n < k && Date.now() - t < 8000) await p.waitForTimeout(50); await p.waitForTimeout(200); return p.evaluate(() => noteRij().length); })(); };
  await p.keyboard.press('Shift+T'); let v = await vak();
  zeg(v.open && !v.foto && /Paste/.test(v.knop), 'in het menu: geen spel, dus plakken', v); await p.keyboard.press('Escape');
  await p.evaluate(() => { duoKeuze.wapenGloed = 'vuur'; kleiCoopStart(6, 'e'); });
  await p.waitForFunction(() => running && !laadWacht && pvp && pvp.coop && pvp.coop.ep, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.keyboard.press('Shift+T'); v = await vak(); zeg(v.open && v.foto && v.tekst === '', 'Shift+T: het vak met de foto, zonder letter', v);
  await p.keyboard.type('Fakkel'); await p.waitForTimeout(200); if (map) await p.screenshot({ path: map + '/vak.png' });
  await p.keyboard.press('Enter'); zeg(await klaar(1) === 0, 'verstuurd, wachtrij leeg');
  let r = gas.rijen[1] || [], d = gas.drive[0];
  zeg(r[3] === 'Fakkel' && r[8] === 'open' && r[9] === 'https://drive/1' && r[10] && gas.rijen[0][9] === 'foto', 'de regel in de Sheet', r);
  zeg(d && d.d[0] === 0xff && d.d.length > 20000 && d.d.length < 1.5e6, 'de foto in Drive', d && [d.n, d.d.length]); if (map && d) fs.writeFileSync(map + '/foto.jpg', d.d);
  await p.keyboard.press('t'); v = await vak(); zeg(v.open && !v.foto && v.knop === 'Add screenshot', 'T: zonder foto', v);
  await p.click('#notvak .ft button'); zeg((await vak()).foto, 'de knop zet hem aan'); await p.click('#notvak .ft button'); await p.keyboard.type('zonder'); await p.keyboard.press('Enter'); await klaar(2);
  zeg(gas.rijen[2][3] === 'zonder' && !gas.rijen[2][9], 'zonder foto blijft de kolom leeg');
  await p.keyboard.press('t');
  await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 3000; c.height = 2000; const q = await new Promise(o => c.toBlob(o)), t = new DataTransfer(); t.items.add(new File([q], 'a.png', { type: 'image/png' }));
    noteEl.querySelector('textarea').dispatchEvent(new ClipboardEvent('paste', { clipboardData: t, bubbles: true, cancelable: true })); });
  await p.waitForFunction(() => noteFotoAan, null, { timeout: 5000 }).catch(() => {});
  const maat = await p.evaluate(() => noteDoek && [noteDoek.width, noteDoek.height]); zeg(maat && maat[0] * maat[1] <= 1e6, 'plakken, verkleind', maat); await p.keyboard.press('Escape');
  gas.stuk = true; await p.keyboard.press('Shift+T'); await p.keyboard.type('drive stuk'); await p.keyboard.press('Enter'); await klaar(3);
  await p.keyboard.press('t'); v = await vak(); zeg(gas.rijen[3][3] === 'drive stuk' && /geen Drive/.test(v.span), 'Drive stuk: de tekst komt aan, het vak zegt het', v.span); await p.keyboard.press('Escape');
  oud = true; await p.keyboard.press('Shift+T'); await p.keyboard.type('oud'); await p.keyboard.press('Enter'); await klaar(4);
  await p.keyboard.press('t'); v = await vak(); zeg(/update the Apps Script/.test(v.span), 'het oude script: het vak zegt het', v.span); await p.keyboard.press('Escape');
  dicht = true;
  const vol = await p.evaluate(() => { const g = 'x'.repeat(1.5e6); noteRijZet([1, 2, 3, 4, 5].map(i => ({ nid: 'v' + i, tekst: 't' + i, foto: g }))); const r = noteRij(); noteRijZet([]); return [r.length, r.filter(q => q.foto).length, r[0].tekst]; });
  zeg(vol[0] === 5 && vol[1] > 0 && vol[1] < 5, 'een volle wachtrij: alle teksten blijven, de oudste foto valt eraf', vol);
  await b.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
})();
