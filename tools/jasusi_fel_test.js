// Test 117 (JAS_FEL, in alle levels hetzelfde): van de hurk na de onthulling zakt hij in en schiet hij weg, zonder idle ertussen en met de dolk voor;
// hij komt op gang tot de snelle ren, steekt, herstelt met herstel2, blijft van Amir af en wacht dan. Stap voor stap, vaste 1/60 s.
// node tools/jasusi_fel_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
srv.listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), fout = [];
  p.setDefaultTimeout(40000); p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() === 404) fout.push('404 ' + r.url()); });
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_117 !== 'undefined'); await p.waitForTimeout(800);
    await p.evaluate(() => { TEST_117.tonnen = []; TEST_117.spawns = TEST_117.spawns.filter(q => !q.sloopt).map(q => ({ ...q, x: q.x + 3000 })); setLevel(TEST_LEVELS.indexOf(TEST_117), TEST_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
    await p.waitForFunction(() => running && !laadWacht && jasusis.length && ['ren', 'inzet', 'aanval', 'herstel2', 'onthul'].every(k => jasBank[k] && jasBank[k].every(q => !q || imgReady(q))));
    const meet = ver => p.evaluate(ver => {
      if (!window.tik){ cancelAnimationFrame(lusId); window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k; window.tik = () => { window.__k += 1000 / 60; world = window.__w; lives = 99; loop(window.__k); }; }
      const A = CHAR_H * nowScale(); window.__w = world; jasusis.length = 0; const s = makeJasusi(world - ver * A, -1, false); s.base = 0; s.face = 1; s.state = 'onthul'; s.set = 'onthul'; s.frame = 42; jasusis.push(s);
      const rij = []; let voor = '', t = 0, x = s.x, top = 0, eind = null, mag = 0;
      for (let i = 0; i < 60 * 9; i++){ tik(); t += 1 / 60; const k = s.state + ':' + s.set; if (k !== voor){ rij.push([k, +t.toFixed(2), s.frame, +(Math.abs(playerX() - s.x) / A).toFixed(2)]); voor = k; } if (s.set === 'ren') top = Math.max(top, Math.abs(s.x - x) * 60); x = s.x; if (rij.filter(q => q[0] === 'aanval:aanval').length > 1) break; }
      return { rij, top }; }, ver);
    const r = await meet(2.4), n = r.rij.map(q => q[0]); console.log(r.rij.map(q => q.join(' ')).join(' | '));
    const op = k => r.rij[n.indexOf(k)];
    meld(n.slice(0, 5).join() === 'onthul:onthul,afzet:onthul,idle:ren,inzet:inzet,aanval:aanval', 'van de hurk via de afzet meteen de ren in, zonder rechtop te staan');
    meld(op('idle:ren')[2] === 9, 'de ren begint in de afzet, met de dolk voor (beeld ' + op('idle:ren')[2] + ')');
    meld(r.top > 380 && r.top < 430, 'hij komt op de snelle vaart van Test 108 (' + Math.round(r.top) + ' px/s)');
    meld(n.includes('herstel:herstel2'), 'na de steek het nieuwe herstel');
    const h = op('herstel:herstel2'), na = r.rij[n.indexOf('herstel:herstel2') + 1], w = r.rij[r.rij.length - 1];
    meld(h[3] > 0.6, 'na zijn steek staat hij niet in Amir (' + h[3] + ' Amir)');
    meld(Math.abs(na[1] - h[1] - 1) < 0.1 && w[0] === 'aanval:aanval' && w[1] - na[1] > 0.6, 'het herstel duurt 1 s, en dan nog ' + (w[1] - na[1]).toFixed(2) + ' s rust voor de volgende steek');
    const d = (await meet(0.9)).rij; console.log(d.map(q => q.join(' ')).join(' | '));
    meld(d[2][0] === 'aanval:aanval', 'staat Amir al dichtbij, dan steekt hij meteen vanuit de hurk');
    meld(!fout.length, 'geen fouten of 404 ' + fout.join(' | '));
  } catch (e){ console.log('FOUT', e.message); mis++; }
  await b.close(); srv.close(); console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exit(mis ? 1 : 0);
});
