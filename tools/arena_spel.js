#!/usr/bin/env node
// Zet de levels van de arena (tools/arena_levels.js) en de formule (tools/arena_formule.json) in index.html, tussen de regels
// "arena-levels begin" en "arena-levels eind" (ARN_LV). Het spel zelf leest geen losse json: zo staat er maar een lijst, en die is hier.
//   node tools/arena_spel.js           schrijven
//   node tools/arena_spel.js --kijk    alleen nakijken of index.html bij is (fout: afsluitcode 1)
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./arena_levels.js'), F = require('./arena_formule.json'), bestand = path.join(__dirname, '..', 'index.html');
const m = l => l.map(q => q.join('@')).join(' ');
const regels = L.LEVELS.map(q => '    [' + [JSON.stringify(q.id), JSON.stringify(q.naam), q.t, JSON.stringify(m(q.kern)), JSON.stringify(m(q.groei)), q.erbij, JSON.stringify(q.k)].join(', ') + ']');
const blok = '// arena-levels begin (gemaakt met tools/arena_spel.js uit tools/arena_levels.js: daar aanpassen, niet hier)\n'
  + 'const ARN_LV = {\n  formule: ' + JSON.stringify(F) + ',\n  max: ' + JSON.stringify(L.MAX) + ', soortMax: ' + JSON.stringify(L.SOORT_MAX) + ',\n'
  + '  // [id, naam, s tussen twee vijanden, de kern, wat er om de beurt bij komt, zoveel daarvan voor de kracht erachter, die kracht met 1 tot 4 spelers]\n'
  + '  levels: [\n' + regels.join(',\n') + '\n  ].map(q => ({ id: q[0], naam: q[1], t: q[2], kern: arnLeden(q[3]), groei: arnLeden(q[4]), erbij: q[5], k: q[6] }))\n};\n// arena-levels eind';
const h = fs.readFileSync(bestand, 'utf8'), a = h.indexOf('// arena-levels begin'), eind = '// arena-levels eind', b = h.indexOf(eind);
if (a < 0 || b < a){ console.log('FOUT: de regels arena-levels begin en eind staan niet in index.html'); process.exit(1); }
const nieuw = h.slice(0, a) + blok + h.slice(b + eind.length);
if (process.argv.includes('--kijk')){ const ok = nieuw === h; console.log(ok ? 'OK: index.html heeft de levels van tools/arena_levels.js' : 'FOUT: draai node tools/arena_spel.js'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(bestand, nieuw); console.log(L.LEVELS.length + ' levels in index.html');
