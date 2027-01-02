// De testronde: draait de tests die bij een onderwerp horen, zoveel naast elkaar als in het geheugen past, met een overzicht.
//
//   node tools/test.js                      de onderwerpen
//   node tools/test.js torch --snel         alleen de korte tests, voor tijdens het bouwen
//   node tools/test.js torch                de volledige ronde van dit onderwerp, voor je een pull request opent
//   node tools/test.js torch --alleen winkel   alleen de tests met dit in hun naam (of --alleen "online gast vuur")
//   node tools/test.js torch rook           meer onderwerpen tegelijk; rook is elk testlevel even (na een grote wijziging)
//   node tools/test.js kivuli               geen onderwerp uit de lijst: elke tools/*kivuli*_test.js
//   --lijst: alleen tonen wat hij zou draaien      --logs map: waar de uitvoer heen gaat (standaard een tijdelijke map)
//
// Duurt een ronde langer dan 10 minuten, start hem dan op de achtergrond. Exitcode 1 bij een misser. Een misser draait hij niet
// vanzelf opnieuw: kijk eerst in de log. Een nieuwe test zet je bij zijn onderwerp in ONDERWERP.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
// gb: het geheugen dat hij hooguit vraagt (mptest: twee spellen naast elkaar, op een machine van 16 GB past er een). snel: ook bij --snel. max: minuten, dan stopt hij
const T = (naam, cmd, meer = {}) => ({ naam, cmd: cmd.split(' '), gb: 4, max: 8, ...meer });
const online = (naam, vlag, meer) => T('online ' + naam, 'node tools/mptest.js --spelers 2 ' + vlag, { gb: 8, max: 10, ...meer });
const city = deel => T('city ' + deel, 'node tools/vuurcity_test.js @shots raid ' + deel, { gb: 5, snel: deel === 'kit' || deel === 'winkel' });
const ONDERWERP = {
  basis: [T('levelcheck', 'python3 tools/levelcheck.py', { gb: 0.3, snel: true }), T('docscheck', 'python3 tools/docscheck.py', { gb: 0.3, snel: true })],
  torch: [...['gast', 'host'].flatMap(w => ['winkel', 'vuur', 'kit', 'kalebas', 'soorten'].map(d => online(w + ' ' + d, '--vuur ' + w + ' --deel ' + d))), online('terug', '--terug --vuur gast'),
          ...['kit', 'winkel', 'stoot', 'soorten', 'hoogte', 'rondes'].map(city), T('mwenge 13', 'node tools/vuurlevels_test.js @shots 13', { snel: true }), ...[1, 2, 3, 4, 5].map(i => T('aambeeld ' + i, 'node tools/aambeeld_test.js - ' + i, { snel: true })), ...[1, 2, 3].map(i => T('brandbandiet ' + i, 'node tools/brandbandiet_test.js - ' + i, { snel: true })), T('robijn', 'node tools/robijn_test.js', { snel: true }), T('vechtgids', 'node tools/vechtgids_test.js @shots', { snel: true }), T('iluvatar', 'node tools/iluvatar_test.js', { snel: true }), T('basis', 'node tools/vuurbasis_test.js @shots', { snel: true }), ...['regels', 'olie', 'beeld', 'kamer', 'dye', 'ishmul', 'raid'].map(d => T('kalebas ' + d, 'node tools/kalebas_test.js --deel ' + d, { snel: d === 'regels' || d === 'olie' })), T('trap', 'node tools/vuurcity_test.js @shots ishmul trap'), T('chaser lucht', 'node tools/chaser_lucht_test.js'), T('chaser klim', 'node tools/chaser_klim_test.js', { snel: true }), T('randval', 'node tools/randval_test.js', { snel: true }),  ...['kofara', 'raid', 'klei'].map(d => T('vuurdak ' + d, 'node tools/vuurdak_test.js --deel ' + d, { snel: true })),
          ...['gast', 'host'].map(w => online(w + ' trap', '--vuur ' + w + ' --deel trap')), T('vuurkit', 'node tools/vuurkit_test.js'), T('vuurreinier', 'node tools/vuurreinier_test.js'), T('vuurslag elite', 'node tools/vuurslag_elite_test.js', { snel: true }), T('vuurstoot elite', 'node tools/vuurstoot_elite_test.js', { snel: true }), T('vuurkooi', 'node tools/vuurkooi_test.js', { snel: true })],
  kleur: [...['stok', 'tweede', 'speer', 'torch', 'sandbox', 'arena,gates', 'vast', 'val'].map(d => T('kleur ' + d, 'node tools/kleur_test.js --deel ' + d, { snel: d === 'stok' || d === 'speer' })), T('kleur traag', 'node tools/kleur_test.js --deel traag'), online('kleur', '--cb --stokken gast --duur 40 --taai')],
  wapen: [...['winkel', 'wacht', 'vecht,speer', 'torch', 'sandbox'].map(d => T('wapen ' + d, 'node tools/wapklaar_test.js --deel ' + d, { snel: d === 'sandbox' || d === 'torch' })), online('wapen', '--wapen --cb --spelers 2 --stokken gast'), online('wapen arena', '--arena --cb --spelers 2 --stokken gast'), online('wapen torch', '--wapen --cb --spelers 2 --vuur gast')],
  klei: [...[1, 2, 3, 4, 5, 6, 7].map(i => online('klei ' + i, '--klei --levels ' + i + '-' + i)), online('klei rejoin', '--klei --rejoin --levels 3-3'), online('klei door', '--klei --zwaar easy --levels 1-3')],
  revive: [online('silver pride', '--zilverhart --stokken host'), T('silver pride solo', 'node tools/zilverhart_test.js @shots', { snel: true }), city('winkel')],
  flinch: [T('flinch', 'node tools/flinch_test.js @shots', { snel: true }), online('flinch', '--flinch --stokken host')],
  kijker: [online('kijker gast', '--kijker gast --cb'), online('kijker host', '--kijker host --cb', { snel: true }), online('kijker episode', '--kijker gast --cb --epkaart c0')],
  mfezi: ['gevecht', 'plas', 'ontwijk,worp', 'echt', 'vuur', 'zwiep', 'dreig'].map(d => T('mfezi elite ' + d, 'node tools/mfezi_elite_test.js --deel=' + d, { snel: true })),
  mee: [T('mee', 'node tools/mee_test.js', { snel: true }), T('mee doek', 'node tools/mee_test.js --doek')],
  tlog: [T('lagmeting', 'node tools/lagmeting_test.js', { snel: true }), online('tlog', '--tlog --cb')],
  winkel: [T('winkel solo', 'node tools/winkel_solo_test.js', { snel: true }), ...['fivelives', 'ishmul', 'raid', 'dye'].map(k => T('winkel koop ' + k, 'node tools/winkel_koop_test.js ' + k, { snel: k === 'fivelives' })), city('winkel')],
  geluid: [T('spraak', 'node tools/spraak_test.js'), T('volume', 'node tools/volume_test.js', { snel: true }), T('scenemuz', 'node tools/scenemuz_test.js'), T('wcmuz', 'node tools/wcmuz_test.js'), T('karavaan geluid', 'node tools/karavaan_geluid_test.js'), T('vuurgeluid', 'node tools/vuurgeluid_test.js')],
  verfhof: [T('verfhof', 'node tools/verfhof_test.js', { snel: true }), T('kofara deuren', 'node tools/kofara_deuren_test.js', { snel: true })],
  wijk: [T('wijk', 'node tools/wijk_test.js @shots', { snel: true }), T('amuletles', 'node tools/invles_test.js @shots'), T('taal', 'node tools/taal_test.js @shots'), ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => T('wijk straat ' + i, 'node tools/wijk_test.js @shots --straat=' + i)), T('wijk straten', 'node tools/wijk_test.js @shots --straten', { snel: true }),
         ...[1, 2, 3, 4, 5, 6, 7].map(i => online('wijk ' + i, '--wijk --zwaar ' + ['easy', 'normal', 'nightmare'][i % 3] + ' --levels ' + i + '-' + i)), online('wijk val', '--wijk --deel val --levels 1-1'), online('wijk nightmare', '--wijk --deel val --zwaar nightmare --levels 2-2'), ...[2, 5, 7].map(i => online('wijk extra ' + i, '--wijk --deel extra --levels ' + i + '-' + i)), online('wijk rejoin', '--wijk --rejoin --levels 1-1')],
  gloed: [...['menu', 'levels:1-4', 'levels:5-7', 'levels:8-10', 'markt:speer', 'markt:stok', 'markt:vuur', 'mee'].map(d => T('gloed ' + d.replace(':', ' '), 'node tools/gloed_test.js ' + d, { snel: !d.startsWith('levels'), max: 12 })),
          ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => online('gloed ' + i, '--gloed --levels ' + i + '-' + i)), online('gloed markt', '--gloed --deel markt --levels 1-1'), online('gloed rejoin', '--gloed --rejoin --levels 4-4'), online('gloed vuur', '--gloed --deel markt --vuur gast --levels 1-1')],
  shop: [...['shop', 'solo'].map(d => T('ppshop ' + d, 'node tools/ppshop_test.js --deel ' + d, { snel: d === 'shop' })), T('kleur speer', 'node tools/kleur_test.js --deel speer'), online('shop', '--shop')],
  quest: ['quest', 'log'].map(d => T('quest ' + d, 'node tools/quest_test.js @shots --deel ' + d, { snel: true })),
  killbook: [...['spel', 'menu', 'tel', 'stuk'].map(d => T('killbook ' + d, 'node tools/killbook_test.js --deel ' + d, { snel: true })), online('killbook', '--killbook'), T('tassen', 'node tools/tassen_test.js @shots'), T('joyembe missie', 'node tools/joyembe_test.js @shots --deel missie')],
  kamers: ['deuren', 'uit', 'ritme --rij --winkel duka_huis', 'ritme --rij --winkel duka_hut', 'ritme --rij --winkel duka_kofara', 'sluip', 'betrapt', 'trap', 'licht'].map(d => T('kamerwinkel ' + d, 'node tools/kamerwinkel_test.js --deel ' + d, { gb: 2, snel: d === 'trap' })).concat(['kamers', 'speer', 'geheim', 'kelder'].map(d => T('ruimte ' + d, 'node tools/ruimte_test.js --deel ' + d, { gb: 2, snel: d === 'kamers' })), ['dye', 'ishmul', 'raid'].map(d => T('kamer klaar ' + d, 'node tools/kamer_klaar_test.js --kaart ' + d, { gb: 2, snel: d === 'dye' }))),
  testlog: [...['rest', 'kooiman', 'zaad', 'flex', 'dood'].map(d => T('ronde eind ' + d, 'node tools/ronde_eind_test.js @shots --deel ' + d, { snel: true })), T('speerles', 'node tools/speerles_test.js', { snel: true })],
  maker: [T('maker', 'node tools/makertest.js', { snel: true })],
  rook: [1, 2, 3].map(i => T('rook ' + i, 'node tools/rooktest.js --deel ' + i + '/3', { max: 15 })),
};
const waarde = ['--alleen', '--logs'], namen = args.filter((a, i) => !a.startsWith('--') && !waarde.includes(args[i - 1]));
if (!namen.length){ for (const k in ONDERWERP) console.log(k.padEnd(9) + ONDERWERP[k].map(t => t.naam + (t.snel ? '*' : '')).join(', ')); console.log('\n* ook met --snel. Een ander woord zoekt tools/*woord*_test.js'); process.exit(0); }
let lijst = [];
for (const n of namen){
  const los = fs.readdirSync(__dirname).filter(f => f.endsWith('_test.js') && f.includes(n)).map(f => T(f.slice(0, -8), 'node tools/' + f, { snel: true }));
  if (!ONDERWERP[n] && !los.length){ console.error('test: geen onderwerp of test met "' + n + '"'); process.exit(2); }
  lijst.push(...(ONDERWERP[n] || los));
}
lijst.push(...ONDERWERP.basis);
const alleen = opt('--alleen');
lijst = lijst.filter((t, i) => lijst.findIndex(q => q.naam === t.naam) === i && (!args.includes('--snel') || t.snel) && (!alleen || t.naam.includes(alleen)));
if (!lijst.length){ console.error('test: niets te draaien'); process.exit(2); }
if (args.includes('--lijst')){ for (const t of lijst) console.log(t.naam.padEnd(22) + t.cmd.join(' ')); process.exit(0); }

