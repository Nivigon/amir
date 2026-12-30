// Play with designer (MEE): een speler deelt zijn spel, de designer kijkt mee met de code. Twee vensters en een nagemaakte PeerJS
// (Node geeft de berichten door); het beeld zelf gaat echt over WebRTC.   node tools/mee_test.js [--shots map]     exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), i = process.argv.indexOf('--shots'), shots = i > 0 && process.argv[i + 1]; if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
// channel chromium: de volledige browser, want de kale testbrowser kan geen tabblad delen
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(u === '/' ? '.html' : u)] || (u === '/' ? 'text/html' : 'application/octet-stream') }); r.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'chromium', args: ['--auto-accept-this-tab-capture', '--disable-features=WebRtcHideLocalIpsWithMdns', '--autoplay-policy=no-user-gesture-required'] });
  const P = {}; let nr = 0;
  const open = async (naam, rol, tester) => {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(); P[naam] = p;
    p.on('pageerror', e => meld(false, naam + ': ' + e.message));
    await p.route(x => !x.href.startsWith('http://127.0.0.1'), r => r.abort());
    // naar: het andere venster, soort: wat er bij hem moet gebeuren
    await p.exposeFunction('naarAnder', (naar, soort, id, s) => { if (P[naar]) P[naar].evaluate(([k, i, q]) => window.vanAnder(k, i, q), [soort, id, s]).catch(() => {}); });
    await p.addInitScript(([naam, rol, tester]) => {
      localStorage.setItem('amir.rol', rol); if (tester) localStorage.setItem('amir.tester', tester);
      const C = {}; let mij = null;
      const conn = (id, naar) => C[id] = { open: false, h: {}, on(k, f){ (this.h[k] = this.h[k] || []).push(f); }, emit(k, a){ for (const f of (this.h[k] || []).slice()) f(a); },
        send(o){ naarAnder(naar, 'data', id, JSON.stringify(o)); }, close(){ if (this.open){ this.open = false; naarAnder(naar, 'dicht', id, ''); } } };
      window.Peer = class { constructor(id){ this.id = typeof id === 'string' ? id : null; this.h = {}; mij = this; setTimeout(() => this.emit('open'), 20); }
        on(k, f){ (this.h[k] = this.h[k] || []).push(f); } emit(k, a){ for (const f of this.h[k] || []) f(a); } destroy(){ this.destroyed = true; } reconnect(){}
        connect(){ const id = naam + Math.random(), c = conn(id, 'speler'); naarAnder('speler', 'bel', id, naam); return c; } };
      window.vanAnder = (k, id, s) => {
        if (k === 'bel'){ if (!mij || mij.destroyed) return; const c = conn(id, s); mij.emit('connection', c); naarAnder(s, 'open', id, ''); c.open = true; c.emit('open'); return; }
        const c = C[id]; if (!c) return;
        if (k === 'open'){ c.open = true; c.emit('open'); } else if (k === 'data'){ if (c.open) c.emit('data', JSON.parse(s)); } else if (c.open){ c.open = false; c.emit('close'); } };
    }, [naam, rol, tester]);
    await p.goto('http://127.0.0.1:' + srv.address().port + '/', { timeout: 120000 }); await p.waitForFunction(() => typeof MEE !== 'undefined' && typeof pvpEl === 'function', null, { timeout: 120000 }); return p;
  };
  const tot = (p, f, a, ms = 20000) => p.waitForFunction(f, a, { timeout: ms, polling: 200 }).then(() => true, () => false);
  const foto = async (p, n) => { if (shots) await p.screenshot({ path: path.join(shots, n + '.png') }); };
  const beeld = p => p.evaluate(async () => {            // komt er beeld, beweegt het, en is het niet zwart
    const v = document.querySelector('#meekijk video'), c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d', { willReadFrequently: true });
    const kiek = () => { g.drawImage(v, 0, 0, 64, 36); return [...g.getImageData(0, 0, 64, 36).data]; }, n = () => v.getVideoPlaybackQuality().totalVideoFrames;
    const n0 = n(), a = kiek(); await new Promise(o => setTimeout(o, 2500)); const d = kiek();
    return { w: v.videoWidth, h: v.videoHeight, beelden: n() - n0, licht: Math.round(d.reduce((s, x) => s + x, 0) / d.length), anders: d.filter((x, i) => Math.abs(x - a[i]) > 12).length, geluid: v.srcObject ? v.srcObject.getAudioTracks().length : 0, tekst: document.getElementById('meekijk').innerText }; });
  const join = async (p, code) => { await p.evaluate(() => showMenu('menuPvp')); await p.fill('#pvpcode', code); await p.click('#pvpjoin'); };

  const S = await open('speler', 'tester', 'Proef'), D = await open('designer', 'designer');
  const canvas = process.argv.includes('--doek'); if (canvas) await S.evaluate(() => { delete window.CropTarget; });
  if (await S.evaluate(() => typeof CropTarget === 'undefined')) console.log('     deze ronde: alleen het speeldoek'); else console.log('     deze ronde: het hele tabblad');
  await S.evaluate(() => showMenu('menuChoose')); await foto(S, '1_knop');
  await S.click('#btnMee');
  meld(await tot(S, () => MEE.deel && MEE.deel.code), 'de speler krijgt een code: ' + await S.evaluate(() => document.getElementById('meeuitleg').textContent));
  await foto(S, '2_code');
  const code = await S.evaluate(() => MEE.deel && MEE.deel.code || 'XXXX');
  meld(await S.evaluate(() => !pvp && !running), 'geen potje bij de speler');
  // een gewone speler komt er niet in
  const T = await open('tester', 'tester', 'Ander'); await join(T, code);
  meld(await tot(T, () => /Only the designer/.test(document.getElementById('pvpstatus').textContent) && !pvp && !MEE.kijk), 'een andere tester komt er niet in'); await T.context().close(); delete P.tester;
  // de speler begint alvast met de eerste les, de designer komt midden in
  await S.evaluate(() => showMenu('menuRites')); await S.click('#btnTutorial'); meld(await tot(S, () => running && levelList === TUT_LEVELS && !laadWacht, null, 60000), 'de speler speelt The First Hunt');
  await join(D, code.toLowerCase());
  meld(await tot(D, () => MEE.kijk && MEE.kijk.pc && MEE.kijk.pc.connectionState === 'connected', null, 30000), 'de designer is verbonden'); meld(await D.evaluate(() => !pvp && document.getElementById('meekijk').classList.contains('on')), 'geen potje bij de designer');
  await S.focus('#c'); await S.keyboard.down('ArrowLeft'); await S.waitForTimeout(1500);
  let q = await beeld(D); await S.keyboard.up('ArrowLeft'); await foto(D, '3_les'); await foto(S, '3_les_speler');
  meld(q.beelden > 5 && q.licht > 20 && q.anders > 20, 'live beeld van de les ' + JSON.stringify(q)); meld(/The First Hunt/.test(q.tekst) && /Proef/.test(q.tekst), 'de naam van de speler en van de les');
  meld(canvas || q.geluid === 1, 'geluid erbij: ' + q.geluid);
  // terug naar het menu en een straat van The Back Streets: die maakt zelf een pvp, de lijn moet blijven
  await S.evaluate(() => { tutGehaald(3); toMenu(); }); meld(await tot(D, () => /menu/i.test(document.querySelector('#meekijk .balk span').textContent)), 'de designer ziet: in het menu');
  await S.evaluate(() => { showMenu('menuWijk'); wijkSpeel(0); }); await S.click('#wijkga'); meld(await tot(S, () => pvp && pvp.wijk && wijkS.poort && !document.getElementById('laadstart').disabled, null, 60000), 'straat 1 staat klaar'); await foto(D, '4_straat_kaart');
  await S.evaluate(() => wijkStartKlik()); await S.waitForTimeout(2500); q = await beeld(D); await foto(D, '5_straat'); await foto(S, '5_straat_speler'); meld(q.beelden > 5 && q.licht > 15 && q.h >= 500, 'live beeld van straat 1 ' + JSON.stringify(q));
  await S.evaluate(() => { wijkToon('klaar'); }); await S.waitForTimeout(1500); await foto(D, '6_paneel');
  meld(await S.evaluate(() => (wijkLees().uit[0] || []).length === 1 && wijkPunten(0).length >= 1 && !!document.querySelector('#wijkui.on .wkado')), 'de speler houdt zijn beloning en zijn eigen knoppen');
  await S.click('#wijkweg'); meld(await tot(S, () => !pvp && !!MEE.deel && !!MEE.deel.conn), 'uit de straat: de lijn blijft');
  // de designer ververst en komt opnieuw binnen
  await D.reload(); await D.waitForFunction(() => typeof MEE !== 'undefined' && typeof pvpEl === 'function', null, { timeout: 120000 }); await join(D, code);
  meld(await tot(D, () => MEE.kijk && MEE.kijk.pc && MEE.kijk.pc.connectionState === 'connected', null, 30000), 'de designer ververst en komt weer binnen');
  await D.click('#meeuit'); meld(await tot(S, () => MEE.deel && !MEE.deel.conn && !document.getElementById('meeik').classList.contains('kijkt')), 'de designer stopt: de speler speelt door met dezelfde code');
  await join(D, code); await tot(D, () => MEE.kijk && MEE.kijk.pc);
  await S.click('#meeik button'); meld(await tot(D, () => !MEE.kijk && /stopped sharing/.test(document.getElementById('pvpstatus').textContent)), 'de speler stopt: de designer ziet het'); meld(await S.evaluate(() => !MEE.deel && !document.getElementById('meeik').classList.contains('on')), 'het lampje is weg');
  // nee tegen delen
  if (!canvas){ await S.evaluate(() => { navigator.mediaDevices.getDisplayMedia = () => Promise.reject(new DOMException('nee', 'NotAllowedError')); showMenu('menuChoose'); }); await S.click('#btnMee'); meld(await tot(S, () => !MEE.deel && /not shared/.test(document.getElementById('meeuitleg').textContent)), 'nee tegen delen: niets gedeeld, met uitleg'); }
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
