// De levels van de arena van Ishmul (notities/arena-levels.md). Nog niet in het spel: eerst Toms akkoord op de lijst.
// kern: waar het level om draait. groei: wat er om de beurt bij komt, tot het level zijn zwaarte haalt (leden, gemaakt met
// `node tools/arena_sim.js --maak`), en waarmee het spel hem naar de ronde van het potje toe rekent.
// Een lid is [eenheid (VIJ in karavaan_puzzel_sim.py), plek]. Plekken: P1 P2 P3 de beestenpoorten, ZL ZR de zijpoorten
// beneden, BL BR de zijkanten boven, H het huisje, R het kapotte roostertje, G het open gat rechts (R en G alleen dieren, geen hyena).
const l = s => s.trim().split(/\s+/).map(q => q.split('@'));
const lv = (id, naam, idee, t, kern, groei) => ({ id, naam, idee, t, kern: l(kern), groei: l(groei) });
const MAX = {                      // tegelijk levend, per aantal spelers: samen, beneden, boven
  1: { samen: 6, onder: 4, boven: 3 }, 2: { samen: 8, onder: 5, boven: 4 },
  3: { samen: 10, onder: 6, boven: 5 }, 4: { samen: 12, onder: 7, boven: 6 }
};
// zwaardere levels mogen iets voller: vanaf niveau 8 een erbij, op niveau 10 twee (samen en boven)
const maxVan = (N, id) => { const M = MAX[N], x = parseInt(id) >= 10 ? 2 : parseInt(id) >= 8 ? 1 : 0; return { samen: M.samen + x, onder: M.onder, boven: M.boven + x }; };
const SOORT_MAX = { krb: 2, kooi: 1, reinier: 1 };   // en per soort tegelijk (krb telt ook krb_h, kooi ook kooi_d)
const ONTWERP = [
  lv('1a', 'Open Gate', 'alleen dieren, alleen beneden', 1.6, 'hyena@P2', 'groen@P1 hyena@P3 scorp@P1'),
  lv('1b', 'Broken Grate', 'het roostertje leert je naar boven kijken', 1.6, 'groen@R scorp@P2', 'groen@G hyena@P2 zwart@R'),
  lv('1c', 'Man in the Window', 'een bandiet uit het huisje: je moet omhoog', 1.6, 'bandiet@H', 'groen@R hyena@P2 scorp@P3'),
  lv('2a', 'Three Gates', 'alle poorten open, de meute beneden', 1.2, 'hyena@P1 hyena@P2 hyena@P3', 'scorp@P2 hyena@P1 zwart@P3'),
  lv('2b', 'Runner', 'een chaser springt omlaag, dieren van twee kanten', 1.5, 'chaser@BR', 'scorp@G hyena@P1 hyena@P3'),
  lv('2c', 'Eye of the Breach', 'een schutter bij de bres, hyena\'s jagen je zijn strook in', 1.5, 'krb@H hyena@P1', 'hyena@P3 scorp@R hyena@P2'),
  lv('3a', 'Snake Basket', 'alle slangen, op twee verdiepingen', 1.2, 'zwart@R knock@G fosfor@P2 zwart@P1', 'hyena@P3 zwart@G scorp@R fosfor@P1'),
  lv('3b', 'Two Doors', 'bandieten van beide zijkanten boven, de bres ertussen', 1.5, 'bandiet@BL bandiet@BR', 'hyena@P2 scorp@R groen@G'),
  lv('3c', 'Shield Walk', 'een schild houdt de looprand, de chaser komt je halen', 1.5, 'schb_g@H chaser@BL', 'hyena@P1 scorp@G hyena@P3'),
  lv('4a', 'Stampede', 'een snelle meute beneden en een zweep boven', 0.8, 'hyena@P1 hyena@P2 hyena@P3 zweep@H', 'hyena@P2 scorp@P1 hyena@P3 zwart@R'),
  lv('4b', 'Chase', 'twee chasers wisselen steeds van verdieping', 1.5, 'chaser@BL chaser@BR', 'hyena@P2 zwart@R scorp@G'),
  lv('4c', 'Whip and Bow', 'boven een zweep voor een schutter', 1.5, 'zweep@H krb@BR bandiet@BL', 'hyena@P1 scorp@P3 hyena@P2'),
  lv('5a', 'The Cage', 'de kooiman komt beneden, door de zijpoort', 1.5, 'kooi@ZL hyena@P2 hyena@P3 chaser@BR', 'hyena@P1 bandiet@H zwart@G'),
  lv('5b', 'Horn Call', 'de schutter blaast hyena\'s naar beneden: haal hem eerst', 1.5, 'krb_h@H schb_g@BR hyena@P1', 'hyena@P3 scorp@R bandiet@BL'),
  lv('5c', 'Elite Post', 'een elite in het huisje, dieren houden je beneden', 1.4, 'elite@H hyena@P1 hyena@P3', 'scorp@P2 bandiet@BR zwart@R hyena@P2'),
  lv('6a', 'Pincer', 'twee paren van buiten naar binnen, boven', 1.4, 'bandiet@BL schb_g@BL bandiet@BR schb_g@BR', 'hyena@P2 chaser@H scorp@G'),
  lv('6b', 'Venom Rain', 'gif op beide verdiepingen met chasers ertussen', 1.1, 'zwart@R zwart@G zwart@P1 zwart@P3 chaser@H chaser@BR', 'fosfor@P2 zwart@R hyena@P1 chaser@BL'),
  lv('6c', 'Crossfire', 'twee schutters, een aan elke kant van de bres', 1.4, 'krb@BL krb@H zweep@BR', 'hyena@P1 chaser@BR hyena@P3 schb_g@H'),
  lv('7a', 'Hunting Party', 'drie chasers met een meute', 1.0, 'chaser@BL chaser@BR chaser@H hyena@P1 hyena@P2 hyena@P3', 'elite@H chaser@BR hyena@P2 chaser@BL'),
  lv('7b', 'Iron Loge', 'zware schilden rond het huisje, een kooi eronder', 1.3, 'schb_m@H schb_m@BR kooi@ZR hyena@P1', 'zweep@H elite@BL hyena@P2 schb_m@BR'),
  lv('7c', 'Guard Change', 'elites van drie kanten, een voor een', 1.6, 'elite@BL elite@BR elite@H', 'chaser@BR elite@H hyena@P2 bandiet@BL'),
  lv('8a', 'Both Floors', 'even zwaar boven als beneden, de chasers verbinden ze', 1.1, 'elite@H hyena@P1 schb_m@BR hyena@P3 chaser@BL kooi@ZL', 'chaser@H elite@BR hyena@P2 schb_m@BL'),
  lv('8b', 'Archer Loge', 'hoorn en boog achter een schild', 1.3, 'schb_m@H krb_h@H krb@BL elite@BR', 'elite@BR hyena@P1 krb_h@H schb_m@BR'),
  lv('8c', 'No Floor Safe', 'alles tegelijk, op een hoog tempo', 0.8, 'chaser@BL chaser@BR hyena@P1 hyena@P3 elite@H zwart@R', 'elite@BL chaser@H hyena@P2 elite@BR scorp@G'),
  lv('9a', 'The Veteran', 'Reinier uit de zijpoort, chasers eromheen', 1.3, 'chaser@BR hyena@P1 reinier@ZL chaser@BL hyena@P3', 'elite@H chaser@BR elite@BL hyena@P2'),
  lv('9b', 'Steel Rain', 'zware schilden, elites en schutters boven', 1.1, 'schb_m@BL schb_m@BR krb_h@H elite@BR elite@BL', 'elite@H krb_h@BR schb_m@H elite@BL'),
  lv('9c', 'Beast King', 'een meute met een kooiman beneden, de jagers boven', 0.6, 'hyena@P1 hyena@P2 hyena@P3 kooi@ZR zwart@R zwart@G chaser@H elite@BR', 'elite@H hyena@P1 chaser@BR elite@BL hyena@P3 schb_m@H'),
  lv('10a', 'War of Two Floors', 'een leger boven, een leger beneden', 0.8, 'elite@BL elite@BR schb_m@H kooi@ZL hyena@P1 hyena@P3 krb_h@H', 'elite@H elite@BR schb_m@BL krb_h@H chaser@BL'),
  lv('10b', 'Last Champion', 'Reinier komt vroeg, de elites blijven komen', 0.8, 'elite@H chaser@BL chaser@BR schb_m@BR hyena@P1 hyena@P2 reinier@ZR', 'elite@H elite@BR krb_h@H elite@BL chaser@BR'),
  lv('10c', 'The Sand Wins', 'niet bedoeld om te winnen', 0.5, 'elite@BL elite@BR elite@H reinier@ZL chaser@BR chaser@BL krb_h@H kooi@ZR', 'elite@BR elite@H krb_h@H elite@BL schb_m@BR')
];
// de zwaarte (kracht, 2 spelers) waar level i naartoe gemaakt wordt: 30 gelijke stappen, elk zo'n 10% zwaarder dan de vorige
const DOEL = i => 0.24 * Math.pow(4 / 0.24, i / 29);
let KLAAR = {};
try { KLAAR = require('./arena_levels.json'); } catch (e){}
const LEVELS = ONTWERP.map((q, i) => Object.assign({ doel: DOEL(i) }, q, KLAAR[q.id] || {}, { leden: KLAAR[q.id] ? met(q, KLAAR[q.id].erbij) : q.kern }));
// het level met n leden uit de groei erbij: ze komen na de kern, op volgorde. n onder nul haalt van achteren leden uit de kern
function met(q, n){
  if (n <= 0) return q.kern.slice(0, Math.max(1, q.kern.length + n));
  const u = q.kern.slice(); for (let i = 0; i < n; i++) u.push(q.groei[i % q.groei.length]); return u;
}
module.exports = { MAX, maxVan, SOORT_MAX, LEVELS, met };