const GB = os.freemem() / 1e9 * 0.85, NAAST = Math.max(1, Math.min(3, os.cpus().length - 1));   // meer dan drie naast elkaar maakt het spel zo traag dat de tests te laat kijken
const map = path.resolve(opt('--logs') || fs.mkdtempSync(path.join(os.tmpdir(), 'amirtest-'))), t0 = Date.now(), bezig = new Set(), uit = [];
fs.mkdirSync(map, { recursive: true });
const tijd = ms => Math.floor(ms / 60000) + ':' + String(Math.round(ms / 1000) % 60).padStart(2, '0'), stop = p => { try { process.kill(-p.pid, 'SIGKILL'); } catch (e) {} };
console.log(lijst.length + ' tests, hooguit ' + NAAST + ' naast elkaar binnen ' + GB.toFixed(0) + ' GB. Logs: ' + map);
const MIS = /^\s*(FOUT|MIS)\b.*|^(fout|console): .*|^4\d\d .*/gm;   // niet elke test geeft een exitcode
function start(t){
  const kort = t.naam.replace(/\W+/g, '_'), log = path.join(map, kort + '.log'), fd = fs.openSync(log, 'w'), s = Date.now();
  const [c, ...a] = t.cmd.map(x => x === '@shots' ? path.join(map, kort) : x), p = spawn(c, a, { cwd: ROOT, stdio: ['ignore', fd, fd], detached: true });   // detached: een eigen groep, zodat stop ook zijn browser meeneemt
  const b = { t, p }; let laat = false, klaar = false; bezig.add(b);
  const w = setTimeout(() => { laat = true; stop(p); }, t.max * 60000);
  const af = code => {
    if (klaar) return; klaar = true;
    clearTimeout(w); fs.closeSync(fd); bezig.delete(b); stop(p);
    const mis = laat ? ['afgebroken na ' + t.max + ' minuten: geen uitslag'] : (fs.readFileSync(log, 'utf8').match(MIS) || []), ok = code === 0 && !mis.length;
    uit.push({ t, ok }); console.log((ok ? 'OK    ' : 'FOUT  ') + t.naam.padEnd(22) + tijd(Date.now() - s) + '   (' + uit.length + ' van ' + lijst.length + ')');
    if (!ok){ for (const m of mis.slice(0, 5)) console.log('      ' + m.trim().slice(0, 240)); console.log('      exitcode ' + code + ', ' + log); }
    volgende();
  };
  p.on('error', e => { fs.appendFileSync(log, String(e)); af(127); }); p.on('exit', af);
}
const rij = [...lijst].sort((a, b) => b.gb - a.gb);      // de zware eerst, de lichte vullen de ruimte ernaast
function volgende(){
  for (let i = 0; i < rij.length && bezig.size < NAAST; i++){
    const vol = [...bezig].reduce((s, b) => s + b.t.gb, 0);
    if (!bezig.size || vol + rij[i].gb <= GB) start(rij.splice(i--, 1)[0]);
  }
  if (bezig.size || rij.length) return;
  const mis = uit.filter(u => !u.ok).map(u => u.t.naam);
  console.log('\n' + (mis.length ? mis.length + ' met een misser: ' + mis.join(', ') : 'alles goed') + ', in ' + tijd(Date.now() - t0)); process.exit(mis.length ? 1 : 0);
}
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { for (const b of bezig) stop(b.p); process.exit(130); });
volgende();
