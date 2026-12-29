// De maat van groot Kofara (The Broken Tower, vasteMaat) naast klein Kofara: even snel lopen en even ruime winkelkamers op een laptop,
// elke ton, start en dauwplek op een echte vloer binnen de map. Zo'n twee minuten.
//   node tools/kofara_maat_test.js [--shots map]     exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), i = process.argv.indexOf('--shots'), shots = i > 0 && process.argv[i + 1]; if (shots) fs.mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch();
  const meet = async (kaart, vp) => { const p = await b.newPage({ viewport: vp }); p.on('pageerror', e => meld(false, kaart + ': ' + e.message));
    await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort()); await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 120000 });
    await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1200);
    await p.evaluate(k => { mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }); mpStart(); }, kaart);
    await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 200000 });
    await p.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; setInterval(() => { invuln = 9; lives = 3; }, 30); }); await p.waitForTimeout(400);
    const u = await p.evaluate(() => { const s = nowScale(), A = CHAR_H * s, K = MPC_WINKEL_KAMER, V = stadPlats(s), l = endWall(), r = cliffAt().wall;
      const vloer = q => q.x > l + 60 && q.x < r - 60 && (!q.dak || V.some(v => Math.abs(v.topH - q.dak) < 8 && q.x > v.left + 25 && q.x < v.right - 25));
      const T = mpcTonPlekken(), M = mpcKaart();
      // het stuk links van de stad tot de snijlijn (3,4 Amir): decor en holen, in Amir vanaf het linkerhuis
      const hl = stadGevelMaat(level.stad.gevels[2], s).left, stuk = level.props.filter(q => q.huis === 2).map(q => [q.kind, q.scale, !!q.flip, +((q.x - hl) / A).toFixed(1)]);
      const gelijk = JSON.stringify([stuk, +((mpcHolX('hol') - hl) / A).toFixed(1), level.propSchaduw, level.rotslaag]), rand = +((hl - l) / A).toFixed(2), beeld = +((hl - vhCamKlem(-1e6) + W / 2 / viewZoom()) / A).toFixed(2);
      return { gelijk, rand, beeld, loop: 330 / A, duka: (K.r - K.l) / A, amir: Math.round(A * viewZoom()), ton: T.filter(q => !vloer(q)), n: T.length,
               plek: [...M.starts, ...M.dauw].filter(x => !vloer({ x })), hol: level.rotslaag ? M.starts.filter(x => Math.abs(x - mpcHolX('hol')) < 1.2 * A) : [] }; });
    if (shots){ if (kaart === 'toren') for (const x of [-250, -2400, -2950, -3520, -4330, -4800]){ await p.evaluate(x => { world = x; ph = 0; camEase = null; pvp.coop.fase = 'wacht'; }, x); await p.waitForTimeout(700); await p.screenshot({ path: path.join(shots, `toren_${vp.height}_${-x}.png`) }); }
      await p.evaluate(() => { mpcWinkelIn(false, null); world = -20600; ph = 0; }); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(shots, `${kaart}_${vp.height}_duka.png`) }); }
    await p.close(); return u; };
  const L = { width: 1536, height: 702 }, [k, g, x] = await Promise.all([meet('dye', L), meet('toren', L), meet('toren', { width: 1920, height: 1080 })]);
  const bij = (a, c) => Math.abs(a / c - 1) < 0.02, n = v => v.toFixed(2);
  meld(bij(g.loop, k.loop), 'laptop: loopt even snel als in klein Kofara (Amir per s): ' + n(g.loop) + ' en ' + n(k.loop));
  meld(bij(g.duka, k.duka), 'laptop: de winkel van Duka is even ruim (in Amir): ' + n(g.duka) + ' en ' + n(k.duka));
  meld(Math.abs(g.amir - k.amir) < 3, 'laptop: Amir is even groot in beeld: ' + g.amir + ' en ' + k.amir);
  meld(k.gelijk === g.gelijk && k.gelijk.includes('rotshol'), 'klein Kofara is links van de stad gelijk aan groot Kofara: ' + k.gelijk);
  meld(Math.abs(k.rand - 3.5) < 0.02 && Math.abs(k.beeld - 3.4) < 0.02, 'klein is gesneden op de snijlijn (Amir 3,5, beeld 3,4): ' + k.rand + ' en ' + k.beeld);
  meld(bij(x.loop, g.loop) && bij(x.duka, g.duka), 'op een groot scherm hetzelfde tempo en dezelfde winkel: ' + n(x.loop) + ' en ' + n(x.duka));
  meld(!g.ton.length, g.n + ' tonplekken op een vloer binnen de map ' + JSON.stringify(g.ton));
  meld(!g.plek.length && !g.hol.length, 'de starts en de dauwplekken liggen in de map, niet in het hol ' + JSON.stringify([g.plek, g.hol]));
  console.log(mis ? mis + ' fout' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
