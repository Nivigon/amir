#!/usr/bin/env node
'use strict';
// De multiplayertest: speelt Co-op Survival met drie vensters in Chromium (de host en twee gasten), zonder PeerJS. De
// host is het middelpunt van een ster: hij krijgt een nagebootste verbinding per gast (een conn met send en on), een
// gast een naar de host, en Node geeft de berichten door. Daarna lopen simpele spelers naar de dichtstbijzijnde vijand en
// steken. Meldt per venster de fouten in de console, en wat het spel deed: de ronde, de score, de vijanden bij de host en
// bij de gasten, doden en revives.
//
//   node tools/mptest.js                 een potje van 90 s met drie spelers, alle vijanden aan (Both)
//   node tools/mptest.js --vier --cb --kaart raid   vier vensters (de host en drie gasten): vier startplekken, iedereen ziet
//                                        iedereen, en in The Raid de extra spion, vaker en de prijs van de patrouilles (vierProef);
//                                        met --kaart heist het zwaarste konvooi met twee karren
//   node tools/mptest.js --nl            iedereen speelt op Nederlands (TAAL), te combineren met de andere proeven
//   node tools/mptest.js --spelers 2     met twee spelers (de host en een gast), zoals voor stap 2
//   node tools/mptest.js --duur 40       korter
//   node tools/mptest.js --shots map     elke 10 s een schermafdruk van allebei
//   node tools/mptest.js --soorten bandiet,slang   alleen deze soorten aan
//   node tools/mptest.js --stil          de spelers doen niets (dan gaan ze dood: game over en de revive)
//   node tools/mptest.js --sterf gast   die speler is meteen dood: de revive-ton, het symbool en het opstaan (ook gast2,
//                                        of gast,gast2 voor twee doden en twee revive-tonnen)
//   node tools/mptest.js --taai          de spelers kunnen niet dood (godMode): om lang door te spelen
//   node tools/mptest.js --proef         de vaste proef: de lobby met Ready van iedereen, een ton breken als gast, een treffer
//                                        van de gast, een vijand achter de tweede gast aan, de winkel met Ready van iedereen,
//                                        de revive per dode, game over pas als iedereen dood is, R, Escape
//   node tools/mptest.js --jasusi --spelers 2 --soorten jasusi --kaart dye   de spion (JAS_COOP): op elke tonplek van de map
//                                        opduiken op de goede vloer, de ton slopen bij allebei, en naar een speler op een ander niveau
//   node tools/mptest.js --elk           elke soort makkelijk en moeilijk neerzetten, de gast raakt ze: fouten in het tekenen
//   node tools/mptest.js --debug         elke 4 s de stand van allebei: plek, levens en de vijanden
//   node tools/mptest.js --net 60,25,0.05   een echte lijn nabootsen: 60 ms vertraging, tot 25 ms jitter, 5% verlies op het
//                                        snelle kanaal (het betrouwbare kanaal verliest niets, maar wacht op volgorde: een
//                                        verloren pakket kost daar een extra rondje). Meldt aan het eind de ping en hoe
//                                        goed de andere Amir en de vijanden bij de gast de echte baan volgden: bij de best
//                                        passende vertraging (ms) de gemiddelde afwijking in px (lager is vloeiender en klopt beter)
//   node tools/mptest.js --duel --spelers 2   het Duel: allebei in de ronde, de gast valt, de ronde naar de host, ronde 2
//   node tools/mptest.js --duel --duelwinkel --spelers 2   het Duel met de winkel: allebei eerst in de winkel met het
//                                        startbudget, kopen, Ready, de ronde; de aankopen mee naar ronde 2 met goud erbij;
//                                        het stof verblindt de ander zonder schade, de grondklap van de ander raakt
//   node tools/mptest.js --tassen --spelers 2   de tassen in Co-op: kopen op volgorde, Undo, ieder zijn eigen tas, het
//                                        Hunter's Pack op de grond (E, weg bij de anderen), uit de kar, Equip (TASSEN, TASDROP);
//                                        het amulet (WARD): uit een kill op de grond, E via de host, een per ronde, de teller via tk, de rejoin-stand
//   node tools/mptest.js --killbook --spelers 2   het Kill Book (KB): een kill staat bij wie de laatste klap gaf, het spel loopt door, K en L
//   node tools/mptest.js --teamhud --stokken host  de portretjes van de teamgenoten linksboven: levens, dood en hun items
//   node tools/mptest.js --reinier --spelers 2 --kaart ishmul --soorten reinier,slang   de speer in Reinier van een gast
//   node tools/mptest.js --nando --spelers 2 --kaart ishmul --soorten nando,slang   N'dondo: beeld bij de gast, zwaard, worpen, ontwijken, kist, rol
//   node tools/mptest.js --plank --spelers 2 --kaart ishmul --soorten reinier,slang --duur 200   de brekende plank op de brug
//   node tools/mptest.js --ontwapen --spelers 2 --stokken gast --kaart ishmul --soorten reinier,slang   ontwapenen en aggro
//   node tools/mptest.js --kooihulp --spelers 2   de bandiet die een kooiman roept telt mee in de ronde
//   node tools/mptest.js --baaskist --spelers 2 --stokken gast   de baaskist van Reinier (BUIT): op slot tot de vijanden dood
//                                        zijn, de host (speer) opent, de bijl blijft liggen, dicht bij een nieuwe ronde, de winkel
//                                        wacht, de gast (stokken) pakt de bijl, leeg en weg
//   node tools/mptest.js --slagvast --spelers 2 --stokken gast   het vangnet voor een slag die op een frame blijft staan (mpcSlagWacht)
//   node tools/mptest.js --licht maan     alleen die versie van de map (dag, avond, nacht, donker, maan)
//   node tools/mptest.js --shani --spelers 2   Bibi Shani (SHANI): haar plek uit de knikkerzak bij iedereen gelijk, het dorp,
//                                        E (praten, aanbod), het amulet van een gast (WARD: het keuzemenu, het ritueel dat
//                                        iedereen ziet), haar huis, de poortwacht en Duka (met --kaart dye de winkel, met --kaart raid de markt)
//   node tools/mptest.js --wc --deel kelder --spelers 2   de waterkelder met twee schermen, op een ervan alles een tiende groter (WKEL)
//   node tools/mptest.js --wc --spelers 2  de Water Court van Ishmul: open na de winkelronde, de grens, Ready bij de stadswacht
//   node tools/mptest.js --dc --spelers 2  The Dye Yard: de dierkooien op de grens (--deel kooien) en The Dye Court na de
//                                        winkelronde (--deel hof): Duka, Bibi Shani, de kelder, Ready bij de wacht, terug
//   node tools/mptest.js --dsreset --spelers 2   de designer: Reset per speler (straat, galerij, vast, Water Court) en End the game (DSV)
//   node tools/mptest.js --kijker gast --spelers 3 --cb   de designer kijkt mee zonder personage (KIJKER): vinkje, camera, winkel,
//                                        weg en terug, game over (--kijker host --spelers 2: de host kijkt mee; --epkaart c0: een Co-op episode)
//   node tools/mptest.js --patrouille --spelers 2   de wacht van de markt inhuren (PATROUILLE): het menu, de prijzen, de huur,
//                                        de spionnen kiezen de kooi of slaan niet toe, de poort kapot
//   node tools/mptest.js --markt --spelers 2   de markt van The Raid (RM): het bord, Duka en Bibi Shani in hun hut, de wacht,
//                                        het kind, niet meer uit het dorp, Ready bij de wacht en de ronde na 10 s
//   node tools/mptest.js --arena --spelers 2   de arena van Ishmul (ARN_COOP): via de arenapoort van de Water Court, Ready bij
//                                        Mfalme Mchanga, de drie rondes, en terug naar de Water Court en Ishmul (--shots map)
//                                        met --lagen het vinkje Two levels aan: de richels en overal dezelfde bres (ARN_BRES),
//                                        elke speler klimt en valt erdoor, en een chaser op de looprand gaat de bres niet over (--spoor: elke sprong per beeld)
//   node tools/mptest.js --missie --cb --spelers 2   de Mystery Mission in Co-op (MIS, JOY): de gast koopt en opent, de host krijgt hem als hulp,
//                                        Joyembe met raaf, sjaal en wachten bij de gast, gelukt (15 goud voor de host) en gestolen, terug na een refresh, de koper weg
//   node tools/mptest.js ... --leeg      een leeg plaatje voor bijna alle figuren: veel sneller op een trage machine, voor proeven die niet naar beelden kijken
//   node tools/mptest.js ... --cb        met het Chromebook-profiel (de kleine spriteset): op een machine met weinig geheugen
//                                        (--cb gast: alleen die spelers, de rest de grote set)
//   node tools/mptest.js --geheim --kaart ishmul   het geheim van de winkel bij elke speler: Duka draait zich om en ieder
//                                        springt over de toonbank (met --kiv eerst Kivuli, tot Duka terug is; met --schap
//                                        springt hij als Duka bij het schap staat en sluipt hij gebukt naar het doek)
//   node tools/mptest.js --schuil --spelers 2   de schuilplaats achter het waterrad (Stad 27, HAVEN.geheim): de gast doet daar alles wat kan, de host staat ervoor en mag niets zien; alleen doffe klanken
//   node tools/mptest.js --trapzien --spelers 2 --kaart dye   de trap in de winkel van Kofara (KW): de gast loopt hem op en de host ziet hem op
//                                        de trap (diepte en hoogte), achter het plafond verdwijnen en boven weer staan (--shots map)
//   node tools/mptest.js --zwaardduka --spelers 2   Duka en Brother's Blade: de gast en de host geven het zwaard en krijgen Golden Opportunity
//   node tools/mptest.js --kovuduka --spelers 2 --stokken host,gast   Duka en Kovu: de gast en de host geven Duka de bijl,
//                                        iedereen ziet de reeks, Kovu op het beeld waar de balk zijn hand verlaat
//   node tools/mptest.js --zilverhart --stokken host   Silver Pride: de gast valt, de host legt het hart neer, de gast komt eruit
//   node tools/mptest.js --kooiman --spelers 2 --soorten kooiman   de standaard-kooiman (KOOI_BANG) met een gast: de rol van de
//                                        gast stuit op de kooi en de host slaat snel (een leven eraf), de gast breekt de kooi
//                                        met en zonder Shield Piercer (heel of gedeukt, niet de schildbreker van de host), en
//                                        de gast ziet het wrak vallen
//   node tools/mptest.js --shove --spelers 2 --soorten bandiet   de shove van een gast: hij speelt hem zelf, de host duwt de
//                                        bandiet terug, en de anderen zien de shove-frames (ook andersom, de host duwt)
//   node tools/mptest.js --sperenzien --spelers 2      de speren van een ander: zijn soort in de hand, de soorten op zijn rug
//                                        en zijn gif, ook op een geworpen speer (--shots map: een schermafdruk van wat de host ziet)
//   node tools/mptest.js --vuur gast --spelers 2   de vuurspuwer (Torch) in Co-op: de lobby, zijn beelden en vlam bij de anderen, en
//                                        zijn klap, vuur, verkoolde grond, stoot en kills bij de host (ook host of host,gast; --deel vuur, kit, winkel, soorten of trap (op Ishmul); met --terug na een refresh)
//   node tools/mptest.js --kivuli        kopen bij Kivuli met drie spelers: ieder een ander ding, een kalebas voor het
//                                        team, wat gekocht is weg voor iedereen, hij gaat weg als niemand meer iets kan kopen,
//                                        en wie in een episode later binnenkomt ziet wat er al weg is
//   node tools/mptest.js --islotzien            de spullen van Kivuli bij een ander: de gast gebruikt ze een voor een, de host en
//                                        de tweede gast moeten het effect ook zien (--shots map: per ding een schermafdruk)
//   node tools/mptest.js --geestzien --spelers 2 --soorten bandiet   de elite speer Golden Opportunity (GS) in Co-op: kopen, de klok,
//                                        de geest van de gast en van de host, niemand staat stil (--shots map)
//   node tools/mptest.js --ardhizien             de druppel van Ardhi bij een ander: de gast krijgt een leven terug, de host en
//                                        de tweede gast zien de animatie naar zijn Amir (--shots map: schermafdrukken onderweg)
//   node tools/mptest.js --schildspeer --spelers 2 --cb --kaart dye   de gast gooit een schildbandiet dood: de speer in het lijf
//                                        is van hem en komt bij hem terug, de speren van de host blijven zoals ze waren (schMijn)
//   node tools/mptest.js --wardzien --soorten bandiet   de krachten van het amulet (WARDK) van de gast: de host en de tweede
//                                        gast zien ze bij zijn Amir, de host voert het gevolg uit (--shots map)
//   node tools/mptest.js --terug --spelers 2 [--stokken gast]   terugkomen na een refresh (MP_TERUG): de gast ververst midden in de
//                                        ronde en komt met Rejoin Co-op terug op zijn slot, met zijn goud en spullen
//   node tools/mptest.js --heist --tweekar --cb --spelers 2   de set voor vier spelers (HEIST.vier) en twee karren: welke set bij
//                                        hoeveel spelers, dan een konvooi met de kleine kar voor en een met hem achter (tweeKarProef)
//   node tools/mptest.js --kvronde --cb --spelers 2   karavaanrondes op Ishmul (KV_RONDE): de rekensom, ronde 1 uit de
//                                        deuren, ronde 2 een karavaan (dak, alarm, kist), de Water Court, ronde 3 weer de deuren
//   node tools/mptest.js --multikill --spelers 2       de multikill telt per speler, en Amirs twee zinnen (amirZeg)
//   node tools/mptest.js --tonproef --spelers 2        de gast breekt een ton: de stukken komen tot rust, het houtgeluid houdt op
//   node tools/mptest.js --loskalebas --spelers 2      een kalebas uit een ton met een volle tas valt op de grond (LOS_KAL)
//   node tools/mptest.js --flinch --stokken host --spelers 2   de flinch (FLINCH): de gast krimpt ineen als Mkuki, de host als
//                                        Bhubesi, en de ander ziet het vanaf de eerste klap, met geladen plaatjes
//   node tools/mptest.js --neer --stokken host --spelers 2   de val (NEER): de gast valt als Mkuki, de host als de stokken-Amir,
//                                        de ander ziet dezelfde frames, en het hart en de veren brengen ze terug
//   node tools/mptest.js --amuletdragen --stokken gast --spelers 2   het amulet om de hals (AMU): eerst stuurt niemand iets
//                                        mee en laadt niemand de maskers, dan zien de host en de gast elkaars amulet en zijn stand
//   node tools/mptest.js --dolkbreker --tlog --spelers 2   Dagger Breaker (DOLKB): de speer van host en gast door een dolk op een elite
//   node tools/mptest.js --dolkbreker --tlog --spelers 2   Dagger Breaker (DOLKB): de speer van gast en host door een dolk op een elite
//   node tools/mptest.js --wondlog --tlog --spelers 2   Marked Prey en Open Wound van een gast tellen in zijn eigen tester-log
//   node tools/mptest.js --bennu --spelers 2           de veren van de speerspeler, de bol als schild, en de zelf-revive met hart en veren
//   node tools/mptest.js --stokken gast  deze spelers kiezen in de lobby de stokken (ook host, gast2, of host,gast): kijkt na
//                                        dat iedereen het weet, dat hun potje met stokken start zonder speer, en hun winkel;
//                                        de outfits van de stoktribe (per slot een andere standaard, het kaartje, een keuze die
//                                        bij iedereen aankomt), dat ze achter het laadscherm al gekleurd zijn, dat er na het
//                                        kleuren geen paars in de broek over is, en of er in het spel nog lapjes bij kwamen
//                                        (zonder --stokken: of de outfits van Mkuki achter het laadscherm al gekleurd zijn)
//   node tools/mptest.js --lusfout --spelers 2   de lus van de host valt elk beeld om (zakBlok gooit): de gast moet verbonden
//                                        blijven, de rondes lopen door, de fout blijft met zijn plek in beeld (safeLoop, LUS_FOUT)
//   node tools/mptest.js --profiel       meet de lag: per venster beeldtijd, ons eigen JS per beeld (gemiddeld, p95, slechtste),
//                                        haperingen, de bytes en berichten per seconde over de lijn (per soort bericht), en een
//                                        CPU-profiel met de functies die de meeste tijd kosten. Met --epkaart 0 of b3 een level
//                                        van een Co-op episode in plaats van Survival (zonder de proef van --ep)
//   node tools/mptest.js ... --hapert   een haperende lijn: frames van Amir hangen of mislukken de eerste keer
//   node tools/mptest.js --shop --spelers 2   de Play Points Shop in de lobby: wie er klaar is, Ready en Start, en dicht bij de start
//   (elk potje) meldt per venster en speler hoe vaak hij met een outfit toch in het oude tenue getekend werd (__tenue)
//   node tools/mptest.js --huid ebony    iedereen met deze huidtint (HUID), als designer (dan heb je hem): met --profiel de lag
//   node tools/mptest.js --hostfps 25,30 de host op 25 fps met tot 30 ms hik: de gast hoort nog vloeiend te zien
//   node tools/mptest.js --geensnel      zonder het nagebootste snelle kanaal (zoals via het relais)
//   node tools/mptest.js --proef --winkeleerst   met Start in the shop: kijkt na dat ook elke gast in de winkel begint
//                                        en dat elk bordje (ook Team) te klikken is, niet onder het doek (--breed --hoog: de schermmaat)
//   node tools/mptest.js --tlog          de tester-logging (TLOG): elk venster is een tester (host, gast, gast2), de regels
//                                        naar de Google Sheet worden onderschept en aan het eind getoond (niets gaat echt weg)
//   node tools/mptest.js --kaart ishmul  Co-op Survival op een andere map (een id uit MP_KAARTEN.coop; standaard dye;
//                                        ook raid, The Raid; de poort, de kei en de spawnplekken daar: tools/raid_test.js)
//   node tools/mptest.js --hl            de tweede Co-op episode (The Smugglers' Cellar): de lijn van een hinderlaag, het
//                                        leiband, wachten op het team, de regie (balken, camera, vijanden per shot), het
//                                        gevecht en de lijn weer open, en in level 7 de kelder als shot en als eind
//   node tools/mptest.js --winkel        de winkels van The Smugglers' Cellar: de deur tussen de hinderlagen, goud per kill,
//                                        de winkel in het huis zonder pauze en met alles van Survival, en goud, upgrades en
//                                        tas mee naar het volgende level (en na game over die van het begin van het level),
//                                        en een kist die maar een speler opent
//   node tools/mptest.js --klei          The Clay City samen, alle zeven levels: de moeilijkheid uit de lobby (--zwaar easy, normal
//                                        of hard; standaard hard), geen sluipaanval, elke vijand komt ook als alleen een gast er
//                                        loopt, de winkels, Kivuli, een revive op de brug, en de Play Points voor de tester.
//                                        --levels 3-3: alleen die levels; --rejoin: de gast ververst en komt terug
//   node tools/mptest.js --wijk          The Back Streets samen: de speer vast in de lobby, elke straat van begin tot eind, de beloning op
//                                        beide apparaten (--zwaar easy, normal of nightmare; --levels 3-3). --deel val: vallen, verder bij het
//                                        laatste stuk en het trucje van de gast; --rejoin: de gast ververst in de straat, na de val en aan het eind
//   node tools/mptest.js --gloed         The Ember Road samen: elk level met zijn hinderlagen, en erna het marktplein (Kivuli en Shani bij
//                                        iedereen gelijk, de plekken op twee maten scherm, Ready bij de poort). --levels 3-3: alleen die levels
//                                        en het plein erna; --deel markt: meteen naar het plein, kopen bij alle vier, opnieuw na game over,
//                                        de slangen voor de Wards; --rejoin: de gast ververst op het plein en in het level erna
const fs = require('fs');
const path = require('path');
const http = require('http');

// het Duel met de winkel (--duel --duelwinkel): de winkel voor ronde 1, kopen, Ready, de aankopen mee, het stof en de grondklap
async function duelWinkelProef(ramen){
  const [H, G] = ramen;
  for (const r of ramen) meld(await tot(r.page, () => pvp && pvp.dw && pvp.dw.inWinkel && winkelUIAan && pvp.fase === 'winkel', null, 30000), r.wie + ': eerst in de winkel, met het startbudget (' + await r.page.evaluate(() => pvp.dw && pvp.dw.goud) + ' goud)');
  meld(await H.page.evaluate(() => !MPC_WINKEL.some(q => q.k === 'fc' && mpcWinkelVoorMij(q)) && MPC_WINKEL.some(q => q.k === 'leven' && mpcWinkelVoorMij(q))), 'alleen de duelwaar is te koop (Extra life wel, Full Circle niet)');
  await H.page.evaluate(() => { mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'leven')); mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'slot')); });
  await G.page.evaluate(() => { mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'kalebas')); mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'amulet')); });
  const hg = await H.page.evaluate(() => ({ g: pvp.dw.goud, l: lives, rug: RUG_MAX }));
  meld(hg.g === 40 && hg.l === 4, 'de host kocht Extra life (60), het speerslot (45) was te duur: ' + JSON.stringify(hg));
  const gg = await G.page.evaluate(() => ({ g: pvp.dw.goud, hp: hppotionCarry }));
  meld(gg.g === 55 && gg.hp === 1, 'de gast kocht een kalebas in zijn tas en Gris-gris: ' + JSON.stringify(gg));
  for (const r of ramen) await r.page.evaluate(() => mpcKlaarDruk(true));
  for (const r of ramen) meld(await tot(r.page, () => pvp.fase === 'vecht' && !winkelUIAan && !godMode, null, 8000), r.wie + ': allebei Ready, afgeteld: ronde 1');
  meld(await G.page.evaluate(() => pvpAnderen().length === 1), 'de gast ziet de host');
  meld(await tot(G.page, () => pvp.anders[0] && pvp.anders[0].g && pvp.anders[0].g.lm === 4, null, 4000), 'de gast ziet bij de host vier hartjes');
  // het stof: de gast staat voor de host en kijkt hem aan; de host werpt
  const hx = await H.page.evaluate(() => { invuln = 0; facing = -1; return world; });
  await G.page.evaluate(hx => { invuln = 0; world = hx - 250; facing = 1; window.__l0 = lives; }, hx);
  await wacht(400);
  await H.page.evaluate(() => { stofA = { f: STOF.werpFrame, acc: 0, kant: -1, geworpen: false }; stofWerp(); stofA = null; });
  meld(await tot(G.page, () => pvpBlindT > 0, null, 3000), 'het stof van de host verblindt de gast die hem aankijkt');
  meld(await G.page.evaluate(() => lives === window.__l0), 'blind kost geen leven');
  meld(await tot(H.page, () => pvp.anders[1] && pvp.anders[1].g && pvp.anders[1].g.bl === 1, null, 3000), 'de host ziet de sterretjes boven de gast (bl)');
  await G.page.evaluate(() => { pvpBlindT = 0; facing = -1; });
  await wacht(300);
  await H.page.evaluate(() => { stofKoel = 0; stofA = { f: STOF.werpFrame, acc: 0, kant: -1, geworpen: false }; stofWerp(); stofA = null; });
  await wacht(800);
  meld(await G.page.evaluate(() => pvpBlindT === 0), 'met zijn rug naar de host wordt de gast niet blind');
  // de grondklap van de host (nagebootst bericht): de golf rolt naar de gast toe en raakt hem een keer
  await G.page.evaluate(hx => { invuln = 0; window.__l0 = lives; world = hx - 250; window.__am = pvp.dw.koop.amulet; pvp.dw.koop.amulet = 0; }, hx);   // Gris-gris even uit: anders vangt hij de golf soms
  await H.page.evaluate(hx => pvpZend({ t: 'gk', x: Math.round(hx - 60), x2: Math.round(hx - 10), d: -1, b: 400, v: 0, ax: Math.round(hx), s: 0.5 }), hx);
  meld(await tot(G.page, () => lives === window.__l0 - 0.5, null, 3000), 'de golf van de grondklap kost de gast een half leven (' + await G.page.evaluate(() => lives) + ')');
  await G.page.evaluate(() => { pvp.dw.koop.amulet = window.__am; });
  // de gast valt: ronde naar de host, en de winkel met goud erbij
  await G.page.evaluate(() => { godMode = false; invuln = 0; lives = 0.5; const am = pvp.dw.koop.amulet; pvp.dw.koop.amulet = 0; hurtPlayer(true); pvp.dw.koop.amulet = am; });
  for (const r of ramen) meld(await tot(r.page, () => pvp.ronde === 2 && pvp.dw.inWinkel && winkelUIAan, null, 10000), r.wie + ': na ronde 1 weer de winkel');
  const h2 = await H.page.evaluate(() => ({ g: pvp.dw.goud, l: lives }));
  meld(h2.g === 90 && h2.l === 4, 'de host: 50 goud erbij en nog steeds vier levens: ' + JSON.stringify(h2));
  const g2 = await G.page.evaluate(() => ({ g: pvp.dw.goud, hp: hppotionCarry, gg: grisGrisKans() }));
  meld(g2.g === 105 && g2.hp === 1 && g2.gg > 0, 'de gast: 50 goud erbij, de kalebas en Gris-gris nog bij zich: ' + JSON.stringify(g2));
  await H.page.evaluate(() => mpcWinkelKoop(MPC_WINKEL.find(q => q.k === (stokAan() ? 'slam' : 'slot'))));
  const gt = await G.page.evaluate(() => { const q = MPC_WINKEL.find(q => q.k === 'tas'), naam = q.naam; mpcWinkelKoop(q); return { naam, tas: pvp.dw.koop.tas, max: invMax(), g: pvp.dw.goud }; });   // de tassen (TASSEN)
  meld(gt.naam === 'Cloth Bundle' && gt.tas === 1 && gt.max === 6 && gt.g === 90, 'de gast kocht de Cloth Bundle (15): 6 plekken ' + JSON.stringify(gt));
  for (const r of ramen) await r.page.evaluate(() => mpcKlaarDruk(true));
  meld(await tot(H.page, () => pvp.fase === 'vecht' && !winkelUIAan, null, 8000), 'ronde 2 na Ready');
  meld(await G.page.evaluate(() => invMax() === 6 && pvp.dw.koop.tas === 1), 'de gast houdt zijn tas in ronde 2 (' + await G.page.evaluate(() => invMax()) + ' plekken)');
  meld(await H.page.evaluate(() => invMax() === 4), 'de host heeft nog geen tas (' + await H.page.evaluate(() => invMax()) + ' plekken)');
  if (await H.page.evaluate(() => stokAan())) meld(await H.page.evaluate(() => gkZwaarNu() && pvp.dw.goud === 50), 'met de stokken: Ground slam: heavier gekocht (40)');
  else meld(await H.page.evaluate(() => RUG_MAX === 2 && rugSperen.length === 2), 'het speerslot: een tweede speer op de rug (' + await H.page.evaluate(() => RUG_MAX + '/' + rugSperen.length) + ')');
  for (const r of ramen){ if (r.fouten.size){ console.log(r.wie + ' fouten:'); for (const f of r.fouten) console.log('  ' + f); } }
}
function laadPlaywright(){
  const plekken = ['playwright', path.join(process.execPath, '../../lib/node_modules/playwright')];
  for (const p of plekken){ try { return require(p); } catch (e) { /* volgende */ } }
  console.error('mptest: Playwright ontbreekt (npm i -g playwright)');
  process.exit(2);
}
const { chromium } = laadPlaywright();
const ROOT = path.dirname(__dirname);
const args = process.argv.slice(2);
if (args.includes('--wc') && !args.includes('--kaart')) args.push('--kaart', 'ishmul');
if (args.includes('--dsreset') && !args.includes('--kaart')) args.push('--kaart', 'ishmul');   // de designer: de Water Court hoort erbij (DSV)
if (args.includes('--vuur') && args[args.indexOf('--deel') + 1] === 'trap' && !args.includes('--kaart')) args.push('--kaart', 'ishmul');   // het vuur op de opstapjes
if (args.includes('--markt') && !args.includes('--kaart')) args.push('--kaart', 'raid');
if (args.includes('--patrouille') && !args.includes('--kaart')) args.push('--kaart', 'raid');   // meer patrouilles bij de wacht (PATROUILLE)   // de markt van The Raid (RM)
if (args.includes('--kivuli') && !args.includes('--winkeleerst')) args.push('--winkeleerst');   // Kivuli: meteen in de winkel
if (args.includes('--tassen') && !args.includes('--winkeleerst')) args.push('--winkeleerst');   // de tassen: meteen in de winkel
if (args.includes('--shani') && !args.includes('--kaart')) args.push('--kaart', 'ishmul');   // Bibi Shani (SHANI)   // de Water Court hoort bij Ishmul
if (args.includes('--jeradi') && !args.includes('--kaart')) args.push('--kaart', 'ishmul');   // Jeradi (JER)
if (args.includes('--doodzicht') && !args.includes('--kaart')) args.push('--kaart', 'ishmul');   // de camera van een dode bij de rand
if (args.includes('--karavaan') && !args.includes('--kaart')) args.push('--kaart', 'karavaan');   // The Caravan (KV)
if (args.includes('--heist') && !args.includes('--kaart')) args.push('--kaart', 'heist');   // The Heist (HEIST)
if (args.includes('--kvronde') && !args.includes('--kaart')) args.push('--kaart', 'ishmul');   // karavaanrondes op Ishmul (KV_RONDE)
if (args.includes('--arenakaart') && !args.includes('--kaart')) args.push('--kaart', 'arena');   // The Arena: elke ronde een arenalevel (ARN_LV)
if (args.includes('--arena') && !args.includes('--kaart')) args.push('--kaart', 'ishmul');   // de arena ook (ARN_COOP)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const duur = Number(opt('--duur', 90)), shots = opt('--shots', null), stil = args.includes('--stil');
const soorten = opt('--soorten', null);
const vuur = (opt('--vuur', '') || '').split(',').filter(Boolean);   // --vuur host,gast: de vuurspuwer (VS)
const stokken = (opt('--stokken', '') || '').split(',').filter(Boolean);   // wie de stokken kiest
const net = (opt('--net', '0,0,0')).split(',').map(Number), [LAT, JIT, VERLIES] = [net[0] || 0, net[1] || 0, net[2] || 0];
const geenSnel = args.includes('--geensnel');
// --hostfps 25 of 25,20: de host tekent hooguit zoveel beelden per seconde, met tot zoveel ms willekeurige hik erbovenop
// (een trage laptop als host: de gast hoort dan nog vloeiend te zien, zie pvpNetKlok)
const hostFps = (opt('--hostfps', '') || '').split(',').map(Number);
const N_SPELERS = args.includes('--vier') ? 4 : Math.max(2, Math.min(3, Number(opt('--spelers', 3))));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
                '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.webp': 'image/webp' };
function server(){
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT)){ res.writeHead(403); res.end(); return; }
      if (args.includes('--leeg') && /\/(karakters|enemies)\/.*\.(png|webp|jpg)$/.test(p) && !/bandiet_joyembe|raaf|gerard1/.test(p) && fs.existsSync(p)){ res.writeHead(200, { 'Content-Type': 'image/png' }); res.end(LEEG); return; }
      fs.readFile(p, (err, data) => {
        if (err){ res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
        res.end(data);
      });
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

const LEEG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAQAAABpN6lAAAAAN0lEQVR42u3BMQEAAADCoPVPbQwfoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAtwGAgAABfY2TzQAAAABJRU5ErkJggg==', 'base64');   // --leeg: een leeg plaatje van 128x128
const wacht = ms => new Promise(ok => setTimeout(ok, ms));
async function tot(page, f, arg, max = 30000){
  const t = Date.now();
  while (Date.now() - t < max){ if (await page.evaluate(f, arg).catch(() => false)) return true; await wacht(200); }
  return false;
}
// de Co-op episode (--ep): de levels samen uitspelen. Een spawn die bij een gast komt, het eind dat op iedereen wacht,
// een revive-ton bij de levende ergens midden in het level, door naar het volgende level met de score, game over en R
// voor hetzelfde level, en het slot na het laatste level
// --shop: de Play Points Shop in een echte lobby (ppBalkToon): beide shops open, passen blijft bij jezelf, een outfit aandoen komt aan,
// Ready en Start vanuit de shop, en bij de start gaan beide shops dicht. node tools/mptest.js --shop --spelers 2 [--shots map]
async function shopLobby(H, G){
  let goed = true; const ok = (v, t) => { if (!v) goed = false; console.log((v ? 'OK   ' : 'FOUT ') + t); };
  const balk = r => r.page.evaluate(() => document.querySelector('#ppwin .pplobby').textContent);
  for (const r of [H, G]) await r.page.evaluate(() => { ppVraag = () => Promise.resolve(null); pp.fout = ''; pp.punten = 62; pp.bezit = ['mk3']; mpWapenZet('speer'); });
  await H.page.evaluate(() => mpNaamZet('Zola')); await G.page.evaluate(() => mpNaamZet('Kofi'));
  for (const r of [H, G]) await r.page.click('#ppknop');
  ok(await tot(H.page, () => /Kofi.*Not ready/.test(document.querySelector('#ppwin .pplobby').textContent) && document.querySelector('[data-doe=start]').disabled, null, 5000), 'host: Kofi is niet klaar, Start kan nog niet (' + await balk(H) + ')');
  ok(/Zola.*Host/.test(await balk(G)), 'gast: ziet de host (' + await balk(G) + ')');
  await G.page.click('[data-kies=mk6]'); await wacht(500);
  ok(await H.page.evaluate(() => pvp.broek[1] !== 'mk6'), 'passen ziet de ander niet');
  await G.page.click('[data-kies=mk3]'); const doe = await G.page.$('[data-doe=zet]'); if (doe) await doe.click();
  ok(await tot(H.page, () => pvp.broek[1] === 'mk3', null, 5000), 'Wear: de host krijgt de outfit van de gast');
  await G.page.click('[data-doe=klaar]');
  ok(await tot(H.page, () => /Kofi.*Ready/.test(document.querySelector('#ppwin .pplobby').textContent) && !/Not ready/.test(document.querySelector('#ppwin .pplobby').textContent) && !document.querySelector('[data-doe=start]').disabled, null, 5000), 'Ready in de shop van de gast: Start gaat aan bij de host (' + await balk(H) + ')');
  if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of [H, G]) await r.page.screenshot({ path: path.join(shots, 'shop_' + r.wie + '.png') }); }
  await H.page.click('[data-doe=start]');
  for (const r of [H, G]) ok(await tot(r.page, () => pvp && pvp.fase !== 'lobby' && !pp.open && !startEl.inert && !document.getElementById('ppwin').classList.contains('on'), null, 15000), r.wie + ': het potje begint en de shop is dicht');
  for (const r of [H, G]){ const f = [...r.fouten].filter(x => !/TUNNEL|ERR_|Failed to load/.test(x)); ok(!f.length, r.wie + ': geen fouten ' + f.join(' | ')); }
  return goed;
}
// Silver Pride (ZH): de gast valt, de host (met de stokken) legt het zilveren hart neer met G, de gast komt eruit: precies op
// het hart, onkwetsbaar en zonder abilities. node tools/mptest.js --zilverhart --stokken host
async function zhProef(R){
  const [H, G] = R, allen = R.map(r => r.page);
  for (const p of allen) await p.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await H.page.evaluate(() => { world = -1500; ph = 0; facing = -1; });
  await G.page.evaluate(() => { world = -2200; ph = 0; });
  await wacht(800);
  await G.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  meld(await tot(H.page, () => pvpAnderen().some(p => pvp.anders[p].g && pvp.anders[p].g.d), null, 6000), 'de host ziet de gast dood liggen');
  meld(await H.page.evaluate(() => { zhCarry = 1; return mpcWinkelVoorMij(MPC_WINKEL.find(q => q.k === 'zilverhart')); }), 'Silver Pride staat in de winkel van de stokspeler');
  await H.page.evaluate(() => { cv.focus(); zhGebruik(); });
  meld(await H.page.evaluate(() => zhLijst.length === 1 && zhCarry === 0), 'het hart ligt en is uit de tas');
  meld(await tot(G.page, () => zhLijst.length === 1, null, 3000), 'de gast krijgt het bericht en ziet het hart');
  meld(await tot(G.page, () => !dead && lives === 1 && zhOntwaakT > 0 && invuln > 2, null, 6000), 'de gast komt uit het hart: levend, onkwetsbaar en zonder abilities');
  const [hx, gx] = [await H.page.evaluate(() => zhLijst[0] ? Math.round(zhLijst[0].x) : null), await G.page.evaluate(() => Math.round(world))];
  meld(hx != null && Math.abs(hx - gx) < 2, 'hij staat op het hart (' + hx + ', ' + gx + ')');
  meld(await G.page.evaluate(() => { const v = rol; rolStart(); const r = rol; rol = v; return !r; }), 'rollen kan nog niet');
  await wacht(3500);
  const ow = await G.page.evaluate(() => zhOntwaakT);
  meld(ow === 0 || await tot(G.page, () => zhOntwaakT === 0, null, 3000), 'na 3 s mag hij weer alles (na 3,5 s nog ' + ow.toFixed(2) + ' s)');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --teamhud: de portretjes linksboven (mpTkStap). De host heeft Silver Pride, de eerste gast twee keer de veren, de
// tweede gast valt; elk venster ziet een kaartje per teamgenoot met de juiste levens, DOWN en de iconen.
// node tools/mptest.js --teamhud --stokken host [--shots map]
async function teamHudProef(R){
  for (const r of R) await tot(r.page, () => running && !laadWacht && pvp && pvp.coop && pvpAnderen().length > 0, null, 60000);
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await R[0].page.evaluate(() => { zhCarry = 1; lives = 2; });
  if (R[1]) await R[1].page.evaluate(() => { bnCarry = 2; });
  const laatste = R[R.length - 1];
  await laatste.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  await wacht(1500);
  for (const r of R){
    const st = await r.page.evaluate(() => [...document.querySelectorAll('#mptk .mptk')].map(k => ({ naam: k.querySelector('b').textContent, dood: k.classList.contains('dood'),
      lv: k.querySelectorAll('.lv span:not(.leeg)').length, it: [...k.querySelectorAll('.it img')].map(i => i.src.split('/').pop()) })));
    console.log(r.wie, JSON.stringify(st));
    meld(st.length === R.length - 1, r.wie + ': een kaartje per teamgenoot');
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await r.page.screenshot({ path: path.join(shots, 'teamhud_' + r.wie + '.png') }); }
  }
  const h = await R[1].page.evaluate(() => [...document.querySelectorAll('#mptk .mptk')].map(k => k.querySelector('.it').innerHTML).join(' '));
  meld(/hart_icoon/.test(h), 'de gast ziet het hart van de host');
  if (R.length > 2){
    const g = await R[0].page.evaluate(() => [...document.querySelectorAll('#mptk .mptk')].map(k => k.classList.contains('dood') + k.querySelector('.it').innerHTML).join(' '));
    meld(/veren_icoon/.test(g) && /<sub>2/.test(g), 'de host ziet de twee veren van de gast');
    meld(/true/.test(g), 'de host ziet de tweede gast als dood');
  }
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --amuletdragen: het amulet om de hals (AMU). Zonder amulet gaat er niets mee en laadt niemand iets; draagt een van beiden
// er een, dan ziet de ander hem om zijn hals met de goede soort en stand, en na Take off is hij weg.
// node tools/mptest.js --amuletdragen --stokken gast --spelers 2 [--shots map]
async function amuletDraagProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; const van = amuletVan; amuletVan = function(p, g){ const a = van(p, g); window.amuAnder = a && a.st; return a; }; });
  await H.page.evaluate(() => { world = -1500; ph = 0; facing = -1; });
  await G.page.evaluate(() => { world = -1700; ph = 0; facing = 1; });
  await wacht(800);
  for (const r of R) meld(await r.page.evaluate(() => !amuletZend().wa && !AMU.rij.mk && !AMU.rij.stok && !window.amuAnder), r.wie + ': zonder amulet stuurt en laadt hij niets');
  await H.page.evaluate(() => wardZet(Object.assign(wardNieuw('slang'), { b: 'fosfor', n: 7, w: true, aan: true })));
  await G.page.evaluate(() => wardZet(Object.assign(wardNieuw('schorpioen'), { aan: true })));
  meld(await tot(G.page, () => amuAnder && amuAnder.s === 'slang' && amuAnder.b === 'fosfor' && amuAnder.w, null, 8000), 'de gast krijgt het wakkere slangenamulet van de host');
  meld(await tot(H.page, () => amuAnder && amuAnder.s === 'schorpioen' && !amuAnder.b && !amuAnder.w, null, 8000), 'de host krijgt het slapende schorpioenamulet van de gast');
  for (const r of R) meld(await tot(r.page, () => { const p = pvpAnderen()[0], o = AMU.doeken && [...(AMU.doeken.values ? AMU.doeken.entries() : Object.entries(AMU.doeken))].find(e => e[0] !== 'mij'); return p != null && o && o[1].cv.width > 1; }, null, 10000), r.wie + ' tekent het amulet om de hals van de ander');
  if (shots){ await wacht(500); fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'amulet_' + r.wie + '.png') }); }
  await H.page.evaluate(() => wardAf());
  meld(await tot(G.page, () => !amuAnder, null, 5000), 'Take off bij de host: bij de gast is het weg');
}
// --wondlog: Marked Prey en Open Wound van een gast in de tester-log (tlogEffectVan). De gast gooit zijn Pathfinder door een
// bandiet en steekt daarna: prooi, wond, prooiDubbel en wondOpen tellen bij de gast en niet bij de host. Daarna de worp van de host
// node tools/mptest.js --wondlog --tlog --spelers 2
async function wondLogProef(R){
  const [H, G] = R, telt = r => r.page.evaluate(() => { const e = (tlog.potje && tlog.potje.effect) || {}; return { prooi: e.prooi || 0, wond: e.wond || 0, prooiDubbel: e.prooiDubbel || 0, wondOpen: e.wondOpen || 0 }; });
  for (const r of R) await r.page.evaluate(() => { godMode = true; Object.assign(mpKoop(), { pfmerk: true, pfwond: true }); });
  for (const r of R) meld(await tot(r.page, () => !!tlog.potje, null, 20000), r.wie + ': de poging loopt');
  for (const [wie, x] of [[G, -1500], [H, -1500]]){
    const ander = wie === G ? H : G, voorA = await telt(ander), voor = await telt(wie);
    await ander.page.evaluate(x => { world = x + 700; ph = 0; }, x);
    await wie.page.evaluate(x => { world = x; ph = 0; facing = -1; }, x);
    await wacht(700);
    const id = await H.page.evaluate(x => { bandieten.length = 0; const b = makeBandiet(x - 420, 1); b.state = 'idle'; b.hp = b.maxHp = 12; b.face = 1; bandieten.push(b); window._wb = b; return 1; }, x);
    meld(id && await tot(wie.page, () => bandieten.some(b => b.mpId != null && b.hp > 0), null, 8000), wie.wie + ': ziet de bandiet');
    await wie.page.evaluate(() => {
      const V = JAV.tiles * JAV.tile * CHAR_H * nowScale(), x = world - 120;
      jav = { x, h: ph + (THR_GROUND - THR_TIP.y) * THR_S * 0.75, vx: -V, vh: 0, dir: -1, state: 'vlucht', sa: Math.PI, t: 0,
              wob: 0, sag: 0, stand: false, hit: false, blauw: 'pathfinder', x0: x, vol: false };
      javLost = 0; spearFound = false; });
    meld(await tot(H.page, () => !!_wb.bloedt && !!_wb.prooi, null, 4000), wie.wie + ': de worp gaat erdoor, de bandiet bloedt en is prooi (bij de host)');
    await wacht(400);
    await H.page.evaluate(() => { _wb.inv = 0; });      // anders is hij bij de host nog even onaantastbaar na de worp
    await wie.page.evaluate(() => { const b = bandieten.find(b => b.hp > 0); b.inv = 0; b.mpGemeld = 0; worpTref = false; hitBandiet(b); });
    await wacht(700);
    const na = await telt(wie), naA = await telt(ander), d = k => na[k] - voor[k];
    meld(d('prooi') === 1 && d('wond') === 1 && d('prooiDubbel') === 1 && d('wondOpen') === 1, wie.wie + ': alle vier een keer in zijn log: ' + JSON.stringify(na));
    meld(JSON.stringify(naA) === JSON.stringify(voorA), ander.wie + ': bij hem telt er niets bij: ' + JSON.stringify(naA));
  }
}
// --dolkbreker: Dagger Breaker (DOLKB) samen. Ieder gooit zijn speer door een dolk op een elite-garde: de dolk is bij beiden weg, de elite
// verliest 2 en staat open bij de host, de ander ziet de scherven, en alleen de werper telt het in zijn log.
// node tools/mptest.js --dolkbreker --tlog --spelers 2
async function dolkbrekerProef(R){
  const [H, G] = R, telt = r => r.page.evaluate(() => { const e = (tlog.potje && tlog.potje.effect) || {}; return { brak: e.dolkbreker || 0, elite: e.dolkbElite || 0, raak: e.dolkbRaak || 0 }; });
  for (const r of R){
    meld(await tot(r.page, () => !!tlog.potje, null, 20000), r.wie + ': de poging loopt');
    meld(await r.page.evaluate(() => { godMode = true; const w = MPC_WINKEL.find(q => q.k === 'dolkbreker'); const mag = mpcWinkelVoorMij(w); mpKoop().dolkbreker = true; return mag && w.prijs === 25 && dolkbAan(); }), r.wie + ': hij is te koop en doet het');
  }
  for (const [wie, x] of [[G, -1500], [H, -1500]]){
    const ander = wie === G ? H : G, voor = await telt(wie), voorA = await telt(ander);
    await ander.page.evaluate(x => { world = x + 700; ph = 0; dolkbFx.length = 0; window._fx = 0; clearInterval(window._fi); window._fi = setInterval(() => { _fx = Math.max(_fx, dolkbFx.length); }, 10); }, x);
    await wie.page.evaluate(x => { world = x; ph = 0; facing = -1; }, x);
    await wacht(700);
    await H.page.evaluate(x => { bandieten.length = 0; const b = mpcMaak({ k: 'bandiet', hard: true }, x - 700, 1, 0); b.rust = 99; b.state = 'idle'; b.hp = b.maxHp = 12; b.face = 1; window._db = b; window._open = 0;
      clearInterval(window._oi); window._oi = setInterval(() => { b.rust = 99; _open = Math.max(_open, (b.fcOpenTot || 0) - bavKlok); }, 10); }, x);
    meld(await tot(wie.page, () => bandieten.some(b => b.mpId != null && b.hp > 0 && b.elite), null, 15000), wie.wie + ': ziet de elite');
    await H.page.evaluate(() => { const b = _db; banDolken.length = 0; banDolken.push({ x: b.x + 330, h: (b.base || 0) + CHAR_H * 0.6, vx: 5, vh: 0, t: 0, face: 1, stuck: false, lig: 0, van: b }); });
    meld(await tot(wie.page, () => banDolken.some(d => !d.stuck), null, 4000), wie.wie + ': ziet de dolk');
    await wie.page.evaluate(() => {
      const V = JAV.tiles * JAV.tile * CHAR_H * nowScale(), x = world - 120;
      jav = { x, h: ph + (THR_GROUND - THR_TIP.y) * THR_S * 0.75, vx: -V, vh: 0, dir: -1, state: 'vlucht', sa: Math.PI, t: 0,
              wob: 0, sag: 0, stand: false, hit: false, blauw: false, x0: x, vol: false };
      javLost = 0; spearFound = false; });
    meld(await tot(H.page, () => _db.hp === 10 && _open > 0, null, 5000), wie.wie + ': de elite verliest 2 en staat open bij de host: ' + JSON.stringify(await H.page.evaluate(() => [_db.hp, _open])));
    await wacht(500);
    meld(!(await H.page.evaluate(() => banDolken.length)) && !(await G.page.evaluate(() => banDolken.length)), wie.wie + ': de dolk is bij beiden weg');
    meld(await ander.page.evaluate(() => _fx > 10), ander.wie + ': ziet de scherven');
    const na = await telt(wie), naA = await telt(ander);
    meld(na.brak - voor.brak === 1 && na.elite - voor.elite === 1 && na.raak - voor.raak === 1, wie.wie + ': in zijn log: ' + JSON.stringify(na));
    meld(JSON.stringify(naA) === JSON.stringify(voorA), ander.wie + ': bij hem telt er niets bij');
  }
}
// --rugworp: de speer in de rug (RUGW) samen. Gast en host gooien elk op de rug van een elite-garde: bij de host gaat er 1,5 af, en
// beiden zien het getal een keer. Daarna de gast van voren: 1 eraf, geen getal.
// node tools/mptest.js --rugworp --spelers 2
async function rugworpProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; window._g = new Set(); setInterval(() => { for (const q of schadeGetallen) _g.add(q); }, 5); });
  await H.page.evaluate(() => { updateBandieten = () => {}; });   // hij blijft staan zoals hij gezet is
  for (const [wie, rug] of [[G, true], [H, true], [G, false]]){
    const ander = wie === G ? H : G, x = -1500;
    await ander.page.evaluate(x => { world = x + 700; ph = 0; }, x);
    await wie.page.evaluate(x => { world = x; ph = 0; facing = -1; }, x);
    await wacht(700);
    await H.page.evaluate(([x, rug]) => { const C = pvp.coop; C.fase = 'wacht'; C.klok = 9999; C.rij = []; for (const l of MPC_LIJSTEN) l.l().length = 0; const b = mpcMaak({ k: 'bandiet', hard: true }, x - 700, 1, 0); b.hp = b.maxHp = 12; window._db = b;
      clearInterval(window._oi); window._oi = setInterval(() => { if (b.hp === 12){ b.x = x - 700; b.rust = 99; b.state = 'idle'; b.face = rug ? -1 : 1; } }, 5); }, [x, rug]);
    meld(await tot(wie.page, f => bandieten.some(b => b.mpId != null && b.elite && b.face === f), rug ? -1 : 1, 15000), wie.wie + ': ziet de elite');
    await wacht(400);
    for (const r of R) await r.page.evaluate(() => { schadeGetallen.length = 0; _g.clear(); });
    await wie.page.evaluate(() => {
      const V = JAV.tiles * JAV.tile * CHAR_H * nowScale(), x = world - 120;
      jav = { x, h: ph + (THR_GROUND - THR_TIP.y) * THR_S * 0.75, vx: -V, vh: 0, dir: -1, state: 'vlucht', sa: Math.PI, t: 0,
              wob: 0, sag: 0, stand: false, hit: false, blauw: false, x0: x, vol: false };
      javLost = 0; spearFound = false; });
    const wil = rug ? 10.5 : 11;
    meld(await tot(H.page, w => _db.hp === w, wil, 5000), wie.wie + (rug ? ' in de rug' : ' van voren') + ': bij de host blijft er ' + wil + ' over: ' + await H.page.evaluate(() => _db.hp));
    await wacht(500);
    for (const r of R){ const k = await r.page.evaluate(() => [..._g].map(q => q.k)); meld(JSON.stringify(k) === (rug ? '[1.5]' : '[]'), r.wie + ' ziet: ' + JSON.stringify(k)); }
  }
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --flinch: de flinch (FLINCH). Elk krijgt een keer een klap; de ander moet de frames zien langskomen, elk frame al geladen (anders is
// hij even onzichtbaar), en daarna weer de gewone houding.
async function flinchProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = false; });
  await H.page.evaluate(() => { world = -1500; ph = 0; facing = -1; });
  await G.page.evaluate(() => { world = -1800; ph = 0; facing = 1; });
  await wacht(2500);
  for (const [wie, ander, map] of [[G, H, 'karakters/amir/flinch/'], [H, G, 'stokken/flinch/']]){
    await ander.page.evaluate(() => {
      window.FL = [];
      const lus = () => { const p = pvpAnderen()[0], g = p != null && pvp.anders[p].g; if (g && typeof g.im === 'string') FL.push([g.im, !!pvpBeeld(g.im), flinchVan(g.im)]); if (window.FL) requestAnimationFrame(lus); };
      lus();
    });
    await wie.page.evaluate(() => { invuln = 0; lives = 5; hurtPlayer(true); });
    if (shots){ await wacht(330); fs.mkdirSync(shots, { recursive: true }); await ander.page.screenshot({ path: path.join(shots, 'flinch_van_' + wie.wie + '.png') }); }
    await wacht(1500);
    const l = await ander.page.evaluate(() => { const r = FL; window.FL = null; return r; }), fl = l.filter(a => a[2] >= 0), rij = [...new Set(fl.map(a => a[2]))];
    meld(rij.length >= 5 && rij.every((f, i) => !i || f > rij[i - 1]), ander.wie + ' ziet ' + wie.wie + ' ineenkrimpen en overeind komen (' + rij + ')');
    meld(fl.length && fl.every(a => a[0].includes(map)), ander.wie + ' ziet de juiste set (' + map + ')');
    meld(fl.every(a => a[1]), ander.wie + ': elk frame was al geladen (' + fl.filter(a => !a[1]).length + ' van ' + fl.length + ' niet)');
    meld(l.length && l[l.length - 1][2] < 0, ander.wie + ' ziet hem daarna weer gewoon staan');
  }
}
// --neer: de val (NEER). De gast (met de speer) gaat neer: hij speelt de val van Mkuki en blijft in de laatste pose liggen,
// en de host ziet precies die frames (het pad gaat mee), zonder het oude omkantelen. Dan de host (met de stokken, start met
// --stokken host) neer: de gast ziet de val van de stokken-Amir. Beiden komen terug met het hart en de veren.
// node tools/mptest.js --neer --stokken host --spelers 2 [--shots map]
async function neerProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await H.page.evaluate(() => { world = -1500; ph = 0; facing = -1; });
  await G.page.evaluate(() => { world = -1800; ph = 0; facing = -1; });
  await wacht(800);
  meld(await H.page.evaluate(() => !!neerBank.mk && !!neerBank.stok), 'de host heeft beide sets geladen');
  meld(await G.page.evaluate(() => neerSetNu() === 'mk') && await H.page.evaluate(() => neerSetNu() === 'stok'), 'de gast (speer) valt als Mkuki, de host (stokken) als de stokken-Amir');
  const val = async (wie, ander, set, n, item) => {
    await wie.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
    meld(await wie.page.evaluate(s => dead && neer && neer.set === s, set), wie.wie + ' is neer en de val (' + set + ') loopt');
    meld(!await wie.page.evaluate(() => deadEl.classList.contains('on')), wie.wie + ': geen doodscherm in Co-op');
    const gezien = new Set();
    const t0 = Date.now();
    while (Date.now() - t0 < 4200){
      const im = await ander.page.evaluate(() => { const p = pvpAnderen().find(q => pvp.anders[q].g && pvp.anders[q].g.d); return p == null ? null : pvp.anders[p].g.im; });
      const m = im && /neer\/neer_(\d+)\.png$/.exec(im); if (m) gezien.add(+m[1]);
      if (shots && [600, 1400, 3800].some(t => Math.abs(Date.now() - t0 - t) < 60)){ fs.mkdirSync(shots, { recursive: true }); await ander.page.screenshot({ path: path.join(shots, 'neer_' + set + '_' + (Date.now() - t0) + '.png') }); }
      await wacht(40);
    }
    const lijst = [...gezien].sort((a, b) => a - b);
    meld(lijst.length >= 10 && lijst[lijst.length - 1] === n - 1, ander.wie + ' ziet de val van ' + wie.wie + ' (' + lijst.length + ' frames, laatste ' + lijst[lijst.length - 1] + ')');
    meld(await ander.page.evaluate(s => { const p = pvpAnderen().find(q => pvp.anders[q].g && pvp.anders[q].g.d); const g = p != null && pvp.anders[p].g; return !!g && neerIs(g.im) && g.im.indexOf(s === 'mk' ? 'mkuki_spel' : 'karakters/amir/beweging') >= 0; }, set), ander.wie + ' ziet de juiste set');
    meld(await wie.page.evaluate(n => neer && neer.i === n - 1, n), wie.wie + ' ligt in de laatste pose');
    if (item === 'bn') await tot(ander.page, () => { bnLaad(); return bnKlaar(); }, null, 10000);
    await ander.page.evaluate(it => { cv.focus(); if (it === 'zh'){ zhCarry = 1; zhGebruik(); } else { bnCarry = 1; bnLaad(); bnGebruik(); } }, item);
    if (item === 'bn') meld(await ander.page.evaluate(() => !!bnNu && bnNu.voor !== 'dummy'), ander.wie + ': het ritueel van de veren loopt');
    meld(await tot(wie.page, () => !dead && neer === null, null, 15000), wie.wie + ' komt terug uit de neer-pose (' + (item === 'zh' ? 'Silver Pride' : 'de veren') + ')');
    await wie.page.evaluate(() => { godMode = true; });
    await wacht(3500);
  };
  await val(G, H, 'mk', 46, 'zh');
  await H.page.evaluate(() => { world = -2200; ph = 0; facing = -1; });   // de veren: zoals in --bennu ligt de dode links, een stuk verder
  await G.page.evaluate(() => { world = -1500; ph = 0; facing = -1; });
  await wacht(600);
  await val(H, G, 'stok', 57, 'bn');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --schildspeer: de gast gooit een schildbandiet (schild weg) dood, terwijl de speren van de host overal kunnen zijn. De host
// houdt precies wat hij had; de gast heeft in het lijf en erna nog steeds twee speren, en de soort van zijn worp klopt
async function schildSpeerProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; setInterval(() => { godMode = true; }, 200); });
  await H.page.evaluate(() => { for (const k of ['ardhireach', 'pathfinder', 'piercer', 'shieldpiercer']) mpKoop()[k] = 1; ardhiLaad(); exeLaad(); pvp.coop.fase = 'wacht'; pvp.coop.klok = 9999; });
  await G.page.evaluate(() => { ardhiLaad(); exeLaad(); });
  const st = r => r.page.evaluate(() => { const n = b => b || 'gewoon', bij = x => x < -1400 ? '*' : '';   // *: bij de bandiet
    return [spearFound ? n(speerBlauw) : '', ...rugSperen.map(q => n(q.blauw)), jav ? n(jav.blauw) + bij(jav.x) : '', jav2 ? n(jav2.blauw) : '', javLost > 0 ? n(javLostBlauw) : '', ...losseSperen.map(l => n(l.blauw) + bij(l.x)), ...[...schMijn.values()].map(v => n(v.blauw) + '(lijf)')].filter(Boolean).sort().join(','); });
  const ronde = async (naam, host, gast, dood, twee) => {
    await G.page.evaluate(b => { mpKoop().ardhireach = b ? 1 : 0; losseSperen.length = rugSperen.length = 0; jav = jav2 = thr = null; javLost = rugTrekT = 0; spearX = spearH = null; spear = spearFound = true; speerBlauw = b; rugSperen.push({ blauw: false }); setSpearLabel(); world = -1700; ph = 0; facing = -1; }, gast);
    await H.page.evaluate(([host, dood]) => { for (const l of MPC_LIJSTEN) l.l().length = 0; EXE.kansWorp = dood ? 0 : 1; EXE.wankelDuur = Math.min(EXE.wankelDuur, 1);
      losseSperen.length = rugSperen.length = 0; jav = jav2 = thr = null; javLost = rugTrekT = 0; spearX = spearH = null; spear = spearFound = true; speerBlauw = 'ardhi'; rugSperen.push({ blauw: false }); setSpearLabel(); world = -1000; ph = 0; facing = 1;
      const leg = (b, x) => { jav = { x, h: 0, vx: 0, vh: 0, dir: 1, state: 'grond', sa: 0, t: 0, wob: 0, sag: 0, los: 0, blauw: b, hit: true, dak: null }; spearX = x; spearH = 0; };
      if (host === 'grond'){ leg('ardhi', -600); spear = spearFound = false; rugSperen.length = 0; eigenSpeerLos(-700, 1, false, 0); }
      if (host === 'lucht'){ leg('ardhi', -600); Object.assign(jav, { state: 'vlucht', hit: false, h: 6000, vx: 10 }); spearX = spearH = null; speerBlauw = false; spearFound = spear = true; rugSperen.length = 0; }
      const x = -1700 - 3.5 * islotA(), m = [].concat(mpcMaak({ k: 'schildman' }, x, 1, 0))[0]; m.schild = 0; m.metSchild = false; m.stil = 9; window.__m = m; clearInterval(window.__v); window.__v = setInterval(() => { if (!m.exe) m.x = x; }, 10);
    }, [host, dood]);
    await tot(G.page, () => schildmannen.length === 1 && canThrow(), null, 10000); await wacht(200);
    const voor = await st(H), gVoor = await st(G);
    const gooi = async () => { await G.page.evaluate(() => thrPress()); await wacht(450); await G.page.evaluate(() => thrRelease()); };
    await gooi();
    if (!await tot(H.page, () => __m.exe, null, 8000)){ meld(false, naam + ': de worp van de gast raakte niet'); return; }
    if (twee){ await tot(G.page, () => canThrow(), null, 2500); await gooi(); }
    await wacht(500);
    const lijf = await st(H), gLijf = await st(G), soort = await H.page.evaluate(() => __m.exe.blauw || false);
    const gExe = await G.page.evaluate(() => schildmannen[0] && schildmannen[0].exe && schildmannen[0].exe.van);
    if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'schildspeer_' + naam.replace(/\W+/g, '_') + '_' + r.wie + '.png') }); }
    await tot(H.page, () => __m.exe.speerWeg, null, 9000); await wacht(700);
    const na = await st(H), gNa = await st(G), kaal = t => t.replace(/\*|\(lijf\)/g, '').split(',').sort().join(',');
    if (host !== 'lucht'){ meld(lijf === voor && na === voor, naam + ': de speren van de host blijven gelijk (' + voor + ' / ' + lijf + ' / ' + na + ')'); }
    else meld(kaal(lijf) === kaal(voor) && kaal(na) === kaal(voor) && !na.includes('*'), naam + ': de vliegende speer van de host blijft van hem (' + voor + ' / ' + lijf + ' / ' + na + ')');
    meld(soort === gast, naam + ': in het lijf zit de soort van de gast (' + (soort || 'gewoon') + ')');
    meld(gLijf.includes('(lijf)') && kaal(gLijf) === kaal(gVoor), naam + ': de gast heeft er een in het lijf en houdt er twee (' + gVoor + ' / ' + gLijf + ')');
    meld(!gNa.includes('(lijf)') && kaal(gNa) === kaal(gVoor) && gNa.includes('*'), naam + ': daarna ligt hij bij de gast op de grond (' + gNa + ')');
  };
  await ronde('host houdt ze', 'hand', 'ardhi', true);
  await ronde('host op de grond', 'grond', false, true);
  await ronde('host in de lucht', 'lucht', false, true);
  await ronde('wankelen', 'hand', 'ardhi', false);
  await ronde('gast gooit er twee', 'grond', 'ardhi', true, true);
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --ardhizien: de gast trekt een leven terug met zijn Ardhi-speer; de anderen zien de druppel naar zijn Amir vliegen,
// en alleen hij krijgt het leven
async function ardhiZienProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await H.page.evaluate(() => { world = -1500; ph = 0; });
  for (const r of R.slice(2)) await r.page.evaluate(() => { world = -1550; ph = 0; });
  const lv0 = await G.page.evaluate(() => { world = -1700; ph = 0; facing = -1; lives = 1; drawLives();
    ardhiLaad(); ardhiHeelNu = { t: 0, gaf: false, s: null, vx: world - 220, vh: CHAR_H * 0.55 };
    pvpZend({ t: 'ah', x: Math.round(ardhiHeelNu.vx), h: Math.round(ardhiHeelNu.vh) }); return lives; });
  for (const r of R) if (r !== G) meld(await tot(r.page, () => Object.keys(ardhiHeelAnder).length === 1, null, 3000), r.wie + ' ziet de druppel van de gast');
  const hl = await H.page.evaluate(() => lives);
  if (shots){ fs.mkdirSync(shots, { recursive: true });
    for (const t of [700, 1200, 1100]){ await wacht(t); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'ardhi_' + r.wie + '_' + t + '.png') }); } }
  await wacht(3500);
  meld(await G.page.evaluate(() => lives) === lv0 + 1, 'de gast heeft er een leven bij');
  meld(await H.page.evaluate(() => lives) === hl, 'de host krijgt geen leven');
  for (const r of R) if (r !== G) meld(await r.page.evaluate(() => Object.keys(ardhiHeelAnder).length === 0), r.wie + ': de druppel is weer weg');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --geestzien: de elite speer (GS) in Co-op: krijgen en kwijtraken, niet te koop, de klok van de gast (en niet die van de host), de geest van de gast door
// drie bandieten bij de host, en van de host door drie, bij de ander in beeld, zonder stilstaand beeld en zonder vast te staan
async function geestZienProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; const s = setInterval(() => { godMode = true; }, 200); });
  meld(await tot(H.page, () => bandieten.some(b => mpcLeeft(b) && b.mpId != null), null, 60000), 'er loopt een bandiet bij de host');
  for (const r of R){
    const u = await r.page.evaluate(() => { const C = mpcWs(), u = {}; C.goud = 500;
      u.zien = MPC_WINKEL.some(w => w.k === 'gouden'); u.mag = !C.koop.gouden;
      const doe = () => { mpcSpeerPlek(); C.koop.gouden = true; gsReset(); gsStap(0); speerSorteer(); }; doe(); u.hand = speerBlauw;
      C.koop.gouden = false; gsStap(0); u.weg = !gsAan() && speerBlauw !== 'gouden' && !rugSperen.some(r => r.blauw === 'gouden'); doe(); u.tel = gsTel(); gs.over = 12; return u; });
    meld(!u.zien && u.mag && u.hand === 'gouden' && u.weg && u.tel === 1, r.wie + ': niet te koop, in de hand, weer weg, en er is er een ' + JSON.stringify(u));
  }
  const rij = async (x, n) => H.page.evaluate(([x, n]) => { const b0 = bandieten.filter(b => mpcLeeft(b) && b.mpId != null)[0]; if (!b0) return null;
    snakes.length = scorps.length = 0; const uit = [];
    while (bandieten.filter(b => mpcLeeft(b)).length < n) mpcSpawnBandiet ? mpcSpawnBandiet() : 0;
    for (const b of bandieten.filter(b => mpcLeeft(b)).slice(0, n)){ b.x = x - uit.length * 90; b.base = 0; b.hp = b.maxHp = 9; b.rust = 9; uit.push(b.mpId); }
    window.__rij = uit; clearInterval(window.__vast); const xs = uit.map((_, i) => x - i * 90);
    window.__vast = setInterval(() => uit.forEach((id, i) => { const b = bandieten.find(b => b.mpId === id); if (b){ window.__staat = window.__staat || {}; if (b.state === 'vault') window.__staat[id] = 'vault'; b.x = xs[i]; b.base = 0; b.rust = 9; if (b.state !== 'vault') b.air = 0; } }), 16); return uit; }, [x, n]);
  await H.page.evaluate(() => { if (typeof mpcSpawnBandiet === 'undefined') window.mpcSpawnBandiet = () => { const b = bandieten[0], c = Object.assign({}, b); c.mpId = 900000 + bandieten.length; bandieten.push(c); }; });
  for (const [W, A] of [[G, H], [H, G]]){
    await A.page.evaluate(() => { world = -1300; ph = 0; }); await W.page.evaluate(() => { world = -1500; ph = 0; facing = -1; });
    const ids = await rij(-1590, 3); if (!ids){ meld(false, 'geen bandieten'); return; }
    await wacht(900);
    const o0 = await A.page.evaluate(() => { gs.over = 13; return gs.over; });
    const k0 = await W.page.evaluate(() => { gs.over = 13; gs.slagT = -1e9; world = -1500; facing = -1; startAttack(); return bavKlok; });
    await wacht(900);
    const kl = await W.page.evaluate(() => gs.over), kA = await A.page.evaluate(() => gs.over);
    meld(kl < 11 && kA > 11.4, W.wie + ' steekt: zijn klok springt vooruit (' + kl.toFixed(1) + '), die van de ander niet (' + kA.toFixed(1) + ')');
    await H.page.evaluate(() => { for (const b of bandieten) b.hp = b.maxHp = 9; });
    await W.page.evaluate(() => { gs.over = 0.01; world = -1500; facing = -1; });
    meld(await tot(A.page, () => pvpAnderen().some(p => pvp.anders[p].g && pvp.anders[p].g.gd === 1 && gsAnders[p]), null, 4000), A.wie + ' ziet dat de speer van ' + W.wie + ' vol is');
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await A.page.screenshot({ path: path.join(shots, 'geest_vol_bij_' + A.wie + '.png') }); }
    for (const r of [W, A]) await r.page.evaluate(() => { window.__g = 0; window.__stop = 0; window.__van = 0; const t0 = performance.now(), s0 = gsStop;
      gsStop = t => { const h = hitstop; s0(t); if (hitstop > h) window.__stop++; };
      (function f(){ window.__g = Math.max(window.__g, gsGeesten.length); if (!window.__van && gsGeesten.some(q => q.p != null && q.t > 0.1)){ window.__van = 1; const s = gsGeestStap; gsGeestStap = () => {}; setTimeout(() => { gsGeestStap = s; }, 500); } if (performance.now() - t0 < 6000) requestAnimationFrame(f); })(); });
    await W.page.evaluate(() => { world = -1500; facing = -1; thrPress(); }); await wacht(700); await W.page.evaluate(() => thrRelease());
    await tot(A.page, () => window.__van === 1, null, 4000);
    if (shots) await A.page.screenshot({ path: path.join(shots, 'geest_vlucht_bij_' + A.wie + '.png') });
    const loop = await W.page.evaluate(() => new Promise(k => { const t0 = performance.now(); (function f(){ if (!thr && gs.pose || performance.now() - t0 > 1500){ const x = world; keys['ArrowRight'] = true; setTimeout(() => { const d = world - x; keys['ArrowRight'] = false; k(d); }, 300); } else requestAnimationFrame(f); })(); }));
    meld(loop > 15, W.wie + ' kan meteen doorlopen na de worp (' + Math.round(loop) + ' px in 0,3 s)');
    await wacht(900);
    const hp = await H.page.evaluate(ids => ids.map(id => (bandieten.find(b => b.mpId === id) || {}).hp), ids);
    meld(hp.every(h => h === 7), 'de geest van ' + W.wie + ' ging door drie bandieten, elk 2 eraf (' + hp + ')');
    if (!hp.every(h => h === 7)) console.log('     ' + JSON.stringify(await H.page.evaluate(ids => ids.map(id => { const b = bandieten.find(b => b.mpId === id); return b && { st: b.state, air: b.air, raz: razAan(b), inv: b.inv, x: Math.round(b.x), n: bandieten.filter(q => q.mpId === id).length }; }).concat(window.__staat), ids)));
    const w = await W.page.evaluate(() => ({ stop: window.__stop, hand: gsInHand(), vol: gs.vol, jav: !!jav })), a = await A.page.evaluate(() => ({ g: window.__g, van: window.__van, stop: window.__stop, over: gsGeesten.length }));
    meld(w.stop === 0 && a.stop === 0, 'het beeld stond bij niemand stil');
    meld(w.hand && !w.vol && !w.jav, W.wie + ' heeft zijn speer nog, en de klok begint opnieuw');
    meld(a.van === 1 && await tot(A.page, () => !gsGeesten.length, null, 4000), A.wie + ' zag de geest, en hij is weer weg ' + JSON.stringify(a));
  }
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --wardzien: de krachten van het amulet (WARDK) van de gast: de host en de tweede gast zien ze bij zijn Amir, en de host voert
// het gevolg uit (steen, weg, gif, de steek), dat iedereen ziet
async function wardZienProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; wardkLaad(); });
  meld(await tot(H.page, () => bandieten.some(b => mpcLeeft(b) && b.mpId != null), null, 60000), 'er loopt een bandiet bij de host');
  for (const k of ['knock', 'fosfor', 'zwart', 'schorpioen']){
    const id = await H.page.evaluate(() => { const b = bandieten.find(b => mpcLeeft(b) && b.mpId != null); if (!b) return null;
      for (let i = bandieten.length - 1; i >= 0; i--) if (bandieten[i] !== b) bandieten.splice(i, 1);
      b.x = -1500; b.base = 0; b.air = 0; b.hp = b.maxHp = 9; b.gif = null; b.rust = 6; b.inv = 0; return b.mpId; });
    if (id == null){ meld(false, 'geen bandiet meer voor ' + k); break; }
    for (const [i, r] of R.entries()) await r.page.evaluate(i => { world = [-1300, -1700, -1250][i]; ph = 0; wardkFx.length = 0; }, i);
    await wacht(900);
    const x0 = await H.page.evaluate(id => bandieten.find(b => b.mpId === id).x, id);
    const kijk = R.map(r => r.page.evaluate(([k, id]) => new Promise(klaar => { const t0 = performance.now(), u = { fx: 0, borst: 0, steen: 0 };
      (function stap(){ const e = wardkFx.find(e => e.soort === k), b = bandieten.find(b => b.mpId === id);
        if (e && e.p === 1){ u.fx = 1; if (e.p !== wardkIk() ? wardkBorstUV(pvp.anders[1].g.im) : wardkMij) u.borst = 1; }
        if (b && b.wkSteen) u.steen = 1;
        if (performance.now() - t0 > 2600) klaar(u); else requestAnimationFrame(stap); })(); }), [k, id]));
    const af = await G.page.evaluate(([k, id]) => { const b = bandieten.find(b => b.mpId === id); if (b) wardkStart(k, 'bandieten', b); return !!b; }, [k, id]);
    meld(af, 'de gast gebruikt ' + k);
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await wacht(180); await Promise.all(R.map(r => r.page.screenshot({ path: path.join(shots, 'ward_' + k + '_' + r.wie + '.png') }))); }
    const uit = await Promise.all(kijk);
    uit.forEach((u, i) => { meld(u.fx && u.borst, R[i].wie + ' ziet ' + k + ' uit de borst van de gast'); if (k === 'fosfor') meld(u.steen, R[i].wie + ' ziet de bandiet als steen'); });
    if (k === 'zwart') await wacht(1500);
    const n = await H.page.evaluate(id => { const b = bandieten.find(b => b.mpId === id); return b ? { x: b.x, hp: b.hp, baas: wardkBaas('bandieten', b), wie: [b.aanvoerder, b.boss, b.elite].map(v => !!v).join() } : null; }, id);
    if (k === 'knock') meld(n && n.x > x0 + (n.baas ? 15 : 60), 'de bandiet vloog weg van de gast (' + (n && Math.round(n.x - x0)) + ')');
    if (k === 'zwart' || k === 'schorpioen') meld(n && n.hp === (n.baas ? 8.5 : 8), 'de bandiet is ' + (n && n.baas ? 'als elite een half leven' : 'een leven') + ' kwijt door ' + k + ' (' + (n && n.hp + ' van 9; aanvoerder, baas, elite: ' + n.wie) + ')');
  }
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --islotzien: de gast gebruikt elk ding van Kivuli; de host en de tweede gast moeten het effect ook krijgen en tekenen
async function islotZienProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; islotLaad(); });
  await H.page.evaluate(() => { world = -1500; ph = 0; facing = -1; });
  for (const r of R.slice(2)) await r.page.evaluate(() => { world = -1550; ph = 0; });
  for (const k of ['bones', 'fangs', 'ants', 'mirrors', 'klei']){
    for (const r of R) await r.page.evaluate(() => { islotFx.length = 0; for (const p in islotMir) delete islotMir[p]; });
    await G.page.evaluate(k => { world = -1650; ph = 0; facing = -1; islotTas[k] = 1; islot[0] = k; islotToets(0); }, k);
    await wacht(700);
    for (const r of R){
      if (r === G && k === 'klei') continue;
      const z = await r.page.evaluate(k => k === 'mirrors' ? Object.keys(islotMir).length : k === 'klei' ? Object.keys(islotKleiAnder).length : islotFx.filter(e => e.k === k).length, k);
      meld(z > 0, r.wie + ' heeft het effect van ' + k);
    }
    if (k === 'klei'){                                  // de gast loopt: de anderen zien klonten bij zijn voeten
      for (const r of R) await r.page.evaluate(() => { islotKlonten.length = 0; });
      for (let i = 0; i < 12; i++){ await G.page.evaluate(() => { world -= 25; }); await wacht(80); }
      for (const r of R) if (r !== G) meld(await r.page.evaluate(() => islotKlonten.length) > 0, r.wie + ' ziet klei van de voeten van de gast vallen');
    }
    if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'islot_' + k + '_' + r.wie + '.png') }); }
    await wacht(1500);
  }
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --shove: de gast staat te dicht op een bandiet en valt aan: hij speelt de shove zelf, de host duwt de bandiet terug (en
// de gast ziet hem dan ook terug schuiven), en de host ziet de shove-frames van de gast in de Mkuki-skin. Daarna andersom:
// de host duwt, de gast ziet zijn frames. node tools/mptest.js --shove --spelers 2 --soorten bandiet
// --vuur host,gast: de vuurspuwer in Co-op (vsTref, vsMeld, vsKoolVan, vsAnderStap). Voor elke speler met de fakkel: de anderen zien
// zijn eigen beelden in zijn outfit, zijn vlam en zijn spuw; zijn klap, vuur, verkoolde grond en stoot doen bij de host wat ze
// solo doen, en een kill (ook door branden) staat op zijn naam.  node tools/mptest.js --vuur gast --spelers 2 [--shots map]
// --deel trap (alleen op --kaart ishmul), flex (de fakkel uit en aan), vuur (beeld, klap, spuw, grond, val), kit (stoot, schild, kooi, projectiel), winkel (de upgrades van de stoot, de Impundulu Seed), kalebas (KAL) of soorten: los van elkaar, twee tegelijk mag
async function vuurProef(R, wie){
  const H = R[0], deel = opt('--deel', 'alles'), doe = d => deel === 'alles' || deel === d;
  await tot(H.page, () => pvp.coop && pvp.coop.ronde >= 1, null, 60000);
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; MPC_LEIBAND.max = 1e9; });
  await H.page.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; });
  const leeg = async () => { await H.page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; }); };
  for (const r of R) meld(await r.page.evaluate(() => !DSV.ooit && !!hsTeam() && hsWapens().includes('mwenge')), r.wie + ': het potje telt mee voor de high scores, met Torch erbij');
  for (const r of R) meld(await r.page.evaluate(v => vsAan() === v && (!v || vuurAan()) && (v || !(level && level.vuur)), wie.includes(r.wie)), r.wie + (wie.includes(r.wie) ? ' speelt de vuurspuwer' : ' heeft zijn gewone wapen'));
  for (const A of R.filter(r => wie.includes(r.wie))){
    const slot = await A.page.evaluate(() => pvp.mij), rest = R.filter(r => r !== A), X = -1700, n = A.wie + ': ';
    const sta = async (w = X) => {
      await leeg(); await H.page.evaluate(() => { vsKool.length = vsBrandt.length = 0; });   // geen vuur van de vorige proef
      for (const r of rest) await r.page.evaluate(x => { world = x; ph = 0; facing = -1; invuln = 99; knock = 0; }, X + 500);
      await A.page.evaluate(x => { world = x; ph = 0; facing = -1; invuln = 99; knock = 0; vsReset(); cv.focus(); }, w); await wacht(500);
    };
    const zet = async (sp, ver, hp) => {                // een vijand ver Amir voor A, stil, bij de host
      const id = await H.page.evaluate(([sp, x, hp]) => {
        const o = [].concat(mpcMaak(sp, x, 1, 0))[0]; mpcNaMaak(o, sp, null); o.x = x; o.base = 0; if (hp) o.hp = o.maxHp = hp;
        window.__stil = { o, x }; if (!window.__stilT) window.__stilT = setInterval(() => { const S = window.__stil; if (S && S.vast && mpcLeeft(S.o)){ S.o.x = S.x; if ('knock' in S.o) S.o.knock = 0; } }, 16);
        window.__stil.vast = true; if ('rust' in o) o.rust = 99; return o.mpId; }, [sp, X - ver * await A.page.evaluate(() => islotA()), hp]);
      const id2 = id == null ? await (async () => { await tot(H.page, () => window.__stil.o.mpId != null, null, 3000); return H.page.evaluate(() => window.__stil.o.mpId); })() : id;
      meld(await tot(A.page, id => MPC_LIJSTEN.some(q => !q.los && q.l().some(o => o.mpId === id)), id2, 5000), n + 'ziet de ' + sp.k);
      return id2;
    };
    const st = () => H.page.evaluate(() => { const o = window.__stil.o; return { hp: o.hp, schild: o.schild, leeft: mpcLeeft(o), stun: o.stokStun || 0, rust: o.rust, kooiWeg: !!o.kooiWeg, mkP: o.mkP, state: o.state, x: o.x }; });
    const toets = (t, k) => A.page.evaluate(([t, k]) => window.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true })), [t, k]);
    const tik = async () => { await toets('keydown', 'f'); await wacht(50); await toets('keyup', 'f'); };
    if (deel !== 'finisher') await H.page.evaluate(() => { pvp.coop.fin = { ronde: 1e9, n: 1 }; });   // geen finisher in de andere proeven
    if (doe('finisher')){                           // de finisher van Mwenge (BRB): de snelle, iedereen ziet hem en het spel loopt door
      if (A.wie === 'host') for (const r of R) await r.page.evaluate(p => { pvp.broek[p] = 'vu10'; }, slot);   // een andere outfit dan die van de film
      const kleur = await A.page.evaluate(() => vaOutfitNu().id);
      for (const r of R) meld(await tot(r.page, () => { finKlokT = 0; return fin && fin.J && pvp.spelers.every(p => !mpVuurVan(p) || finKleed(p === pvp.mij ? vaOutfitNu() : vaOutfitVan(p))); }, null, 60000), n + r.wie + ' heeft de film binnen, in outfit ' + kleur);
      for (const laatst of [false, true]){
        const w = laatst ? ', de laatste van de ronde: ' : ', midden in het gevecht: ';
        await sta(); await H.page.evaluate(l => { BRB_BEURT.samen.tussen = [1, 1]; for (const k in ardhiZakken) if (k.startsWith('fin')) delete ardhiZakken[k]; const C = pvp.coop; C.fin = null; C.rij = []; C.fase = l ? 'golf' : 'wacht'; C.klok = 1e9; window.__rn = C.ronde; }, laatst);
        const id = await zet({ k: 'bandiet' }, .8, .5); for (const r of R) await tot(r.page, id => { const s = bandieten.find(o => o.mpId === id); return s && finVel(finSoort(s)); }, id, 8000);
        if (laatst) await H.page.evaluate(() => { pvp.coop.fase = 'golf'; });
        for (const r of R) await r.page.evaluate(id => { clearInterval(window.__fnT); const F = window.__fn = { eig: 0, ander: 0, vroeg: 0, p: null, l: null, ct: pvp.coop.t, x: null, lijk: 0, fout: 0, lev: lives };
          window.__fnT = setInterval(() => { const s = bandieten.find(o => o.mpId === id), r = finR || finA; if (r){ F[finR ? 'eig' : 'ander']++; F.p = r.p; F.l = !!r.laatst; F.v = fin.v; F.vries = r.vries; F.fak = r.fak; if (r.t < fin.J.tijd.EIND - .3 && s && !mpcLeeft(s)) F.vroeg++; if (finR && invuln <= 0) F.fout++; } if (s && s.fin && finLijkBeeld) F.lijk++; if (r) F.dt = pvp.coop.t - F.ct; }, 16); }, id);
        if (A.wie !== 'host') await A.page.evaluate(() => { finKlokT = 0; });
        await tik();
        meld(await tot(A.page, () => __fn.eig > 0, null, 4000), n + 'zijn klap wordt de finisher' + w + JSON.stringify(await A.page.evaluate(() => [vsKlap && vsKlap.t, finZelf(bandieten[0] || {})])));
        for (const k of ['f', ' ', 'c', 'ArrowLeft']) { await toets('keydown', k); await wacht(60); await toets('keyup', k); }
        await wacht(500); if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, `fin_${A.wie}_${laatst ? 'laatst' : 'tussen'}_bij_${r.wie}.png`) });
        if (laatst) meld(await H.page.evaluate(() => pvp.coop.fase === 'golf'), n + 'de ronde wacht op de film');
        for (const r of R) meld(await tot(r.page, () => !finR && !finA && (__fn.eig || __fn.ander) > 0, null, 20000), n + r.wie + ': de film is klaar');
        await wacht(700);
        for (const r of R){ const u = await r.page.evaluate(id => { const s = bandieten.find(o => o.mpId === id); return { ...__fn, na: s ? s.state : 'weg', fin: !!(s && s.fin), vast: !!(s && s.finVast) }; }, id), z = r === A;
          meld((z ? u.eig > 5 && !u.ander : u.ander > 5 && !u.eig) && u.p === slot && u.l === laatst && u.v === 'snel' && !u.vries && !u.vroeg && !u.fout && u.dt > 1.5 && u.na === 'dood' && u.fin && !u.vast, n + r.wie + w + JSON.stringify(u)); }
        const k = await H.page.evaluate(() => ({ mkP: __stil.o.mkP, fase: pvp.coop.fase, n: pvp.coop.fin.n })); meld(k.mkP === slot && k.n === 1, n + 'de kill staat op zijn naam ' + JSON.stringify(k));
        for (const r of R) meld(await tot(r.page, id => !bandieten.some(o => o.mpId === id), id, 25000), n + r.wie + ': de as is weg');
        await H.page.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; });
      }
      // de host slaat tijdens de film op de bandiet (niets), en de gast valt midden in de film weg: hij loopt af en de bandiet is dood
      if (A.wie === 'gast' && R.length === 2){
        await sta(); await H.page.evaluate(() => { const C = pvp.coop; C.fin = null; delete ardhiZakken.finTussen; });
        const id = await zet({ k: 'bandiet' }, .8, .5); await tot(A.page, id => { const s = bandieten.find(o => o.mpId === id); return s && finVel(finSoort(s)); }, id, 8000); await tik();
        const u = await tot(H.page, () => finA, null, 4000) && await H.page.evaluate(p => { const s = __stil.o, hp = s.hp; vsTref('bandieten', s, { s: 3, kt: 1, kn: 0, dr: true }); hitBandiet(s); const o = { heel: mpcLeeft(s) && s.hp === hp }; pvpGastWeg(p, 'proef'); return o; }, slot);
        meld(u && u.heel, n + 'tijdens de film raakt niemand anders de bandiet'); meld(await tot(H.page, () => !finA && !finR && !mpcLeeft(__stil.o), null, 12000), n + 'viel weg: de film loopt bij de host af en de bandiet is dood');
      }
    }
    if (doe('flex')){                               // de fakkel uit, de flex en het aansteken, bij de anderen (vaVuur, vaFlex)
      await sta(); await A.page.evaluate(() => vaReset()); await wacht(500);
      for (const r of rest) meld(await tot(r.page, p => { const g = pvp.anders[p].g, V = g && vaVan(g.im); return !!V && V.zwaar.includes('u') && +g.vv[0] === 0; }, slot, 5000), n + r.wie + ' ziet zijn fakkel uit');
      for (const r of rest) await r.page.evaluate(p => { window.__fx = { f: new Set(), plof: 0, aan: 0 }; clearInterval(window.__fxT); window.__fxT = setInterval(() => { const g = pvp.anders[p].g, V = g && vaVan(g.im); if (V && V.set === 'flex'){ __fx.f.add(V.f); if (+g.vv[0] > 0.3) __fx.aan++; } __fx.plof = Math.max(__fx.plof, vlPloffen.length); }, 16); }, slot);
      await A.page.evaluate(() => { vaKalmT = 9; vaFlexStart(); });
      for (const r of rest){
        meld(await tot(r.page, () => __fx.aan > 2 && __fx.plof > 0, null, 15000), n + r.wie + ' ziet hem flexen en zijn fakkel aangaan (' + JSON.stringify(await r.page.evaluate(() => ({ beelden: __fx.f.size, plof: __fx.plof, aan: __fx.aan }))) + ')');
        if (shots) await r.page.screenshot({ path: path.join(shots, 'vuur_' + A.wie + '_flex_bij_' + r.wie + '.png') });
      }
    }
    if (doe('vuur')){
    // 1. het beeld
    await sta(); await wacht(400);
    for (const r of rest) meld(await tot(r.page, p => { const g = pvp.anders[p].g, V = g && vaVan(g.im); return !!V && va.doek.has(vaOutfitVan(p).id + '|' + V.set + V.f + (V.zwaar ? '|' + V.zwaar : '')) && Array.isArray(g.vv); }, slot, 6000), n + r.wie + ' ziet zijn eigen beelden in zijn outfit, met zijn vlam');
    // en zijn amulet (AMU): op zijn borst bij de anderen, en na het afdoen weer weg
    await A.page.evaluate(() => wardZet(Object.assign(wardNieuw('slang'), { b: 'fosfor', n: 7, w: true, aan: true })));
    for (const r of rest) meld(await tot(r.page, p => { const g = pvp.anders[p].g, V = g && vaVan(g.im), a = g && amuletVan(p, g); return !!V && !!a && !!amuletFrame(vaDoek(V.set, V.f, vaOutfitVan(p), V.zwaar), null, a) && AMU.doeken[p].cv.width > 1; }, slot, 15000), n + r.wie + ' ziet zijn amulet op zijn borst');
    if (shots){ await wacht(300); for (const r of rest) await r.page.screenshot({ path: path.join(shots, 'vuur_' + A.wie + '_amulet_bij_' + r.wie + '.png') }); }
    await A.page.evaluate(() => wardZet(null));
    for (const r of rest) meld(await tot(r.page, p => !amuletVan(p, pvp.anders[p].g), slot, 5000), n + r.wie + ' ziet het amulet niet meer als hij het afdoet');
    // 2. de tik en de klap
    await zet({ k: 'bandiet' }, 0.75, 9); await tik();
    meld(await tot(H.page, () => window.__stil.o.hp === 8.25, null, 3000), n + 'de tik doet 0,75 bij de host (' + (await st()).hp + ')');
    await wacht(350); await tik();
    meld(await tot(H.page, () => window.__stil.o.hp === 6.5, null, 3000), n + 'de klap doet 1,75 bij de host (' + (await st()).hp + ')');
    // 3. spuwen: schade bij de host, en de anderen zien de straal
    await sta(); await zet({ k: 'bandiet' }, 1.5, 9);
    for (const r of rest) await r.page.evaluate(p => { window.__spuw = 0; clearInterval(window.__spuwT); window.__spuwT = setInterval(() => { if (vfStralen.some(s => s.van === p && s.x !== undefined && s.lang > 100)) window.__spuw++; }, 16); }, slot);
    await toets('keydown', 'f'); await tot(A.page, () => vsLaad && vsLaad.vol, null, 4000); await toets('keyup', 'f');
    if (shots){ await wacht(330); for (const r of rest) await r.page.screenshot({ path: path.join(shots, 'vuur_' + A.wie + '_spuw_bij_' + r.wie + '.png') }); }
    meld(await tot(H.page, () => window.__stil.o.hp === 8, null, 4000), n + 'het kleine vuur doet 1 bij de host (' + (await st()).hp + ')');
    await wacht(700);
    for (const r of rest) meld(await tot(r.page, () => window.__spuw > 2 && vfStralen.length === 0, null, 3000), n + r.wie + ' ziet de straal, en hij dooft weer (' + await r.page.evaluate(() => window.__spuw) + ' beelden)');
    // 4. de terugsprong: verkoolde grond bij iedereen, de host laat branden, en een kill door het branden is van A
    await sta(); const id4 = await zet({ k: 'bandiet' }, 1.1, 1.2);
    const g0 = await A.page.evaluate(() => pvp.coop.goud);
    await A.page.evaluate(async () => {              // in de pagina: tussen twee berichten is de sprong al voorbij
      const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), t0 = performance.now();
      d('keydown', 'ArrowUp'); await raf(); d('keyup', 'ArrowUp');
      while (!(!onGround && jump && jump.phase === 'air') && performance.now() - t0 < 3000) await raf();
      d('keydown', 'f'); await raf(); d('keyup', 'f');
    });
    for (const r of R) meld(await tot(r.page, () => vsKool.length > 3 && vsKool.some(p => p.strook), null, 3000), n + r.wie + ' heeft de verkoolde grond');
    for (const r of R) meld(await r.page.evaluate(() => vsKool.every(p => p.duur === 6.5)), n + r.wie + ': die ligt er 6,5 s');
    if (shots){ await wacht(500); for (const r of rest) await r.page.screenshot({ path: path.join(shots, 'vuur_' + A.wie + '_grond_bij_' + r.wie + '.png') }); }
    meld(await tot(H.page, () => vsPlasTraagK(window.__stil.o) === VS.kool.traag, null, 1500), n + 'de host vertraagt wie erin staat');
    if (rest.length && rest[0] !== H || rest.length > 1) meld(await tot(rest[rest.length - 1].page, id => vsBrandt.some(b => b.o.mpId === id), id4, 2000), n + rest[rest.length - 1].wie + ' ziet hem branden');
    meld(await tot(H.page, () => !mpcLeeft(window.__stil.o), null, 6000) && (await st()).mkP === slot, n + 'hij sterft aan het branden, op zijn naam (slot ' + (await st()).mkP + ')');
    meld(await tot(A.page, g => pvp.coop.goud > g, g0, 3000), n + 'hij krijgt er goud voor');
    meld(await H.page.evaluate(p => vsKool.every(q => p === pvp.mij ? q.vuur.van === undefined : q.vuur.van === p), slot), n + 'de grond is van hem');
    }
    if (deel === 'trap'){                           // het vuur op de opstapjes van Ishmul: bij iedereen op dezelfde treden, en de host laat branden
      await leeg(); for (const r of R) await r.page.evaluate(x => { vsKool.length = vsBrandt.length = 0; world = x; ph = terrainH(x); facing = -1; invuln = 99; knock = 0; }, r === A ? -640 : -500); await wacht(800);
      await H.page.evaluate(() => { window.__trap = [-785, -865, -925].map(x => { const sp = { k: 'bandiet' }, o = [].concat(mpcMaak(sp, x, 1, terrainH(x)))[0]; mpcNaMaak(o, sp, null); o.hp = o.maxHp = 9; o.rust = 99; return { o, x }; }); setInterval(() => { for (const { o, x } of window.__trap){ o.x = x; o.knock = 0; } }, 16); });
      await wacht(400); await A.page.evaluate(() => { facing = -1; vsKoolZet(-1, ph, { duur: 6.5 }); });
      const zie = () => vsKool.map(p => [Math.round(p.x), Math.round(p.h)]).sort((a, b) => a[0] - b[0]).join(' ');
      const w = await A.page.evaluate(zie); for (const r of rest) meld(await tot(r.page, () => vsKool.length > 3, null, 5000) && await r.page.evaluate(zie) === w && await r.page.evaluate(() => vsKool.every(p => Math.abs(p.h - terrainH(p.x)) < 2)), n + r.wie + ' heeft hetzelfde vuur op dezelfde treden (' + w + ')');
      meld(new Set(w.split(' ').map(q => q.split(',')[1])).size === 4, n + 'over drie treden en de straat');
      meld(await tot(H.page, () => window.__trap.every(({ o }) => o.hp < 9), null, 8000), n + 'de host laat op elke trede branden (' + await H.page.evaluate(() => window.__trap.map(({ o }) => o.hp + ' op ' + Math.round(o.base))) + ')');
      if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'vuur_' + A.wie + '_trap_bij_' + r.wie + '.png') });
    }
    if (doe('kit')){
    // 5. de schouderstoot, gewoon en na de rol door vuur (dan brandt hij)
    for (const emp of [false, true]){
      await sta(); await zet({ k: 'zweepman' }, 0.8, 9);
      await H.page.evaluate(() => { window.__stil.vast = false; });
      await A.page.evaluate(emp => { if (emp) vsGloed = 2; keys['ArrowLeft'] = keys['ArrowDown'] = true; vsStootStart(); keys['ArrowLeft'] = keys['ArrowDown'] = false; }, emp);
      meld(await tot(H.page, () => window.__stil.o.stokStun > 1, null, 3000), n + 'de stoot stunt hem bij de host' + (emp ? ', na de rol' : ''));
      if (emp) meld(await tot(H.page, () => window.__stil.o.hp < 9, null, 4000), n + 'en hij brandt'); else meld((await st()).hp === 9, n + 'zonder schade');
      meld(await tot(H.page, () => !(window.__stil.o.stokStun > 0), null, 5000), n + 'de stun gaat voorbij');
    }
    // een elite: een gewone treffer van 1 bij de host, zonder verdoving
    await sta(); await zet({ k: 'nando' }, 0.6, 9);
    await A.page.evaluate(() => { keys['ArrowLeft'] = keys['ArrowDown'] = true; vsStootStart(); keys['ArrowLeft'] = keys['ArrowDown'] = false; });
    await tot(H.page, () => window.__stil.o.hp < 9, null, 3000); await wacht(600); const el = await st();
    meld(el.hp === 8 && !(el.stun > 0), n + 'de stoot doet een elite 1 schade, zonder stun (' + el.hp + ' van 9)');
    // 6. het schild en de kooi
    await sta(); await zet({ k: 'schildman' }, 0.8);
    const s0 = (await st()).schild; await tik(); await tot(H.page, s => window.__stil.o.schild < s, s0, 3000); const s1 = (await st()).schild;
    await wacht(400); await tik(); await tot(H.page, s => window.__stil.o.schild < s || !mpcLeeft(window.__stil.o), s1, 3000); await wacht(200); const s2 = await st();
    meld(s1 === s0 - 1 && (s2.schild <= s1 - 1 || !s2.leeft), n + 'de fakkel op het schild: ' + s0 + ', ' + s1 + ', ' + s2.schild);
    await sta(); await zet({ k: 'kooiman' }, 0.9);
    await H.page.evaluate(() => { const o = window.__stil.o; kooiSet(o, 'recovery'); o.acc = -99; }); await wacht(300); await tik();
    meld(await tot(H.page, () => window.__stil.o.kooiWeg, null, 3000), n + 'een klap in zijn herstel breekt de kooi');
    // de hete kooi (KOOI_HEET): zijn vuur laat hem bij de host los, iedereen ziet de losse kooi, en hij pakt hem weer op
    await sta(); await zet({ k: 'kooiman' }, 1.5, 9);
    await A.page.evaluate(() => { facing = -1; vsKoolZet(-1, ph, { van: 0.1, tot: 3.5, duur: VS.bash.vuur }); });
    meld(await tot(H.page, () => !!window.__stil.o.kooiLos && !window.__stil.o.kooiWeg, null, 6000), n + 'in zijn vuur laat de kooiman bij de host zijn hete kooi los');
    for (const r of R) if (r !== H) meld(await tot(r.page, () => kooimannen.some(o => o.kooiLos && o.heet > 0 && o._losKl && kooiRaakbaar(o)), null, 2000), n + r.wie + ' ziet de losse kooi');
    meld(await tot(H.page, () => !window.__stil.o.kooiLos && window.__stil.o.state === 'duw' && !window.__stil.o.kooiWeg, null, 9000), n + 'en pakt hem weer op');
    for (const r of R) if (r !== H) meld(await tot(r.page, () => kooimannen.some(o => !o.kooiLos && o.state === 'duw'), null, 2000), n + r.wie + ' ziet dat ook');
    // een projectiel verbrandt in zijn vuur, ook bij de host
    await sta();
    await A.page.evaluate(() => { window.__gifT = setInterval(() => { for (const p of venom){ p.h = 0.6 * CHAR_H; p.vx = p.vh = 0; p.age = 0; } }, 5); });   // ook bij hem stil: anders valt het tussen twee standen op de grond
    await H.page.evaluate(x => { venom.push({ x, h: 0.6 * CHAR_H, vx: 0, vh: 0, vy: 0, age: 0, trail: [], proef: 1 }); const p = venom[venom.length - 1]; window.__pijl = p; clearInterval(window.__pijlT); window.__pijlT = setInterval(() => { p.x = x; p.h = 0.6 * CHAR_H; p.vx = p.vh = p.vy = 0; p.age = 0; }, 16); return 1; }, X - 1.1 * await A.page.evaluate(() => islotA()));
    await tot(A.page, () => venom.length > 0, null, 3000); const zag = await A.page.evaluate(() => venom.length);
    await toets('keydown', 'f'); await tot(A.page, () => vsLaad && vsLaad.vol, null, 4000); await toets('keyup', 'f');
    meld(zag > 0 && await tot(H.page, () => !venom.includes(window.__pijl), null, 3000) && await tot(A.page, () => !venom.length, null, 1000), n + 'een projectiel verbrandt in zijn vuur, ook bij de host (zag er ' + zag + ')');
    await H.page.evaluate(() => clearInterval(window.__pijlT)); await A.page.evaluate(() => clearInterval(window.__gifT));
    }
    if (doe('winkel')){
    // 8. de upgrades van de stoot uit de winkel (reeks stoot), los en samen: bij de host het kluitje, de verdoving van 1,5 s, het vuur van 6,5 s en hooguit 4 man
    const K3 = ['stootsterk', 'stootbeide', 'stootvaart'];
    for (const [naam, koop] of [['niets', []], ['Strong shoulders', [0]], ['Both shoulders', [1]], ['Momentum', [2]], ['alle drie', [1, 2, 0]]]){
      await sta(); await A.page.evaluate(() => { vsKool.length = 0; });
      const prijs = await A.page.evaluate(([K3, L]) => { const C = pvp.coop; for (const k of K3) delete C.koop[k]; C.goud = 500; return L.map(i => { const g = C.goud; mpcWinkelKoop(MPC_WINKEL.find(q => q.k === K3[i])); return g - C.goud; }); }, [K3, koop]);
      const w = await A.page.evaluate(() => { vsKoolZet(-1, ph, { van: 1.6, tot: 3.8, duur: VS.bash.vuur }); return { x: playerX(), A: islotA() }; });
      meld(await tot(H.page, () => vsKool.length > 3 && vsKool.every(p => p.duur === 6.5), null, 3000), n + naam + ': zijn vuur ligt bij de host, 6,5 s');
      await H.page.evaluate(([x, A]) => { if (window.__stil) window.__stil.vast = false; const L = window.__rij = [0.8, 1, 1.2, 1.4, 1.6, 1.8].map(v => { const o = [].concat(mpcMaak({ k: 'bandiet' }, x - v * A, 1, 0))[0]; mpcNaMaak(o, { k: 'bandiet' }, null); o.x = x - v * A; o.base = 0; o.hp = o.maxHp = 40; o.rust = 99; o.x0 = o.x; o.piek = 0; return o; });
        clearInterval(window.__rijT); window.__rijT = setInterval(() => { for (const o of L){ o.piek = Math.max(o.piek, o.stokStun || 0); if (!o.piek) o.x = o.x0; } }, 8); }, [w.x, w.A]);
      await tot(A.page, () => bandieten.filter(mpcLeeft).length >= 6, null, 5000); await wacht(300);
      const g = await A.page.evaluate(async () => { const raf = () => new Promise(requestAnimationFrame), stoot = () => { keys['ArrowLeft'] = keys['ArrowDown'] = true; const kan = vsStootKlaar(); if (kan) vsStootStart(); keys['ArrowLeft'] = keys['ArrowDown'] = false; return kan; }; facing = -1; const een = stoot(); while (vsStoot) await raf(); const vaart = vsVaart > 0; return { een, vaart, klaar: vsStootKlaar(), n: vsStootN }; });
      await wacht(900);
      const h = await H.page.evaluate(A => { clearInterval(window.__rijT); const L = window.__rij, m = L.filter(o => o.piek > 0); return { piek: L.map(o => +o.piek.toFixed(2)), ver: L.map(o => +((o.x0 - o.x) / A).toFixed(2)), kluit: +((Math.max(...m.map(o => o.x)) - Math.min(...m.map(o => o.x))) / A).toFixed(2), vuur: m.map(o => vsKool.some(p => vsPlasOp(p, o)) || vsBrandt.some(b => b.o === o)) }; }, w.A);
      console.log('     ' + JSON.stringify({ naam, prijs, g, h })); const sterk = koop.includes(0);
      meld(JSON.stringify(prijs) === JSON.stringify([40, 50, 60].slice(0, koop.length)), n + naam + ': de prijs');
      meld(g.een && g.klaar === koop.includes(1) && g.vaart === koop.includes(2), n + naam + ': ' + (koop.includes(1) ? 'nog een stoot klaar' : 'een stoot') + ', ' + (koop.includes(2) ? 'wel' : 'geen') + ' Momentum');
      if (sterk) meld(h.piek.filter(p => p > 0).length === 4 && !h.piek[4] && !h.piek[5] && h.piek[0] > 1.3 && h.piek[0] <= 1.5 && h.kluit < 0.6 && h.vuur.every(Boolean), n + naam + ': bij de host precies 4 van de 6, op een kluitje in het vuur, 1,5 s verdoofd');
      else meld(h.piek[0] > 1.6 && h.ver[0] > h.ver[1] + 0.3 && h.piek.filter(p => p > 0).length === 4 && !h.piek[4] && !h.piek[5], n + naam + ': bij de host geen kluitje, en 4 van de 6');
    }
    // Heavy Iron Torch: de klap van 2,5 komt bij de host aan, en de anderen zien de ijzeren korf
    await sta(); await A.page.evaluate(() => { const C = pvp.coop; C.goud = 200; delete C.koop.zwarefakkel; mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'zwarefakkel')); });
    for (const r of rest) meld(await tot(r.page, p => { const g = pvp.anders[p] && pvp.anders[p].g, v = g && vaVan(g.im); return !!v && v.zwaar && vaDoek(v.set, v.f, vaOutfitVan(p), v.zwaar)._vaNaam.endsWith('|z'); }, slot, 5000), n + r.wie + ' ziet de zware fakkel van ' + A.wie);
    await zet({ k: 'bandiet' }, 0.75, 9); await tik(); meld(await tot(H.page, () => window.__stil.o.hp === 8, null, 3000), n + 'Heavy Iron Torch: de tik doet 1 bij de host (' + (await st()).hp + ')');
    await wacht(350); await tik(); meld(await tot(H.page, () => window.__stil.o.hp === 5.5, null, 3000), n + 'Heavy Iron Torch: de klap doet 2,5 bij de host (' + (await st()).hp + ')');
    await A.page.evaluate(() => { delete pvp.coop.koop.zwarefakkel; });
    // Ilúvatar torch: de witte fakkel bij de anderen, een kill bij de host telt bij wie hem maakte en bij niemand anders, en het echte leven komt over de lijn
    await sta(); await H.page.evaluate(() => { pvp.coop.fase = 'golf'; pvp.coop.rij = []; pvp.coop.spawnKlok = 1e9; });
    await A.page.evaluate(() => { const C = pvp.coop; C.goud = 200; mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'iluvatar')); ilv = null; lives = 1; ardhiZakken.iluvatar = [true]; });
    for (const r of rest) meld(await tot(r.page, p => { const g = pvp.anders[p] && pvp.anders[p].g, v = g && vaVan(g.im); return !!v && v.zwaar === 'w'; }, slot, 5000), n + r.wie + ' ziet de witte fakkel van ' + A.wie);
    const sterf = async () => { await H.page.evaluate(() => { const C = pvp.coop; C.fase = 'golf'; C.rij = [{ k: 'bandiet' }]; C.spawnKlok = 1e9; }); await sta(); await H.page.evaluate(([x, A]) => { const o = [].concat(mpcMaak({ k: 'bandiet' }, x - 9 * A, 1, 0))[0]; mpcNaMaak(o, { k: 'bandiet' }, null); o.hp = o.maxHp = 50; o.rust = 99; }, [X, 100]); await zet({ k: 'bandiet' }, 0.75, 0.5); await tik(); return tot(H.page, () => !mpcLeeft(window.__stil.o), null, 4000); };   // er staat er nog een in de rij, anders is de ronde om en gaat het naar de winkel; de eerste blijft leven, want zonder vijand staat de klok stil
    meld(await sterf() && await tot(A.page, () => ilv && ilv.st === 'los', null, 4000), n + 'zijn kill bij de host brengt hem het tijdelijke leven');
    for (const r of rest) meld(await r.page.evaluate(() => ilv === null), n + r.wie + ' krijgt niets');
    await H.page.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; });
    meld(await tot(A.page, () => pvp.coop.fase === 'wacht' && ilv === null, null, 6000), n + 'de ronde om: het tijdelijke leven is weg'); await H.page.evaluate(() => { pvp.coop.fase = 'golf'; pvp.coop.rij = []; pvp.coop.spawnKlok = 1e9; });
    await tot(A.page, () => pvp.coop.fase === 'golf', null, 6000); await A.page.evaluate(() => { ilv = { st: 'los', t: 0, n: 0, doel: 2, r: pvp.coop.ronde, op: 1 }; }); meld(await sterf() && await tot(A.page, () => ilv && ilv.n === 1, null, 4000), n + 'de volgende kill telt een keer');
    for (const r of rest) meld(await tot(r.page, p => pvp.anders[p].g && pvp.anders[p].g.l === 1, slot, 3000), n + r.wie + ' ziet nog 1 leven bij ' + A.wie);
    { const dood = await sterf(), ok = dood && await tot(A.page, () => ilv === null && lives === 2, null, 6000); meld(ok, n + 'verdiend: er is een leven bij' + (ok ? '' : ' (' + JSON.stringify({ dood, host: await st(), A: await A.page.evaluate(() => ({ ilv, lives, fase: pvp.coop.fase, dead, x: world, aan: ilvAan(), kills: tlog.potje && tlog.potje.kills, effect: tlog.potje && tlog.potje.effect })) }) + ')')); }
    for (const r of rest) meld(await tot(r.page, p => pvp.anders[p].g && pvp.anders[p].g.l === 2 && !(pvp.anders[p].g.lm > 3), slot, 3000), n + r.wie + ' ziet 2 levens bij ' + A.wie + ', van 3');
    await A.page.evaluate(() => { ilv = { st: 'los', t: 0, n: 0, doel: 5, r: pvp.coop.ronde, op: 1 }; godMode = false; invuln = 0; hurtPlayer(true, 0.5); godMode = true; }); meld(await A.page.evaluate(() => ilv === null && lives === 2), n + 'een treffer eet het paarse leven, de echte blijven');
    await H.page.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; }); await A.page.evaluate(() => { delete pvp.coop.koop.iluvatar; ilvReset(); lives = 3; });
    // de Impundulu Seed voor een teamgenoot: kopen, G, en iedereen ziet hem in vuur en goud; dan valt hij zelf
    const B = rest[0], bs = await B.page.evaluate(() => pvp.mij); await sta();
    const pz = await A.page.evaluate(() => { const C = pvp.coop; C.goud = 200; delete C.koop.phoenix; zhCarry = 0; const g = C.goud; mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'phoenix')); return [g - C.goud, zhCarry]; });
    meld(pz[0] === 35 && pz[1] === 1, n + 'Impundulu Seed voor 35 goud'); meld(await tot(B.page, () => /zaad_icoon/.test(document.getElementById('mptk').innerHTML) && !/hart_icoon/.test(document.getElementById('mptk').innerHTML), null, 5000), n + B.wie + ' ziet het zaad op zijn kaartje');
    await B.page.evaluate(() => { window.__op = false; clearInterval(window.__opT); window.__opT = setInterval(() => { if (!dead && lives === 1 && zhOntwaakT > 0 && invuln > 2) window.__op = true; }, 8); godMode = false; invuln = 0; lives = 1; hurtPlayer(true); }); await tot(A.page, p => pvp.anders[p].g && pvp.anders[p].g.d, bs, 6000);
    // eerst planten, dan weglopen en wekken: hij staat op bij het zaad
    await A.page.evaluate(() => { cv.focus(); }); await toets('keydown', 'g'); await toets('keyup', 'g');
    meld(await tot(A.page, () => !!zhPlant && zhCarry === 1 && zhNeerT <= 0 && !zhLijst.length, null, 3000), n + 'G plant het zaad, er gaat nog niets af');
    for (const r of rest) meld(await tot(r.page, p => Array.isArray(pvp.anders[p].g && pvp.anders[p].g.zp), slot, 3000), n + r.wie + ' ziet het geplante zaad liggen');
    const zx = await A.page.evaluate(() => { const x = zhPlant.x; world += 260; return x; });
    if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'phoenix_geplant_' + A.wie + '_bij_' + r.wie + '.png') });
    await toets('keydown', 'g'); await toets('keyup', 'g');
    for (const r of R) meld(await tot(r.page, x => zhLijst.length === 1 && zhLijst[0].vuur === true && zhLijst[0].x === x && !!zhLijst[0].van, zx, 3000), n + r.wie + ' ziet het zaad kloppen waar het geplant is');
    if (shots) for (const r of R){ await tot(r.page, () => zhLijst[0] && zhLijst[0].t > zhUitT() + 0.4, null, 9000); await r.page.screenshot({ path: path.join(shots, 'phoenix_' + A.wie + '_bij_' + r.wie + '.png') }); }
    meld(await tot(B.page, () => window.__op, null, 9000) && await B.page.evaluate(x => Math.abs(world - x) < 80, zx), n + B.wie + ' komt eruit bij het zaad, onkwetsbaar'); await B.page.evaluate(() => { godMode = true; });
    for (const r of R) await tot(r.page, () => !zhLijst.length && zhOntwaakT <= 0, null, 15000);
    await A.page.evaluate(() => { mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'phoenix')); window.__zh = zhCarry; zhPlant = { x: Math.round(world), h: Math.round(ph) }; godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
    for (const r of R) meld(await tot(r.page, () => zhLijst.length === 1 && zhLijst[0].vuur === true, null, 8000), n + r.wie + ' ziet zijn eigen zaad kloppen als hij zelf valt');
    meld(await tot(A.page, () => !dead && lives === 1 && invuln > 1 && zhCarry === 0, null, 9000), n + 'en hij staat zelf weer op'); await A.page.evaluate(() => { godMode = true; });
    for (const r of R) await tot(r.page, () => !zhLijst.length && zhOntwaakT <= 0, null, 15000);
    if (!wie.includes(B.wie)){                         // een teamgenoot zonder fakkel: zijn hart blijft zilver, ook bij Torch
      await B.page.evaluate(() => { const x = Math.round(world), h = Math.round(ph); zhStart(x, h, pvp.mij, true); pvpZend({ t: 'zh', voor: pvp.mij, x, h, zelf: 1 }); });
      for (const r of R) meld(await tot(r.page, () => zhLijst.length === 1 && !zhLijst[0].vuur, null, 4000), n + r.wie + ' ziet het hart van ' + B.wie + ' gewoon in zilver');
      for (const r of R) await tot(r.page, () => !zhLijst.length && zhOntwaakT <= 0, null, 15000);
    }
    }
    if (doe('kalebas')){
    // de kalebas (KAL): de anderen zien welke hij heeft, en de fonteintjes van zijn Dew Gourd; drinken kan alleen wie hem zelf heeft
    const fase = (f, r) => H.page.evaluate(([f, r]) => { const C = pvp.coop; C.fase = f; C.ronde = r; C.rij = [{ k: 'bandiet' }]; C.klok = C.spawnKlok = 1e9; }, [f, r]);
    await sta(); await fase('wacht', 2); for (const r of R) await tot(r.page, () => pvp.coop.fase === 'wacht' && pvp.coop.ronde === 2, null, 8000);
    await A.page.evaluate(() => { const C = pvp.coop; C.goud = 500; kal.n = 0; for (const k of ['kalgroot', 'kalpunt']) mpcWinkelKoop(MPC_WINKEL.find(q => q.k === k)); kal.n = 1; });
    await wacht(1500); for (const r of R) meld(await r.page.evaluate(() => kalBron.length === 0), n + r.wie + ': zonder Dew Gourd geen fonteintjes');
    const zijn = await A.page.evaluate(async () => { mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'dauw')); vsLading = 0; const t = performance.now(); while (!(kalEigen.length && kalBron.every(o => o.rijs === 1)) && performance.now() - t < 5000) await new Promise(requestAnimationFrame); return kalBron.map(o => o.x).sort().join(); });
    meld(zijn.length > 0, n + 'met de Dew Gourd komen er fonteintjes op (' + zijn + ')');
    for (const r of rest) meld(await tot(r.page, z => kalBron.map(o => o.x).sort().join() === z && kalBron.every(o => o.rijs === 1), zijn, 5000), n + r.wie + ' ziet dezelfde fonteintjes');
    for (const r of rest) meld(await r.page.evaluate(() => { world = kalBron[0].x + 60; return !kalWaterMag() && !kalWaterBij() && !kalKoop('dauw'); }), n + r.wie + ' kan er zelf niet drinken');
    if (shots){ await A.page.evaluate(() => { world = kalBron[0].x + 130; facing = -1; }); await wacht(900); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'kalebas_bron_van_' + A.wie + '_bij_' + r.wie + '.png') }); }
    await A.page.evaluate(() => { world = kalBron[0].x + 400; kal.n = 5; vsLading = 0; cv.focus(); });   // vol genoeg: de fonteintjes zakken weg, en C is een gewone slok
    for (const r of R) meld(await tot(r.page, () => !kalBron.length, null, 5000), n + r.wie + ': heeft hij genoeg, dan zakken ze weg');
    await toets('keydown', 'c');
    for (const r of rest) meld(await tot(r.page, p => { const g = pvp.anders[p].g, v = g && vaVan(g.im); return !!v && !!v.e.k && v.zwaar === '3'; }, slot, 4000), n + r.wie + ' ziet hem uit de blauwe kalebas drinken');
    if (shots) for (const r of rest) await r.page.screenshot({ path: path.join(shots, 'kalebas_slok_van_' + A.wie + '_bij_' + r.wie + '.png') });
    await toets('keyup', 'c'); await wacht(1200); await A.page.evaluate(() => { kal.n = 1; }); for (const r of R) meld(await tot(r.page, () => kalBron.length > 0, null, 5000), n + r.wie + ': met een bijna lege kalebas weer wel');
    await fase('golf', 3); for (const r of R) meld(await tot(r.page, () => !kalBron.length, null, 8000), n + r.wie + ': als de ronde begint zijn ze weg');
    await fase('wacht', 3); await A.page.evaluate(() => { for (const k of ['kalgroot', 'kalpunt', 'dauw']) delete pvp.coop.koop[k]; kalReset(); });
    }
    if (doe('soorten')){
    // 7. elke soort gaat dood aan de fakkel, op zijn naam
    const dood = [];
    for (const k of ['slang', 'scorp', 'hyena', 'bandiet', 'chaser', 'schildman', 'kruisboog', 'zweepman', 'kooiman']){
      await sta(); await zet({ k }, 0.7);
      const t0 = Date.now(); let l = true;
      while (l && Date.now() - t0 < 25000){ await H.page.evaluate(() => { const o = window.__stil.o; if (o.kooiWeg != null && !o.kooiWeg && o.state !== 'recovery'){ kooiSet(o, 'recovery'); o.acc = -99; } }); await A.page.evaluate(x => { world = x; facing = -1; }, X); await tik(); await wacht(250); l = (await st()).leeft; }
      const s = await st(); dood.push(k + (s.leeft ? ' LEEFT ' + s.hp + ' ' + s.state + ' ' + JSON.stringify(await A.page.evaluate(() => ({ w: Math.round(playerX()), ph, facing, h: hyenas.map(h => [Math.round(h.x), h.state, h.base, h.hp]) }))) : s.mkP === slot ? '' : ' van ' + s.mkP));
    }
    meld(dood.every(d => !/ /.test(d)), n + 'elke soort gaat dood aan de fakkel, op zijn naam (' + dood.join(', ') + ')');
    }
    if (doe('vuur')){
    // 9. dood en weer op: de anderen zien zijn eigen val
    await A.page.evaluate(() => { godMode = false; invuln = 0; amirSterf(); });
    for (const r of rest) meld(await tot(r.page, p => { const g = pvp.anders[p].g; return typeof g.im === 'string' && g.im.startsWith('vuur|neer|') && neerIs(g.im) && !!vaVan(g.im); }, slot, 5000), n + r.wie + ' ziet zijn val');
    if (shots){ await wacht(1200); for (const r of rest) await r.page.screenshot({ path: path.join(shots, 'vuur_' + A.wie + '_neer_bij_' + r.wie + '.png') }); }
    await A.page.evaluate(() => { mpcOpstaan(world, 0); godMode = true; });
    for (const r of rest) meld(await tot(r.page, p => { const g = pvp.anders[p].g; return !g.d && !!vaVan(g.im); }, slot, 5000), n + r.wie + ' ziet hem weer staan');
    }
  }
  for (const r of R) meld(![...r.fouten].some(f => !/50[34]|ERR_|google/.test(f)), r.wie + ': geen fouten ' + [...r.fouten].filter(f => !/50[34]|ERR_|google/.test(f)).slice(0, 4).join(' | '));
  for (const r of R) console.log('     ' + r.wie + ' ' + await r.page.evaluate(() => JSON.stringify({ doeken: va && va.doek.size, perOutfit: va && [...va.doek.keys()].reduce((o, k) => (o[k.split('|')[0]] = (o[k.split('|')[0]] || 0) + 1, o), {}), heap: performance.memory && Math.round(performance.memory.usedJSHeapSize / 1e6) })));
}
async function shoveProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; MPC_LEIBAND.max = 1e9; shoveLaad(); });
  meld(await tot(H.page, () => bandieten.some(b => mpcLeeft(b) && b.mpId != null), null, 60000), 'er loopt een bandiet bij de host');
  for (const r of R) meld(await tot(r.page, () => shoveKlaar() && running && !laadWacht, null, 30000), r.wie + ': de shove-frames zijn binnen');
  // de duw laadt al bij het begin van het level; de skin van die frames komt met de voorlader, en die is dan nog bezig
  for (const r of R) meld(await tot(r.page, () => shoveBank.filter(i => mkSkinVan(i, 'mkuki')).length === shoveBank.length, null, 60000), r.wie + ': de skin van de shove-frames is binnen');
  const duw = async (wie, A, B) => {                   // A duwt, B kijkt; de bandiet staat 110 sprite-eenheden voor A
    const id = await H.page.evaluate(() => { const b = bandieten.find(b => mpcLeeft(b) && b.mpId != null); return b ? b.mpId : null; });
    for (const r of R) await r.page.evaluate(() => { world = -900; ph = 0; facing = 1; });
    await H.page.evaluate(id => { for (let i = bandieten.length - 1; i >= 0; i--) if (bandieten[i].mpId !== id) bandieten.splice(i, 1); }, id);   // alleen deze bandiet: een tweede in de strook maakt er terecht een steek van
    await H.page.evaluate(id => { const b = bandieten.find(b => b.mpId === id); b.x = -2000; b.base = 0; b.knock = 0; b.rust = 3; b.traag = 0; }, id);
    await A.page.evaluate(() => { world = -2000 + 110 * nowScale(); ph = 0; facing = -1; shoveKoel = 0; atkCooldown = 0; hurt = 0; invuln = 3; });
    await wacht(900);                                  // de bandiet en A staan bij iedereen op hun plek
    if (A === H) await H.page.evaluate(id => { for (let i = bandieten.length - 1; i >= 0; i--) if (bandieten[i].mpId !== id) bandieten.splice(i, 1); const b = bandieten.find(b => b.mpId === id); b.x = -2000; b.knock = 0; b.rust = 3; }, id);   // de host denkt zelf: hij mag intussen niet weglopen
    const voor = await H.page.evaluate(id => bandieten.find(b => b.mpId === id).x, id);
    const gzVoor = await G.page.evaluate(id => { const b = bandieten.find(b => b.mpId === id); return b ? b.x : null; }, id);
    const doel = await A.page.evaluate(() => { const d = shoveDoel(); return d ? d.soort : null; });
    meld(doel === 'bandiet', wie + ': shoveDoel kiest de bandiet (' + doel + ')');
    if (doel !== 'bandiet') console.log('  waarom:', await A.page.evaluate(() => JSON.stringify({ koel: shoveKoel, shoveA: !!shoveA, spear, onGround, jump, fell, x: Math.round(world), ph,
      vij: shoveVijanden().filter(v => sbLeeft(v.s)).map(v => v.soort + '@' + Math.round((v.s.x - world) * facing / nowScale()) + ' h' + Math.round(v.s.base || 0) + (v.s.air > 0 ? ' lucht' : '')) })));
    await B.page.evaluate(() => { window.__klap = 0; if (!window.__klapO){ window.__klapO = shoveKlap; shoveKlap = function(){ window.__klap++; return window.__klapO.apply(this, arguments); }; } });
    // een bandiet die net mis sloeg of wankelt staat open: dan wordt het terecht een Full Circle (gaat voor de duw)
    await A.page.evaluate(() => { for (const b of bandieten) b.fcOpenTot = 0; fcOppKlok = bavKlok; cv.focus(); startAttack(); });
    const loopt = await A.page.evaluate(() => !!shoveA);
    meld(loopt, wie + ': de shove loopt bij hem zelf');
    if (!loopt) console.log('  waarom:', await A.page.evaluate(() => JSON.stringify({ atkFrame, atkCombo, comboTel, hurt, snk: bandieten.map(b => !!b.snk || !!b.sneakVast), stofA: !!stofA, swRecover, atkCooldown,
      vij: bandieten.map(b => Math.round((b.x - world) * facing / nowScale()) + ' ' + b.state + ' rust ' + (b.rust || 0).toFixed(1) + ' face ' + b.face) })));
    const B_slot = await A.page.evaluate(() => pvp.mij);
    meld(await tot(B.page, p => { const g = pvpAnderNu(p); return g && typeof g.im === 'string' && g.im.includes('aanval/shove/'); }, B_slot, 1500),
      B.wie + ' ziet de shove-frames van ' + wie + ' (' + await B.page.evaluate(p => { const g = pvpAnderNu(p); return g && g.im; }, B_slot) + ')');
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await wacht(150); await B.page.screenshot({ path: path.join(shots, 'shove_' + wie + '_gezien_door_' + B.wie + '.png') }); }
    const mk = await B.page.evaluate(p => { const g = pvpAnderNu(p), im = g && pvpBeeld(g.im); return !!(im && mkSkinVan(im, 'mkuki')); }, B_slot);
    meld(mk, B.wie + ': het frame heeft een Mkuki-skin (de losse speer uit los.json)');
    await wacht(1200);
    const na = await H.page.evaluate(id => bandieten.find(b => b.mpId === id).x, id);
    meld(await B.page.evaluate(() => window.__klap > 0), B.wie + ' hoort en ziet de duw van ' + wie + ' (geluid en stofwolkjes, shvK)');
    meld(voor - na > 60, 'de host duwt de bandiet terug: ' + Math.round(voor) + ' naar ' + Math.round(na) + ' (' + Math.round(voor - na) + ' px)');
    const gzNa = await G.page.evaluate(id => { const b = bandieten.find(b => b.mpId === id); return b ? b.x : null; }, id);
    meld(gzVoor != null && gzVoor - gzNa > 60, 'de gast ziet hem terug schuiven: ' + Math.round(gzVoor) + ' naar ' + Math.round(gzNa));
    const af = await A.page.evaluate(id => { const b = bandieten.find(b => b.mpId === id); return Math.round((world - b.x) / nowScale()); }, id);
    meld(af > 200 && af < 360, wie + ': de bandiet staat daarna op steekafstand (' + af + ' sprite-eenheden, de steek raakt van 206 tot 333)');
  };
  await duw('gast', G, H);
  await wacht(2500);
  await duw('host', H, G);
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --kooiman: de standaard-kooiman (KOOI_BANG, kooiRolTegen) met een gast
async function kooiProef(R){
  const [H, G] = R;
  await tot(H.page, () => pvp.coop && pvp.coop.ronde >= 1, null, 60000);
  for (const r of R) await r.page.evaluate(() => { MPC.reviveNa = 999; MPC_LEIBAND.max = 1e9; kooiLaad(); kooiBangLaad(); });
  await H.page.evaluate(() => { godMode = true; speerBlauw = false; });
  const leeg = () => H.page.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; });
  // een verse kooiman bij de host op -2000; de host ver weg, zodat hij op de gast afkomt
  const zet = async st => {
    await leeg();
    await H.page.evaluate(st => { pvp.coop.rij.length = 0; pvp.coop.spawnKlok = 1e9; const k = mpcMaak({ k: 'kooiman' }, -1500, 1, 0); k.mpSoort = 'kooiman'; if (st) kooiSet(k, st); world = 300; window.__kooiT = k; }, st);
    await tot(H.page, () => window.__kooiT.mpId != null, null, 3000);
    const id = await H.page.evaluate(() => window.__kooiT.mpId);
    await G.page.evaluate(() => { world = -1500 + 560; ph = 0; facing = -1; lives = 3; invuln = 0; godMode = false; hurt = 0; });
    meld(await tot(G.page, id => kooimannen.some(k => k.mpId === id && k.kapot), id, 5000), 'de gast ziet de kooiman (kapot: zijn kooi kan breken)');
    if (args.includes('--debug')) console.log('  host:', await H.page.evaluate(() => JSON.stringify({ w: Math.round(world), links: Math.round(endWall()), rechts: Math.round(cliffAt().wall), k: kooimannen.map(k => [k.mpId, Math.round(k.x), k.state, k.kapot]) })), 'gast:', await G.page.evaluate(() => JSON.stringify({ w: Math.round(world), k: kooimannen.map(k => [k.mpId, Math.round(k.x), k.state, k.kapot]) })));
    return id;
  };
  // 0. een verse kooiman (kooiVersStap): hij raapt zijn kooi op, en de gast rolt zo door hem heen. De wachttijd ruim, voor een trage machine
  await leeg();
  await H.page.evaluate(() => { window.__rustO = MPC.spawnRustElite.kooiman; MPC.spawnRustElite.kooiman = 8; pvp.coop.rij.length = 0; pvp.coop.spawnKlok = 1e9;
    const sp = { k: 'kooiman' }; world = 300; mpcNaMaak(mpcMaak(sp, -1500, 1, 0), sp, null); });
  await G.page.evaluate(() => { world = -1500 + 350; ph = 0; facing = -1; lives = 3; invuln = 0; godMode = false; hurt = 0; });
  meld(await tot(G.page, () => kooimannen.some(k => k.vers && k.state === 'recovery' && !kooiOpen(k)), null, 5000), 'de gast ziet een verse kooiman die zijn kooi opraapt');
  await G.page.evaluate(() => { window.__l0 = lives; cv.focus(); keys['ArrowLeft'] = true; rolStart(); });
  const erdoor = await tot(G.page, () => world < kooimannen[0].x - 60, null, 4000), nogVers = await G.page.evaluate(() => { keys['ArrowLeft'] = false; return !!kooimannen[0].vers && lives === window.__l0; });
  meld(erdoor && nogVers, 'de gast gaat rollend door hem heen, zonder schade');
  await H.page.evaluate(() => { MPC.spawnRustElite.kooiman = window.__rustO; });
  // 1. de rol van de gast
  let id = await zet();
  meld(await tot(H.page, id => { const k = kooimannen.find(k => k.mpId === id); return k && k.state === 'duw'; }, id, 5000), 'de kooiman duwt zijn kooi');
  // een meter in het venster van de gast: hoe dichtbij hij kwam, wanneer de rol stopte, de levens, en waar hij daarna stond
  await G.page.evaluate(id => {
    const M = window.__rolM = { min: 1e9, stopT: null, l0: lives, raakT: null, naRaak: 0, sprong: false, vorigF: -1, t0: performance.now() };
    cv.focus(); keys['ArrowLeft'] = true; rolStart(); keys['ArrowLeft'] = false;
    M.tik = setInterval(() => {
      const k = kooimannen.find(k => k.mpId === id); if (!k) return;
      const gap = Math.abs(world - k.x);
      if (rol){ M.min = Math.min(M.min, gap); M.rolT = rol.t; M.duur = rolDuur(); } else if (M.stopT == null){ M.stopT = performance.now() - M.t0; M.stopGap = gap; }
      if (k.state === 'smash'){ if (k.frame < M.vorigF - 3) M.sprong = true; M.vorigF = k.frame; }
      if (lives < M.l0 && M.raakT == null){ M.raakT = performance.now() - M.t0; M.raakGap = gap; }
      if (M.raakT != null) M.naRaak = Math.max(M.naRaak, gap);
    }, 16);
  }, id);
  meld(await tot(H.page, id => { const k = kooimannen.find(k => k.mpId === id); return k && k.state === 'smash' && k.snel && k.rolRaak; }, id, 2000), 'de host zet de snelle slag in');
  await wacht(3000);
  const M = await G.page.evaluate(() => { clearInterval(window.__rolM.tik); return window.__rolM; });
  if (args.includes('--debug')) console.log('  meter:', JSON.stringify(M));
  meld(M.rolT < M.duur - 0.08, 'de rol van de gast stopt tegen de kooi (na ' + M.rolT.toFixed(2) + ' s van de ' + M.duur.toFixed(2) + ')');
  meld(M.min > 120, 'de gast rolt niet door hem heen (het dichtst ' + Math.round(M.min) + ' px)');
  meld(M.raakT != null, 'de klap raakt de gast (na ' + Math.round(M.raakT) + ' ms)');
  meld(M.naRaak > M.raakGap + 150, 'de gast is teruggezet (' + Math.round(M.raakGap) + ' naar ' + Math.round(M.naRaak) + ' px)');
  meld(!M.sprong, 'de slag springt bij de gast niet terug naar het begin');
  // 2. een treffer in zijn herstel: met de Shield Piercer van de gast gedeukt, zonder heel (de host heeft geen schildbreker)
  for (const pierc of [true, false]){
    id = await zet('recovery');
    await H.page.evaluate(id => { const k = kooimannen.find(k => k.mpId === id); k.acc = -99; }, id);   // hij blijft in zijn herstel
    await G.page.evaluate(([id, pierc]) => { speerBlauw = pierc ? 'piercer' : false; godMode = true; const k = kooimannen.find(k => k.mpId === id); k.mpGemeld = 0; hitKooiman(k); }, [id, pierc]);
    meld(await tot(H.page, id => { const k = kooimannen.find(k => k.mpId === id); return k && k.kooiWeg; }, id, 3000), (pierc ? 'met' : 'zonder') + ' Shield Piercer: de treffer van de gast breekt de kooi bij de host');
    const heel = await H.page.evaluate(id => { const k = kooimannen.find(k => k.mpId === id); return k && k.kooiWrak && k.kooiWrak.heel; }, id);
    meld(heel === !pierc, '  de kooi valt ' + (pierc ? 'gedeukt (de schildbreker van de gast)' : 'heel') + ' (heel: ' + heel + ')');
    meld(await tot(G.page, () => kooiWrakken.length > 0, null, 3000), '  de gast ziet het wrak vallen');
    meld(await tot(G.page, id => { const k = kooimannen.find(k => k.mpId === id); return k && k.state === 'vterug'; }, id, 3000), '  de gast ziet hem achteruit lopen (vterug)');
    meld(await tot(G.page, () => kooiWrakken.length === 0, null, 12000), '  het wrak vervaagt bij de gast');
  }
  // 3. de Shield Piercer van de gast op de kooi terwijl hij duwt (gedekt): via kooiBreek naar de host
  id = await zet();
  await G.page.evaluate(id => { godMode = true; speerBlauw = 'piercer'; const k = kooimannen.find(k => k.mpId === id); k.mpGemeld = 0; kooiBreek(k); }, id);
  meld(await tot(H.page, id => { const k = kooimannen.find(k => k.mpId === id); return k && k.kooiWeg && k.kooiWrak && !k.kooiWrak.heel; }, id, 3000), 'de Shield Piercer van de gast op de kooi breekt hem bij de host, ook gedekt');
  // 4. de gewone speer van de gast op de gedekte kooi (KOOI_DEUK): de host telt, bij de derde treffer breekt hij
  id = await zet();
  for (let i = 1; i <= 3; i++){
    await G.page.evaluate(id => { godMode = true; speerBlauw = false; kooiDeuk(kooimannen.find(k => k.mpId === id)); }, id);
    meld(await tot(H.page, ([id, i]) => { const k = kooimannen.find(k => k.mpId === id); return k && k.deuk === i && !!k.kooiWeg === (i === 3); }, [id, i], 3000), 'de speer van de gast op de kooi, treffer ' + i + (i === 3 ? ': de kooi breekt bij de host' : ': de kooi houdt nog'));
    if (i < 3) meld(await tot(G.page, ([id, i]) => { const k = kooimannen.find(k => k.mpId === id); return k && kooiBalkVol(k) === 3 - i; }, [id, i], 3000), '  en de gast ziet dat aan de kooibalk');
  }
  meld(await tot(G.page, id => { const k = kooimannen.find(k => k.mpId === id); return k && k.kooiWeg; }, id, 3000), '  de gast ziet hem zonder kooi');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].filter(f => !/50[34]|ERR_TUNNEL/.test(f)).join(' | ') || 'geen fouten (alleen netwerk)' : 'geen fouten');
}
// --reinier: de speer in het lijf van Reinier in Co-op (reiSpeerVast met van, reiVast, reiTrek, reiUit). De gast gooit in
// zijn rug: de speer zit erin en is van de gast, de host kan hem er niet uit trekken, de gast wel (E), en hij landt in zijn
// hand. Dan nog een keer, en Reinier sterft: de speer valt bij de gast op de grond. Plus: een verse Reinier loopt (nader).
// node tools/mptest.js --reinier --spelers 2 --kaart ishmul --soorten reinier,slang
async function reiProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  const vers = await H.page.evaluate(() => { for (const l of [snakes, scorps, fosforSlangen]) l.length = 0; mpcSpawn({ k: 'reinier', hard: false });
    const s = reinieren[reinieren.length - 1]; return s ? s.st + (s.nader ? ' nader' : '') + ' n=' + reinieren.length + ' gap=' + Math.round(Math.abs(world - s.x)) : 'geen'; });
  meld(/^loop nader/.test(vers), 'een verse Reinier loopt op je af (' + vers + ')');
  const id = await H.page.evaluate(() => reinieren[reinieren.length - 1].mpId);
  meld(await tot(G.page, id => reinieren.some(s => s.mpId === id), id, 5000), 'de gast heeft Reinier in zijn lijst');
  await H.page.evaluate(id => { for (let i = reinieren.length - 1; i >= 0; i--) if (reinieren[i].mpId !== id) reinieren.splice(i, 1);
    const s = reinieren.find(s => s.mpId === id); Object.assign(s, { x: -2000, base: 0, face: 1, vrij: true, st: 'klaar', t: 0, nader: false }); }, id);
  await H.page.evaluate(() => { world = -3200; ph = 0; });   // de host ver weg, zodat hij niet zijn doel is
  await G.page.evaluate(() => { world = -2120; ph = 0; facing = 1; spear = false; spearFound = false; rugSperen.length = 0; });
  await wacht(900);
  await G.page.evaluate(id => { const s = reinieren.find(s => s.mpId === id); hitReinier(s, 'worp', false); }, id);
  meld(await tot(H.page, id => { const s = reinieren.find(s => s.mpId === id); return s && s.speerIn && s.speerIn.van > 0 && s.speerIn.achter; }, id, 3000), 'bij de host zit de speer van de gast in zijn rug');
  meld(await tot(G.page, id => reiMijn.has(id), id, 3000), 'de gast weet dat zijn speer erin zit (reiVast)');
  meld(await tot(G.page, id => { const s = reinieren.find(s => s.mpId === id); return s && s.speerIn; }, id, 3000), 'de gast ziet de speer in hem');
  // iedereen ziet hem (getekend door reiSpeerTeken), ook wie er niets mee kan: de host en een tweede gast
  for (const r of R){
    await r.page.evaluate(() => { window.__reiSp = 0; if (!window.__reiSpO){ window.__reiSpO = reiSpeerTeken; reiSpeerTeken = function(){ window.__reiSp++; return window.__reiSpO.apply(this, arguments); }; } });
    if (r !== G) await r.page.evaluate(x => { world = x - 300; ph = 0; }, -2000);   // in beeld
  }
  for (const r of R) meld(await tot(r.page, () => window.__reiSp > 0, null, 3000), r.wie + ' tekent de speer van de gast in Reinier');
  const hp1 = await H.page.evaluate(id => reinieren.find(s => s.mpId === id).hp, id);
  await wacht(4000);                                  // de woede (raz) is voorbij
  // razend draaide hij zich om naar de gast (zoals solo): ga weer achter hem staan, de host ook, maar het is niet zijn speer
  const achter = await H.page.evaluate(id => { const s = reinieren.find(s => s.mpId === id); return Math.round(s.x - s.face * 100); }, id);
  await H.page.evaluate(x => { world = x + 20; }, achter);
  await G.page.evaluate(x => { world = x; }, achter);
  await wacht(600);
  meld(await H.page.evaluate(id => !reiTrekKan(reinieren.find(s => s.mpId === id)), id), 'de host kan de speer van de gast er niet uit trekken');
  meld(await G.page.evaluate(id => reiTrekKan(reinieren.find(s => s.mpId === id)), id), 'de gast kan hem eruit trekken (E)');
  await G.page.evaluate(() => reiSpeerTrek());
  meld(await tot(G.page, () => spearFound && spear && !reiMijn.size, null, 3000), 'de speer is terug in de hand van de gast (reiUit)');
  meld(await tot(H.page, ([id, hp]) => { const s = reinieren.find(s => s.mpId === id); return s && !s.speerIn && s.hp <= hp - 2; }, [id, hp1], 3000), 'bij de host is de speer eruit en kost het hem twee levens');
  await H.page.evaluate(() => { world = -3200; });
  await wacht(2500);
  const los0 = await G.page.evaluate(() => losseSperen.length);
  await G.page.evaluate(id => { spear = false; spearFound = false; const s = reinieren.find(s => s.mpId === id); hitReinier(s, 'worp', false); }, id);
  meld(await tot(H.page, id => { const s = reinieren.find(s => s.mpId === id); return s && s.speerIn; }, id, 3000), 'een tweede worp: weer vast');
  await H.page.evaluate(id => { const s = reinieren.find(s => s.mpId === id); s.hp = 1; s.inv = 0; }, id);
  await wacht(500);
  await G.page.evaluate(id => { const s = reinieren.find(s => s.mpId === id); hitReinier(s, 'steek'); }, id);
  meld(await tot(H.page, id => { const s = reinieren.find(s => s.mpId === id); return !s || s.st === 'dood'; }, id, 3000), 'Reinier sterft');
  meld(await tot(G.page, n => losseSperen.length > n && !reiMijn.size, los0, 3000), 'zijn speer valt bij de gast op de grond');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --nando: N'dondo in Co-op (notities/nando.md). Hij komt binnen rennend, de gast ziet hem vloeiend (ndoGastBeeld), ieder wordt door
// zijn eigen scherm geraakt (zwaard en worp), de worp vliegt bij allebei, hij draait om de speer van een gast en springt over zijn
// golf, geen stilstaand beeld, en zijn kist geeft Golden Opportunity na een rol. --deel vecht, slaat, raak, ontwijk, kist, aanloop, hijg, lading, buk of meet (nandoTempoProef). Met --stokken gast is de kist voor de host alleen.
// node tools/mptest.js --nando --spelers 2 --kaart ishmul --soorten nando,slang [--shots map]
async function nandoProef(R){
  const [H, G] = R, alle = f => Promise.all(R.map(r => r.page.evaluate(f))), stok = stokken.includes('gast');
  const foto = async n => { if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, n + '_' + r.wie + '.png') }); } };
  await alle(() => { godMode = true; MPC.reviveNa = 999; window.N = () => reinieren.find(s => s.nando); });
  const deel = opt('--deel', 'alles'), wil = d => deel === 'alles' || deel === d;
  const klaar = () => { for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].filter(f => !/50[34]|ERR_TUNNEL/.test(f)).join(' | ') || 'geen fouten (alleen netwerk)' : 'geen fouten'); };
  // de trekking: honderd potjes van twintig rondes, met een van de twee aan en met allebei
  const trek = await H.page.evaluate(() => { const C = pvp.coop, oud = [C.eliteZak, C.eliteWacht, C.zakken], uit = {}; for (const [n, vij] of [['nando', { nando: 'aan' }], ['reinier', { reinier: 'aan' }], ['beide', { nando: 'aan', reinier: 'aan' }]]){
      const u = uit[n] = { nando: 0, reinier: 0, max: 0, zes: 0, vroeg: 0, zeven: 0 }; for (let p = 0; p < 100; p++){ C.eliteZak = C.eliteWacht = null; C.zakken = {}; const zes = [];
        for (let r = 1; r <= 20; r++){ const e = mpcElites(r, vij); u.max = Math.max(u.max, e.length); for (const k of e) u[k]++; if (r < 6) u.vroeg += e.length; if (r === 6) u.zes += e.length; if (r < 8) zes.push(...e); } if (new Set(zes).size === 2) u.zeven++; } }
    [C.eliteZak, C.eliteWacht, C.zakken] = oud; return uit; });
  console.log('      ', JSON.stringify(trek));
  meld(trek.nando.zes === 100 && trek.beide.zes === 100 && !trek.nando.vroeg && !trek.beide.vroeg, 'vanaf ronde 6, en daar altijd een');
  meld(Math.abs(trek.nando.nando - trek.reinier.reinier) < 30 && trek.beide.max === 1 && trek.beide.zeven === 100, 'even vaak als Reinier; staan ze allebei aan, dan nooit samen, en ronde 7 brengt de ander');
  meld(Math.abs(trek.beide.nando - trek.beide.reinier) < 100, 'allebei aan: ongeveer even vaak');
  const vrij = () => { const C = pvp.coop; C.fase = 'winkel'; C.rij = []; for (const L of [...straatVijanden(), reinieren]) L.length = 0; };
  await H.page.evaluate(vrij); await wacht(600);
  const vers = await H.page.evaluate(() => { mpcSpawn({ k: 'nando', hard: false }); mpcSpawn({ k: 'nando', hard: false }); mpcSpawn({ k: 'reinier', hard: false }); return { n: reinieren.length, nader: N() && N().nader, x: N() && N().x, w: world, soort: N() && N().mpSoort }; });
  meld(vers.n === 1 && vers.nader && vers.soort === 'nando', 'hij komt binnen, en een tweede elite niet ' + JSON.stringify(vers));
  await H.page.evaluate(() => { world = N().x < world ? N().x + 14 * reinaA() : N().x - 14 * reinaA(); ph = 0; });
  await G.page.evaluate(x => { world = x; ph = 0; }, await H.page.evaluate(() => world));
  await wacht(900);                                    // de gast kan naast hem begonnen zijn: pas als die ook weg is, begint hij opnieuw
  await H.page.evaluate(x => { const s = N(); s.x = x; s.gezien = false; s.nader = true; nanZet(s, 'stil'); nanVlieg = []; }, vers.x);
  const loopt_ = await H.page.evaluate(async x => { await new Promise(r => setTimeout(r, 1200)); return { d: Math.abs(N().x - x) / reinaA(), a: N().anim, g: N().gezien }; }, vers.x);
  meld(loopt_.d > 1, 'hij rent vanzelf op je af ' + JSON.stringify(loopt_));
  meld(await tot(G.page, () => N() && N().anim && nanData && nanKlaar(), null, 8000), 'de gast heeft hem, met beelden');
  meld(await tot(H.page, () => N().gezien, null, 8000), 'hij ziet je');
  if (wil('vecht')){
  // vloeiend bij de gast: laat hem 6 s vechten en meet de beelden aan beide kanten
  await alle(() => { window.__l = []; const f = () => { const s = N(); if (s && s.anim) window.__l.push([performance.now(), s.anim, s.fr, s.x, s.slagN]); if (window.__l.length < 420) requestAnimationFrame(f); }; f(); });
  await wacht(4000); await foto('vecht'); await wacht(4000);
  const log = await Promise.all(R.map(r => r.page.evaluate(() => { const l = window.__l, A = reinaA(); let sprong = 0, terug = 0, anims = new Set(); for (let i = 1; i < l.length; i++){ const [a, b] = [l[i - 1], l[i]]; anims.add(b[1]); const lus = NAN.lussen.includes(b[1]);
      if (a[1] === b[1] && a[4] === b[4] && !lus && b[2] < a[2]) terug++; if (a[1] === b[1] && b[0] - a[0] < 60) sprong = Math.max(sprong, Math.abs(b[3] - a[3]) / A); } return { n: l.length, terug, sprong: +sprong.toFixed(2), anims: [...anims].join(' ') }; })));
  console.log('      ', JSON.stringify(log));
  meld(log[1].anims.split(' ').some(a => /^haal|^worp/.test(a)) && log[1].terug <= 3, 'de gast ziet zijn slagen, zonder terug te springen');
  }
  // vanaf hier staat hij stil en doet hij wat de proef zegt
  const stel = () => H.page.evaluate(() => { const s = N(); Object.assign(s, { x: -2000, base: 0, face: 1, hp: 99, maxHp: 99, vrij: false, gezien: true, wacht: 1e9, worpT: 1e9, reactT: 0, tell: 0, leeg: false, licht: false, slam: false, inv: 0, wankT: 9, _ontwijk: null }); nanZet(s, 'stil'); nanVlieg = []; });
  const zet = async (h, g) => { await H.page.evaluate(v => { world = -2000 + v * reinaA(); ph = 0; }, h); await G.page.evaluate(v => { world = -2000 + v * reinaA(); ph = 0; }, g); };
  if (wil('slaat')){
  await stel(); await zet(-9, 0.9); await wacht(900);
  await alle(() => { godMode = false; lives = 9; invuln = 0; });
  await H.page.evaluate(() => nanZet(N(), 'haal1'));
  meld(await tot(G.page, () => lives < 9, null, 3000) && await H.page.evaluate(() => lives === 9), 'zijn kruishaal raakt de gast (bij de gast zelf), en niet de host');
  await wacht(1800); await stel(); await zet(-3, 3); await wacht(700); await alle(() => { lives = 9; invuln = 0; window.__v = 0; window.__val = 0; const f = () => { for (const v of nanVlieg){ window.__v++; if (v.val) window.__val++; } if (running) requestAnimationFrame(f); }; f(); });
  await H.page.evaluate(() => nanZet(N(), 'worpk'));
  meld(await tot(G.page, () => lives === 8, null, 4000), 'zijn mes raakt de gast');
  meld(await tot(H.page, () => window.__val > 0, null, 3000), 'en valt dan ook bij de host');
  await wacht(1500); await stel(); await zet(3, -6); await wacht(700); await alle(() => { lives = 9; invuln = 0; window.__v = 0; });
  await H.page.evaluate(() => nanZet(N(), 'worpg'));
  await wacht(700); await foto('worp');
  meld(await tot(H.page, () => lives === 7, null, 4000) && await G.page.evaluate(() => window.__v > 0 && lives === 9), 'zijn zwaard raakt de host (2), de gast ziet het vliegen');
  await wacht(1500); await alle(() => { godMode = true; });
  }
  if (wil('raak')){
  // de treffer van een gast
  await stel(); await zet(9, 1); await wacht(700);
  const tr = await G.page.evaluate(() => new Promise(k => { hitstop = 0; hitReinier(N(), 'steek'); const hap = !!N()._hap; requestAnimationFrame(() => requestAnimationFrame(() => k([hitstop, hap]))); }));   // COOP_HAP: geen freeze, wel zijn beeld
  meld(await tot(H.page, () => N().hp === 98, null, 3000) && tr[0] <= 0 && tr[1] && await H.page.evaluate(() => hitstop <= 0), 'de gast raakt hem: een leven eraf, en niemands beeld staat stil');
  meld(await tot(G.page, () => N()._hp === 98 && N().bloed && N().bloed.length, null, 3000), 'de gast ziet het bloed');
  await wacht(1500); await stel(); await G.page.evaluate(() => { gsKlap('reinieren', N(), 2, 1); });
  meld(await tot(H.page, () => N().hp === 97, null, 3000), 'Golden Opportunity van de gast geeft zijn volle schade');
  }
  if (['aanloop', 'hijg', 'lading', 'buk', 'meet', 'geest', 'alles'].includes(deel)) await nandoTempoProef(R, { stel, zet, foto, wil, stok });
  if (!wil('ontwijk')); else if (!stok){ // de speer van de gast: vijf worpen, drie ervan ontwijkt hij
    let raak = 0;
    for (let i = 0; i < 5; i++){
      await stel(); await zet(9, 3.4); await wacht(600);
      const hp = await H.page.evaluate(() => N().hp);
      await G.page.evaluate(() => { const dir = -1, V = JAV.tiles * JAV.tile * CHAR_H * nowScale(); facing = dir; spear = false; jav = { x: world + dir * 0.6 * reinaA(), h: ph + 0.72 * CHAR_H, vx: dir * V, vh: 0, dir, state: 'vlucht', sa: Math.PI, t: 0, wob: 0, sag: 0, stand: false, hit: false, x0: world, h0: ph, los: 0, kantel: 0 }; });
      await wacht(1500); if (await H.page.evaluate(hp => N().hp < hp, hp)) raak++;
      await G.page.evaluate(() => { jav = null; spear = spearFound = true; });
    }
    meld(raak === 2, 'van vijf speren van de gast ontwijkt hij er drie (raak: ' + raak + ')');
  } else {
    let raak = 0;
    for (let i = 0; i < 3; i++){
      await stel(); await zet(9, 2); await wacht(700); const hp = await H.page.evaluate(() => N().hp);
      await G.page.evaluate(() => { facing = -1; gkKoelT = 0; });
      await G.page.keyboard.press('ArrowUp'); await tot(G.page, () => ph > 0.6 * CHAR_H, null, 3000);   // de grondklap kan alleen vanuit een sprong
      await G.page.evaluate(() => { if (!gkFase) gkStart(); }); await wacht(2400); await tot(G.page, () => onGround && !gkFase, null, 3000);
      if (await H.page.evaluate(hp => N().hp < hp, hp)) raak++;
    }
    meld(raak === 1, 'van drie grondklappen van de gast springt hij over twee (raak: ' + raak + ')');
  }
  await alle(() => { gkReset && gkReset(); });
  if (!wil('kist')) return klaar();
  // zijn dood: de kist met de speer
  await H.page.evaluate(() => { pvp.regels.coop.speerZeker = true; const s = N(); s.wacht = 1e9; s.hp = 1; s.inv = 0; });
  await wacht(300); await G.page.evaluate(() => { N().mpGemeld = 0; hitReinier(N(), 'steek'); });
  meld(await tot(H.page, () => N() && N().st === 'dood', null, 3000), 'hij sterft door de gast');
  await wacht(700); await foto('dood');
  meld(await tot(G.page, () => kisten.some(k => k.loot && k.loot.nando && k.loot.speer), null, 6000), 'zijn kist met het zwaard staat er, ook bij de gast');
  meld(await H.page.evaluate(() => !buitSpeerKans() && !kisten[kisten.length - 1].loot.bijl && !kisten[kisten.length - 1].loot.brief), 'zeker maar een keer per potje, en geen bijl of briefje');
  await tot(H.page, () => !N(), null, 12000); await wacht(1500);
  const kx = await H.page.evaluate(() => kisten.find(k => k.loot).x);
  for (const r of R) await r.page.evaluate(x => { world = x + 30; ph = 0; }, kx);
  await H.page.evaluate(() => kistE());
  meld(await tot(H.page, () => !!buitUI, null, 4000), 'de host opent de kist'); await wacht(400); await foto('kist');
  await H.page.evaluate(() => buitPakAlles(buitUI));
  if (stok) meld(await tot(H.page, () => buitHeb('zwaard') && !mpKoop().gouden, null, 3000) && await G.page.evaluate(() => !lrollen.length), 'maar een met de speer: die krijgt hem meteen');
  else {
    meld(await tot(G.page, () => lrollen.some(R => R.w.speer), null, 8000), 'allebei met de speer: ze rollen erom'); await wacht(300); await foto('rol');
    await G.page.evaluate(() => lrolKies(lrollen.find(R => R.w.speer).id, 1)); await H.page.evaluate(() => lrolKies(lrollen.find(R => R.w.speer).id, 0));   // er kan ook een amulet of tas in zitten
    meld(await tot(G.page, () => buitHeb('zwaard') && !gsAan() && invLijst().includes('zwaard'), null, 4000), "de gast wint en heeft Brother's Blade in zijn tas, nog geen speer");
    meld(await H.page.evaluate(() => !buitHeb('zwaard')), 'de host niet');
    meld(await tot(H.page, () => lrolHeeft(pvp.spelers.find(p => p !== pvp.mij), { speer: 1 }), null, 8000), 'de host weet dat de gast hem heeft');
  }
  meld(await tot(H.page, () => !buitNietLeeg(), null, 8000), 'de kist is leeg en houdt de winkel niet tegen');
  const vol = await H.page.evaluate(() => { const K = mpKoop(), o = K.gouden; K.gouden = true; const L = buitLeeg({ gegeven: true, inhoud: [{ s: 'speer', weg: false }] }), i = buitSpeerIemand(); K.gouden = o; return { L, i }; });
  meld(stok || (vol.L && !vol.i), 'heeft iedereen hem al, dan houdt een speer in de kist niets op');
  klaar();
}
// De timing van N'dondo in Co-op (NAN_TEMPO), bij --nando: de gast ziet hem in de aanloop wachten (aanloop), hijgen, en zijn klap en zijn speer tellen dan
// dubbel (hijg), het goud in zijn zwaard loopt gelijk en een klap op de gast scheelt 2 s (lading), bukken werkt bij de gast (buk), en meet: hoeveel levens
// hij per keer hijgen verliest bij 1 en bij 2 spelers (alleen gemeld). Overal: geen null, NaN of Infinity in zijn velden
async function nandoTempoProef(R, { stel, zet, foto, wil, stok }){
  const [H, G] = R, alle = f => Promise.all(R.map(r => r.page.evaluate(f)));
  await alle(() => { window.__vuil = new Set(); const kijk = (v, k) => { if (v === null || (typeof v === 'number' && !Number.isFinite(v))) __vuil.add(k + '=' + v); else if (v && typeof v === 'object') for (const i in v) kijk(v[i], k + '.' + i); };
    // bij de host wat hij verstuurt, bij de gast wat er binnenkwam (_ontwijk, plan en zo blijven thuis); mpDoel en zijn soort zijn van Co-op zelf
    clearInterval(window.__vuilT);   // kovuW (KOVU) en raidOnb (The Raid) zijn van elke vijand, en mogen null zijn
    window.__vuilT = setInterval(() => { const s = N(); if (s) for (const k in s) if (mpcVeld(k) && !NDO_THUIS.has(k) && k !== 'kovuW' && k !== 'raidOnb') kijk(s[k], k); }, 20); });
  await H.page.evaluate(() => { const o = ndoKlaarMet; ndoKlaarMet = function(s){ const r = o.apply(this, arguments); s.wacht = 1e9; return r; }; });   // na een slag wacht hij op de proef
  // wat elk venster per beeld ziet: het beeld van de slag, tell, de plek vooruit (Amir), lading, open
  const neem = () => alle(() => { window.__log = []; window.__neem = true; const f = () => { const s = N(); if (s && s.anim) __log.push([performance.now(), s.anim, s.fr, s.tell || 0, s.x * s.face / reinaA(), s.lad, s.worpOpen > 0 || !!s.leeg, s.slagN, s.openFlits || 0]); if (window.__neem) requestAnimationFrame(f); }; f(); });
  const klaar = () => alle(() => { window.__neem = false; return __log; });
  if (wil('aanloop')){
    for (const [slag, hp, ver] of [['haal1', 99, 1.6], ['haal1', 99, 0.9], ['haal2', 99, 1.5], ['haal2x', 99, 1.5], ['haal2y', 99, 1.5], ['springw', 99, 2.7], ['springw', 5, 2.7]]){
      await stel(); await H.page.evaluate(hp => { N().hp = hp; }, hp); await zet(shots ? ver + 1.6 : 9, ver); await wacht(500); await neem();
      await H.page.evaluate(([a, T]) => { const s = N(); s._tellZak = [T]; ndoSlaat(s, a); }, [slag, shots ? 2.5 : 0.42]);   // voor de afdruk wacht hij langer
      if (shots){ await tot(G.page, () => N().tell > 0 && N().tell < 2, null, 4000); await foto('aanloop_' + slag); }
      await wacht(slag === 'haal1' ? 1900 : hp < 9 ? 3900 : 3400); if (shots) await wacht(1500); const l = await klaar();
      const m = l.map(L => { const q = L.filter(b => !/^(stil|loop|ren1|hijg)$/.test(b[1])), h = q.filter(b => b[3] > 0); let terug = 0, veer = 0, stap = 0;
        for (let i = 1; i < q.length; i++){ const [a, b] = [q[i - 1], q[i]]; if (a[7] !== b[7]) continue; if (a[1] === b[1] && b[2] < a[2]) terug++; veer = Math.max(veer, a[4] - b[4]); if (b[0] - a[0] < 60) stap = Math.max(stap, b[4] - a[4]); }
        return { hangt: h.length ? +((h[h.length - 1][0] - h[0][0]) / 1000).toFixed(2) : 0, beeld: [...new Set(h.map(b => b[2]))].join(), terug, veer: +veer.toFixed(2), stap: +stap.toFixed(2), ver: +Math.max(...q.map(b => b[4])).toFixed(2), anims: [...new Set(L.map(b => b[1]))].join('>') }; });
      const bl = slag === 'haal1' ? '4' : slag === 'springw' ? '3' : '1', g = m[1];
      meld(g.hangt > 0.25 && Math.abs(g.hangt - m[0].hangt) < 0.15 && g.beeld === bl && g.terug === 0 && g.veer <= m[0].veer + 0.06 && Math.abs(g.ver - m[0].ver) < 0.12 && (slag !== 'springw' || /hijg/.test(g.anims)) && (hp > 7 || /haal2x/.test(g.anims)),
        slag + ' vanaf ' + ver + ' Amir (' + hp + ' levens): de gast ziet hem wachten en vooruit schieten zoals de host ' + JSON.stringify(m));
    }
  }
  if (opt('--deel', 'alles') === 'geest'){                               // de correcties (NAN_FIX) bij de gast: een treffer duwt hem weg en hij knikt, en zijn vorige houding blijft niet hangen, ook niet als hij dood is
    await stel(); await zet(9, 1.2); await wacht(500); await H.page.evaluate(() => { N().wankT = 0; });
    const x0 = await alle(() => N().x), klok = () => alle(() => [N().st, N().anim, +(N().mengT || 0).toFixed(3), +(N().rukT || 0).toFixed(3)]);
    await alle(() => { window.__ruk = 0; const t = setInterval(() => { if (N()) __ruk = Math.max(__ruk, N().rukT || 0); }, 10); setTimeout(() => clearInterval(t), 900); });
    await G.page.evaluate(() => { N().mpGemeld = 0; hitReinier(N(), 'steek'); }); await wacht(1500); const x1 = await alle(() => N().x), A = await G.page.evaluate(() => reinaA()), ruk = await alle(() => __ruk), k1 = await klok();
    const d = x1.map((x, i) => +(Math.abs(x - x0[i]) / A).toFixed(2));
    meld(await alle(() => nanFixAan()).then(q => q.every(Boolean)) && d[0] > 0.25 && Math.abs(d[0] - d[1]) < 0.08 && ruk.every(q => q > 0) && k1.every(q => !q[2] && !q[3]), 'een klap van de gast duwt hem bij allebei even ver weg, hij knikt, en er blijft niets hangen ' + JSON.stringify([d, ruk, k1]));
    await H.page.evaluate(() => { const s = N(); nanZet(s, 'haal2x'); }); await wacht(400); await H.page.evaluate(() => { const s = N(); s.hp = 1; s.inv = 0; hitNando(s, 'steek'); });
    await tot(G.page, () => N() && N().st === 'dood', null, 3000); await wacht(700); const k2 = await klok(); await foto('dood');
    meld(k2.every(q => q[0] === 'dood' && !q[2] && !q[3]), 'na zijn dood staat er bij niemand een geest van zijn vorige houding ' + JSON.stringify(k2)); return;
  }
  if (wil('hijg')){
    const open = async a => { await stel(); await zet(shots ? 2.6 : 9, 1.2); await wacht(500); await H.page.evaluate(a => nanZet(N(), a), a); return tot(G.page, () => N().anim === 'hijg' && N().worpOpen > 0 && N().fr > 3, null, 4000); };
    for (const a of ['worpk', 'springw']){ await neem(); const zag = await open(a); await foto('hijg_' + a); await klaar();
      meld(zag && await G.page.evaluate(() => __log.some(b => b[8] > 0)), 'na ' + a + ' ziet de gast hem hijgen, met de goudflits'); }
    const hp = () => H.page.evaluate(() => N().hp), klap = (w = 'steek') => G.page.evaluate(w => { N().mpGemeld = 0; hitReinier(N(), w); }, w);
    await open('worpk'); await klap(); await wacht(400); const h1 = await hp(); await klap(); await wacht(400); const h2 = await hp(); await wacht(1500); await stel(); await wacht(400); await klap(); await wacht(400); const h3 = await hp();
    meld(h1 === 97 && h2 === 95 && h3 === 98, 'een klap van de gast telt dubbel zolang hij hijgt, en daarna weer enkel (' + [h1, h2, h3] + ')');
    await stel(); await wacht(300); await H.page.evaluate(() => { nanZet(N(), 'worpg'); }); await tot(G.page, () => N().leeg, null, 3000); await wacht(150); await klap(); await wacht(400);
    meld(await hp() === 97, 'met lege handen na het grote zwaard ook');
    // via het vuur (vsMeld) en de gouden geest
    await open('worpk'); await G.page.evaluate(() => vsMeld('reinieren', N(), { s: 1, kt: 1 })); await wacht(500); meld(await hp() === 97, 'de fakkel van een gast ook dubbel (' + await hp() + ')');
    await open('worpk'); await H.page.evaluate(() => hitNando(N(), 'steek')); meld(await hp() === 97, 'en een klap van de host');
    if (!stok) for (const [naam, wanneer, hoort] of [['gegooid terwijl hij hijgt, en later aangekomen', 'open', 97], ['gegooid als hij weer staat', 'dicht', 98]]){
      await open('worpk'); await zet(9, 3.6); await wacht(200);
      // aan het eind van het hijgen: hij is weer dicht als de speer er is. De zak zegt: ontwijken
      if (wanneer === 'open') await tot(G.page, () => N().worpOpen > 0, null, 100); else { await stel(); await wacht(500); }
      await H.page.evaluate(w => { const s = N(); s._speerZak = w === 'open' ? [1, 1, 1] : [0, 0, 0]; s._gezien = []; if (w === 'open'){ const o = ndoOntvang; window.__oo = o; ndoOntvang = function(m){ const r = o(m); if (m.t === 'ndoJ'){ s.worpOpen = 0; s.wacht = 1e9; nanZet(s, 'stil'); ndoOntvang = o; } return r; }; } }, wanneer);
      await G.page.evaluate(() => { const dir = -1, V = JAV.tiles * JAV.tile * CHAR_H * nowScale(); facing = dir; spear = false; N().mpGemeld = 0; jav = { x: world + dir * 0.6 * reinaA(), h: ph + 0.72 * CHAR_H, vx: dir * V, vh: 0, dir, state: 'vlucht', sa: Math.PI, t: 0, wob: 0, sag: 0, stand: false, hit: false, x0: world, h0: ph, los: 0, kantel: 0 }; });
      await wacht(1300); const u = await hp(); await G.page.evaluate(() => { jav = null; spear = spearFound = true; });
      meld(u === hoort, 'de speer van de gast, ' + naam + ': ' + (99 - u) + ' schade');
    }
    await H.page.evaluate(() => { N()._speerZak = null; });   // een verse zak voor de proef hierna
  }
  if (wil('lading')){
    await stel(); await zet(9, 0.9); await H.page.evaluate(() => { const s = N(); s.lad = 0; s.hp = 14; ndoLadMeld(s); window.__k0 = s.ladK[0]; }); await wacht(3500);
    const lad = async () => (await alle(() => N().lad)), v = await lad(); meld(v[1] > 0.2 && Math.abs(v[0] - v[1]) < 0.04, 'het goud loopt bij de gast gelijk op (' + v.map(q => q.toFixed(3)) + ')');
    await alle(() => { godMode = false; lives = 9; invuln = 0; }); await H.page.evaluate(() => { window.__e = 0; const o = ndoLadEraf; ndoLadEraf = s => { const l = s.lad; o(s); __e += s.lad - l; }; nanZet(N(), 'haal1'); });
    await tot(G.page, () => lives < 9, null, 3000); await wacht(400); const e = await H.page.evaluate(() => __e), w = await lad(), n = await G.page.evaluate(() => 9 - lives);
    meld(n > 0 && Math.abs(e - n * 2 / 13) < 0.02 && Math.abs(w[0] - w[1]) < 0.04, 'hij raakt de gast ' + n + ' keer: bij de host 2 s per keer eraf, en de gast loopt weer gelijk (' + e.toFixed(3) + '; ' + w.map(q => q.toFixed(3)) + ')');
    await alle(() => { godMode = true; }); await wacht(1200);
    meld(await tot(G.page, () => N().lad >= 1, null, 14000), 'vol, ook bij de gast'); await foto('vol');
    const k = await H.page.evaluate(() => N().ladK[0] - __k0); meld(k <= 8, 'de lading ging maar ' + k + ' keer over de lijn');
    await stel(); await H.page.evaluate(() => { N().hp = 14; }); await zet(9, 1.9); await G.page.evaluate(() => { window.__li = 0; const t = setInterval(() => { if (nanVlieg.some(v => v.soort === 'licht')) __li++; }, 16); setTimeout(() => clearInterval(t), 6000); });
    await H.page.evaluate(() => { N().wacht = 0; }); await tot(G.page, () => N().licht && N().fr > 12, null, 4000); await foto('lichtworp');
    meld(await tot(G.page, () => __li > 0, null, 4000) && await tot(G.page, () => N().lad < 0.3 && N().anim === 'hijg', null, 4000), 'hij gooit het gouden zwaard, de gast ziet het licht, de groef is weer leeg en hij hijgt ' + JSON.stringify(await alle(() => [N().anim, N().lad, !!N().licht, N().hp, Math.round(playerX() - N().x), window.__li])));
    await H.page.evaluate(() => { N().wacht = 1e9; });
  }
  if (wil('buk')){
    await alle(() => { godMode = false; }); await G.page.evaluate(() => cv.focus());
    for (const [a, hp] of [['haal2', 99], ['haal2x', 99], ['haal2y', 99], ['springw', 99], ['springw', 5]]){
      const uit = [];
      for (const [buk, ver] of [[false, 1.2], [true, 0.7], [true, 1.5]]){
        await stel(); await H.page.evaluate(hp => { N().hp = hp; }, hp); await zet(9, a === 'springw' ? ver + 0.9 : ver);
        if (buk){ await G.page.keyboard.down('ArrowDown'); await tot(G.page, () => duckT >= 1, null, 2000); } else await wacht(300);
        await G.page.evaluate(() => { lives = 9; invuln = 0; knock = 0; }); await H.page.evaluate(a => ndoSlaat(N(), a), a);
        await wacht(hp < 9 || a !== 'springw' && a !== 'haal2' ? 3400 : 2300); uit.push(await G.page.evaluate(() => 9 - lives)); if (buk) await G.page.keyboard.up('ArrowDown');
      }
      meld(uit[0] > 0 && !uit[1] && !uit[2], a + (hp < 9 ? ' op de tweede helft' : '') + ': de gast staand geraakt, gebukt niet (' + uit + ')');
    }
    await alle(() => { godMode = true; });
  }
  if (wil('meet')){                                // echt slaan met de toets, zo snel als het gaat, vanaf 0,35 s nadat hij open gaat
    const uit = {};
    for (const n of [1, 2]) for (const a of ['worpk', 'springw']) for (let i = 0; i < 3; i++){
      await stel(); await H.page.evaluate(n => { world = -2000 + (n === 2 ? 0.9 : 30) * reinaA(); }, n); await G.page.evaluate(() => { world = -2000 + 0.9 * reinaA(); facing = -1; cv.focus(); }); await wacht(300);
      await H.page.evaluate(a => { facing = -1; cv.focus(); const s = N(); window.__m = { h: 0 }; const t = setInterval(() => { if (s.worpOpen > 0 && !__m.op){ __m.op = performance.now(); __m.h = s.hp; } if (__m.op && !(s.worpOpen > 0)){ __m.eind = s.hp; __m.duur = performance.now() - __m.op; clearInterval(t); } }, 8); nanZet(s, a); }, a);
      const wie = n === 2 ? [H, G] : [G];
      await Promise.all(wie.map(async r => { await tot2(r.page, () => N().worpOpen > 0); await r.page.evaluate(() => new Promise(k => { const s = N(), T = performance.now(); const d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true }));
        const id = setInterval(() => { const nu = performance.now() - T; world = s.x + 0.9 * reinaA(); facing = -1; if (nu > 350){ d('keydown', 'f'); setTimeout(() => d('keyup', 'f'), 25); } if (nu > 3200 || (nu > 400 && !(s.worpOpen > 0))){ clearInterval(id); k(); } }, 60); })); }));
      await tot(H.page, () => __m.eind != null, null, 3000); const q = await H.page.evaluate(() => [__m.h - __m.eind, +(__m.duur / 1000).toFixed(2)]); (uit[n + ' speler(s), na ' + a] = uit[n + ' speler(s), na ' + a] || []).push(q); await wacht(400);
    }
    for (const k in uit) console.log('METING hijgen, ' + k + ' (levens eraf, s open): ' + JSON.stringify(uit[k]));
  }
  const vuil = await alle(() => [...__vuil]); meld(!vuil[0].length && !vuil[1].length, 'geen null, NaN of Infinity in zijn velden ' + JSON.stringify(vuil));
  await alle(() => { godMode = true; clearInterval(window.__vuilT); });
}
async function tot2(page, f, max = 6000){ return page.waitForFunction(f, null, { timeout: max, polling: 'raf' }).then(() => true, () => false); }   // tot, maar elk beeld kijken
// --ontwapen: het ontwapenen en de aggro van Reinier in Co-op (ONTW, REI.aggro). De gast heeft de stokken. De host laat
// de draaizwaai de gast raken (mpcWisselIn): de gast is zijn stokken kwijt (au2 met wp), ze landen, de host ziet ze liggen
// (lk), en E geeft ze terug. Daarna raakt de gast hem in zijn rug tot hij wisselt: de host gromt en de gast ziet het
// rode streepje (reiAg). Met --vuur gast erbij is de gast de vuurspuwer: dan ligt er een fakkel (de zware), en ziet de host hem zonder.
// node tools/mptest.js --ontwapen --spelers 2 --stokken gast --kaart ishmul --soorten reinier,slang
async function ontwProef(R){
  const [H, G] = R;
  const gSlot = await G.page.evaluate(() => pvp.mij);
  await H.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await G.page.evaluate(() => { godMode = false; MPC.reviveNa = 999; });   // de gast niet: anders raakt de klap hem niet (en ontwapent hij niet)
  const T = vuur.includes('gast');                 // de vuurspuwer, met de zware fakkel in de hand
  if (T) meld(await G.page.evaluate(() => { kitKoop().zwarefakkel = 1; return vsAan(); }) && await tot(G.page, () => vuurAan() && vaSpulHand()[0] === 'z', null, 40000), 'de gast heeft de zware fakkel in de hand');
  await H.page.evaluate(() => { for (const l of [snakes, scorps, fosforSlangen]) l.length = 0; mpcSpawn({ k: 'reinier', hard: false }); });
  const id = await H.page.evaluate(() => reinieren[reinieren.length - 1].mpId);
  meld(await tot(G.page, id => reinieren.some(s => s.mpId === id) && REI_DATA, id, 8000), 'de gast heeft Reinier');
  await H.page.evaluate(id => { for (let i = reinieren.length - 1; i >= 0; i--) if (reinieren[i].mpId !== id) reinieren.splice(i, 1);
    const s = reinieren.find(s => s.mpId === id); Object.assign(s, { x: -2000, base: 0, face: 1, vrij: true, st: 'klaar', t: 0, nader: false }); world = -3200; ph = 0; }, id);
  const x = await H.page.evaluate(id => { const s = reinieren.find(s => s.mpId === id), g = reiScale(), D = REI_DATA;
    return Math.round((s.x - s.face * D.draaiBlade * g + s.x - s.face * D.draaiHX[24] * g) / 2); }, id);
  await G.page.evaluate(x => { world = x; ph = 0; facing = 1; invuln = 0; }, x);
  await wacht(800);
  await H.page.evaluate(([id, p]) => { const s = reinieren.find(s => s.mpId === id); mpcWisselIn(p); try { reiZwaaiRaak(s, false); } finally { mpcWisselUit(); } }, [id, gSlot]);
  meld(await tot(G.page, () => stokKwijt, null, 3000), 'de draaizwaai van de host: de gast is zijn ' + (T ? 'fakkel' : 'stokken') + ' kwijt');
  if (shots && T){ await wacht(120); fs.mkdirSync(shots, { recursive: true }); await G.page.screenshot({ path: path.join(shots, 'ontwapen_gast_lucht.png') }); }
  meld(await tot(G.page, n => losseStokken.length === n, T ? 1 : 2, 3000), T ? 'bij de gast ligt hij op de grond' : 'bij de gast liggen ze op de grond');
  await H.page.evaluate(x => { world = x + 200; }, x);
  meld(await tot(H.page, p => { const g = pvpAnderNu(p); return g && g.lk && g.lk.length === (mpVuurVan(p) ? 1 : 2); }, gSlot, 3000), 'de host ziet ' + (T ? 'hem' : 'ze') + ' liggen (lk)');
  meld(await tot(H.page, p => pvpAnderNu(p).ow === 1, gSlot, 3000), 'de host ziet DISARMED boven de gast (ow)');
  if (shots && !T){ await wacht(400); await H.page.screenshot({ path: path.join(shots, 'ontwapen_bij_host.png') }); }
  if (T){
    const z = await H.page.evaluate(p => { const g = pvpAnderNu(p), V = vaVan(g.im); return { los: g.lk[0][4], im: g.im, leeg: !!V && V.zwaar[0] === 'x' && vaVlamVan(V, g).leeg }; }, gSlot);
    meld(z.los === 'fakkelz' && z.leeg, 'de zware fakkel ligt er, en bij de host is zijn hand leeg ' + JSON.stringify(z));
    if (shots){ await wacht(400); await H.page.screenshot({ path: path.join(shots, 'ontwapen_bij_host.png') }); }
  }
  await G.page.evaluate(() => { world = losseStokken[0].x; ph = losseStokken[0].h; toggleSpear(); });
  meld(await G.page.evaluate(() => !stokKwijt && !losseStokken.length), 'E: de gast heeft ' + (T ? 'hem' : 'ze') + ' weer');
  if (T) meld(await tot(H.page, p => { const g = pvpAnderNu(p), V = g && vaVan(g.im); return V && V.zwaar[0] === 'z' && !g.lk; }, gSlot, 3000), 'en de host ziet hem weer in zijn hand');
  meld(await tot(H.page, p => !pvpAnderNu(p).ow, gSlot, 3000), 'en bij de host is DISARMED weg');
  // de aggro: de host dichtbij, de gast slaat zijn rug
  await H.page.evaluate(id => { const s = reinieren.find(s => s.mpId === id); world = s.x - s.face * 150; s.agg = {}; s.aggT = 9; s.mpDoel = 0; }, id);
  await G.page.evaluate(id => { const s = reinieren.find(s => s.mpId === id); world = s.x + s.face * 140; }, id);
  await wacht(600);
  for (let i = 0; i < 3; i++){ await H.page.evaluate(([id, p]) => { const s = reinieren.find(s => s.mpId === id); s.inv = 0; mpcWisselIn(p); try { hitReinier(s, 'stok'); } finally { mpcWisselUit(); } }, [id, gSlot]); }
  meld(await tot(H.page, ([id, p]) => { const s = reinieren.find(s => s.mpId === id); return s && s.mpDoel === p; }, [id, gSlot], 4000), 'na drie klappen in zijn rug kiest hij de gast');
  meld(await tot(G.page, p => reiAgStreep[p] > 0, gSlot, 3000), 'de gast ziet het rode streepje boven zich (reiAg)');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --plank: de brekende plank op de brug (BRUG_PLANK) in Co-op. Reinier slaat bij de host op de brug van Ishmul: de gast krijgt
// hetzelfde gat, met dezelfde splinters (het zaad), tekent het, en zijn tijd loopt tussen de berichten door zonder terug te springen.
// node tools/mptest.js --plank --spelers 2 --kaart ishmul --soorten reinier,slang --duur 200
async function plankProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; world = -2500; ph = 0; });
  await H.page.evaluate(() => { for (const l of [snakes, scorps, fosforSlangen]) l.length = 0; mpcSpawn({ k: 'reinier', hard: false }); });
  const id = await H.page.evaluate(() => reinieren[reinieren.length - 1].mpId);
  meld(await tot(G.page, id => reinieren.some(s => s.mpId === id) && REI_DATA && stadKlaar('brugPlank'), id, 8000), 'de gast heeft Reinier en het vel van de plank');
  await G.page.evaluate(() => { window.__p = []; const o = brugPlankVoor; brugPlankVoor = function(s, ...a){ __p.push(brugPlankT(s)); return o.call(this, s, ...a); }; });
  await H.page.evaluate(id => { for (let i = reinieren.length - 1; i >= 0; i--) if (reinieren[i].mpId !== id) reinieren.splice(i, 1);
    const s = reinieren[0]; Object.assign(s, { x: -1900, base: 0, face: -1, vrij: false }); reiStart(s, 'kap'); s.face = -1;
    window.__k = setInterval(() => { if (s.hoop && s.st !== 'aanval') s.vrij = true; }, 5); }, id);   // na deze kap geen tweede
  const lees = id => { const s = reinieren.find(s => s.mpId === id), h = s && s.hoop; return h && h.pl ? JSON.stringify([h.pl, h.z, h.wx.toFixed(1), brugPlankPlek(h.wx, nowScale()).v]) : null; };
  meld(await tot(H.page, id => { const s = reinieren.find(s => s.mpId === id); return s && s.hoop && s.hoop.pl && s.hoop.t > 1.1; }, id, 8000), 'bij de host breekt de plank');
  meld(await tot(G.page, id => { const s = reinieren.find(s => s.mpId === id); return s && s.hoop && s.hoop.pl && s.hoop.t > 1.1; }, id, 3000), 'bij de gast ook');
  const h = await H.page.evaluate(lees, id), g = await G.page.evaluate(lees, id);
  meld(h && h === g, 'hetzelfde gat en hetzelfde zaad: ' + h + ' en ' + g);
  if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'plank_' + r.wie + '.png') }); }
  await wacht(1500);
  const p = await G.page.evaluate(() => { let terug = 0, gelijk = 0; for (let i = 1; i < __p.length; i++){ terug = Math.max(terug, __p[i - 1] - __p[i]); if (__p[i] === __p[i - 1]) gelijk++; } return { n: __p.length, terug: +terug.toFixed(3), gelijk }; });
  meld(p.n > 10 && p.terug < 0.05 && p.gelijk < p.n * 0.2, 'de gast tekent hem, en de tijd loopt door ' + JSON.stringify(p));
  meld(await tot(G.page, id => { const s = reinieren.find(s => s.mpId === id); return !s || !s.hoop; }, id, 9000), 'en bij de gast verdwijnt het gat weer');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --eigentoetsen: de gast heeft eigen toetsen (TOETS), de host de standaard. De host ziet de gast op de nieuwe toetsen lopen, springen en slaan, en
// omgekeerd merkt de host er zelf niets van (spatie springt).   node tools/mptest.js --eigentoetsen --spelers 2
async function eigenToetsenProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; cv.focus(); });
  await G.page.evaluate(() => { toetsNu.links = ['j']; toetsNu.spring = ['p']; toetsNu.slag = ['space']; toetsToepas(); });
  const houd = async (r, t, ms) => { await r.page.keyboard.down(t); await wacht(ms); await r.page.keyboard.up(t); };
  for (const r of R) await r.page.evaluate(() => { window.__h = 0; window.__s = 0; window.__a = 0; setInterval(() => { const g = pvp.anders[1 - pvp.mij] && pvp.anders[1 - pvp.mij].g; __h = Math.max(__h, ph / CHAR_H); if (atkFrame >= 0 || atkKeyHeld) __s = 1; window.__g = g; }, 8); });
  const x0 = await G.page.evaluate(() => world), hx0 = await H.page.evaluate(() => __g.x); await houd(G, 'j', 900); await wacht(600);
  const x1 = await G.page.evaluate(() => world), hx1 = await H.page.evaluate(() => __g.x);
  meld(x1 < x0 - 50 && Math.abs(hx1 - x1) < 60 && hx1 < hx0 - 50, 'J: de gast loopt, en de host ziet het (' + [x0, x1, hx0, hx1].map(Math.round) + ')');
  for (const [r, t, wat] of [[G, 'p', 'sprong'], [G, 'Space', 'slag'], [H, 'Space', 'sprong'], [H, 'f', 'slag']]){
    await r.page.evaluate(() => { __h = 0; __s = 0; }); await houd(r, t, 120); await wacht(1400);
    const v = await r.page.evaluate(() => [+__h.toFixed(2), __s]); meld(wat === 'sprong' ? v[0] > 0.4 && !v[1] : v[0] < 0.1 && v[1] === 1, r.wie + ' ' + t + ': ' + wat + ' ' + v);
  }
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --kooihulp: de bandiet die een kooiman te hulp roept (kooiFluitRoep) telt mee in de ronde (mpHulp): de winkel gaat pas open als ook
// hij dood is. Hij staat binnen de grenzen van de map, de gast ziet hem, en hij geeft geen goud of punten.
// node tools/mptest.js --kooihulp --spelers 2
async function kooiHulpProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  const leeg = () => { const C = pvp.coop; C.fase = 'winkel'; C.rij = []; for (const L of [...straatVijanden(), reinieren]) L.length = 0; };
  await H.page.evaluate(leeg); await wacht(2500); await H.page.evaluate(leeg);
  meld(await tot(H.page, () => mpcLevend().n === 0, null, 4000), 'geen vijanden meer');
  const b = await H.page.evaluate(() => { const uit = [];
    for (const x of [endWall() + 60, cliffAt().wall - 60]){ const s = { x, mijnBan: [], roepNr: 0 }; world = x; kooiFluitRoep(s, x < (endWall() + cliffAt().wall) / 2 ? 1 : -1); uit.push(s.mijnBan[0] ? s.mijnBan[0].x : null); }
    return { uit, l: endWall(), r: cliffAt().wall, n: mpcLevend().n, s: pvp.coop.score, k: pvp.coop.kills }; });
  meld(b.uit.length === 2 && b.uit.every(x => x != null && x > b.l + 100 && x < b.r - 100), 'beide helpers staan binnen de map ' + JSON.stringify(b));
  meld(b.n === 2, 'ze tellen mee als levend: ' + b.n);
  meld(await tot(G.page, () => bandieten.length === 2, null, 4000), 'de gast ziet ze ook');
  await H.page.evaluate(() => { const C = pvp.coop; C.rij = []; C.kvRonde = false; C.fase = 'golf'; });
  await wacht(2500);
  meld(await H.page.evaluate(() => pvp.coop.fase === 'golf'), 'zolang ze leven gaat de ronde niet voorbij');
  const goud = await H.page.evaluate(() => [pvp.coop.goud, pvp.coop.score, pvp.coop.kills].join());
  await H.page.evaluate(() => { for (const o of bandieten){ o.hp = 0; o.dead = true; o.state = 'dood'; o.t = 0; } });
  meld(await tot(H.page, () => pvp.coop.fase !== 'golf', null, 6000), 'allebei dood: de ronde is voorbij');
  const na = await H.page.evaluate(() => [pvp.coop.goud, pvp.coop.score, pvp.coop.kills].join());
  console.log('     goud, score, kills voor en na: ' + goud + ' / ' + na);
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --baaskist: de baaskist van Reinier in Co-op (BUIT). De host heeft de speer, de gast de stokken. Reinier sterft bij de
// host: de kist staat bij allebei, met dezelfde buit. Zolang er een vijand leeft gaat hij niet open. De host opent: het
// goud voor allebei, het buitvenster voor de host, Take all geeft hem alles behalve de bijl (die kan hij niet dragen). De
// winkel wacht, een nieuwe ronde doet de kist dicht, en daarna pakt de gast de bijl uit het venster: leeg en weg.
// node tools/mptest.js --baaskist --spelers 2 --stokken gast
async function buitProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  const gSlot = await G.page.evaluate(() => pvp.mij);
  meld(await H.page.evaluate(p => pvp.wapen[p] === 'stok' && pvp.wapen[pvp.mij] !== 'stok', gSlot), 'de gast heeft de stokken, de host de speer');
  const vrij = () => { const C = pvp.coop; C.fase = 'winkel'; C.rij = [];   // de rondes even stil (winkel: hostStap wacht)
    for (const L of [...straatVijanden(), reinieren]) L.length = 0; };
  await H.page.evaluate(vrij);
  await wacht(800);
  // Reinier en een slang; de bijl en het briefje zeker in de buit
  await H.page.evaluate(() => { const o = buitRol; buitRol = () => Object.assign(o(), { item: 'bones', ward: 0, tas: 0, kalebas: 1, bijl: true, brief: 1 });   // het ding van Kivuli zit er niet altijd in (BUIT.item)
    mpcSpawn({ k: 'reinier', hard: false }); mpcSpawn({ k: 'slang' }); });
  meld(await tot(G.page, () => reinieren.length > 0, null, 5000), 'de gast heeft Reinier in zijn lijst');
  const goud0 = await G.page.evaluate(() => pvp.coop.goud);
  await H.page.evaluate(() => { const s = reinieren[reinieren.length - 1]; Object.assign(s, { x: -1800, base: 0, hp: 1, inv: 0 }); hitReinier(s, 'steek'); });
  meld(await tot(H.page, () => kisten.some(k => k.loot), null, 3000), 'bij de host staat een baaskist');
  meld(await tot(G.page, () => kisten.some(k => k.loot), null, 3000), 'bij de gast ook');
  const buit = await R.reduce(async (a, r) => (await a).concat(await r.page.evaluate(() => JSON.stringify(kisten.find(k => k.loot).loot))), Promise.resolve([]));
  meld(buit[0] === buit[1], 'dezelfde buit bij allebei: ' + buit[0]);
  await wacht(2200);                                   // tevoorschijn komen
  const kx = await H.page.evaluate(() => kisten.find(k => k.loot).x);
  for (const r of R) await r.page.evaluate(x => { world = x + 30; ph = 0; }, kx);
  meld(await H.page.evaluate(() => buitVijandenLeven()), 'er leeft nog een vijand (de slang)');
  await H.page.evaluate(() => kistE());
  await G.page.evaluate(() => kistE());
  await wacht(800);
  for (const r of R) await r.page.evaluate(() => kistWrikLos());   // E weer los: anders wrikken ze hem open (kistWrik)
  meld(await H.page.evaluate(() => !kisten.find(k => k.loot).open) && await G.page.evaluate(() => !kisten.find(k => k.loot).open), 'zolang hij leeft gaat de kist niet open, bij geen van beiden');
  await H.page.evaluate(() => { for (const L of [...straatVijanden(), reinieren]) L.length = 0; });
  meld(await tot(G.page, () => !buitVijandenLeven(), null, 4000), 'de gast ziet ook dat iedereen dood is');
  const kal0 = await H.page.evaluate(() => hppotionCarry);
  await H.page.evaluate(() => kistE());
  meld(await tot(G.page, () => kisten.find(k => k.loot).open, null, 3000), 'de host opent: de kist gaat bij de gast ook open');
  meld(await tot(H.page, () => !!buitUI, null, 2000), 'de host ziet het buitvenster');
  meld(await G.page.evaluate(() => !buitUI), 'de gast niet (hij drukte geen E)');
  await H.page.evaluate(() => buitPakAlles(buitUI));
  await wacht(800);
  meld(await H.page.evaluate(k0 => hppotionCarry > k0 && Object.keys(islotTas).length > 0 && !buitHeb('brief') && !buitHeb('bijl'), kal0),
    'Take all: de host krijgt het ding van Kivuli en de kalebassen, niet het briefje (dat blijft liggen) of de bijl');
  meld(await G.page.evaluate(g0 => pvp.coop.goud >= g0 + BUIT.goud && !buitHeb('brief') && !Object.keys(islotTas).length, goud0), 'de gast krijgt het goud, verder niets');
  // de rol om de bijl begon al bij het openen (buitRolStart): de gast (stokken) mag, de host ziet een grijze knop met de reden
  meld(await tot(G.page, () => !!document.querySelector('#lrolui .rol:not(:disabled)'), null, 3000), 'de rol om de bijl begon vanzelf: de gast (stokken) mag rollen');
  meld(await H.page.evaluate(() => { const b = document.querySelector('#lrolui button'); return b && b.disabled && /stick fighter/.test(document.getElementById('lrolui').textContent); }), 'de host ziet hem ook, met een grijze knop en uitleg');
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await H.page.screenshot({ path: path.join(shots, 'kistrol_grijs.png') }); }
  await G.page.click('#lrolui .rol');
  meld(await tot(G.page, () => buitHeb('bijl'), null, 4000), 'de gast rolt en heeft de bijl');
  // alleen het briefje is over: de kist is leeg en gaat vanzelf weg, bij allebei
  meld(await tot(H.page, () => !kisten.some(k => k.loot && !k.weg), null, 8000) && await tot(G.page, () => !kisten.some(k => k.loot && !k.weg), null, 4000), 'de lege kist verdwijnt vanzelf, bij allebei');
  // een kist met een restje: de lijst van de gast staat in een andere volgorde (na Rejoin), het vaste nummer wijst toch de goede aan
  await G.page.evaluate(() => { kisten.unshift(Object.assign(kistMaak({ x: -99999, goud: 1 }), { id: 'proef' })); });
  await H.page.evaluate(() => buitKistZet({ x: Math.round(world), h: 0, direct: true, loot: { goud: 5, item: 'bones', kalebas: 1 } }, true));
  await tot(G.page, () => kisten.some(k => k.loot && !k.weg && k.verschijn >= 1), null, 9000);   // eerst moet hij helemaal verschenen zijn
  await H.page.evaluate(vrij);
  await tot(G.page, () => !buitVijandenLeven(), null, 5000);   // een vijand die nog uit een deur kwam
  await G.page.evaluate(() => { world = kisten.find(k => k.loot && !k.weg).x + 30; ph = 0; kistE(); });
  meld(await tot(G.page, () => !!buitUI, null, 4000) && await H.page.evaluate(() => kisten.find(k => k.loot && !k.weg).open), 'de gast opent de goede kist, ook met een andere lijst');
  await G.page.evaluate(() => buitPak(buitUI, 0));
  await wacht(3500);
  const stand = r => r.page.evaluate(() => { const k = kisten.find(k => k.loot && !k.weg); return k ? k.inhoud.map(x => x.weg ? '-' : x.s).join() : 'geen'; });
  const s1 = await stand(H), s2 = await stand(G);
  meld(s1 === s2 && s1 !== 'geen' && s1[0] === '-', 'het restje blijft liggen, bij allebei hetzelfde: ' + s1 + ' / ' + s2);
  await G.page.evaluate(() => buitUIDicht());
  // wie terugkomt: de stand van de kisten gaat mee (kistStandUit, kistStandIn)
  const terug = await H.page.evaluate(() => JSON.stringify(kistStandUit()));
  await G.page.evaluate(L => { kisten = kisten.filter(k => !k.loot); kistStandIn(JSON.parse(L)); }, terug);
  meld(await stand(G) === s1, 'na Rejoin ziet de gast dezelfde kist: ' + await stand(G));
  // loop je zelf naar de shop (The Raid, Ishmul, Kofara), dan wacht de winkel niet; anders wel
  await H.page.evaluate(() => { const C = pvp.coop; C.fase = 'naarWinkel'; C.klok = 0; });
  const loop = await H.page.evaluate(() => !!(wcKaart() || rmKaart()));
  if (loop){
    meld(await tot(H.page, () => pvp.coop.inWinkel, null, 5000), 'de shop gaat open met een restje in de kist');
    await wacht(1000);
    meld(await stand(H) === s1, 'zolang niet iedereen er is blijft het restje liggen');
    const naar = r => r.page.evaluate(() => { world = wcNu() ? wcP().grens + 150 : rmGrens() - 150; ph = terrainH(world); });
    await naar(H); await wacht(1500);
    meld(await stand(G) === s1, 'een speler in het shopgebied is niet genoeg');
    await naar(G);
    meld(await tot(H.page, () => !kisten.some(k => k.loot && !k.weg), null, 8000) && await tot(G.page, () => !kisten.some(k => k.loot && !k.weg), null, 4000), 'het hele team in het shopgebied: het restje is bij allebei weg');
  } else {
    await wacht(1500);
    meld(await H.page.evaluate(() => pvp.coop.fase === 'naarWinkel' && pvp.coop.kistWacht), 'het team gaat er in een keer heen: de winkel wacht op de kist');
  }
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --kovuraak: de speciale treffer van Kovu in Co-op. De gast heeft Kovu wakker en trekt zelf uit zijn knikkerzak: hij ziet de
// flits meteen, de host rekent met de treffer van de gast (niet met zijn eigen Kovu) en toont de flits zachter (ander).
// Dan de host: zijn speciale treffer verschijnt ook bij de gast.
// node tools/mptest.js --kovuraak --spelers 2 --stokken host,gast
// --slagvast: het vangnet voor een vastgelopen slag in Co-op (mpcSlagWacht). De gast staat midden in slag 2 en zijn tijd
// staat stil (een hitstop die niet afloopt); na MPC.slagMax seconden gaat hij los, met een regel 'vast' en de stand. En
// tekent de gast zijn Amir niet meer, dan ook een regel 'vast' (wat: beeld).
// node tools/mptest.js --slagvast --spelers 2 --stokken gast
async function slagVastProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await G.page.evaluate(() => { window.__vast = []; tlogAan = () => true; tlogStuur = v => { if (v.soort === 'vast') window.__vast.push(v); };
    atkStok = 'slag2'; atkFrame = 12; atkAcc = 0; hitstop = 9999; invuln = 9999; });
  await wacht(1500);
  meld(await G.page.evaluate(() => atkStok === 'slag2' && atkFrame === 12), 'de gast staat vast in slag 2');
  meld(await tot(G.page, () => atkFrame < 0 && hitstop === 0 && invuln <= 0.5, null, 4000), 'na ' + await G.page.evaluate(() => MPC.slagMax) + ' s gaat hij los');
  const v = await G.page.evaluate(() => window.__vast);
  meld(v.length === 1 && v[0].vast && v[0].vast.atk === 'slag2' && v[0].vast.hs > 0, 'een regel vast met de stand: ' + JSON.stringify(v[0] && v[0].vast));
  await G.page.evaluate(() => { startAttack(); });
  meld(await tot(G.page, () => atkFrame > 2, null, 2000), 'daarna slaat hij gewoon weer');
  await wacht(3500);
  meld(await G.page.evaluate(() => window.__vast.length === 1), 'een gewone slag geeft geen regel vast');
  // het beeld: de gast tekent zijn Amir niet meer (zoals bij een fout vlak ervoor); de anderen zien zijn laatste beeld staan
  await G.page.evaluate(() => { window.__vangOud = pvpVang; pvpVang = () => {}; });
  meld(await tot(G.page, () => window.__vast.length === 2, null, 6000), 'Amir niet meer getekend: een regel vast (beeld)');
  const vb = await G.page.evaluate(() => window.__vast[1] && window.__vast[1].vast);
  meld(vb && vb.wat === 'beeld' && vb.verstuurd > 2900, 'met de stand: ' + JSON.stringify(vb));
  await G.page.evaluate(() => { pvpVang = window.__vangOud; });
  await wacht(4000);
  meld(await G.page.evaluate(() => window.__vast.length === 2), 'weer getekend: geen nieuwe regel');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
async function kovuRaakProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; mpKoop().kovu = true; kovuUitlegGezien = true; kovuTel = () => 5; });
  await H.page.evaluate(() => { const C = pvp.coop; C.rij = []; C.fase = 'golf'; for (const q of MPC_LIJSTEN) mpcZet(q, []); mpcSpawn({ k: 'bandiet' }); });
  meld(await tot(G.page, () => bandieten.some(b => b.mpId != null), null, 10000), 'de gast ziet de bandiet');
  meld(await tot(G.page, () => kovuWakker, null, 3000) && await tot(H.page, () => kovuWakker, null, 3000), 'Kovu wakker bij allebei');
  const slag = () => Object.keys(STOK.actief).find(k => k !== 'laag' && k !== 'draaislag' && STOK.actief[k].length);
  // de gast: zijn eigen zak zegt raak, die van de host zegt raak ook, maar die mag de host niet gebruiken voor de gast
  await H.page.evaluate(() => { kovuZak = [true, true, true, true]; kovuFlitsen.length = 0; window._hp0 = bandieten[0].hp; });
  await G.page.evaluate(s => { kovuZak = [true]; kovuFlitsen.length = 0; atkStok = s; atkFrame = STOK.actief[s][0]; const b = bandieten.find(q => q.mpId != null); hitBandiet(b); atkStok = null; atkFrame = -1; }, await G.page.evaluate(slag));
  meld(await G.page.evaluate(() => kovuFlitsen.length === 1 && !kovuFlitsen[0].ander), 'de gast ziet zijn speciale treffer meteen');
  meld(await tot(H.page, () => kovuFlitsen.length === 1 && kovuFlitsen[0].ander, null, 3000), 'de host ziet hem ook, als die van een teamgenoot');
  meld(await H.page.evaluate(() => kovuZak.length === 4), 'de host trok niet uit zijn eigen zak voor de gast');
  await new Promise(r => setTimeout(r, 600));
  // een gewone treffer van de gast: de host geeft geen flits, ook al is zijn eigen Kovu wakker
  await H.page.evaluate(() => { kovuFlitsen.length = 0; });
  await G.page.evaluate(s => { kovuZak = [false]; kovuFlitsen.length = 0; atkStok = s; atkFrame = STOK.actief[s][0]; const b = bandieten.find(q => q.mpId != null); if (b) b.mpGemeld = 0; hitBandiet(b); atkStok = null; atkFrame = -1; }, await G.page.evaluate(slag));
  await new Promise(r => setTimeout(r, 800));
  meld(await H.page.evaluate(() => kovuFlitsen.length === 0 && kovuZak.length === 4), 'een gewone treffer van de gast: geen flits bij de host');
  // de host: zijn speciale treffer verschijnt bij de gast
  await G.page.evaluate(() => { kovuFlitsen.length = 0; });
  await H.page.evaluate(s => { kovuZak = [true]; atkStok = s; atkFrame = STOK.actief[s][0]; const b = bandieten.find(q => q.mpId != null); if (b){ b.hp = 9; b.inv = 0; hitBandiet(b); } atkStok = null; atkFrame = -1; }, await H.page.evaluate(slag));
  meld(await tot(G.page, () => kovuFlitsen.length === 1 && kovuFlitsen[0].ander, null, 3000), 'de gast ziet de speciale treffer van de host');
  // de vertraging van de gast (06-12-2026): alleen de Kovu van de gast wakker, de host ver weg. De host beweegt de vijanden,
  // dus de bandiet bij de gast moet op de host trager zijn; allebei wakker is nog steeds een keer KOVU.traag, niet gestapeld
  await H.page.evaluate(() => { kovuTel = () => 0; kovuWakker = false; kovuNaT = 0; });
  const gx = await G.page.evaluate(() => Math.round(playerX()));
  await H.page.evaluate(x => { const b = bandieten.find(q => q.mpId != null); if (b){ b.hp = 99; b.x = x - 40; } }, gx);
  meld(await tot(H.page, () => { const b = bandieten.find(q => q.mpId != null); return !kovuWakker && b && Math.abs(kovuTraagK(b) - (1 - KOVU.traag)) < 1e-9; }, null, 4000), 'alleen de gast wakker: de host vertraagt de bandiet bij de gast');
  meld(await tot(H.page, () => { const b = bandieten.find(q => q.mpId != null); return b && b.kovuG > 0.5; }, null, 4000), 'de host ziet de groene rand van de Kovu van de gast');
  await H.page.evaluate(x => { world = x; kovuTel = () => 5; }, gx);
  meld(await tot(H.page, () => { const b = bandieten.find(q => q.mpId != null); return kovuWakker && b && kovuAnderen.length === 1 && Math.abs(kovuTraagK(b) - (1 - KOVU.traag)) < 1e-9; }, null, 4000), 'allebei wakker: een keer trager, niet gestapeld');
  await G.page.evaluate(() => { kovuTel = () => 0; kovuWakker = false; kovuNaT = 0; });
  meld(await tot(H.page, () => kovuAnderen.length === 0, null, 4000), 'de gast slaapt weer: de host rekent niet meer met hem');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --kovuduka: Duka en Kovu in Co-op. Beiden met de stokken en de bijl, in de winkel. De gast geeft Duka de bijl (E bij de
// toonbank): de host speelt de reeks voor iedereen, de gast ziet dezelfde Duka (dk), de bijl is weg, de host ziet de naam
// van de gast, Kovu vliegt bij allebei naar de gast en de gast krijgt hem als hij landt. Dan de host; een derde keer: Ready
// van iedereen tijdens de reeks, het aftellen wacht op Duka en de winkel gaat pas na de overhandiging dicht; en een vierde
// keer met DKOVU.wachtMax 0: de winkel gaat dan wel meteen dicht en Kovu komt er toch. De reeks op drievoudige snelheid.
// --wc: de Water Court van Ishmul (WC). Na de winkelronde geen fade maar de grens schuift open, het bord staat bij iedereen,
// de dode gast staat op op de brug, de deur van Duka in gevel 5 werkt, Kivuli's klok loopt vanaf de eerste in de winkel en
// zonder Duka blijft de Water Court open; voorbij de dorpeling kom je niet terug, Ready bij hem (twee keer E), dan het bord
// terug, en pas als iedereen in Ishmul is gaat hij dicht en loopt de pauze. node tools/mptest.js --wc --spelers 2
// The Caravan (KV): de Water Court blijft dicht (de map houdt op bij de wacht), dan de karavaan; iedereen op een dak, de kar rijdt en
// stopt op de brug (ook bij de gast), de gast van het dak is alarm, het konvooi dood is gewonnen
// --dsreset: de designer in Co-op (DSV): Reset per speler en het potje beëindigen uit het pauzemenu, met de knoppen zelf
// (en hieronder wat een gewone gast doet en wie doodgaat in de winkel)
// node tools/mptest.js --dsreset --spelers 2 [--stokken gast] [--shots map]
async function dsResetProef(R){
  const [H, G] = R, rol = (r, w) => r.page.evaluate(w => { localStorage.setItem('amir.rol', w); if (w !== 'designer') localStorage.setItem('amir.tester', 'proef'); tlogWieToon(); if (pvp && !pvp.host) dsvZend(); }, w);
  const foto = async (r, n) => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await r.page.screenshot({ path: path.join(shots, 'dsreset_' + n + '.png') }); } };
  const rust = () => H.page.evaluate(() => { const C = pvp.coop; C.rij = []; C.fase = 'wacht'; C.klok = 9999; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  const zet = (r, x, h) => r.page.evaluate(([x, h]) => { world = x; ph = h == null ? terrainH(x) : h; pvh = 0; onGround = true; jump = null; }, [x, h == null ? null : h]);
  const dood = async r => { await r.page.evaluate(() => { godMode = false; pzOnst = false; invuln = 0; grisGrisVang = () => false; stokBlokVang = () => false; lives = 1; hurtPlayer(true); }); };
  const spul = r => r.page.evaluate(() => JSON.stringify({ goud: pvp.coop.goud, kal: hppotionCarry, koop: pvp.coop.koop, tas: islotTas, rug: rugSperen, max: RUG_MAX, stok: STOK_AAN, speer: spearFound, blauw: speerBlauw, broek: pvp.broek[pvp.mij], tribe: RUN.tribeId || null }));
  const plek = r => r.page.evaluate(() => ({ x: Math.round(world), h: Math.round(ph), dood: dead, l: lives, vol: levensStart(), vast: amirVast(), fade: !!stadTrapFade }));
  // de knop in het echte menu: Escape, Designer, Reset bij die speler, en weer verder
  const klik = async (r, p, naam) => {
    await r.page.evaluate(() => { cv.focus(); if (!paused) pauseGame(); document.getElementById('pzdsbtn').click(); });
    await wacht(700); if (naam) await foto(r, naam);
    await r.page.click('#pzdsspelers button[data-p="' + p + '"]'); await r.page.evaluate(() => { if (paused) resumeGame(); });
  };
  const op = async (r, bij, wat, voor) => {
    const ok = await tot(r.page, () => !dead && !stadTrapFade && lives === levensStart() && !amirVast(), null, 6000), p = await plek(r), q = await plek(bij);
    meld(ok && Math.abs(p.x - q.x) <= 160 && Math.abs(p.h - q.h) < 25, wat + ': levend, volle levens, naast de designer ' + JSON.stringify([p, q]));
    if (voor) meld(await spul(r) === voor, wat + ': goud, spullen, upgrades en outfit gelijk');
    meld(await tot(r.page, () => { keys['ArrowLeft'] = true; const x = window.__lx; window.__lx = world; return x != null && world < x - 1; }, null, 3000), wat + ': hij kan weer lopen');
    await r.page.evaluate(() => { keys['ArrowLeft'] = false; delete window.__lx; });
  };
  for (const r of R) await r.page.evaluate(() => { MPC.reviveNa = 999; });
  await rust(); await rol(H, 'designer'); await rol(G, 'tester');
  await G.page.evaluate(() => { pvp.coop.goud = 83; hppotionCarry = 2; pvp.coop.koop.amulet = 2; pvp.coop.koop.ardhi = true; });
  // 1. dood op straat, de designer is host
  await zet(H, -900); await zet(G, -1500); await wacht(500); let voor = await spul(G);
  await dood(G); meld(await tot(H.page, () => mpcDood(1), null, 4000), 'de gast ligt dood op straat'); await wacht(2500);
  await klik(H, 1, 'menu'); await op(G, H, 'dode gast op straat', voor);
  // op een galerij: dezelfde vloer als de designer
  const gal = await H.page.evaluate(() => { const z = platsNear(nowScale(), Infinity).find(z => z.topH > 300 && z.topH < 700 && z.right - z.left > 500 && z.right < 0 && z.left > -6000); return z ? { x: (z.left + z.right) / 2, h: z.topH } : null; });
  meld(!!gal, 'er is een galerij om op te testen');
  if (gal){ await zet(H, gal.x, gal.h); await zet(G, 0); await wacht(500); await klik(H, 1); await tot(G.page, () => !stadTrapFade && ph > 300, null, 4000); const a = await plek(G), b = await plek(H); meld(Math.abs(a.h - b.h) < 25 && Math.abs(a.x - b.x) <= 160, 'op de galerij van de designer: dezelfde verdieping ' + JSON.stringify([a, b])); await zet(H, -900); }
  // 2. levend maar vast: in een rol die niet ophoudt, versuft, een bevroren wereld, een hangende fade
  for (const [n, f] of [['een beweging die blijft staan', () => { atkFrame = 3; rol = { t: -1e9, kant: 1 }; }], ['versuft', () => { dazed = { t: -1e9, stofT: 1e9 }; }], ['steen en een lege fade', () => { amirSteen = 1e9; stadTrapFade = { t: -1e9, doel: { x: 0, h: 0, face: 1 } }; }], ['in de greep van Reinier', () => { rei2Greep = { s: {}, fase: 'hang', t: 0, x0: world }; }]]){
    await zet(G, -1700); await G.page.evaluate(f); await wacht(300); voor = await spul(G); await klik(H, 1); await op(G, H, 'levend en vast (' + n + ')', voor);
  }
  if (!stokken.includes('gast')){ await G.page.evaluate(() => { spear = false; spearFound = false; spearX = world - 900; spearH = null; }); await klik(H, 1); await wacht(1200); meld(await G.page.evaluate(() => spearFound && spear && spearX === null), 'zijn geworpen speer is weer in zijn hand'); }
  // 3. geen designer: geen knoppen, en berichten doen niets
  await rol(H, 'tester'); meld(await H.page.evaluate(() => { pauseGame(); const uit = getComputedStyle(document.getElementById('pzdsbtn')).display === 'none'; resumeGame(); return uit; }), 'een tester ziet het vak Designer niet');
  await H.page.evaluate(() => { DSV.net = {}; }); await zet(G, -1500); await zet(H, -400); await wacht(400);
  const hx = (await plek(H)).x;
  await G.page.evaluate(() => { pvpZend({ t: 'dsr', wie: 0, x: -3000, h: 0 }); pvpZend({ t: 'dseind' }); pvpZendAan(0, { t: 'dsz', x: -3000, h: 0 }); dsvReset(0); }); await wacht(1200);
  meld((await plek(H)).x === hx && await H.page.evaluate(() => pvp.fase === 'coop' && running), 'een gewone gast kan de host niet verzetten en het potje niet beëindigen');
  // 4. de designer is gast
  await rol(G, 'designer'); meld(await tot(H.page, () => dsvIs(1), null, 3000), 'de host weet dat de gast de designer is');
  await H.page.evaluate(() => { pvp.coop.goud = 41; hppotionCarry = 1; }); voor = await spul(H);
  await dood(H); meld(await tot(G.page, () => pvpAnderNu(0).d, null, 4000), 'de host ligt dood'); await wacht(2500);
  await klik(G, 0, 'menu_gast'); await op(H, G, 'dode host, designer als gast', voor);
  await zet(G, -2600); await wacht(400); await dood(G); await wacht(2500); voor = await spul(G); await klik(G, 1); await op(G, H, 'de designer zelf (gast), dood', voor);
  // 5. de Water Court: dood, de designer reset (sneller dan het vanzelf opstaan)
  const open = async () => { await H.page.evaluate(() => { Object.assign(pvp.regels.coop, { kivuli: 0 }); const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; for (const q of MPC_LIJSTEN) mpcZet(q, []); }); let ok = true; for (const r of R) ok = await tot(r.page, () => pvp.coop.inWinkel && pvp.coop.wc && pvp.coop.wc.fase === 'open' && !stadTrapFade, null, 15000) && ok; return ok; };
  // allebei Ready bij de wacht en terug: het team kan gewoon verder
  const straat = async () => {
    for (const r of R) await zet(r, 380); await wacht(400); for (const r of R) await r.page.evaluate(() => mpcKlaarDruk(true));
    const t = await tot(H.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'terug', null, 6000); for (const r of R) await zet(r, -900);
    meld(t && await tot(H.page, () => !pvp.coop.inWinkel, null, 6000), 'daarna Ready en terug: de volgende ronde kan beginnen'); await rust();
  };
  meld(await open(), 'de Water Court is open');
  await rol(G, 'tester'); await rol(H, 'designer'); for (const r of R) await r.page.evaluate(() => { MPC_WINKEL_WEG.op = 1e6; });
  await zet(H, 1500); await zet(G, 3000); await wacht(600); voor = await spul(G); await dood(G); await tot(H.page, () => mpcDood(1), null, 4000); await wacht(2500);
  await klik(H, 1, 'menu_watercourt'); await op(G, H, 'dode gast in de Water Court', voor); await foto(G, 'watercourt_op');
  meld(await G.page.evaluate(() => pvp.coop.wc.in && world >= WC.grens), 'hij is in de Water Court en blijft er tot Ready');
  // de gast in de Water Court, de designer nog op straat: hij komt mee naar de straat
  await H.page.evaluate(() => { pvp.coop.wc.in = false; world = -900; ph = terrainH(world); }); await wacht(400); await klik(H, 1); await wacht(1500);
  meld((await plek(H)).x < 0 && Math.abs((await plek(G)).x - (await plek(H)).x) <= 170, 'designer op straat: de gast komt uit de Water Court naar hem toe ' + JSON.stringify([await plek(G), await plek(H)]));
  // in de kamer van Duka
  await H.page.evaluate(() => { world = MPC_WINKEL_KAMER.plek[0]; ph = binnenVloer(world, 0); pvp.coop.wc.in = true; }); await wacht(500); await klik(H, 1); await wacht(1500);
  meld(await G.page.evaluate(() => { const b = binnenBij(world); return !!(b && b.winkel); }), 'designer in de winkel van Duka: de gast staat er ook ' + JSON.stringify(await plek(G)));
  await straat();
  // 6. vanzelf op in de Water Court: gast, host, en allebei tegelijk
  meld(await open(), 'de Water Court weer open'); for (const r of R) await r.page.evaluate(() => { MPC_WINKEL_WEG.op = 4; });
  for (const [n, wie] of [['de gast', [G]], ['de host', [H]], ['iedereen', [H, G]]]){
    for (const r of R){ await r.page.evaluate(() => { pvp.coop.wc.in = true; zhCarry = 1; }); await zet(r, 3000); } await wacht(500);
    const t0 = Date.now(); for (const r of wie) await dood(r); await wacht(1500);
    meld((await Promise.all(wie.map(r => r.page.evaluate(() => dead)))).every(Boolean), 'Water Court, ' + n + ' dood: hij ligt eerst');
    for (const r of wie){ const ok = await tot(r.page, () => !dead && !stadTrapFade && Math.abs(world - WC.brug) < 60, null, 15000); meld(ok && await r.page.evaluate(() => lives === 1 && zhCarry === 1), 'Water Court, ' + n + ' dood: ' + r.wie + ' staat op bij de brug met 1 leven, zijn hart nog in de tas, na ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s ' + JSON.stringify(await plek(r))); }
    meld(await H.page.evaluate(() => pvp.coop.fase === 'winkel') && await G.page.evaluate(() => pvp.coop.inWinkel), 'Water Court, ' + n + ' dood: geen game over, het potje loopt');
  }
  await straat();
  // 7. de gast gaat alleen weg en komt terug
  await rust(); await rol(H, 'tester'); await G.page.evaluate(() => { pvp.coop.goud = 77; hppotionCarry = 2; dead = false; });
  await G.page.evaluate(() => pauseGame()); meld(await G.page.evaluate(() => /Leave the game/.test(document.getElementById('pzmenu').textContent)), 'bij de gast heet de knop Leave the game'); await foto(G, 'menu_gewone_gast');
  await G.page.click('#pzmenu'); await wacht(1200);
  meld(await H.page.evaluate(() => !!pvp && running && pvp.fase === 'coop' && pvp.spelers.join() === '0'), 'de gast gaat weg: de host speelt door');
  meld(await G.page.evaluate(() => !pvp && !running && getComputedStyle(document.getElementById('btnterug')).display !== 'none'), 'de gast staat in het hoofdmenu met Rejoin Co-op'); await foto(G, 'rejoin');
  const tok = await G.page.evaluate(() => { pvpJoin = () => pvpVerbonden(window.__maakConn('h'), false); document.getElementById('btnterug').click(); return pvpTerugTok; });
  await H.page.evaluate(tok => { const c = window.__maakConn('g1'); c.metadata = { terug: tok }; pvpNieuweGast(c); }, tok);
  meld(await tot(G.page, () => pvp && pvp.coop && running && !laadWacht && pvp.los && !pvp.herin, null, 120000) && await G.page.evaluate(() => pvp.coop.goud === 77 && hppotionCarry === 2), 'Rejoin: de gast is terug met zijn goud en kalebassen');
  // 8. de designer-gast beëindigt het potje
  await rol(G, 'designer'); await tot(H.page, () => dsvIs(1), null, 3000); await rust();
  await G.page.evaluate(() => { pauseGame(); document.getElementById('pzdsbtn').click(); });
  await G.page.click('#pzdseind'); await wacht(400); meld(await H.page.evaluate(() => pvp.fase === 'coop'), 'een klik op End vraagt eerst om een tweede'); await foto(G, 'einde_zeker');
  await G.page.click('#pzdseind');
  for (const r of R) meld(await tot(r.page, () => pvp && pvp.fase === 'lobby' && !running, null, 8000), r.wie + ': de designer-gast stopte het, terug in de lobby');
  for (const r of R){ const f = [...r.fouten].filter(t => !/ERR_(TUNNEL|INTERNET|NAME|CONNECTION)/.test(t)); meld(!f.length, r.wie + ': ' + (f.length ? f.slice(0, 6).join(' | ') : 'geen fouten in de console')); }   // zonder internet: de lettertypes en de log
}
// --kijker gast|host: de designer kijkt mee zonder personage (KIJKER). gast: de laatste gast, uit de lobby, en daarna weg en midden
// in het potje opnieuw erbij. host: de host zelf. node tools/mptest.js --kijker gast --spelers 3 --cb [--kaart ishmul] [--shots map]
async function kijkerProef(R, wie){
  const H = R[0], K = wie === 'host' ? H : R[R.length - 1], S = R.filter(r => r !== K), ks = R.indexOf(K), zou = S.map(r => R.indexOf(r)).join();
  const foto = async (r, n) => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await r.page.screenshot({ path: path.join(shots, 'kijker_' + wie + '_' + n + '.png') }); } };
  const elk = async (f, arg, max) => { for (const r of R) if (!await tot(r.page, f, arg, max)) return r.wie; return null; };
  meld(await S[0].page.evaluate(() => { localStorage.setItem('amir.rol', 'tester'); localStorage.setItem('amir.tester', 'proef'); tlogWieToon(); return getComputedStyle(document.querySelector('#mpamir .mpkijklab')).display === 'none'; }), 'een tester ziet het vinkje niet');
  await K.page.evaluate(() => { localStorage.setItem('amir.rol', 'designer'); tlogWieToon(); });
  await K.page.click('#mpamir .mpkijkvink');
  let mis = await elk(([z, k]) => pvp.spelers.join() === z && kijkers().join() === k, [zou, String(ks)], 5000);
  meld(!mis, 'na het vinkje weet iedereen: spelers ' + zou + ', toeschouwer ' + ks + (mis ? ' (niet bij ' + mis + ')' : ''));
  await K.page.click('#mpamir .mpkijkvink');
  meld(!await elk(n => pvp.spelers.length === n && !kijkers().length, R.length, 5000), 'vinkje uit: hij speelt weer mee');
  await K.page.click('#mpamir .mpkijkvink'); await elk(z => pvp.spelers.join() === z, zou, 5000);
  const alleen = K !== H && S.length === 1;            // de host speelt alleen en de ander kijkt: dan mag Start meteen
  meld(await H.page.evaluate(() => pvpEl('mpstart').disabled) === !alleen, alleen ? 'de host speelt alleen: Start mag meteen' : 'Start wacht nog op de spelers');
  for (const r of S) if (r !== H) await r.page.evaluate(() => pvpEl('mpready').click());
  meld(await tot(H.page, () => !pvpEl('mpstart').disabled, null, 5000), 'iedereen die speelt is Ready: Start mag, zonder Ready van de toeschouwer');
  await wacht(1500); await foto(K, 'lobby');
  console.log('     lobby links: ' + await K.page.evaluate(() => { const m = document.getElementById('mpamir'), l = [...document.querySelectorAll('.mpkijklab')], r = () => { const b = m.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round).join(); }, met = r(); l.forEach(e => e.style.display = 'none'); const zonder = r(); l.forEach(e => e.style.display = ''); return 'met vinkje ' + met + ', zonder ' + zonder; }));
  await H.page.evaluate(() => mpStart());
  mis = await elk(() => running && !laadWacht && pvp.los, null, 240000); meld(!mis, 'iedereen geladen' + (mis ? ' (niet: ' + mis + ')' : ''));
  const rust = () => H.page.evaluate(() => { const C = pvp.coop; C.rij = []; C.fase = 'wacht'; C.klok = 9999; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  const zet = (r, x) => r.page.evaluate(x => { world = x; ph = terrainH(x); pvh = 0; onGround = true; jump = null; }, x);
  const kijk = async wat => {
    const ok = await tot(K.page, () => { const p = kijkerNaar(), g = p != null && pvp.anders[p].g; return kijkerIk() && dead && g && Math.abs(world - g.x) < 60 && Math.abs(camEase - g.x) < 700; }, null, 15000);
    meld(ok, wat + ' ' + await K.page.evaluate(() => { const p = kijkerNaar(), g = p != null && pvp.anders[p].g; return JSON.stringify({ volgt: p, wereld: Math.round(world), cam: Math.round(camEase), speler: g && Math.round(g.x), dood: dead }); }));
  };
  if (opt('--epkaart', null)){                         // een Co-op episode: het level eindigt zonder hem, en hij gaat mee naar het volgende
    const lv = () => K.page.evaluate(() => pvp.coop.ep.i + ' ' + level.name), eerst = await lv();
    for (const r of S) await r.page.evaluate(() => { godMode = true; MPC_LEIBAND.max = 1e9; });
    await H.page.evaluate(() => { MPC_LEIBAND.max = 1e9; for (const sp of level.spawns) sp.used = true; if (level.hinder) level.hinder.length = 0; });
    await zet(S[0], -900); await wacht(1500); await kijk('episode: de camera volgt een speler'); await foto(K, 'episode');
    const eind = await H.page.evaluate(() => levelEndX());
    for (const r of S) await zet(r, eind);
    mis = await elk(i => pvp.coop.ep.i === i && running && !laadWacht && pvp.los && pvp.coop.fase === 'ep', 1, 120000);
    meld(!mis, 'het level is gehaald zonder de toeschouwer: iedereen in het volgende (' + eerst + ' naar ' + await lv() + ')' + (mis ? ' niet: ' + mis : ''));
    await wacht(1500); await kijk('en daar kijkt hij verder');
    for (const r of S) await r.page.evaluate(() => { godMode = false; invuln = 0; amirSterf(); });
    mis = await elk(() => pvp.coop.fase === 'uit', null, 25000); meld(!mis, 'alle spelers dood: game over' + (mis ? ' niet: ' + mis : '')); await wacht(2500); await foto(K, 'episode_eind');
    for (const r of S) await r.page.evaluate(() => mpCoopOpnieuw());
    mis = await elk(() => running && !laadWacht && pvp.los && pvp.coop.fase === 'ep', null, 90000); meld(!mis, 'opnieuw, zonder de toeschouwer' + (mis ? ' niet: ' + mis : '')); await wacht(1500); await kijk('en hij kijkt weer mee');
    for (const r of R){ const f = [...r.fouten].filter(t => /pageerror|TypeError|ReferenceError|404/.test(t)); meld(!f.length, r.wie + ': ' + (f.length ? f.slice(0, 5).join(' | ') : 'geen fouten')); }
    return;
  }
  await rust(); await zet(S[0], -900); await zet(S[S.length - 1], S.length > 1 ? -2600 : -900); await wacht(1500);
  await kijk('de camera volgt een speler');
  const geen = await Promise.all(S.map(r => r.page.evaluate(k => !pvpAnderen().includes(k) && !document.querySelectorAll('#mptk .mptk')[pvp.spelers.length - 1], ks)));
  meld(geen.every(Boolean), 'de spelers zien geen Amir en geen kaartje van de toeschouwer');
  meld(await K.page.evaluate(() => getComputedStyle(document.getElementById('lives')).display === 'none' && /^Spectating /.test(pvpEl('mpkijk').textContent)), 'zijn scherm: geen levens, wel naar wie hij kijkt');
  await foto(K, 'volgt');
  if (S.length > 1){
    const a = await K.page.evaluate(() => kijkerNaar()); await K.page.keyboard.press('ArrowRight', { delay: 150 }); await wacht(1500);
    meld(await K.page.evaluate(() => kijkerNaar()) !== a, 'pijl rechts: de andere speler'); await kijk('en de camera gaat mee');
    await foto(K, 'wissel');
  }
  // vijanden: hij ziet ze, en ze gaan nooit op hem af
  await H.page.evaluate(() => { const C = pvp.coop; C.ronde = 2; C.klok = 0; });   // ronde 3 begint via de gewone weg, dus ook wapHoud mag niet op hem wachten
  for (const r of S) await r.page.evaluate(() => { godMode = true; });
  meld(await tot(H.page, () => mpcLevend().n > 0, null, 20000), 'er komen vijanden');
  const n = await tot(K.page, () => MPC_LIJSTEN.some(q => !q.los && q.l().length), null, 8000); await wacht(4000);
  meld(n && await H.page.evaluate(k => !MPC_LIJSTEN.some(q => q.l().some(o => o.mpDoel === k)), ks), 'de toeschouwer ziet ze, en geen vijand kiest hem');
  await foto(K, 'gevecht');
  // de winkel: de spelers erheen, de toeschouwer blijft kijken; Ready van de spelers is genoeg
  await rust();
  await H.page.evaluate(() => { pvpZend({ t: 'winkel', g: false }); mpcWinkelIn(false, null); }); await wacht(6500);
  await kijk('in de winkel volgt hij nog steeds'); await foto(K, 'winkel');
  meld(await K.page.evaluate(() => dead && !winkelUIAan), 'en hij staat er zelf niet op');
  await H.page.evaluate(() => { pvpZend({ t: 'winkelUit' }); mpcWinkelUit(); }); await wacht(2500); await rust();
  // weg en midden in het potje er weer bij
  if (K !== H){
    await K.page.evaluate(() => toMenu());
    mis = null; for (const r of S) if (!await tot(r.page, z => pvp && pvp.fase === 'coop' && running && !kijkers().length && pvp.spelers.join() === z, zou, 6000)) mis = r.wie;
    meld(!mis && await K.page.evaluate(() => !pvp && !document.body.classList.contains('kijker')), 'hij stopt: de spelers spelen door' + (mis ? ' (niet: ' + mis + ')' : ''));
    await K.page.evaluate(() => { showMenu('menuPvp'); pvpVerbonden(window.__maakConn('h'), false); });
    await H.page.evaluate(i => { const c = window.__maakConn('g' + i); c.metadata = { kijker: 1 }; pvpNieuweGast(c); }, ks);
    meld(await tot(K.page, () => pvp && pvp.coop && running && !laadWacht && pvp.los && pvp.mij >= PVP.max, null, 240000), 'midden in het potje er weer bij (slot ' + await K.page.evaluate(() => pvp && pvp.mij) + ')');
    await wacht(1500); await kijk('en hij kijkt weer mee'); await foto(K, 'erbij');
  }
  // alle spelers dood: game over, ook al is de toeschouwer er nog
  for (const r of S) await r.page.evaluate(() => { godMode = false; invuln = 0; amirSterf(); });
  mis = await elk(() => pvp.coop.fase === 'uit' && pvpEl('mpeind').classList.contains('on'), null, 25000); meld(!mis, 'alle spelers dood: game over bij iedereen' + (mis ? ' (niet: ' + mis + ')' : ''));
  await foto(K, 'eind');
  for (const r of S) await r.page.evaluate(() => mpCoopOpnieuw());
  mis = await elk(() => running && !laadWacht && pvp.los && pvp.coop.fase !== 'uit', null, 120000); meld(!mis, 'de spelers drukken Shift+O: opnieuw, zonder de toeschouwer' + (mis ? ' (niet: ' + mis + ')' : ''));
  await wacht(1500); await kijk('na opnieuw starten kijkt hij weer mee');
  // een Reset uit het vak Designer, en terug naar de lobby
  await S[0].page.evaluate(() => { godMode = false; invuln = 0; amirSterf(); }); await tot(K.page, p => pvpAnderNu(p).d, R.indexOf(S[0]), 5000);
  await K.page.evaluate(p => dsvReset(p), R.indexOf(S[0])); meld(await tot(S[0].page, () => !dead && lives === levensStart(), null, 6000), 'de toeschouwer zet een dode speler weer op zijn voeten');
  await H.page.evaluate(() => toMenu()); mis = await elk(() => pvp && pvp.fase === 'lobby' && !document.body.classList.contains('kijker'), null, 10000);
  meld(!mis && await K.page.evaluate(() => kijkerIk() && document.querySelector('#mpamir .mpkijkvink').checked), 'terug in de lobby, met het vinkje nog aan');
  for (const r of R){ const f = [...r.fouten].filter(t => !/ERR_(TUNNEL|INTERNET|NAME|CONNECTION)|^40\d|^50[34]/.test(t) && !/Failed to load resource/.test(t)); meld(!f.length, r.wie + ': ' + (f.length ? f.slice(0, 5).join(' | ') : 'geen fouten in de console')); }
}
// --doodzicht: de gast ligt dood en kijkt mee met de host, die vlak voor de rand van Ishmul staat: de camera van de gast
// komt niet voorbij de rand (de Water Court blijft onzichtbaar). node tools/mptest.js --doodzicht --spelers 2
async function doodZichtProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await G.page.evaluate(() => { world = -1500; ph = terrainH(world); dead = true; lives = 0; });
  await H.page.evaluate(() => { world = cliffAt().wall - 10; ph = terrainH(world); });
  meld(await tot(G.page, () => mpCoopCam() !== null && Math.abs(camEase - Math.min(mpCoopCam(), randCam())) < 5, null, 8000),
       'gast dood: de camera staat bij de host (' + await G.page.evaluate(() => JSON.stringify({ cam: Math.round(camEase), host: Math.round(mpCoopCam()), rand: Math.round(randCam()) })) + ')');
  meld(await G.page.evaluate(() => camEase <= randCam() + 1), 'gast dood: de camera komt niet voorbij de rand');
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await G.page.screenshot({ path: path.join(shots, 'doodzicht_gast.png') }); }
}
async function karavaanProef(R){
  const H = R[0], G = R[1];
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await H.page.evaluate(() => { world = -1000; ph = terrainH(world); });
  await G.page.evaluate(() => { world = -1300; ph = terrainH(world); });
  for (const r of R) meld(await r.page.evaluate(() => !pvp.coop.wc && !level.rechtsWall && cliffAt().wall < WC.dorpX), r.wie + ': geen Water Court, de map houdt op bij de wacht (' + await r.page.evaluate(() => cliffAt().wall) + ')');
  meld(await tot(H.page, () => kv && !kv.pauze && kv.gemeld, null, 5000), 'host: de karavaan is los, de melding');
  for (const r of R) meld(await tot(r.page, () => /caravan is approaching/.test(hintEl.textContent) && !hintEl.classList.contains('gone'), null, 4000), r.wie + ': de witte tekst "' + await r.page.evaluate(() => hintEl.textContent) + '"');
  for (const r of R) meld(await tot(r.page, () => kvTrapAlfa() > 0.9, null, 4000), r.wie + ': de opstapjes staan er');
  await H.page.evaluate(() => { world = -1100; ph = 771; });
  await wacht(2500);
  meld(await H.page.evaluate(() => kv.fase === 'wacht'), 'alleen de host op een dak: de kar wacht (' + await H.page.evaluate(() => kv.fase) + ')');
  for (const r of R) meld(await r.page.evaluate(() => /When you leave the roof/.test(hintEl.textContent)) === (r === H), r.wie + ': tekst "' + await r.page.evaluate(() => hintEl.textContent) + '"');
  await G.page.evaluate(() => { world = -2900; ph = 771; });
  meld(await tot(H.page, () => kv.fase !== 'wacht', null, 6000), 'iedereen op een dak: de kar vertrekt');
  meld(await tot(G.page, () => kv.fase !== 'wacht' && kvTrapAlfa() < 0.5, null, 4000), 'gast: de kar rijdt, de opstapjes weg');
  for (const r of R) meld(await tot(r.page, () => hintEl.classList.contains('gone'), null, 3000), r.wie + ': de tekst is weg');
  meld(await tot(G.page, () => kv.x > -4000 && bandieten.length === 2 && hyenas.length === 4 && schildmannen.length === 2 && kruisbogen.length === 2, null, 15000), 'gast ziet de kar en het konvooi (' + await G.page.evaluate(() => JSON.stringify({ x: Math.round(kv.x), b: bandieten.length, h: hyenas.length, s: schildmannen.length, k: kruisbogen.length })) + ')');
  meld(await tot(G.page, () => kvW.kv === kv && kvW.fase === 'rij' && !kvW.remGehad && Object.keys(kvW.buf).length === 8, null, 4000), 'gast: het wielgeluid volgt de rit (KV.wiel, ' + await G.page.evaluate(() => Object.keys(kvW.buf).length) + ' buffers)');
  meld(await tot(H.page, () => kv.fase === 'staat', null, 30000), 'de kar staat op de brug (' + await H.page.evaluate(() => Math.round(kv.x)) + ', alarm ' + await H.page.evaluate(() => kv.alarm) + ')');
  for (const r of R) meld(await tot(r.page, () => kvW.remGehad && !kvW.loop, null, 3000), r.wie + ': geremd (stop.mp3) en geen rolgeluid meer');
  for (const r of R) meld(await r.page.evaluate(() => kvCamAan()), r.wie + ': de camera kijkt omlaag (camY ' + await r.page.evaluate(() => Math.round(camY)) + ')');
  if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'kv_' + r.wie + '.png') });
  await G.page.evaluate(() => { world = -2500; ph = 0; });   // de gast springt horizontaal van het dak, de straat op
  meld(await tot(H.page, () => kv.alarm, null, 4000), 'de gast van het dak: alarm');
  meld(await tot(G.page, () => kv.alarm && /spotted/.test(hintEl.textContent), null, 3000), 'gast: alarm en de melding');
  await wacht(600);                                    // de host blijft op het dak: hij houdt het beeld van de straat (kvCamAan)
  meld(await H.page.evaluate(() => kvCamAan() && kvCamX(world) !== null), 'host nog op het dak na het alarm: de camera kijkt nog omlaag');
  meld(await G.page.evaluate(() => !kvCamAan()), 'gast van het dak: zijn eigen camera is weer gewoon');
  await H.page.evaluate(() => { world = -1300; ph = 0; });   // nu de host van het dak: uit, en terug op het dak blijft het uit
  meld(await tot(H.page, () => !kvCamAan(), null, 2000), 'host van het dak: de camera is weer gewoon');
  await H.page.evaluate(() => { world = -1100; ph = 771; }); await wacht(400);
  meld(await H.page.evaluate(() => !kvCamAan()), 'host terug op het dak na het alarm: de camera blijft gewoon');
  await H.page.evaluate(() => { for (const m of kv.leden){ m.hp = 0; if (schildmannen.includes(m)) schbSterf(m); else m.state = 'dood'; } });
  for (const r of R) meld(await tot(r.page, () => pvp.coop.fase === 'uit' && pvp.coop.eind && pvp.coop.eind.kar === 1 && /caravan is yours/.test(document.getElementById('mpeind').textContent), null, 8000), r.wie + ': gewonnen, "The caravan is yours!"');
  if (shots) await H.page.screenshot({ path: path.join(shots, 'kv_eind.png') });
}
// --heist: The Heist (HEIST). De kaart in de lobby, ronde 1 met een vaste proefpuzzel (proefW: zweepman, zware schildbandiet,
// hyena, kruisboog, twee zakken), iedereen op een dak, de kar rijdt en stopt (de gast ziet de leden, ook de zweepman), de
// gast van het dak is alarm, de zakken vallen en geven slangen die meetellen, het konvooi dood opent de kist op de kar (de
// gast drukt E: ieder bonusgoud), alles dood is de ronde; dan ronde 3 met de
// winkel erna: de Water Court open, Ready, terug, en de pauze naar ronde 4. node tools/mptest.js --heist --spelers 2
async function heistProef(R){
  const H = R[0], G = R[1];
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  const kaart = await H.page.evaluate(() => { const el = document.createElement('div'); raidKaartVul(el, 2); return el.textContent; });
  meld(/The Heist/.test(kaart) && /hide on the roofs/.test(kaart), 'de kaart van The Heist: "' + kaart.slice(0, 90) + '..."');
  meld(await H.page.evaluate(() => heistSpawns(HEIST.puzzels[29].leden, 2).length === HEIST.puzzels[29].leden.length + 2), 'na ronde 10: extra leden achteraan');
  // de lobby-instellingen: uitgezette soorten worden de vervanger (de hyena blijft), het beginniveau en de extra leden
  meld(await H.page.evaluate(() => { const R = { heistUit: { krb: true, zweep: true, hyena: true }, heistVervang: 'chaser' };
    const sp = heistSpawns([['krb', 1], ['zweep', 2], ['hyena', 3], ['bandiet', 4]], 0, R);
    return sp[0].chaser && sp[1].chaser && sp[2].k === 'hyenas' && sp[3].k === 'bandiet' && !sp[3].chaser; }), 'uitgezette soorten worden een chaser, de hyena blijft');
  meld(await H.page.evaluate(() => { const a = heistNiveau(1, { heistBegin: 4 }), b = heistNiveau(9, { heistBegin: 4, heistErbij: 2 });
    return a.n === 4 && a.extra === 0 && b.n === 10 && b.extra === 4 && HEIST.kist.goud(b.d) > HEIST.kist.goud(a.d) && HEIST.kist.goud(10) === 24 && HEIST.kist.goud(40) === 24; }), 'beginniveau 4: ronde 1 is niveau 4, ronde 9 niveau 10 met vier extra (twee per ronde)');
  meld(await H.page.evaluate(() => HEIST.puzzels.length >= 100 && [1,2,3,4,5,6,7,8,9,10].every(n => HEIST.puzzels.filter(p => p.n === n).length >= 10) && HEIST.puzzels.every(p => p.leden.some(l => l[0] !== 'hyena') && p.leden.filter(l => l[0] === 'hyena').length >= 2 && p.leden.every(l => HEIST.soort[l[0]]) && (p.kooitjes || []).length <= 2)
    && HEIST.puzzels.filter(p => p.leden.some(l => l[0] === 'reinier')).every(p => p.n >= 6) && [6,7,8,9,10].every(n => HEIST.puzzels.some(p => p.n === n && p.leden.some(l => l[0] === 'reinier')))), 'ruim honderd puzzels, tien of meer per niveau, overal een mens en twee hyena\'s voor de kar, Reinier op elk niveau vanaf 6 en nooit eerder');
  meld(await H.page.evaluate(() => { const R = { heistUit: { reinier: true } }; heistZak = {}; const uit = []; for (let i = 0; i < 12; i++) uit.push(heistTrek(7, R)); heistZak = {}; return uit.every(p => !p.leden.some(l => l[0] === 'reinier')); }), 'Reinier uit: de knikkerzak trekt geen konvooi met Reinier');
  // twee vaste proefkonvooien (niet uit de lijst, die verandert), met elke soort erin
  for (const r of R) await r.page.evaluate(() => HEIST.puzzels.push(
    { id: 'proefW', n: 0, naam: 'Whip Point', stop: -2500, leden: [['schb_m', 4.5], ['hyena', 3.7], ['zweep', 3.3], ['krb', -0.8]], zakken: ['zwart', 'knock'] },
    { id: 'proefL', n: 0, naam: 'Lone Rider', stop: -2070, leden: [['bandiet', -3.7]], zakken: ['knock'] },
    { id: 'proefK', n: 0, naam: 'Cage and Axe', stop: -2070, leden: [['kooi', 4.4], ['hyena', 1.6], ['hyena', 1.0], ['kooi_d', -1.5], ['reinier', -3.0]], zakken: [], kooitjes: [2, 1] }));
  await H.page.evaluate(() => { heistTrek = () => HEIST.puzzels.find(p => p.id === 'proefW'); pvp.coop.klok = 0.2; });
  for (const r of R) meld(await tot(r.page, () => kv && level.karavaan.heist && level.karavaan.stop === -2500 && kv.zakken.length === 2, null, 6000), r.wie + ': ronde 1, de karavaan van Whip Point (stop ' + await r.page.evaluate(() => kv && kv.stop) + ')');
  meld(await tot(H.page, () => pvp.coop.ronde === 1 && pvp.coop.fase === 'golf' && !kv.pauze && kv.gemeld, null, 4000), 'host: ronde 1 loopt, de melding');
  for (const r of R) meld(await tot(r.page, () => kvTrapAlfa() > 0.9, null, 4000), r.wie + ': de opstapjes staan er');
  await H.page.evaluate(() => { world = -1100; ph = 771; });
  await G.page.evaluate(() => { world = -2900; ph = 771; });
  meld(await tot(H.page, () => kv.fase !== 'wacht', null, 6000), 'iedereen op een dak: de kar vertrekt');
  meld(await tot(H.page, () => kv.fase === 'rij' && zweepmannen.length === 1 && zweepmannen[0].state === 'loop', null, 4000), 'host: de zweepman loopt mee in formatie');
  meld(await tot(G.page, () => zweepmannen.length === 1 && schildmannen.length === 1 && hyenas.length === 1 && kruisbogen.length === 1, null, 15000), 'gast ziet het konvooi (' + await G.page.evaluate(() => JSON.stringify({ z: zweepmannen.length, s: schildmannen.length, h: hyenas.length, k: kruisbogen.length })) + ')');
  meld(await tot(H.page, () => kv.fase === 'staat' && Math.abs(kv.x + 2500) < 5, null, 30000), 'de kar staat op de stop (-2500: ' + await H.page.evaluate(() => Math.round(kv.x)) + ')');
  meld(await H.page.evaluate(() => zweepmannen[0].state === 'idle' && schildmannen[0].mpSoort === 'schildman' && schildmannen[0].mpHard), 'host: de zweepman staat stil, de leden tellen mee (mpSoort)');
  if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'heist_' + r.wie + '.png') });
  await G.page.evaluate(() => { world = -2300; ph = 0; });
  meld(await tot(H.page, () => kv.alarm, null, 4000), 'de gast van het dak: alarm');
  meld(await tot(H.page, () => snakes.filter(q => q.mpSoort === 'slang').length === 2, null, 5000), 'twee slangen uit de zakken, ze tellen mee (' + await H.page.evaluate(() => snakes.map(q => q.kind || q.soort).join(',')) + ')');
  await H.page.evaluate(() => { for (const m of kv.leden){ m.hp = 0; if (schildmannen.includes(m)) schbSterf(m); else m.state = 'dood'; } });
  await wacht(500);
  meld(await H.page.evaluate(() => pvp.coop.fase === 'golf'), 'de slangen leven nog: de ronde loopt door');
  // de kist op de kar: het konvooi is dood, dus open bij iedereen; de gast drukt E bij de kar en ieder krijgt het bonusgoud
  for (const r of R) meld(await tot(r.page, () => heistKist.st === 'open' && heistKist.goud === HEIST.kist.goud(1), null, 3000), r.wie + ': de kist op de kar is open (' + await r.page.evaluate(() => heistKist.st + ', ' + heistKist.goud + ' goud') + ')');
  const goudVoor = await Promise.all(R.map(r => r.page.evaluate(() => pvp.coop.goud)));
  await G.page.evaluate(() => { world = kv.x; ph = terrainH(world); onGround = true; jump = null; });
  await wacht(200);
  if (shots){ await wacht(400); await G.page.screenshot({ path: path.join(shots, 'heist_kist.png') }); }
  meld(await G.page.evaluate(() => heistKistBij() && (eDruk(), true)), 'de gast staat bij de kar en drukt E');
  for (const [i, r] of R.entries()) meld(await tot(r.page, v => heistKist.st === 'leeg' && pvp.coop.goud > v, goudVoor[i], 3000), r.wie + ': de kist is leeg, bonusgoud (' + goudVoor[i] + ' naar ' + await r.page.evaluate(() => pvp.coop.goud) + ')');
  await H.page.evaluate(() => mpcZet(mpcLijst('snakes'), []));
  meld(await tot(H.page, () => pvp.coop.fase === 'wacht' && pvp.coop.kills >= 4, null, 4000), 'alles dood: ronde 1 overleefd (kills ' + await H.page.evaluate(() => pvp.coop.kills + ' fase ' + pvp.coop.fase + ' levend ' + JSON.stringify(mpcLevend()) + ' ' + MPC_LIJSTEN.filter(q => !q.los).map(q => q.k + ':' + q.l().filter(o => o.mpSoort && mpcLeeft(o)).map(o => o.mpSoort + '/' + o.state).join('|')).filter(t => !/:$/.test(t)).join(' ') + ' zak ' + kv.zakken.map(z => z.st).join(',')) + ', score ' + await H.page.evaluate(() => pvp.coop.score) + ')');
  // ronde 2: de kooiman (gewoon en duel) en Reinier lopen mee in formatie, twee kooitjes met drie schorpioenen op de kar
  await H.page.evaluate(() => { pvp.coop.klok = 0.2; heistTrek = () => HEIST.puzzels.find(p => p.id === 'proefK'); });
  for (const r of R) meld(await tot(r.page, () => kv && !kv.alarm && kv.kooitjes.length === 2 && level.karavaan.stop === -2070, null, 6000), r.wie + ': ronde 2, Cage and Axe met twee kooitjes');
  await H.page.evaluate(() => { world = -1100; ph = 771; });
  await G.page.evaluate(() => { world = -2900; ph = 771; });
  meld(await tot(H.page, () => kv.fase === 'rij' && kooimannen.length === 2 && reinieren.length === 1, null, 8000), 'host: de kar rijdt, twee kooimannen en Reinier');
  meld(await tot(H.page, () => kooimannen.every(k => k.kvPlek != null && k.state === 'drag') && reinieren[0].kvPlek != null && reinieren[0].st === 'loop' && kooimannen.some(k => k.duel), null, 3000),
    'host: ze lopen mee in formatie (' + await H.page.evaluate(() => kooimannen.map(k => k.state + (k.duel ? '/duel' : '')).join(',') + ' rei ' + (reinieren[0] && reinieren[0].st)) + ')');
  meld(await tot(G.page, () => kooimannen.length === 2 && reinieren.length === 1, null, 8000), 'gast ziet de kooimannen en Reinier');
  meld(await tot(H.page, () => kv.fase === 'staat', null, 30000), 'de kar staat (' + await H.page.evaluate(() => Math.round(kv.x)) + ')');
  meld(await H.page.evaluate(() => reinieren[0].st === 'rust' && kooimannen.every(k => k.frame === 0)), 'host: stil staan ze in rust');
  if (shots){ await wacht(500); await H.page.screenshot({ path: path.join(shots, 'heist_kooi_staat.png') }); await G.page.screenshot({ path: path.join(shots, 'heist_kooi_gast.png') }); }
  await H.page.evaluate(() => { kvAlarm(); });
  meld(await tot(H.page, () => reinieren[0].st !== 'rust' && reinieren[0].kvPlek == null, null, 3000), 'alarm: Reinier gaat op je af (' + await H.page.evaluate(() => reinieren[0].st) + ')');
  if (shots){ await wacht(900); await G.page.screenshot({ path: path.join(shots, 'heist_kooi_val.png') }); }
  meld(await tot(H.page, () => scorps.filter(q => q.mpSoort === 'scorp').length === 3 && kv.kooitjes.every(k => k.st === 'leeg'), null, 6000), 'drie schorpioenen uit de kooitjes, ze tellen mee (' + await H.page.evaluate(() => scorps.length + ' ' + kv.kooitjes.map(k => k.st + k.n).join(',')) + ')');
  meld(await tot(G.page, () => scorps.length === 3, null, 4000), 'gast ziet de drie schorpioenen');
  await H.page.evaluate(() => { HEIST.kist.wacht = 1; for (const m of kv.leden){ m.hp = 0; if (m.st) m.st = 'dood'; else m.state = 'dood'; } mpcZet(mpcLijst('scorps'), []); });
  meld(await tot(H.page, () => pvp.coop.fase === 'wacht' && pvp.coop.ronde === 2, null, 8000), 'alles dood: ronde 2 overleefd (' + await H.page.evaluate(() => pvp.coop.fase + ' ' + JSON.stringify(mpcLevend())) + ')');
  // ronde 3, met de winkel erna (winkelNa 3)
  await H.page.evaluate(() => { pvp.regels.coop.winkelNa = 3; pvp.coop.ronde = 2; pvp.coop.klok = 0.2; heistTrek = () => HEIST.puzzels.find(p => p.id === 'proefL'); });
  for (const r of R) meld(await tot(r.page, () => kv && !kv.alarm && level.karavaan.stop === -2070, null, 6000), r.wie + ': ronde 3, een nieuwe kar (Lone Rider)');
  await H.page.evaluate(() => { world = -1100; ph = 771; });
  await G.page.evaluate(() => { world = -2900; ph = 771; });
  meld(await tot(H.page, () => kv.fase !== 'wacht' && kv.leden.length === 1, null, 8000), 'weer iedereen op een dak: de kar vertrekt');
  await H.page.evaluate(() => { kvAlarm(); });
  await wacht(300);
  await H.page.evaluate(() => { for (const m of kv.leden){ m.hp = 0; if (schildmannen.includes(m)) schbSterf(m); else m.state = 'dood'; } });
  await H.page.evaluate(() => { HEIST.kist.wacht = 1; });   // niemand gaat naar de kist: de ronde wacht er even op, dan door
  await tot(H.page, () => snakes.some(q => q.mpSoort === 'slang'), null, 4000);
  await H.page.evaluate(() => mpcZet(mpcLijst('snakes'), []));
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'open', null, 15000), r.wie + ': na ronde 3 de Water Court open');
  for (const r of R) await r.page.evaluate(() => { world = WC.grens + 40; ph = terrainH(world); onGround = true; jump = null; facing = -1; });
  await wacht(400);
  for (const r of R){ await r.page.evaluate(() => eDruk()); await wacht(300); await r.page.evaluate(() => eDruk()); await wacht(400); }
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'terug', null, 5000), r.wie + ': iedereen Ready');
  await H.page.evaluate(() => { world = -1000; ph = terrainH(world); });
  await G.page.evaluate(() => { world = -1300; ph = terrainH(world); });
  for (const r of R) meld(await tot(r.page, () => !pvp.coop.wc && !pvp.coop.inWinkel, null, 6000), r.wie + ': terug in Ishmul');
  meld(await tot(H.page, () => pvp.coop.fase === 'wacht' && pvp.coop.ronde === 3, null, 4000), 'de pauze naar ronde 4');
  await H.page.evaluate(() => { pvp.coop.klok = 0.2; heistTrek = n => HEIST.puzzels.find(p => p.n === n); });
  for (const r of R) meld(await tot(r.page, () => { const p = HEIST.puzzels.find(q => q.n === 4); return level.karavaan.stop === p.stop && kv && !kv.alarm; }, null, 6000), r.wie + ': ronde 4 (de eerste puzzel van niveau 4)');
  if (shots) await H.page.screenshot({ path: path.join(shots, 'heist_r4.png') });
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --heist --tweekar: vier spelers en twee karren (27-12-2026). Het aantal spelers wordt nagebootst in een stap zonder beeld
// ertussen; daarna spelen host en gast echt een konvooi met de kleine kar voor, een met hem achter, en een gewoon konvooi
async function tweeKarProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; HEIST.kist.wacht = 1; });
  const set = await H.page.evaluate(() => {
    const echt = pvp.spelers, uit = {}, trek = (n, solo) => { pvp.spelers = Array.from({ length: n }, (_, i) => i); pvp.solo = solo; const l = [];
      heistZak = {}; for (let v = 1; v <= 10; v++) for (let i = 0; i < 12; i++) l.push(heistTrek(v, {}));
      const R = { start: 3, erbij: 1, vij: Object.fromEntries(MP_SOORTEN.map(q => [q.k, q.k === 'reinier' ? 'uit' : q.var ? 'beide' : 'aan'])) }, C = {};
      const k = []; for (let r = 1; r <= 12; r++) k.push(kvRondeKies(r, R, C));
      return { vier: l.filter(p => HEIST.vier.includes(p)).length, oud: l.filter(p => HEIST.puzzels.includes(p)).length, kvier: k.filter(q => HEIST.vier.includes(q.p)).length, kver: Math.max(...k.map(q => Math.abs(q.p.c - q.doel))) }; };
    uit.een = trek(1, true); uit.twee = trek(2, false); uit.drie = trek(3, false); uit.vier = trek(4, false);
    pvp.spelers = [0, 1, 2, 3]; heistZak = {}; const a = heistTrek(4, {}); pvp.spelers = [0, 1, 2]; const b = heistTrek(4, {});   // een speler gaat weg
    uit.weg = HEIST.vier.includes(a) && HEIST.puzzels.includes(b);
    pvp.spelers = [0, 1, 2, 3]; uit.rei = Array.from({ length: 24 }, () => heistTrek(7, { heistUit: { reinier: true } })).every(p => !heistLeden(p).some(l => l[0] === 'reinier'));
    pvp.spelers = echt; pvp.solo = undefined; heistZak = {}; return uit;
  });
  for (const k of ['een', 'twee', 'drie']) meld(set[k].oud === 120 && set[k].vier === 0 && set[k].kvier === 0, k + ' speler(s): de oude set, in The Heist en op Ishmul ' + JSON.stringify(set[k]));
  meld(set.vier.vier === 120 && set.vier.oud === 0 && set.vier.kvier === 12 && set.vier.kver < 1.5, 'vier spelers: de set voor vier, in The Heist en op Ishmul ' + JSON.stringify(set.vier));
  meld(set.weg && set.rei, 'gaat er een weg, dan is de volgende ronde weer de oude set; Reinier uit trekt geen Reinier');
  meld(await G.page.evaluate(() => [...HEIST.puzzels, ...HEIST.vier].every(p => heistPuzzel(p.id) === p)), 'elke id is overal te vinden en komt een keer voor');
  meld(await H.page.evaluate(() => HEIST.vier.filter(p => p.n === 10).every(p => [0, 1, 5, 12, 40].every(x => {
    const e = heistExtraVier(p, x), k = q => (q.zakken || []).length + (q.kooitjes || []).reduce((a, b) => a + b, 0), n = heistLeden(p).length + k(p) + (p.kar2 ? k(p.kar2) : 0);
    return e.length === Math.min(x, 12, 30 - n) && new Set(e.map(l => l[1].toFixed(2))).size === e.length && n + e.length <= 30; }))), 'na niveau 10: extra leden, elk een eigen plek, nooit meer dan 30 tegelijk');
  meld(await H.page.evaluate(() => { const U = { krb: true, bandiet: true, schb_m: true }, q = heistSpawns(HEIST.vier.find(p => p.n === 9).leden, 0, { heistUit: U, heistVervang: 'chaser' }, true);
    return q.every(s => s.k !== 'kruisboogbandiet' && !(s.k === 'schildman' && s.niveau === 'moeilijk')); }), 'uitgezette soorten worden ook hier vervangen');
  const kies = await H.page.evaluate(() => { const l = HEIST.vier.filter(p => p.kar2 && p.zakken.concat(p.kar2.zakken).length), v = l.find(p => p.kar2.plek > 0), a = l.find(p => p.kar2.plek < 0); return [v.id, a.id]; });
  for (const [nr, id] of kies.entries()){
    const w = nr ? 'de kleine achter' : 'de kleine voor';
    await H.page.evaluate(id => { heistTrek = () => heistPuzzel(id); pvp.coop.klok = 0.2; }, id);
    for (const r of R) meld(await tot(r.page, id => { const p = heistPuzzel(id); return kv && !kv.alarm && kv.twee && kv.twee.plek === p.kar2.plek && kv.kar === KV.karren.groot && kv.twee.kar === KV.karren.klein && kv.twee.zakken.length === p.kar2.zakken.length; }, id, 8000), r.wie + ': ' + id + ' staat klaar met twee karren, ' + w);
    await H.page.evaluate(() => { world = -1100; ph = 771; });
    await G.page.evaluate(() => { world = -2900; ph = 771; });
    meld(await tot(H.page, () => kv.fase === 'rij', null, 10000), 'iedereen op een dak: de stoet vertrekt');
    meld(await H.page.evaluate(id => { const p = heistPuzzel(id), A = kvAw(); return kv.leden.length === heistLeden(p).length && kv.leden.filter(m => m.kvTrek && Math.abs((m.x - kv.twee.x) / A - 1) < 0.4).length === 2; }, id), 'host: alle leden lopen mee, twee trekkers voor de kleine kar');
    await wacht(4000);
    const rij = await Promise.all(R.map(r => r.page.evaluate(() => ({ d: (kv.twee.x - kv.x) / kvAw(), w: kv.twee.afst, x: kv.twee.x }))));
    meld(Math.abs(rij[0].d - rij[1].d) < 0.02 && Math.abs(rij[0].x - rij[1].x) < 90 && rij.every(q => q.w > 200), 'onderweg: de tweede kar rijdt bij host en gast op dezelfde afstand, met draaiende wielen ' + JSON.stringify(rij));
    meld(await tot(H.page, () => kv.fase === 'staat', null, 40000), 'de stoet staat stil');
    meld(await tot(G.page, n => kv.fase === 'staat' && [bandieten, hyenas, kruisbogen, schildmannen, zweepmannen, kooimannen, reinieren].flat().filter(m => m.kvLid).length === n, await H.page.evaluate(() => kv.leden.length), 8000), 'gast: de stoet staat, met alle leden (' + await G.page.evaluate(() => MPC_LIJSTEN.map(q => [q.k, q.l().length]).filter(q => q[1]).join(' ')) + ')');
    if (shots) for (const r of R){ fs.mkdirSync(shots, { recursive: true }); await r.page.screenshot({ path: path.join(shots, 'tweekar_' + nr + '_' + r.wie + '.png') }); }
    // de grondklap: elke kar houdt de golf aan zijn eigen rand tegen, en alleen de geraakte schuift
    const gk = await H.page.evaluate(() => { const S = []; kvPer(() => S.push(kvKarSpan(0))); const [g, k] = S, L = Math.min(g[0], k[0]) - 50, R = Math.max(g[1], k[1]) + 50, links = g[0] < k[0] ? g : k, rechts = g[0] < k[0] ? k : g;
      const goed = kvKarGolf(L, R, 0) === links[0] && kvKarGolf(R, L, 0) === rechts[1] && kvKarGolf((links[1] + rechts[0]) / 2, R, 0) === rechts[0];
      window.__x = [kv.x, kv.twee.x]; kvKarKlap(1, k[0], 0); return goed; });
    await wacht(900);
    const na = await H.page.evaluate(() => [kv.x - window.__x[0], kv.twee.x - window.__x[1]]);
    meld(gk && Math.abs(na[0]) < 0.5 && na[1] > 5, 'de grondklap: elke kar een eigen rand, alleen de geraakte schuift (' + na.map(v => v.toFixed(1)) + ')');
    await G.page.evaluate(() => { world = -2300; ph = 0; });
    for (const r of R) meld(await tot(r.page, () => kv.alarm, null, 5000), r.wie + ': alarm');
    for (const r of R) meld(await tot(r.page, () => { const uit = []; kvPer(() => uit.push(kv.dissel.plof && kv.zakken.every(z => z.st === 'leeg' || z.st === 'weg'))); return uit.length === 2 && uit.every(Boolean); }, null, 6000), r.wie + ': beide dissels en alle zakken op de grond');
    const slang = await H.page.evaluate(id => { const p = heistPuzzel(id); return [snakes.filter(q => q.mpSoort === 'slang').length, p.zakken.length + p.kar2.zakken.length]; }, id);
    meld(slang[0] === slang[1], 'uit elke zak een slang, van beide karren (' + slang + ')');
    if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'tweekar_' + nr + '_alarm_' + r.wie + '.png') });
    await wacht(1500);                             // ook de kooitjes leeg
    await H.page.evaluate(() => { for (const m of kv.leden){ m.hp = 0; if (schildmannen.includes(m)) schbSterf(m); else if (m.st) m.st = 'dood'; else m.state = 'dood'; } });
    for (const r of R) meld(await tot(r.page, () => heistKist.st === 'open', null, 5000), r.wie + ': een kist, op de grote kar, is open');
    await H.page.evaluate(() => { mpcZet(mpcLijst('snakes'), []); mpcZet(mpcLijst('scorps'), []); });
    meld(await tot(H.page, () => pvp.coop.fase === 'wacht', null, 8000), 'alles dood: de ronde is voorbij');
  }
  // daarna een gewoon konvooi voor twee: de tweede kar is weg, ook bij de gast
  await H.page.evaluate(() => { heistTrek = () => HEIST.puzzels[0]; pvp.coop.klok = 0.2; });
  for (const r of R) meld(await tot(r.page, () => kv && !kv.alarm && !kv.twee && level.karavaan.stop === HEIST.puzzels[0].stop && !level.karavaan.kar2, null, 8000), r.wie + ': de volgende ronde weer een kar');
  for (const r of R){ console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten'); const f = [...r.fouten].filter(t => !/ERR_TUNNEL_CONNECTION_FAILED/.test(t)); if (f.length) meld(false, r.wie + ' had fouten'); }
}
// --kvronde: karavaanrondes op Ishmul (KV_RONDE). Het level met de karavaan, de rekensom (cijfer per ronde, de keuze,
// de knikkerzak), dan ronde 1 uit de deuren, ronde 2 (voor de winkel) een karavaan: dak, alarm, de
// kist, de ronde voorbij, de Water Court; terug en ronde 3 weer uit de deuren. node tools/mptest.js --kvronde --cb --spelers 2
async function kvRondeProef(R){
  const H = R[0], G = R[1];
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  for (const r of R) meld(await r.page.evaluate(() => level.name === MP_ISHMUL_LEVEL.name && !!level.karavaan && level.opblokken.some(b => b.kv) && !kv && kvAlfa(Math.min(...level.cliffs.map(c => c.x)) + 20) === 1), r.wie + ': Ishmul met de opstapjes, nog geen kar, en links van de rots is alles te zien');
  meld(await H.page.evaluate(() => { const R = pvp.regels.coop, a = kvRondeCijfer(1, R), b = kvRondeCijfer(6, R), c = kvRondeCijfer(12, R); return a < b && b < c && c <= 10; }), 'het cijfer groeit met de ronde (' + await H.page.evaluate(() => [1, 6, 12].map(r => kvRondeCijfer(r, pvp.regels.coop).toFixed(1)).join(', ')) + ')');
  meld(await H.page.evaluate(() => { const B = { start: 1, erbij: 1 }, vij = v => Object.fromEntries(MP_SOORTEN.map(q => [q.k, q.k === 'reinier' ? 'uit' : q.var ? v : 'aan']));
    return kvRondeCijfer(6, Object.assign({ vij: vij('makkelijk') }, B)) < kvRondeCijfer(6, Object.assign({ vij: vij('beide') }, B)) && kvRondeCijfer(6, Object.assign({ vij: vij('beide') }, B)) < kvRondeCijfer(6, Object.assign({ vij: vij('moeilijk') }, B)); }), 'Easy, Both, Hard: oplopend');
  meld(await H.page.evaluate(() => { const vij = Object.fromEntries(MP_SOORTEN.map(q => [q.k, q.var ? 'beide' : 'aan'])); vij.schildman = 'uit'; vij.reinier = 'uit';
    const R = { start: 2, erbij: 1, vij }, C = {}, uit = []; for (let r = 1; r <= 15; r++) uit.push(kvRondeKies(r, R, C));
    return uit.every(k => Math.abs(k.p.c - k.doel) < 1.5) && new Set(uit.map(k => k.p.id)).size === uit.length
      && HEIST.puzzels.some(p => p.leden.some(l => l[0] === 'schb_g')) && heistSpawns([['schb_g', 1]], 0, null)[0].k === 'schildman'; }), 'de keuze: dicht bij het cijfer, geen puzzel twee keer, en een schildman die in de lobby uit staat mag mee in een karavaan');
  meld(await H.page.evaluate(() => { const R = Object.assign({}, pvp.regels.coop, { kvRonde: 1 }), C = {}, oud = pvp.regels.coop.kvRonde; pvp.regels.coop.kvRonde = 1;
    const l = []; for (let r = 2; r <= 9; r++) l.push(kvRondeKomt(r, R, C)); pvp.regels.coop.kvRonde = oud; return l.filter(Boolean).length === 2 && !kvRondeKomt(1, R, {}); }), 'Sometimes: twee op acht rondes uit de knikkerzak, nooit ronde 1');
  // ronde 1: uit de deuren
  meld(await tot(H.page, () => pvp.coop.ronde === 1 && pvp.coop.fase === 'golf' && !pvp.coop.kvRonde, null, 15000), 'ronde 1 is een gewone ronde');
  await H.page.evaluate(() => { const C = pvp.coop; C.rij = []; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  meld(await tot(H.page, () => pvp.coop.fase === 'wacht' && pvp.coop.ronde === 1, null, 6000), 'ronde 1 voorbij');
  // ronde 2: de karavaan
  await H.page.evaluate(() => { pvp.coop.klok = 0.2; });
  meld(await tot(H.page, () => pvp.coop.ronde === 2 && pvp.coop.kvRonde && pvp.coop.heist && !pvp.coop.rij.length, null, 6000), 'ronde 2 (voor de winkel) is een karavaan: ' + await H.page.evaluate(() => { const p = HEIST.puzzels.find(q => q.id === (pvp.coop.heist && pvp.coop.heist.id)); return p ? p.id + ' ' + p.naam + ' c ' + p.c : '?'; }));
  const kvId = await H.page.evaluate(() => pvp.coop.heist && pvp.coop.heist.id);
  for (const r of R) meld(await tot(r.page, id => kv && level.karavaan.heist && !kv.alarm && level.karavaan.stop === HEIST.puzzels.find(q => q.id === id).stop, kvId, 6000), r.wie + ': de karavaan van de puzzel staat klaar');
  for (const r of R) meld(await tot(r.page, () => kvTrapAlfa() > 0.9, null, 5000), r.wie + ': de opstapjes naar de daken staan er');
  if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'kvronde_trap_' + r.wie + '.png') });
  await H.page.evaluate(() => { world = -1100; ph = 771; });
  await G.page.evaluate(() => { world = -2900; ph = 771; });
  meld(await tot(H.page, () => kv.fase !== 'wacht', null, 8000), 'iedereen op een dak: de kar vertrekt');
  meld(await tot(H.page, () => kv.fase === 'staat', null, 40000), 'de kar staat (' + await H.page.evaluate(() => Math.round(kv.x)) + ')');
  const telKv = () => MPC_LIJSTEN.reduce((n, q) => n + (q.los ? 0 : q.l().length), 0);   // bij een gast telt mpcLevend niet: de lijsten zelf
  meld(await tot(G.page, f => new Function('return (' + f + ')()')() > 0, telKv.toString(), 8000), 'gast ziet het konvooi (' + await G.page.evaluate(f => new Function('return (' + f + ')()')(), telKv.toString()) + ' vijanden)');
  if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'kvronde_' + r.wie + '.png') });
  await H.page.evaluate(() => kvAlarm());
  meld(await tot(H.page, () => kv.alarm, null, 3000), 'alarm');
  // tijdens een karavaan: alleen een lid dat nog nooit te zien was fadet links in; wie Amir achterna loopt blijft te zien
  for (const r of R) meld(await tot(r.page, () => { const kl = Math.min(...level.cliffs.map(c => c.x)) + 5, m = [...hyenas, ...bandieten].find(o => o.kvLid && o.kvZien);
    return !!m && kvAlfa(kl, m) === 1 && kvAlfa(kl, {}) === 1 && kvAlfa(kl, { kvLid: true }) === 0; }, null, 3000), r.wie + ': links van de rots: een lid dat te zien was en een andere vijand blijven te zien, een nieuw lid nog niet');
  await wacht(1500);
  await H.page.evaluate(() => { HEIST.kist.wacht = 1; for (const m of kv.leden){ m.hp = 0; if (schildmannen.includes(m)) schbSterf(m); else if (m.st) m.st = 'dood'; else m.state = 'dood'; } });
  for (const r of R) meld(await tot(r.page, () => heistKist.st === 'open', null, 4000), r.wie + ': de kist op de kar is open (' + await r.page.evaluate(() => heistKist.goud) + ' goud)');
  await wacht(2500);
  await H.page.evaluate(() => { for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'open', null, 20000), r.wie + ': na de karavaan de Water Court open');
  for (const r of R) await r.page.evaluate(() => { world = WC.grens + 40; ph = terrainH(world); onGround = true; jump = null; facing = -1; });
  await wacht(400);
  for (const r of R){ await r.page.evaluate(() => eDruk()); await wacht(300); await r.page.evaluate(() => eDruk()); await wacht(400); }
  await H.page.evaluate(() => { world = -1000; ph = terrainH(world); });
  await G.page.evaluate(() => { world = -1300; ph = terrainH(world); });
  for (const r of R) meld(await tot(r.page, () => !pvp.coop.wc && !pvp.coop.inWinkel, null, 8000), r.wie + ': terug in Ishmul');
  meld(await tot(H.page, () => pvp.coop.fase === 'wacht' && pvp.coop.ronde === 2, null, 4000), 'de pauze naar ronde 3');
  await H.page.evaluate(() => { pvp.coop.klok = 0.2; });
  meld(await tot(H.page, () => pvp.coop.ronde === 3 && pvp.coop.fase === 'golf' && !pvp.coop.kvRonde && (pvp.coop.rij.length > 0 || mpcLevend().n > 0), null, 6000), 'ronde 3 is weer een gewone ronde, uit de deuren');
  for (const r of R) meld(await r.page.evaluate(() => kvTrapAlfa() < 0.1), r.wie + ': geen opstapjes meer');
  for (const r of R) meld(await tot(r.page, () => !kv && heistKist.st === 'dicht', null, 3000), r.wie + ': de kar van de karavaanronde is weg');
  for (const r of R) meld(await r.page.evaluate(() => kvAlfa(Math.min(...level.cliffs.map(c => c.x)) + 20) === 1), r.wie + ': wie van links komt is te zien (geen infade buiten een karavaan)');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --missie: de Mystery Mission (MIS) met twee spelers. De gast opent een envelop, de host krijgt hem als hulp. Joyembe komt met zijn wachten;
// bij de gast hebben hij zijn raaf en zijn sjaal en telt zijn schildklap half. Eerst geeft de gast de laatste klap, dan (tweede missie) de host.
// node tools/mptest.js --missie --cb --spelers 2 [--breed 1920 --hoog 1080 --shots map]
const globaalMeld = (...a) => meld(...a);
async function missieProef(R){
  const H = R[0], G = R[1], ev = (r, f, a) => r.page.evaluate(f, a);
  const meld = (ok, wat, x) => globaalMeld(ok, wat + (x === undefined ? '' : ' ' + JSON.stringify(x)));
  const schiet = async (r, naam) => { if (shots){ await wacht(400); await r.page.screenshot({ path: path.join(shots, 'missie_' + naam + '.png') }); } };
  for (const r of R) await ev(r, () => { godMode = true; MPC.reviveNa = 999; MPC_LEIBAND.max = 1e9; });
  await ev(H, () => { const C = pvp.coop; C.rij = []; C.ronde = 6; C.fase = 'proef'; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  meld(await ev(G, () => misCoop() && !misTest() && misS.fase === 'geen'), 'gast: Co-op, nog geen missie');
  const open = r => ev(r, () => { misGekocht(); misOpen('missie'); misVraag(true); });
  await open(G);
  meld(await tot(H.page, () => pvp.coop.mis && pvp.coop.mis.length === 1, null, 8000), 'host: hij weet dat de gast opende', await ev(H, () => pvp.coop.mis));
  meld(await ev(H, () => misS.hulp.length === 1 && misMeldingAan() && /Help/.test(document.querySelector('#misml .x').textContent) && /killing blow/.test(document.querySelector('#misml .x').textContent)), 'host: de zijmelding om te helpen', await ev(H, () => document.querySelector('#misml .x').textContent));
  await schiet(H, 'hulp');
  meld(await ev(H, () => { misS.bod = [pvp.coop.ronde, true]; return !misTeKoop() && /already has/.test(mpcWinkelNiet(MPC_WINKEL.find(q => q.k === 'missie'))); }), 'host: geen tweede missie in dit potje');
  meld(await ev(G, () => misS.hulp.length === 0 && misS.fase === 'lezen'), 'gast: leest, en krijgt zichzelf niet als hulp');
  await ev(G, () => { misVensterSluit(); misMeldingWeg(); }); await ev(H, () => misMeldingWeg());
  // de ronde waarin hij komt; de rest van de rij eruit
  const komt = async () => {
    await ev(H, () => { const C = pvp.coop, M = C.mis.find(M => M.st === 'wacht'); C.ronde = M.n - 1; C.fase = 'wacht'; C.klok = 0.05; });
    meld(await tot(H.page, () => pvp.coop.fase === 'golf' && (pvp.coop.rij.some(q => q.k === 'joyembe') || bandieten.some(s => s.joy)), null, 15000), 'host: zijn ronde');
    await ev(H, () => { const C = pvp.coop; C.rij = C.rij.filter(q => q.k === 'joyembe'); C.spawnKlok = 0; });
    for (const r of R) meld(await tot(r.page, () => bandieten.some(s => s.joy) && schildmannen.filter(s => s.lw).length === 2, null, 15000), r.wie + ': Joyembe is er met twee wachten');
  };
  await komt();
  await ev(H, () => { for (const q of MPC_LIJSTEN) if (!q.los) mpcZet(q, q.l().filter(o => o.joy || o.lw)); });
  meld(await tot(G.page, () => { const s = bandieten.find(s => s.joy); return s.rosa && s.rosa.fase === 'zit' && s.sjaal && s.maat > 1 && s.naam === JOY.naam; }, null, 8000), 'gast: raaf op de schouder, sjaal, maat en naam', await ev(G, () => { const s = bandieten.find(s => s.joy); return { raaf: s.rosa && s.rosa.fase, sjaal: !!s.sjaal, maat: s.maat, naam: s.naam, hp: s.hp, max: s.maxHp }; }));
  await ev(H, () => { const s = bandieten.find(s => s.joy); s.joy.wek = true; });
  meld(await tot(G.page, () => { const s = bandieten.find(s => s.joy); return s && s.rosa.fase !== 'zit' && s.joy.fase === 'vecht'; }, null, 10000), 'gast: het gevecht begint, de raaf vliegt op');
  await ev(G, () => { const s = bandieten.find(s => s.joy); world = s.x + 1.7 * joyA(); ph = terrainH(world); }); await schiet(G, 'gevecht');
  const half = await ev(G, () => { const s = schildmannen.find(s => s.lw), o = schbSterf; return [s.schild, s.schildHalf, s.lw]; }); meld(half[0] === 3, 'gast: de stand van het leren schild komt mee', half);
  const dood = p => ev(H, p => { schildmannen.length = 0; const s = bandieten.find(s => s.joy); let n = 0; while (s.state !== 'dood' && n++ < 12){ s.inv = 0; mpcTrefStempel(s, p); hitBandiet(s); } if (s.state === 'dood') return [s.mkDoor, s.mkP]; }, p);
  const d1 = await dood(1);
  meld(await tot(G.page, () => misS.fase === 'hoofd' && misKistjeStaat(), null, 8000), 'gast gaf de laatste klap: het kistje met het hoofd staat er', d1);
  const kist = r => ev(r, () => { const k = kisten.find(k => k.loot && k.loot.joy); return k && [k.id, Math.round(k.x), Math.round(k.h), k.loot.p, k.open, !!k.weg]; });
  const kh = await kist(H), kg = await kist(G); meld(kh && String(kh) === String(kg) && kh[3] === 1, 'bij allebei op dezelfde plek, voor de gast', [kh, kg]);
  const naarKist = r => ev(r, () => { const k = kisten.find(k => k.loot && k.loot.joy); world = k.x; ph = k.h; onGround = true; jump = null; });
  for (const r of R) await naarKist(r);
  await tot(H.page, () => kistBij() && kistBij().loot, null, 8000);
  // de host opent hem, maar het hoofd is niet voor hem
  await ev(H, () => { eDruk(); }); meld(await tot(H.page, () => buitUI && buitUI.loot.joy, null, 4000), 'host: hij kan het kistje openen');
  const nee = await ev(H, () => { buitPak(buitUI, 0); const a = document.querySelector('#kistvakken .kistvak small').textContent; buitPakAlles(buitUI); mpcKistPak(buitUI.id, 0, 0); return [a, buitUI.inhoud[0].weg, invLijst().includes('hoofd')]; });
  meld(/^Only for /.test(nee[0]) && !nee[1] && !nee[2], 'host: het hoofd is alleen voor de koper', nee); await schiet(H, 'kistje');
  meld(await ev(G, () => !misHaalKan()) && await ev(H, () => buitNietLeeg()), 'gast: nog niets te halen zonder het hoofd');
  // de stand voor wie terugkomt
  const ks = await ev(H, () => kistStandUit().filter(q => q.l && q.l.joy)); meld(ks.length === 1 && ks[0].l.p === 1 && ks[0].o === 1 && ks[0].w[0] === 0, 'het kistje gaat mee voor wie terugkomt', ks);
  const her = await ev(G, L => { const i = kisten.findIndex(k => k.loot && k.loot.joy); kisten.splice(i, 1); kistStandIn(L); return misKistjeStaat() && misS.fase; }, ks); meld(her === 'hoofd', 'gast: terug, het kistje staat er weer', her);
  const weg = await ev(H, () => { const o = pvp.spelers; pvp.spelers = [0]; const r = [buitNietLeeg(), misKistjeStaat()]; pvp.spelers = o; return r; }); meld(!weg[0] && weg[1], 'is de koper weg, dan wacht de winkel niet op het kistje, en het blijft staan', weg);
  await naarKist(G); await ev(G, () => { eDruk(); }); meld(await tot(G.page, () => buitUI && buitUI.loot.joy, null, 4000), 'gast: het kistje open'); await schiet(G, 'hoofd');
  await ev(G, () => buitPak(buitUI, 0));
  meld(await tot(G.page, () => misS.fase === 'gelukt' && invLijst().includes('hoofd'), null, 8000), 'gast: het hoofd in de tas, Mission complete'); await schiet(G, 'gelukt');
  meld(await tot(H.page, () => !misKistjeStaat() && !invLijst().includes('hoofd'), null, 4000), 'host: het kistje is leeg');
  meld(await tot(H.page, () => misS.hulp[0].st === 'gelukt', null, 3000), 'host: gelukt, 15 goud te halen', await ev(H, () => document.querySelector('#misbanner').textContent));
  await ev(H, () => { if (!qbAan) misLogWissel(); }); await wacht(500); await schiet(H, 'log'); await ev(H, () => misLogDicht());
  meld(await ev(H, () => misJerMoet()), 'Jeradi komt zeker');
  meld(await tot(G.page, () => { const s = bandieten.find(s => s.joy); return s && ['neer', 'lijk'].includes(s.rosa.fase); }, null, 20000), 'gast: de raaf landt op zijn lijk');
  let r = await ev(H, () => { const g = pvp.coop.goud; misHaal(); return [pvp.coop.goud - g, misHaalKan(), misJerMoet()]; }); meld(r[0] === 15 && !r[1] && r[2], 'host haalt precies 15 goud, voor de gast ligt er nog iets', r);
  await ev(G, () => misHaal()); meld(await ev(G, () => misS.fase === 'zak' && invLijst().includes('mzak') && !invLijst().includes('hoofd')) && await tot(H.page, () => !misJerMoet(), null, 5000), 'gast haalt de zak, nu ligt er niets meer');
  // een nieuw potje nagedaan: allebei kopen ze tegelijk, de host was eerst en de gast krijgt zijn goud terug
  for (const r of R) await ev(r, () => { const C = pvp.coop; C.mis = []; delete C.misVan; delete C.misVast; misS = misNieuw(); buitZet('mzak', false); });
  const goudG = await ev(G, () => pvp.coop.goud);
  await ev(H, () => { pvp.coop.misVan = 0; }); await ev(G, () => { misGekocht(); misOpen('missie'); misVraag(true); });
  meld(await tot(G.page, () => misS.fase === 'geen' && !invLijst().includes('missie') && !misVensterAan() && pvp.coop.misVan === 0, null, 8000), 'gast: te laat, de envelop is weg'); await wacht(500);
  meld(await ev(G, g => pvp.coop.goud - g, goudG) === 20 && await ev(H, () => !pvp.coop.mis.length), 'gast: 20 goud terug, en de host telt geen missie');
  meld(await ev(H, () => { const C = pvp.coop; C.misVan = 9; const r = misVrij(); C.misVan = 0; return r && !misVrij(); }), 'koper weg met een dichte envelop: de missie is weer vrij');
  // de tweede missie: de host koopt, de gast geeft de laatste klap
  await ev(H, () => { const C = pvp.coop; C.fase = 'proef'; C.rij = []; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  await open(H); await ev(H, () => misVensterSluit()); meld(await tot(G.page, () => misS.hulp.length === 1, null, 8000), 'gast: nu helpt hij de host'); 
  if (args.includes('--weg')){
    await ev(H, () => pvpGastWeg(1, 'A player left.')); await wacht(800); meld(await ev(H, () => !!pvp && running && pvp.coop.mis[0].st === 'wacht'), 'de gast is weg: de missie van de host blijft');
  } else {
    await komt(); await dood(1);
    meld(await tot(H.page, () => misS.fase === 'mislukt', null, 5000), 'de gast gaf de laatste klap: Mission failed bij de host', await ev(H, () => misS.waarom)); await schiet(H, 'mislukt');
    meld(await tot(G.page, () => misS.hulp[0].st === 'mislukt', null, 5000), 'gast: ook mislukt', await ev(G, () => misS.hulp[0].waarom));
    meld(await ev(H, () => !misJerMoet() && !misHaalKan()), 'niemand krijgt iets');
    // terug na een refresh: de stand gaat mee, en wat er intussen gebeurde ook
    const st = await ev(G, () => { misS.fase = 'zak'; misS.gehad = true; misS.hulp[0].st = 'actief'; const b = JSON.parse(JSON.stringify(misBewaar())); misS = misNieuw(); return b; });
    r = await ev(G, ([st, L]) => { misHerstel(st, L); return { f: misS.fase, h: misS.hulp.map(q => q.st), g: misS.gehad }; }, [st, await ev(H, () => pvp.coop.mis.map(M => [M.i, M.p, M.st, M.d, M.d != null ? mpSpelerNoem(M.d) : '']))]);
    meld(r.f === 'zak' && r.h.join() === 'mislukt' && r.g, 'terug na een refresh: de zak is er nog, en de missie van de host is intussen mislukt', r);
  }
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --slang: de quest van Bibi Shani (SLQ) met twee spelers: zij meldt de slang, de gast neemt aan voor het team, Mfezi komt als extra in de ronde,
// haar gif en haar staart raken ook de gast, ieder krijgt een eigen tand en de hele beloning, en met Torch is er de gifklier voor Jeradi.
// --raam: ze komt met de takel uit het zijraam in plaats van uit de kruik (--kaart ishmul).
// node tools/mptest.js --slang --cb --spelers 2 [--raam] [--kaart raid|heist|dye|ishmul] [--breed 1920 --hoog 1080 --shots map]
async function slangProef(R){
  const H = R[0], G = R[1], ev = (r, f, a) => r.page.evaluate(f, a);
  const meld = (ok, wat, x) => globaalMeld(ok, wat + (x === undefined ? '' : ' ' + JSON.stringify(x)));
  const schiet = async (r, naam) => { if (shots){ await wacht(300); await r.page.screenshot({ path: path.join(shots, 'slang_' + naam + '.png') }); } };
  for (const r of R) await ev(r, () => { godMode = true; MPC.reviveNa = 999; MPC_LEIBAND.max = 1e9; });
  for (const r of R) await ev(r, () => { window.__straat = world; });
  const winkel = async () => {
    await ev(H, () => { Object.assign(pvp.regels.coop, { slqVaak: 2, jerVaak: 3, arena: false }); const C = pvp.coop; C.rij = []; C.fase = 'naarWinkel'; C.klok = 0; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
    for (const r of R) meld(await tot(r.page, () => pvp.coop.inWinkel, null, 20000), r.wie + ': de winkel is open');
  };
  const naarShani = async r => {
    const zet = () => ev(r, () => { world = shani.x + 30; ph = shani.h; onGround = true; jump = null; });
    await zet(); await wacht(200); if (await ev(r, () => !shaniKanPraten())){ await ev(r, () => eDruk()); await wacht(2500); await zet(); await wacht(200); }   // op The Raid woont ze in haar hut: eerst de deur door
  };
  await winkel();
  for (const r of R) meld(await tot(r.page, () => shani.plek && !shani.uit && qstTeken('shani') === '!', null, 12000), r.wie + ': Bibi Shani heeft een gouden !');
  for (const r of R) await naarShani(r); await wacht(500); await schiet(G, 'shani');
  meld(await ev(G, () => { const a = shaniE(); return a && (praatKeusAan || !!qv); }), 'gast: E bij Shani');
  await ev(G, () => { if (praatKeusAan) praatKies(0); }); await schiet(G, 'aanbod');
  await ev(G, () => { qv.op = 'ja'; qvKies('ja'); });
  for (const r of R) meld(await tot(r.page, () => qst.mfezi && qst.mfezi.fase === 'bezig', null, 4000), r.wie + ': de quest loopt');
  meld(await ev(H, () => pvp.coop.slq && pvp.coop.slq.st === 'wacht' && pvp.coop.slq.n > pvp.coop.ronde), 'host: een ronde gekozen', await ev(H, () => [pvp.coop.ronde, pvp.coop.slq]));
  await ev(H, () => { pvpZend({ t: 'winkelUit' }); mpcWinkelUit(); });
  for (const r of R) await ev(r, () => { const b = binnenBij(world); stadTrapFade = null; if (b || wcNu()) world = window.__straat; ph = terrainH(world); onGround = true; jump = null; });   // de straat op
  await ev(H, () => { const C = pvp.coop; C.ronde = C.slq.n - 1; C.fase = 'wacht'; C.klok = 0.05; });
  const rij = await H.page.waitForFunction(() => pvp.coop.fase === 'golf' && (pvp.coop.rij.some(q => q.k === 'mfezi') || reinieren.some(s => s.br === 'mfezi')) && [pvp.coop.rij.length, pvp.coop.ronde], null, { timeout: 15000 }).then(h => h.jsonValue()).catch(() => null);
  meld(!!rij, 'host: Mfezi zit als extra in de rij', rij);
  const raam = args.includes('--raam');               // uit het zijraam met de takel (alleen op een map met gevel.rol), anders de kruik
  if (raam) for (const r of R) await ev(r, () => { const q = mfeRollen()[0]; world = q.x + q.kant * 2.4 * reinaA(); ph = terrainH(world); onGround = true; jump = null; window.__fr = new Set(); setInterval(() => { const s = mfeOpWie(); if (s && mfeImgs && Array.isArray(mfeImgs.takel)) __fr.add(s.op.fr); }, 15); });
  await ev(H, raam => { const C = pvp.coop; C.zakken.slqPlek = [raam ? 'raam' : 'pot']; C.rij = C.rij.filter(q => q.k === 'mfezi'); C.spawnKlok = 0; }, raam);
  if (raam) for (const r of R){ await tot(r.page, () => reinieren.some(s => s.br === 'mfezi' && !s.op && s.st === 'vecht') && !mfeImgs.takel, null, 25000); const n = await ev(r, () => [__fr.size, mfeData.anims.takel.n, !!mfeImgs.takel, mfePlas.length]); meld(n[0] > 20 && !n[2] && n[3] > 0, r.wie + ': ziet haar met de takel uit het raam komen', n); }
  for (const r of R) meld(await tot(r.page, () => reinieren.some(s => s.br === 'mfezi') && mfeData, null, 15000), r.wie + ': Mfezi is er', await ev(r, () => reinieren.map(s => [s.br, s.doe, Math.round(s.x - world)])));
  await ev(H, () => { for (const q of MPC_LIJSTEN) if (!q.los) mpcZet(q, q.l().filter(o => o.br === 'mfezi')); });
  const bij = (r, v) => ev(r, v => { const s = reinieren.find(s => s.br === 'mfezi'); world = s.x + v * reinaA(); ph = terrainH(world); onGround = true; jump = null; facing = -1; }, v);
  await bij(G, 3); await schiet(G, 'kruik');
  // haar gif, bij allebei
  for (const r of R) await ev(r, () => { window.T = { drup: 0, plas: 0, doe: {} }; setInterval(() => { T.drup = Math.max(T.drup, mfeDrup.length); T.plas = Math.max(T.plas, mfePlas.length); const s = reinieren.find(s => s.br === 'mfezi'); if (s) T.doe[s.doe] = 1; }, 40); });
  for (let i = 0; i < 12; i++){ await bij(G, i % 2 ? 1.1 : 3); await wacht(1000); if (i === 6) await schiet(G, 'gif'); }
  const t = [await ev(H, () => T), await ev(G, () => T)]; meld(t[1].drup > 0 && t[1].plas > 0 && t[0].plas > 0, 'haar gif vliegt en ligt bij allebei', t);
  meld(await ev(G, () => { godMode = false; invuln = 0; const w = hurtPlayer, s = reinieren.find(s => s.br === 'mfezi'); let n = 0; hurtPlayer = () => { n++; }; mfeDrup.push({ id: 9999, x: world, h: 0.5, vx: 0, vh: 0, groot: true, g: 0, f: 'vlieg', m: 0.075, spoor: [], t: 1, base: terrainH(world) }); for (let i = 0; i < 5; i++) mfeFxStap(null, 0.016); hurtPlayer = w; godMode = true; return n; }) > 0, 'gast: een druppel raakt hem');
  // verslaan: de gast geeft de klappen
  const dood = await ev(H, async () => { const s = reinieren.find(s => s.br === 'mfezi'); let n = 0; while (!s.geteld && n++ < 600){ if (['stop', 'spuw', 'rust', 'jaag', 'sis'].includes(s.doe)){ s.inv = 0; try { mpcTrefStempel(s, 1); } catch (e){} hitReinier(s); } await new Promise(r => setTimeout(r, 60)); } return [!!s.geteld, n, s.doe, s.hp]; });
  meld(dood[0], 'Mfezi is verslagen', dood);
  for (const r of R) meld(await tot(r.page, () => losTassen.some(t => t.id === SLQ.id) || qst.mfezi.stap === 2, null, 4000), r.wie + ': een eigen tand', await ev(r, () => [losTassen.map(t => [t.id, t.d.ding]), slqKlierVoorMij()]));
  meld(await tot(H.page, () => !mpcLevend().n, null, 6000), 'zij houdt de ronde niet open');
  await ev(G, () => { const t = losTassen.find(t => t.id === SLQ.id); world = t.x; ph = t.h; onGround = true; }); await schiet(G, 'tand');
  await ev(G, () => losTasE()); meld(await tot(G.page, () => qst.mfezi.stap === 2 && buitHeb('mfezitand'), null, 3000), 'gast: pakt zijn tand');
  meld(await ev(H, () => losTassen.some(t => t.id === SLQ.id)), 'die van de host ligt er nog');
  await winkel();
  meld(await ev(H, () => buitHeb('mfezitand') && qst.mfezi.stap === 2), 'host: niet opgeraapt, toch gekregen');
  for (const r of R) meld(await tot(r.page, () => shani.plek && !shani.uit && qstTeken('shani') === '?', null, 12000), r.wie + ': Shani wacht op de tand');
  for (const r of R){
    await naarShani(r); await wacht(300);
    const v = await ev(r, () => [pvp.coop.goud, kal.soort || kal.s, JSON.stringify(invLijst())]);
    await ev(r, () => qvOpen('mfezi')); await schiet(r, 'inleveren_' + r.wie); await ev(r, () => qvKies('ja'));
    meld(await tot(r.page, () => qst.mfezi.fase === 'gedaan', null, 3000), r.wie + ': ingeleverd', [v, await ev(r, () => [pvp.coop.goud, kal.soort || kal.s, JSON.stringify(invLijst())])]);
  }
  meld(await tot(H.page, () => !pvp.coop.slq, null, 3000), 'host: de quest is klaar, een volgende kan komen');
  // de gifklier
  const k = await ev(G, () => { const u = kalAan(); if (!u) return 'geen Torch'; slqKlierKrijg('gifklier'); return [slqKlierKan(), invLijst().includes('gifklier')]; });
  if (k !== 'geen Torch'){
    meld(k[0] && k[1], 'gast met Torch: de klier in zijn tas', k); meld(await tot(H.page, () => slqKlierMoet(), null, 3000), 'host: Jeradi komt zeker');
    const g = await ev(G, () => { kal.n = 1; kal.b = 0; slqKlierGeef(); return [kal.n, kal.b, kalMax(), buitHeb('gifklier')]; }); meld(g[0] === g[2] && g[1] === g[2] && !g[3], 'gast: alle slokken branden feller', g);
    meld(await tot(H.page, () => !slqKlierMoet(), null, 3000), 'host: en daarna niet meer');
  } else console.log('gast speelt niet met Torch: de klier overgeslagen');
  // terug na een refresh
  const her = await ev(G, () => { slqHerstel({ f: 'bezig', s: 0 }, { st: 'er' }); const a = qst.mfezi.stap; slqHerstel({ f: 'bezig', s: 1 }, { st: 'tand', open: [1] }); return [a, qst.mfezi.stap, buitHeb('mfezitand')]; }); meld(her[0] === 0 && her[1] === 2 && her[2], 'gast: terug na een refresh', her);
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --jeradi: Jeradi, die het gif verkoopt (JER), in Co-op. Op ishmul, heist, raid of dye: hij is er bij allebei, op dezelfde plek,
// fluistert tegen de dadelverkoper (op The Raid de dorpeling of de waterdraagster), die dan stilstaat, kijkt op als een gast komt,
// verkoopt het gif, en Duka heeft het niet. Gaat de winkel dicht, dan gaat hij weg (The Raid: lopend, voor de ronde begint).
// Met --naKivuli (dye): eerst Kivuli, Duka komt niet terug, en dan komt Jeradi door de deur binnen.
// node tools/mptest.js --jeradi --spelers 2 [--kaart raid|heist|dye] [--naKivuli] [--breed 1920 --hoog 1080 --shots map]
async function jeradiProef(R){
  const H = R[0], G = R[1], naKiv = args.includes('--naKivuli');
  const schiet = async (r, naam) => { if (shots){ await wacht(400); await r.page.screenshot({ path: path.join(shots, 'jeradi_' + naam + '.png') }); } };
  const stand = r => r.page.evaluate(() => ({ plek: jer.plek, set: jer.set, fr: jer.fr, wil: jer.wil, act: jer.act, x: Math.round(jer.x), flip: jer.flip, klant: jer.klant && jer.klant.k, zeg: jer.zegT > 0 ? jer.zeg : '' }));
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  const kaart = await H.page.evaluate(() => pvp.regels.kaart);
  meld(await H.page.evaluate(() => !jer.plek && jerGifHier()), kaart + ': op straat is hij er niet, en Duka heeft hier geen gif');
  await H.page.evaluate(k => {
    Object.assign(pvp.regels.coop, { jerVaak: 2, arena: false }, k ? { kivuli: 1, kivVaak: 1, kivDuka: 2 } : { kivuli: 0 }); if (k) kivZakken.ward = null;
    const C = pvp.coop; C.rij = []; C.fase = 'naarWinkel'; C.klok = 0; for (const q of MPC_LIJSTEN) mpcZet(q, []); }, naKiv);
  for (const r of R) await r.page.evaluate(() => { pvp.coop.goud = 100; });
  for (const r of R) meld(await tot(r.page, () => pvp.coop.inWinkel, null, 20000), r.wie + ': de winkel is open');
  if (naKiv){
    meld(await tot(H.page, () => kiv.aan && !kiv.uit && !!jer.straks, null, 15000), 'Kivuli is er: Jeradi wacht');
    await wacht(4000); meld(await H.page.evaluate(() => kiv.aan && !kiv.uit && !!jer.straks && !jer.plek), 'zolang hij er is blijft Jeradi weg');
    for (const r of R) await r.page.evaluate(() => { kivKlokStart(); kiv.klok = 1; });
    meld(await tot(H.page, () => jasusis.some(s => s.jerBij), null, 40000), 'Kivuli weg: de dadelverkoper komt binnen');
    await wacht(2600); await schiet(H, 'nakivuli_in');
  }
  for (const r of R) meld(await tot(r.page, () => jer.plek && jer.a > 0.9, null, 30000), r.wie + ': Jeradi is er', await stand(r));
  const binnen = kaart === 'dye';
  const weg = async () => { for (const r of R) await r.page.evaluate(k => { const b = k === 'dye'; world = b ? MPC_WINKEL_KAMER.l + 760 : k === 'raid' ? -9900 : 3300; ph = b ? 0 : terrainH(world); stadTrapFade = null; onGround = true; jump = null; if (pvp.coop.wc) pvp.coop.wc.in = true; if (pvp.coop.rm) pvp.coop.rm.in = true; }, kaart); };
  if (binnen) await wacht(2500);
  await weg();
  if (kaart === 'ishmul' || kaart === 'heist') await H.page.evaluate(() => { const s = jasusis.find(q => q.vrede); s.x = 5400; s.goedT = 99; s.loopt = true; });
  if (kaart !== 'raid') for (const r of R) meld(await tot(r.page, () => jasusis.some(s => s.vrede) && JAS.vredeSets.every(k => jasBank[k] && jasBank[k].every(im => !im || imgReady(im))) && !jasBank.aanval && !jasBank.dood, null, 20000),
    r.wie + ': de dadelverkoper heeft al zijn frames, en de vechtsets zijn niet geladen');
  meld(await tot(H.page, () => jer.set === 'fluister' || jer.set === 'rug', null, 90000), 'host: hij fluistert', await stand(H));
  meld(await tot(G.page, () => jer.set === 'fluister' || jer.set === 'rug', null, 8000), 'gast: hij fluistert', await stand(G));
  const a = await stand(H), b = await stand(G); meld(Math.abs(a.x - b.x) < 25 && a.flip === b.flip, 'op dezelfde plek (' + a.x + ', ' + b.x + ')');
  const kx = () => H.page.evaluate(() => Math.round(JER_KLANT[jer.klant.k].x(jer.klant.q)));
  const k1 = await kx(); await wacht(2500); meld(k1 === await kx(), 'wie hij toefluistert staat stil (' + k1 + ')');
  await H.page.evaluate(() => { jer.praatT = 40; });
  const naast = (r, d) => r.page.evaluate(d => { stadTrapFade = null; world = jer.x + d * jerA(); ph = binnenVloer(world, jer.h + 5); onGround = true; jump = null; facing = d > 0 ? -1 : 1; }, d);
  await naast(G, binnen ? -3.2 : 2.1); await wacht(600); await schiet(G, kaart + '_fluister');
  await naast(G, binnen ? 0.9 : 1.2);
  const rug = await H.page.evaluate(() => jer.set === 'rug');
  if (!rug) for (const r of R) meld(await tot(r.page, () => jer.set === 'blik' && jer.fr === 11, null, 8000), r.wie + ': de gast komt dichtbij, hij kijkt op', await stand(r));
  if (!rug) meld(await G.page.evaluate(() => jer.zeg === '...Yes?'), 'hij zegt "...Yes?"');
  await schiet(G, kaart + '_betrapt');
  await naast(G, 0.35); await tot(G.page, () => jer.zegT <= 0, null, 6000);
  meld(await G.page.evaluate(() => praatDoel() === 'jeradi'), 'gast: [E] Trade ' + await G.page.evaluate(() => JSON.stringify([praatDoel(), Math.round(world), Math.round(jer.x), binnenEBij()])));
  await schiet(G, kaart + '_trade');
  await G.page.evaluate(() => eDruk());
  meld(await tot(G.page, () => winkelUIAan && jerWaar.mijnUI, null, 9000), 'gast: E, zijn kistje gaat open', await stand(G));
  await wacht(500); await schiet(G, kaart + '_kistje');
  const koop = await G.page.evaluate(() => { const g0 = gifCarry, p0 = pvp.coop.goud; document.getElementById('kmkoop').click(); return { gif: gifCarry - g0, goud: p0 - pvp.coop.goud, zeg: jer.zeg }; });
  meld(koop.gif === 1 && koop.goud === 25, 'gast: een gif voor 25', koop);
  await G.page.evaluate(() => winkelUIDicht()); await wacht(200);
  meld(await G.page.evaluate(() => jer.zeg === 'Go. We will see you.'), 'gast: het afscheid');
  meld(await G.page.evaluate(() => { const q = MPC_WINKEL.find(w => w.k === 'gif'); const a = wkkZichtbaar(q), o = pvp.regels.coop.jerVaak; pvp.regels.coop.jerVaak = 3; const b = wkkZichtbaar(q); pvp.regels.coop.jerVaak = o; return !a && b; }), 'Duka heeft geen gif, en met Jeradi op Off wel');
  if (kaart === 'dye'){ if (shots){ await H.page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 330; ph = 0; }); await G.page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 700; ph = 0; }); await schiet(H, 'dye_kamer' + (naKiv ? '_nakivuli' : '')); }
    if (naKiv) await wacht(9000);
    meld(await H.page.evaluate(() => pvp.coop.inWinkel), 'de winkel is nog open'); }
  // de winkel dicht: iedereen Ready
  await weg(); await wacht(1500);
  if (kaart === 'raid'){ await tot(H.page, () => jer.set === 'fluister' || jer.set === 'rug', null, 60000); if (shots) await naast(H, 2.4); }
  const t0 = Date.now(), van = await stand(H);
  await H.page.evaluate(() => { pvpZend({ t: 'winkelUit' }); mpcWinkelUit(); });
  if (kaart === 'raid'){ meld(await tot(H.page, () => jer.weg && jer.set === 'loop', null, 9000), 'de markt dicht: hij maakt het af en loopt weg', van); await schiet(H, 'raid_weg'); }
  for (const r of R) meld(await tot(r.page, () => !jer.plek, null, 10500), r.wie + ': hij is weg (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)');
  meld(await H.page.evaluate(() => !jasusis.some(s => s.jerBij)), 'zijn dadelverkoper is ook weg');
  if (kaart === 'raid') meld(await H.page.evaluate(() => pvp.coop.fase === 'wacht'), 'voor de ronde begint (' + await H.page.evaluate(() => Math.round(pvp.coop.klok * 10) / 10) + ' s over)');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --shani: Bibi Shani (SHANI) in Co-op Ishmul. De host trekt haar plek uit een knikkerzak en de gast ziet dezelfde: lopend
// door het dorp (met haar plek gelijk bij allebei, en stil als je bij haar staat), E bij haar (praten, dan het aanbod), in
// haar huis (de deur alleen als het rustig is, binnen staat ze, een vijand zet je weer buiten), en met de Water Court open
// bij de poortwacht (gespiegeld naar hem toe) en bij Duka in de winkel; bij de gast het amulet (SHANI_AM) met het ritueel.
// Op The Dye Yard: zie --dc (daar woont ze in The Dye Court).
// node tools/mptest.js --shani --spelers 2 [--kaart dye] [--shots map]
// --markt: de markt van The Raid (RM). Na de winkelronde geen fade: de bandieten trekken terug, het bord stuurt iedereen het
// dorp in, Duka en Bibi Shani in hun hut, de wacht in rood, het kind rent; wie in het dorp is kan er niet meer uit tot
// iedereen Ready is (E bij de wacht), dan gaat de markt dicht en begint de ronde na RM.aftel s. node tools/mptest.js --markt --spelers 2
async function marktProef(R){
  const H = R[0], G = R[1];
  const schiet = async (r, naam) => { if (shots){ await wacht(600); await r.page.screenshot({ path: path.join(shots, 'markt_' + naam + '.png') }); } };
  const zet = (r, x) => r.page.evaluate(x => { stadTrapFade = null; world = x; ph = terrainH(world); onGround = true; jump = null; }, x);
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  meld(await H.page.evaluate(() => rmKaart() && !pvp.coop.rm && !kind), 'op straat: geen markt en geen kind');
  await G.page.evaluate(() => { dead = true; lives = 0; });   // de gast ligt dood: hij hoort in het dorp op te staan, bij de wacht
  await H.page.evaluate(() => { pvp.regels.coop.kivuli = 0; kivZakken.shani_rm = ['dorp']; const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; C.jasKlok = 0; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  for (const r of R) meld(await tot(r.page, () => pvp.coop.rm && pvp.coop.rm.fase === 'open' && pvp.coop.inWinkel, null, 15000), r.wie + ': de markt is open');
  meld(await H.page.evaluate(() => !binnenBij(world) && !stadTrapFade), 'de host staat nog buiten (geen fade naar de winkelkamer)');
  meld(await tot(H.page, () => { const b = document.getElementById('wcbord'); return b && b.classList.contains('on') && !b.classList.contains('hint') && b.classList.contains('links') && b.textContent.includes(RM.tekst.kop); }, null, 3000), 'host buiten het dorp: het bord, de bandieten trekken terug, een pijl naar links');
  meld(await H.page.evaluate(() => document.getElementById('wcbord').textContent.includes(RM.tekst.open)), 'het bord zegt dat het dorp zijn poort opent');
  await schiet(H, 'bord');
  // de poort staat al open: de host loopt er vanaf buiten echt onderdoor (met de pijl naar binnen), zonder over de wal te gaan
  for (const r of R) meld(await tot(r.page, () => raidWal().los === true && raidWal().hp > 0, null, 2000), r.wie + ': de poort is open zodra de markt opengaat');
  await zet(H, await H.page.evaluate(() => raidPoortX(raidWal()) + 1.2 * CHAR_H * nowScale()));
  meld(await tot(H.page, () => raidPoortPijl.a > 0.9, null, 2000), 'host voor de poort: de pijl naar binnen');
  await schiet(H, 'poort_in');
  await H.page.keyboard.down('ArrowLeft');
  meld(await tot(H.page, () => { window._hoogPoort = Math.max(window._hoogPoort || 0, ph); return pvp.coop.rm.in && world < rmGrens(); }, null, 6000), 'host: lopend door de poort het dorp in');
  await H.page.keyboard.up('ArrowLeft');
  meld(await H.page.evaluate(() => window._hoogPoort < 0.5 * CHAR_H * nowScale()), 'onder de wal door, niet eroverheen (hoogste ph ' + await H.page.evaluate(() => Math.round(window._hoogPoort)) + ')');
  meld(await tot(H.page, () => raidPoortPijl.a === 0, null, 2000), 'eenmaal binnen: de pijl is weg');
  meld(await tot(G.page, () => !dead && !stadTrapFade && world < rmGrens() && pvp.coop.rm.in, null, 6000), 'de dode gast staat op in het dorp (' + await G.page.evaluate(() => Math.round(world)) + ')');
  for (const r of R) meld(await tot(r.page, () => { const i = wachtRol('rm'); return i >= 0 && level.stadswachten[i].a > 0.95 && level.stadswachten[i].f; }, null, 4000), r.wie + ': de wacht van de markt staat er');
  for (const r of R) meld(await tot(r.page, () => dw && dw.s === 'post' && dw.a > 0.95 && dw.f && imgReady(dwImgs.adem[0]), null, 4000), r.wie + ': de dorpswachter staat op zijn post');
  for (const r of R) meld(await tot(r.page, () => kind && kind.a > 0.9, null, 4000), r.wie + ': het kind rent door het dorp');
  for (const r of R) meld(await tot(r.page, () => shani.plek === 'dorp' && shani.naar === undefined && shani.a > 0.9, null, 6000), r.wie + ': Bibi Shani wandelt door het dorp');
  // de host loopt het dorp in: daarna kan hij er niet meer uit
  await zet(H, await H.page.evaluate(() => rmGrens() - 200));
  await wacht(300);
  await H.page.evaluate(() => { world = rmGrens() + 400; });
  await wacht(200);
  meld(await H.page.evaluate(() => world <= rmGrens() + 0.5), 'in het dorp: terug naar de poort kan niet (' + await H.page.evaluate(() => Math.round(world - rmGrens())) + ')');
  await H.page.evaluate(() => { world = rmGrens() - 4 * CHAR_H * nowScale(); });   // bij de wacht zegt hij het zelf: een eind verder het dorp in
  meld(await tot(H.page, () => { const b = document.getElementById('wcbord'); return b.classList.contains('on') && b.classList.contains('hint') && b.textContent.includes('guard') && b.textContent.includes('\u2192'); }, null, 2000), 'host in het dorp: in wit waar je Ready zegt, met een pijl naar de wacht');
  meld(await H.page.evaluate(() => raidPijl.a === 0), 'tijdens de markt geen pijl bij de springdoek');
  await schiet(H, 'wacht');
  if (shots){ await zet(H, await H.page.evaluate(() => (rmHutDeur(RM.hutDuka).x + rmHutDeur(RM.hutShani).x) / 2)); await schiet(H, 'hutten'); }   // de bordjes boven de hutten
  // Duka: de deur van de grote koepelhut, binnen de winkelkamer, en de deur binnen brengt je terug
  const dd = await H.page.evaluate(() => rmHutDeur(RM.hutDuka));
  meld(!!dd, 'de deur van de hut van Duka (' + JSON.stringify(dd) + ')');
  await zet(H, dd.x); await wacht(250);
  if (shots) await schiet(H, 'duka_deur');
  meld(await H.page.evaluate(() => { const a = binnenEBij(); return a && a.soort === 'in' && binnenE(); }), 'E bij de deur van Duka');
  meld(await tot(H.page, () => !stadTrapFade && binnenBij(world) && binnenBij(world).winkel, null, 4000), 'de host staat in de winkel van Duka');
  meld(await H.page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 40; ph = 0; return binnenEBij() && binnenEBij().soort === 'winkel'; }), 'bij de toonbank: de winkel');
  await H.page.evaluate(() => { world = MPC_WINKEL_KAMER.deur; ph = 0; });
  meld(await H.page.evaluate(() => { const a = binnenEBij(); return a && a.soort === 'uit' && binnenE(); }), 'E bij de deur binnen: naar buiten (geen Ready)');
  meld(await tot(H.page, () => !stadTrapFade && !binnenBij(world) && Math.abs(world - rmHutDeur(RM.hutDuka).x) < 40, null, 4000), 'de host staat weer voor de hut van Duka');
  // Bibi Shani in haar hut: de host laat haar gaan (zoals de wissel na RM.shaniWissel s)
  await H.page.evaluate(() => { shani.rmT = 0; });
  for (const r of R) meld(await tot(r.page, () => shani.plek === 'huis' && shani.naar === undefined && shani.a > 0.9, null, 25000), r.wie + ': Bibi Shani gaat haar hut in');
  // een vermomde spion in het dorp (die blijft tijdens de markt) houdt haar deur niet dicht, een echte vijand wel
  await H.page.evaluate(() => { if (!jasusis.some(s => s.state === 'goed')) jasVul(pvp.coop, jasDorp()); });
  for (const r of R) meld(await tot(r.page, () => jasusis.some(s => s.state === 'goed') && shaniHuisOpen(), null, 4000), r.wie + ': een vermomde spion in het dorp, haar hut is open');
  meld(await H.page.evaluate(() => { const s = jasusis.find(q => q.state === 'goed'); s.state = 'idle'; const dicht = !shaniHuisOpen(); s.state = 'goed'; return dicht; }), 'een onthulde spion houdt haar hut wel dicht');
  const sd = await G.page.evaluate(() => rmHutDeur(RM.hutShani));
  await zet(G, sd.x); await wacht(250);
  meld(await G.page.evaluate(() => { const a = binnenEBij(); return a && a.soort === 'in' && binnenE(); }), 'gast: E bij de deur van haar hut');
  meld(await tot(G.page, () => !stadTrapFade && binnenBij(world) && binnenBij(world).shani, null, 4000), 'gast: in haar kamer');
  await schiet(G, 'shani_kamer');
  // zolang de gast in haar kamer staat gaat ze niet weg
  await H.page.evaluate(() => { shani.rmT = 0; });
  await wacht(1500);
  meld(await H.page.evaluate(() => shani.plek === 'huis' && shani.naar === undefined), 'met iemand in haar kamer blijft ze thuis');
  // Ready bij de wacht: de host, dan de gast (vanuit de kamer naar buiten en naar de wacht)
  const wx = await H.page.evaluate(() => pvp.coop.rm.wx);
  await zet(H, wx - 40); await wacht(250);
  await H.page.evaluate(() => { eDruk(); }); await wacht(200); await H.page.evaluate(() => { eDruk(); });
  meld(await tot(H.page, () => pvp.coop.mijnKlaar && pvp.coop.inWinkel, null, 2000), 'host: Ready bij de wacht, de markt blijft open');
  await schiet(H, 'klaar');
  await G.page.evaluate(() => { world = shani.x + 100; ph = binnenVloer(world, 0); });   // nog in de kamer: hij wordt eruit gezet als de markt dichtgaat
  await G.page.evaluate(() => mpcKlaarDruk(true));
  for (const r of R) meld(await tot(r.page, () => !pvp.coop.inWinkel && !pvp.coop.rm, null, 4000), r.wie + ': iedereen Ready, de markt gaat dicht');
  for (const r of R) meld(await tot(r.page, () => raidWal().los === true && raidWal().hp > 0, null, 2000), r.wie + ': de poort is open voor de spelers (raidPoortLos)');
  meld(await tot(G.page, () => !stadTrapFade && !binnenBij(world), null, 4000), 'gast: uit de kamer, voor haar hut (' + await G.page.evaluate(() => Math.round(world)) + ')');
  meld(await H.page.evaluate(() => pvp.coop.fase === 'wacht' && pvp.coop.klok > RM.aftel - 1.5 && pvp.coop.klok <= RM.aftel), 'de volgende ronde over ' + await H.page.evaluate(() => RM.aftel) + ' s (' + await H.page.evaluate(() => pvp.coop.klok.toFixed(1)) + ')');
  for (const r of R) meld(await tot(r.page, () => wachtRol('rm') < 0 && !kind, null, 3000), r.wie + ': het anker van de wacht en het kind zijn weg');
  for (const r of R) meld(await tot(r.page, () => dw && (dw.s === 'hut' || dw.s === 'weg'), null, 3000), r.wie + ': niet ingehuurd: de dorpswachter loopt naar een hut (' + await r.page.evaluate(() => dw && dw.s) + ')');
  meld(await tot(H.page, () => dw.s === 'weg', null, 40000), 'hij gaat de hut in');
  for (const r of R) meld(await tot(r.page, () => !shani.plek, null, 3000), r.wie + ': Bibi Shani is weg');
  await H.page.evaluate(() => { world = rmGrens() + 400; });
  await wacht(200);
  meld(await H.page.evaluate(() => world > rmGrens() + 300), 'de markt is dicht: de poort is weer open');
  // bijna dicht: de host waarschuwt iedereen (rlosb); en de eerste vijand komt: de poort gaat bij iedereen dicht (rlos)
  await H.page.evaluate(() => { raidPoortLos(true); const C = pvp.coop; C.fase = 'wacht'; C.klok = 2.5; });
  await G.page.evaluate(() => raidPoortLos(true));
  for (const r of R) meld(await tot(r.page, () => raidWal().los && raidWal().losB, null, 2000), r.wie + ': de poort gaat bijna dicht (rlosb)');
  meld(await H.page.evaluate(() => { const C = pvp.coop; if (C.fase === 'wacht') C.klok = 0; return true; }) && await tot(H.page, () => mpcLevend().n > 0 && !raidWal().los, null, 8000), 'host: de eerste vijand komt, de poort is dicht');
  meld(await tot(G.page, () => !raidWal().los, null, 2000), 'gast: de poort is ook dicht');
  await H.page.evaluate(() => { const C = pvp.coop; C.fase = 'wacht'; C.klok = 1e9; C.rij = []; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  // de tweede markt: de wacht komt terug en staat er ook echt (wachtStap bouwde zijn lijst niet opnieuw: alleen het wolkje)
  // bij allebei open, zoals in het spel: de host beslist waar de dorpswachter is (dwStap)
  for (const r of R) await r.page.evaluate(() => rmOpen(false));
  await zet(G, await G.page.evaluate(() => pvp.coop.rm.wx - 1.2 * CHAR_H * nowScale()));
  meld(await tot(G.page, () => { const i = wachtRol('rm'); return i >= 0 && level.stadswachten[i].a > 0.95 && wachtLijst.some(w => w.q.rol === 'rm'); }, null, 3000), 'de tweede markt: de wacht staat er weer, niet alleen zijn wolkje');
  for (const r of R) meld(await tot(r.page, () => dw && dw.s === 'post' && dw.a > 0.95 && Math.abs(dw.x - pvp.coop.rm.wx) < 2, null, 3000), r.wie + ': de tweede markt: de dorpswachter staat weer op zijn post');
  await schiet(G, 'wacht2');
  await G.page.evaluate(() => rmDicht());
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --patrouille: meer patrouilles inhuren bij de wacht van de markt van The Raid (PATROUILLE). E opent het menu (Ready, Ask for
// more patrols), 2 de rondes met hun prijs; de gast huurt, de host zet het, een tweede koop krijgt zijn goud terug; de
// dorpswachter patrouilleert na de markt door het dorp, een spion die toeslaat kiest de kooi en glipt daarna weg, zonder kooi
// en kalebas slaat hij niet toe; de poort kapot: zijn gebied bij het huis, het huis bewaakt; een bandiet dichtbij kiest hem,
// hij draait half weg, een klap en hij sterft (niet meer bewaakt). node tools/mptest.js --patrouille --spelers 2 [--shots map]
async function patrouilleProef(R){
  const H = R[0], G = R[1];
  const schiet = async (r, naam) => { if (shots){ await wacht(500); await r.page.screenshot({ path: path.join(shots, 'patrouille_' + naam + '.png') }); } };
  const zet = (r, x) => r.page.evaluate(x => { stadTrapFade = null; world = x; ph = terrainH(world); onGround = true; jump = null; }, x);
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; pvp.coop.goud = 200; });
  await H.page.evaluate(() => { pvp.regels.coop.kivuli = 0; const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; C.jasKlok = 0; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  for (const r of R) meld(await tot(r.page, () => pvp.coop.rm && pvp.coop.rm.fase === 'open' && pvp.coop.inWinkel, null, 15000), r.wie + ': de markt is open');
  const wx = await H.page.evaluate(() => pvp.coop.rm.wx);
  for (const r of R){ await zet(r, wx - 40); }
  await wacht(300);
  // wie krijgt E als ze over elkaar staan (praatDoel): de wacht gaat voor de dadelverkoper, en anders de dichtstbijzijnde
  await tot(H.page, () => dw && dw.a > 0.95, null, 4000);
  const over = await H.page.evaluate(() => {
    const wx = pvp.coop.rm.wx, uit = {}, oud = { plek: shani.plek, naar: shani.naar, a: shani.a, x: shani.x, h: shani.h };
    const J = makeJasusi(world, -1, true); jasusis.length = 0; jasusis.push(J); J.state = 'goed'; J.x = world; J.base = ph; jasZegMap.clear();
    uit.jasBij = Math.abs(J.x - world) < Math.abs(wx - world);
    eDruk(); uit.wacht = !!patKeus && !jasZegMap.size;
    shani.plek = 'dorp'; shani.naar = undefined; shani.a = 1; shani.x = world - 5; shani.h = ph;
    uit.menu = praatDoel(); patKeusDicht();
    uit.shani = praatDoel(); uit.shaniTekst = rmZegTekst();
    shani.x = wx - 150; world = wx; ph = terrainH(world); uit.rm = praatDoel(); uit.rmTekst = rmZegTekst();
    Object.assign(shani, oud); world = wx - 1.6 * CHAR_H * nowScale(); ph = terrainH(world); J.x = world; J.base = ph;
    const sn = eSpeerIets(); eDruk(); uit.jasAlleen = sn || jasZegMap.size === 1;
    jasusis.length = 0; jasZegMap.clear(); world = wx - 40; ph = terrainH(world); return uit;
  });
  meld(over.jasBij && over.wacht, 'de dadelverkoper staat dichterbij dan de wacht: E is toch de wacht');
  meld(over.menu === 'rm', 'het menu van de wacht staat open: Bibi Shani neemt E niet over (' + over.menu + ')');
  meld(over.shani === 'shani' && over.shaniTekst === '' && over.rm === 'rm' && !!over.rmTekst, 'Bibi Shani en de wacht: wie het dichtst bij staat, en alleen die heeft het wolkje (' + JSON.stringify(over) + ')');
  meld(over.jasAlleen, 'verder van de wacht: E is weer de dadelverkoper');
  // de prijzen: standaard, solo, en bij Every round met 3 spionnen per aanslag
  meld(await H.page.evaluate(() => [1, 2, 3].map(patPrijs).join() === '30,55,75'), 'de prijs standaard: 30, 55, 75 (' + await H.page.evaluate(() => [1, 2, 3].map(patPrijs).join()) + ')');
  meld(await H.page.evaluate(() => { const s = pvp.solo; pvp.solo = true; const p = [1, 2, 3].map(patPrijs).join(); pvp.solo = s; return p === '20,35,45'; }), 'solo goedkoper: 20, 35, 45');
  meld(await H.page.evaluate(() => { const R = pvp.regels.coop, a = [R.spionnen, R.spionAantal]; R.spionnen = 3; R.spionAantal = 3; const p = patPrijs(3); [R.spionnen, R.spionAantal] = a; return p === 340; }), 'Every round met 3 spionnen: 3 rondes 340');
  // het menu bij de gast: E, dan 2
  await G.page.evaluate(() => eDruk());
  meld(await tot(G.page, () => patKeus && patKeus.v === 'hoofd' && document.getElementById('patkeus').classList.contains('on') && document.getElementById('patkeus').textContent.includes('Ask for more patrols'), null, 2000), 'gast: E opent het menu met Ready en Ask for more patrols');
  await schiet(G, 'menu');
  await G.page.keyboard.press('2');
  meld(await tot(G.page, () => patKeus && patKeus.v === 'pat' && document.querySelectorAll('#patkeusvakken button').length === patMaxRondes() && document.getElementById('patkeus').textContent.includes('75 gold'), null, 2000), 'gast: 2 toont de rondes met hun prijs (' + await G.page.evaluate(() => patMaxRondes()) + ')');
  await schiet(G, 'rondes');
  await H.page.evaluate(() => eDruk());                  // de host heeft het menu ook open: dat wordt bijgewerkt
  const g0 = await G.page.evaluate(() => pvp.coop.goud);
  await G.page.keyboard.press('3');
  meld(await tot(G.page, g0 => pvp.coop.goud === g0 - 75 && !patKeus, g0, 2000), 'gast: 3 rondes gehuurd, 75 goud eraf, het menu dicht (' + g0 + ' naar ' + await G.page.evaluate(() => pvp.coop.goud) + ')');
  const r0 = await H.page.evaluate(() => pvp.coop.ronde);
  for (const r of R) meld(await tot(r.page, r0 => pvp.coop.patVan === r0 && pvp.coop.patTot === r0 + 3, r0, 3000), r.wie + ': ingehuurd tot ronde ' + (r0 + 3));
  meld(await tot(H.page, () => patKeus && document.getElementById('patkeus').textContent.includes('Hired until round'), null, 2000), 'host: in zijn menu staat het al ingehuurd');
  await schiet(H, 'ingehuurd');
  // tegelijk gekocht: de host weigert en het goud komt terug
  const g1 = await G.page.evaluate(() => { const g = pvp.coop.goud; pvp.coop.goud -= 55; pvpZend({ t: 'patHuur', n: 2, g: 55 }); return g; });
  meld(await tot(G.page, g1 => pvp.coop.goud === g1, g1, 3000), 'gast: een tweede koop krijgt zijn goud terug');
  // Ready: E in het menu (host), 1 in het menu (gast)
  await H.page.evaluate(() => eDruk());
  await G.page.evaluate(() => eDruk()); await wacht(150); await G.page.keyboard.press('1');
  for (const r of R) meld(await tot(r.page, () => !pvp.coop.inWinkel && !pvp.coop.rm, null, 4000), r.wie + ': iedereen Ready, de markt gaat dicht');
  await wacht(1500);
  for (const r of R) meld(await tot(r.page, () => dw && (dw.s === 'loop' || dw.s === 'kijk') && dw.a > 0.9, null, 3000), r.wie + ': de dorpswachter patrouilleert (' + await r.page.evaluate(() => dw && dw.s) + ')');
  const x0 = await H.page.evaluate(() => dw.x); await wacht(1500);
  meld(await H.page.evaluate(x0 => dw.s === 'kijk' || Math.abs(dw.x - x0) > 20, x0), 'hij loopt door het dorp');
  meld(await tot(H.page, () => pvp.coop.fase !== 'wacht' && patBeschermt(), null, 15000), 'de ronde begint: bewaakt (' + await H.page.evaluate(() => pvp.coop.ronde) + ')');
  await H.page.evaluate(() => { const C = pvp.coop; C.rij = []; for (const q of MPC_LIJSTEN) if (q !== 'jasusis') mpcZet(q, []); });
  // een aanslag met de kooi dicht: de spion kiest de kooi, en daarna glipt hij weg
  const k = await H.page.evaluate(() => { const C = pvp.coop; C.jasZak = {}; for (const t of level.tempels || []) for (let i = hppotions.length - 1; i >= 0; i--) if (hppotions[i].tempel != null) hppotions.splice(i, 1);
    jasVul(C, jasDorp()); jasToeslaan(C, jasDorp()); const s = jasusis.find(s => s.state !== 'goed' && jasLeeft(s)); return s ? s.doelK || 'geen' : 'niemand'; });
  meld(k === 'kooi', 'bewaakt: de spion kiest de kooi (' + k + ')');
  meld(await H.page.evaluate(() => { const s = jasusis.find(s => s.doelK === 'kooi'); s.doelK = null; const D = jasRaidDoel(s); return D && D.k === 'vlucht' && s.klaar; }), 'na de kooi: hij glipt weg in plaats van naar de poort');
  // de kooi open, geen kalebas: niemand slaat toe
  const n = await H.page.evaluate(() => { const C = pvp.coop; for (const s of jasusis) s.state = 'weg'; jasusis.length = 0; const kk = dkLijst.find(k => k.open === 'spion'); if (kk) kk.st = { fase: 'leeg', t: 0 };
    jasVul(C, jasDorp()); pvp.bannerPrio = false; jasToeslaan(C, jasDorp()); return [jasusis.filter(s => s.state !== 'goed').length, pvp.banner, PATROUILLE.tekst.weg]; });
  meld(n[0] === 0 && n[1] === n[2], 'zonder kooi en kalebas: niemand slaat toe, ' + JSON.stringify(n));
  // de poort kapot: de dorpswachter gaat naar het huis van het dorpshoofd, het huis is bewaakt
  await H.page.evaluate(() => { raidPoortZet(0); pvpZend({ t: 'rpoort', n: 0 }); });
  meld(await H.page.evaluate(() => { const [l, r] = dwGebied(), hx = dwHuisX(); return l <= hx && hx <= r; }), 'de poort is kapot: zijn gebied is bij het huis');
  meld(await H.page.evaluate(() => { const s = makeJasusi(world, 1, false); s.raid = true; const D = jasRaidDoel(s); return patBeschermt() && D && D.k === 'vlucht'; }), 'het huis is bewaakt: een spion gaat er niet heen');
  // een bandiet bij hem, dichter dan Amir: hij is het doel en draait half weg; een klap en hij sterft, de patrouilles zijn voorbij
  const d = await H.page.evaluate(() => { dw.x = dwHuisX() + 200; dw.doel = null; world = dw.x + 2000; const b = makeBandiet ? makeBandiet(dw.x - 150, 1) : null; if (!b) return 'geen bandiet'; bandieten.push(b); return mpcDoel(b, 'bandieten'); });
  meld(d === 'D', 'een bandiet dichtbij kiest de dorpswachter (' + d + ')');
  meld(await tot(H.page, () => dw.s === 'wacht', null, 2000), 'hij draait half weg en wacht');
  await schiet(H, 'wacht');
  await H.page.evaluate(() => { mpcWisselIn('D'); try { hurtPlayer(true, 1); } finally { mpcWisselUit(); } });
  for (const r of R) meld(await tot(r.page, () => dw && dw.s === 'dood' && !patBeschermt(), null, 3000), r.wie + ': geraakt: hij sterft, niet meer bewaakt (patTot ' + await r.page.evaluate(() => pvp.coop.patTot) + ')');
  meld(await H.page.evaluate(() => dwDoel(bandieten[bandieten.length - 1], 'bandieten') === false), 'dood: geen doel meer');
  await wacht(2500); await schiet(H, 'dood');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
async function shaniProef(R){
  const H = R[0], G = R[1];
  const schiet = async (r, naam) => { if (shots){ await wacht(500); await r.page.screenshot({ path: path.join(shots, 'shani_' + naam + '.png') }); } };
  const zelfde = async () => { const a = await H.page.evaluate(() => shani.plek), b = await G.page.evaluate(() => shani.plek); return a === b ? a : a + '/' + b; };
  const trek = async (zak, p) => H.page.evaluate(([zak, p]) => { kivZakken['shani_' + zak] = [p]; shani.ctx = ''; }, [zak, p]);
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await H.page.evaluate(() => { pvp.regels.coop.kivuli = 0; const C = pvp.coop; C.rij = []; C.fase = 'wacht'; C.klok = 999; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  const kaart = await H.page.evaluate(() => pvp.regels.kaart);
  if (kaart === 'raid'){ await marktProef(R); return; }   // The Raid: Bibi Shani op de markt (RM)
  if (kaart !== 'ishmul'){
    meld(await tot(H.page, () => shani.plek === null, null, 4000), kaart + ': op straat is ze er niet');
    await H.page.evaluate(() => { kivZakken.shani_winkel = [true]; const C = pvp.coop; C.fase = 'naarWinkel'; C.klok = 0; });
    for (const r of R) meld(await tot(r.page, () => pvp.coop.inWinkel && shani.plek === 'duka' && shani.a > 0.9, null, 12000), r.wie + ': in de winkel staat ze bij Duka');
    await G.page.evaluate(() => { world = shani.x + 120; ph = binnenVloer(world, 0); onGround = true; jump = null; facing = -1; });
    await wacht(300);
    meld(await G.page.evaluate(() => eDruk() === undefined && !!shani.gesprek), 'gast: E bij haar, ze praat');
    meld(await tot(G.page, () => shani.anim === 'praat' && shani.flip, null, 3000), 'gast: ze praat naar hem toe gedraaid');
    await schiet(G, kaart + '_winkel');
    for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
    return;
  }
  // in het deel waar gevochten wordt is ze er niet (Tom 19-12-2026): alleen in de Water Court
  await wacht(2500);
  meld(await zelfde() === null, 'op straat (het actieve deel) is ze er niet (' + await zelfde() + ')');
  // de Water Court gaat open: over het hof lopend
  await H.page.evaluate(() => { kivZakken.shani_wc = ['dorp']; const C = pvp.coop; C.fase = 'naarWinkel'; C.klok = 0; });
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && shani.plek === 'dorp' && shani.naar === undefined && shani.a > 0.9, null, 15000), r.wie + ': de Water Court is open, ze loopt over het hof');
  await H.page.evaluate(() => { world = 2600; ph = terrainH(world); });
  await G.page.evaluate(() => { world = 2700; ph = terrainH(world); });
  meld(await tot(H.page, () => shani.anim === 'loop', null, 8000), 'host: ze loopt (de loop)');
  await wacht(4000);
  const xs = await Promise.all(R.map(r => r.page.evaluate(() => Math.round(shani.x))));
  meld(Math.abs(xs[0] - xs[1]) < 120, 'host en gast zien haar op dezelfde plek (' + xs.join(', ') + ')');
  meld(xs[0] >= 600 - 5 && xs[0] <= 1850 + 5, 'ze blijft op het hof (' + xs[0] + ')');
  await H.page.evaluate(() => { world = shani.x - 160; ph = terrainH(world); onGround = true; jump = null; facing = 1; });
  await G.page.evaluate(() => { world = shani.x - 160; ph = terrainH(world); onGround = true; jump = null; facing = 1; });
  for (const r of R) meld(await tot(r.page, () => shani.anim === 'idle' && shani.flip === false, null, 4000), r.wie + ': iemand bij haar: ze staat stil en kijkt hem aan');
  await schiet(H, 'dorp');
  // ze verkoopt: haar wolkje zegt "[E] Trade" (shaniHandel) en de eerste E is meteen het aanbod
  meld(await G.page.evaluate(() => shaniHandel()), 'gast: haar wolkje zegt [E] Trade');
  meld(await G.page.evaluate(() => { eDruk(); return !!shani.gesprek && shani.gesprek.anim === 'aanbieden'; }), 'gast: E, meteen het aanbod (' + await G.page.evaluate(() => shani.zeg) + ')');
  meld(await tot(G.page, () => shani.anim === 'aanbieden', null, 4000), 'gast: de aanbiedclip');
  await wacht(1500); await schiet(G, 'aanbod');
  // haar riem (SHANI_WAAR, de koppeling in "Bibi Shani verkoopt"): het aanbod slaat haar riem open met twee dingen uit
  // de knikkerzak, bij iedereen dezelfde; wat de gast koopt is ook bij de host weg, en een tweede koop mag niet
  const vH = await H.page.evaluate(() => shaniWaar.voorraad.join(',')), vG = await G.page.evaluate(() => shaniWaar.voorraad.join(','));
  meld(vH === vG && vH.split(',').length >= 2, 'haar voorraad is bij iedereen dezelfde (' + vH + ' / ' + vG + ')');
  meld(await G.page.evaluate(() => shaniWaar.mijnUI && winkelUIAan && winkelUIEl.classList.contains('shm') && kivMantel()), 'gast: haar riem is open');
  meld(await G.page.evaluate(() => document.querySelector('#kivmantel .km-bg').getAttribute('src') === SHANI_WAAR.riem && document.getElementById('kmhaken').children.length === shaniWaar.voorraad.length), 'gast: haar riem met haar spullen aan de haken');
  await schiet(G, 'riem');
  const koop = await G.page.evaluate(() => {
    pvp.coop.goud = Math.max(pvp.coop.goud || 0, 200); lives = 1; drawLives();
    const k = shaniWaar.voorraad.find(x => x !== 'kalebas'); shaniWaar.sel = shaniWaar.slots.indexOf(k); wkkKoop();
    return { k, weg: !shaniWaar.voorraad.includes(k), tas: islotTas[k] || 0, ander: shaniWaar.voorraad.find(x => x !== 'kalebas') || null };
  });
  meld(koop.weg && koop.tas > 0, 'gast: koopt ' + koop.k + ', in zijn tas en weg aan de riem');
  meld(await tot(H.page, k => !shaniWaar.voorraad.includes(k), koop.k, 3000), 'host: ' + koop.k + ' is ook bij hem weg');
  if (koop.ander) meld(await G.page.evaluate(k => mpcWinkelNiet(MPC_WINKEL.find(q => q.k === k)) === 'Shani sells you one thing a round.', koop.ander), 'gast: een tweede ding mag niet deze ronde');
  meld(await G.page.evaluate(() => { winkelUIDicht(); return !shaniWaar.mijnUI && !winkelUIEl.classList.contains('shm'); }), 'gast: de riem gaat dicht');
  // verkopen aan haar: wat je bij je hebt onder haar riem, een amulet voor 1 goud, en terugkopen met zijn stand
  await tot(G.page, () => !shani.gesprek && shaniKanPraten(), null, 8000);
  const vk = await G.page.evaluate(() => {
    wardGevonden('slang', ''); const st = wardTas()[0]; st.b = 'knock'; st.n = 3; shaniRiemOpen();
    const g = pvp.coop.goud, L = mpcVerkoopLijst(), q = L.find(q => q.ward); const vkKies = k => { for (const b of document.querySelectorAll('#invui .vkgoed')){ b.click(); if (invVk.nu && invVk.nu.q.k === k) return true; } return false; };
    document.getElementById('kmverkoop').click(); vkKies(q.k);
    const uit = { rij: document.querySelectorAll('#invui .vkgoed').length >= L.filter(w => !mpcVerkoopNiet(w)).length, knop: document.getElementById('invgebruik').textContent, naam: document.getElementById('invnaam').textContent };
    document.getElementById('invgebruik').click(); invUIDicht(); uit.goud = pvp.coop.goud - g; uit.weg = !wardAlle().length; uit.terugknop = !document.getElementById('kmterug').classList.contains('weg');
    mpcUndo(); uit.terug = pvp.coop.goud === g && wardAlle().length === 1 && wardTas()[0].n === 3 && wardTas()[0].b === 'knock';
    invVkOpen(); return uit; });
  meld(vk.rij && vk.knop === 'Sell +1' && vk.goud === 1 && vk.weg && vk.terugknop && vk.terug, 'gast: verkoopt haar een amulet voor 1 goud en koopt het terug met zijn stand ' + JSON.stringify(vk));
  await wacht(300); await schiet(G, 'riem_verkoop');
  const vk2 = await G.page.evaluate(() => { const g = pvp.coop.goud, L = mpcVerkoopLijst().filter(q => !q.ward); if (!L.length) return null; mpcVerkoop(L[0]); invUIDicht(); return { k: L[0].k, plus: pvp.coop.goud - g }; });
  meld(vk2 && vk2.plus > 0, 'gast: verkoopt haar ook iets anders ' + JSON.stringify(vk2));
  await G.page.evaluate(() => { winkelUIDicht(); wardZet(null); islotTas = {}; hppotionCarry = 0; gifCarry = 0; rugSperen.length = 0; invHud(); });
  // na zijn koop, met niets te verkopen (en geen losse kalebas meer): weer "[E] Talk", en E is een praatje
  if (!(await G.page.evaluate(() => shaniWaar.voorraad.includes('kalebas')))){
    meld(await G.page.evaluate(() => !shaniHandel()), 'gast: na zijn koop weer [E] Talk');
    await tot(G.page, () => !shani.gesprek && shaniKanPraten(), null, 8000);
    meld(await G.page.evaluate(() => { eDruk(); return !!shani.gesprek && shani.gesprek.anim === 'praat'; }), 'gast: E, ze praat (' + await G.page.evaluate(() => shani.zeg) + ')');
    meld(await tot(G.page, () => shani.anim === 'praat', null, 3000), 'gast: de praatclip');
    await schiet(G, 'praat');
  }
  // het amulet (SHANI_AM, de quest WARD): de gast geeft haar zijn Serpent Ward. De eerste keer kiest hij in het menu de
  // slang (Stoneglow), de host ziet de reeks mee en wacht op zijn keuze; vol het ritueel, het vliegt naar de gast (ook bij de host)
  await tot(G.page, () => !shani.gesprek && shani.anim === 'idle', null, 8000);
  for (const r of R) await r.page.evaluate(() => { world = shani.x - 160; ph = terrainH(world); onGround = true; jump = null; facing = 1; });
  await G.page.evaluate(() => { wardZet(null); wardGevonden('slang', ''); wardEquip(); });
  meld(await G.page.evaluate(() => { const m = wardShaniModus(); eDruk(); praatKies(0); return m === 'eerst' && !!shani.am && shani.am.kies; }), 'gast: E met het amulet in het vak, de reeks (eerst)');
  meld(await tot(H.page, () => shani.am && shani.am.van != null && shani.am.kies, null, 4000), 'host: ziet de reeks van de gast mee (sham)');
  meld(await tot(G.page, () => wardKeusAan, null, 60000), 'gast: het keuzemenu van de slang');
  meld(await tot(H.page, () => shani.am && shani.am.binden && !shani.am.gekozen, null, 10000), 'host: wacht op zijn keuze');
  await schiet(G, 'amulet_keuze');
  await G.page.evaluate(() => wardKies('fosfor'));
  meld(await tot(H.page, () => shani.am && shani.am.gekozen === 'fosfor', null, 4000), 'host: hoort de keuze (Stoneglow, shamKeus)');
  meld(await tot(G.page, () => !shani.am && wardNu().b === 'fosfor', null, 20000), 'gast: gebonden aan de Stoneglow');
  meld(await H.page.evaluate(() => !wardAlle().length), 'host: zijn eigen stand blijft leeg');
  await tot(H.page, () => !shani.am, null, 20000);
  await G.page.evaluate(() => { const s = wardNu(); s.n = wardDoel(s); wardZet(s); });
  await tot(G.page, () => !shani.gesprek && shani.anim === 'idle', null, 8000);
  // het ritueel kost goud (WARD.wek): te weinig is geen ritueel, Not now ook niet, en betaald wordt pas als het wakker is
  meld(await G.page.evaluate(() => { pvp.coop.goud = WARD.wek - 1; eDruk(); praatKies(0); const vraag = praatKeusAan && document.querySelector('#praatkeus strong').textContent.includes(WARD.wek + ' gold'); praatKies(0); return vraag && !shani.am && !praatKeusAan && pvp.coop.goud === WARD.wek - 1; }), 'gast: vol, ze vraagt goud; te weinig: geen ritueel');
  await tot(G.page, () => !shani.gesprek && !(shani.zegT > 0), null, 8000);
  meld(await G.page.evaluate(() => { pvp.coop.goud = WARD.wek + 5; eDruk(); praatKies(0); praatKies(1); return !shani.am && pvp.coop.goud === WARD.wek + 5; }), 'gast: Not now, niets betaald');
  meld(await G.page.evaluate(() => { eDruk(); praatKies(0); praatKies(0); return !!shani.am && shani.am.modus === 'vol'; }), 'gast: vol, E en betalen is het ritueel');
  meld(await tot(H.page, () => shani.anim === 'amRitueel' && shani.am && shani.am.van != null, null, 40000), 'host: ziet het ritueel');
  meld(await tot(G.page, () => shani.anim === 'amRitueel', null, 10000), 'gast: het ritueel (' + await G.page.evaluate(() => shani.zeg) + ')');
  await wacht(1800); await schiet(G, 'amulet_ritueel'); await schiet(H, 'amulet_ritueel_host');
  meld(await tot(H.page, () => shani.am && shani.am.vang.length, null, 15000), 'host: het amulet landt bij de gast (vang-flits)');
  meld(await tot(G.page, () => wardNu().w && shaniImmuun('fosfor'), null, 15000), 'gast: wakker, immuun voor de Stoneglow');
  meld(await G.page.evaluate(() => pvp.coop.goud === 5), 'gast: het ritueel is betaald (' + await G.page.evaluate(() => pvp.coop.goud) + ' over)');
  meld(await H.page.evaluate(() => !shaniImmuun('fosfor')), 'host: niet immuun (ieder zijn eigen amulet)');
  for (const r of R) meld(await tot(r.page, () => !shani.am && shani.anim === 'idle', null, 15000), r.wie + ': zij weer in rust');
  // nog een keer, en de gast slaat hem over met Enter (shaniAmSkip): hij stond stil en is wakker, bij de host stopt de reeks ook
  await tot(G.page, () => wardOntwaaktAan, null, 3000);
  await G.page.evaluate(() => { wardOntwaaktDicht(); const s = wardNu(); s.w = false; s.n = 99; wardZet(s); shani.gesprek = null; pvp.coop.goud = 100; eDruk(); praatKies(0); praatKies(0); });
  meld(await tot(H.page, () => shani.am && shani.am.van != null, null, 4000) && await H.page.evaluate(() => !shaniAmVast() && !shaniAmSkipMag()), 'host: kijkt mee, staat niet vast en kan niet overslaan');
  meld(await tot(G.page, () => shaniAmSkipMag() && amirVast(), null, 6000), 'gast: staat stil en mag overslaan');
  await schiet(G, 'amulet_skip');
  await G.page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })));
  meld(await G.page.evaluate(() => !shani.am && wardNu().w && !shaniAmVast()), 'gast: Enter, meteen wakker en los');
  meld(await tot(H.page, () => !shani.am, null, 1500), 'host: de reeks stopt ook (shamSkip)');
  // naar huis: ze loopt naar haar deur (gevel 3, het losse huis) en gaat naar binnen
  for (const r of R) await r.page.evaluate(() => { world = 2600; ph = terrainH(world); });
  await trek('wc', 'huis');
  for (const r of R) meld(await tot(r.page, () => shani.plek === 'huis' && shani.a > 0.9, null, 20000), r.wie + ': ze is thuis');
  const deur = await G.page.evaluate(() => { const d = shaniDeur(); world = d.x; ph = d.h; onGround = true; jump = null; facing = -1; return d; });
  await wacht(300);
  meld(await G.page.evaluate(() => { const a = binnenEBij(); return !!(a && a.soort === 'in' && binnenBij(a.doel.x) && binnenBij(a.doel.x).shani); }), 'gast: E bij de deur van gevel 3 gaat naar haar kamer (' + Math.round(deur.x) + ', h ' + Math.round(deur.h) + ')');
  await schiet(G, 'deur');
  await G.page.evaluate(() => eDruk());
  meld(await tot(G.page, () => !stadTrapFade && binnenBij(world) && binnenBij(world).shani, null, 5000), 'gast: in haar kamer');
  meld(await tot(G.page, () => Math.abs(world - shani.x) < 900, null, 2000), 'gast: ze staat in de kamer (' + await G.page.evaluate(() => Math.round(shani.x - world)) + ')');
  await G.page.evaluate(() => { world = shani.x + 150; facing = -1; });
  await wacht(400); await schiet(G, 'huis');
  meld(await G.page.evaluate(() => { eDruk(); return !!shani.gesprek; }), 'gast: E in de kamer, ze praat');
  await wacht(1200); await schiet(G, 'huis_praat');
  await G.page.evaluate(() => { window._sv = shaniVijand; shaniVijand = () => true; });
  meld(await tot(G.page, () => !stadTrapFade && !binnenBij(world), null, 5000), 'gast: een vijand: hij staat weer buiten voor haar deur');
  await G.page.evaluate(() => { shaniVijand = window._sv; });
  // bij de poortwacht
  await trek('wc', 'poort');
  for (const r of R) meld(await tot(r.page, () => shani.plek === 'poort' && shani.a > 0.9, null, 20000), r.wie + ': ze staat bij de poortwacht');
  for (const r of R) await r.page.evaluate(() => { world = shani.x - 250; ph = terrainH(world); onGround = true; jump = null; facing = 1; });
  meld(await H.page.evaluate(() => { const q = shaniPoortQ(); return shani.flip && shani.x < q.x; }), 'host: links van hem, gespiegeld naar hem toe');
  meld(await tot(H.page, () => shani.anim === 'praat', null, 12000), 'host: ze praat met de wacht');
  await schiet(H, 'poort');
  await H.page.evaluate(() => { world = shani.x - 120; });
  await wacht(200);
  meld(await H.page.evaluate(() => { eDruk(); return !!shani.gesprek; }), 'host: E bij haar (niet bij de wacht)');
  meld(await tot(H.page, () => !shani.flip && (shani.anim === 'praat' || shani.anim === 'aanbieden'), null, 8000), 'host: ze draait zich naar hem om en praat');
  await schiet(H, 'poort_e');
  await trek('wc', 'duka');
  for (const r of R) meld(await tot(r.page, () => shani.plek === 'duka' && shani.a > 0.9, null, 8000), r.wie + ': nu bij Duka in de winkel');
  await G.page.evaluate(() => { const b = shaniWinkel(); world = shani.x + 200; ph = binnenVloer(world, 0); onGround = true; jump = null; facing = -1; });
  await wacht(500); await schiet(G, 'duka');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --dc: The Dye Yard met zijn kooien (dyeSpawn, DKOOI.vul) en The Dye Court achter de rechtergrens (dcKaart, DC, VERFHOF).
// node tools/mptest.js --dc --spelers 2 [--deel kooien|poort|hof] [--shots map]
async function dcProef(R){
  const H = R[0], G = R[1], deel = opt('--deel', 'alles'), doe = d => deel === 'alles' || deel === d;
  const schiet = async (r, naam, ms = 700) => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await wacht(ms); await r.page.screenshot({ path: path.join(shots, 'dc_' + naam + '.png') }); } };
  const zet = (r, a, op) => r.page.evaluate(([a, op]) => { stadTrapFade = null; world = op === 'kelder' ? vhkX(a) : vhX(a); ph = op === 'hof' ? vhHofH() : op === 'kelder' ? vhkGrond(world) : terrainH(world); onGround = true; jump = null; facing = -1; }, [a, op]);
  const e = r => r.page.evaluate(() => { const q = binnenEBij(); const s = q && q.soort; if (q) eDruk(); return s || null; });
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  meld(await H.page.evaluate(() => dcKaart() && !level.verfhof.open && Math.abs(vhA(cliffAt().wall) + 3.2) < 0.01), 'de hof is dicht, de grens op -3,2 Amir');
  if (doe('kooien')){
    await H.page.evaluate(() => { const C = pvp.coop; C.fase = 'golf'; C.rij = [{ k: 'hyena' }]; C.rij.length = 0; C.klok = 1e9; C.fase = 'wacht'; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
    for (const r of R) await zet(r, -7.2);
    // elk wild dier, makkelijk en moeilijk, uit een kooi: ruilen als het er niet in zit, los bij allebei, en de kooi weer vol
    for (const [k, hard, vorm] of [['hyena'], ['slang'], ['scorp'], ['hyena', true], ['slang', true, 'knock'], ['slang', true, 'fosfor']]){
      const naam = k + (vorm ? ' ' + vorm : hard ? ' moeilijk' : '');
      await H.page.evaluate(([k, hard, vorm]) => { const sp = { k, hard: !!hard }; if (vorm) sp.vorm = vorm; (pvp.coop.kooiRij || (pvp.coop.kooiRij = [])).push(sp); dyeKooiRij(); }, [k, hard, vorm]);
      meld(await H.page.evaluate(() => mpcLevend().n > 0), naam + ': telt meteen mee voor de ronde');
      if (shots && !hard) { await wacht(1150); await schiet(H, 'kooi_' + k, 0); }
      meld(await tot(H.page, k => ({ hyena: hyenas, slang: snakes.concat(fosforSlangen), scorp: scorps })[k].length > 0, k, 8000), naam + ': los bij de host');
      meld(await tot(G.page, k => ({ hyena: hyenas, slang: snakes.concat(fosforSlangen), scorp: scorps })[k].length > 0, k, 4000), naam + ': ook bij de gast');
      await schiet(H, 'los_' + naam.replace(' ', '_'), 200);
      for (const r of R) meld(await tot(r.page, () => dkLijst.filter(k => k.vul).every(k => k.st.fase === 'dicht'), null, 6000), r.wie + ': ' + naam + ', de kooien zijn weer vol en dicht');
      const z = await Promise.all(R.map(r => r.page.evaluate(() => dkLijst.filter(k => k.vul).map(k => k.dier + ':' + (k.vorm || 'groen')).join())));
      meld(z[0] === z[1], 'bij iedereen dezelfde dieren in de kooien (' + z.join(' / ') + ')');
      await H.page.evaluate(() => { for (const q of MPC_LIJSTEN) mpcZet(q, []); });
      await wacht(500);
    }
    // vier tegelijk: ze wachten op een volle kooi en komen er allemaal uit; en de kant: even vaak links als rechts
    await H.page.evaluate(() => { pvp.coop.kooiRij = [{ k: 'hyena' }, { k: 'slang' }, { k: 'scorp' }, { k: 'hyena' }]; dyeKooiRij(); });
    meld(await H.page.evaluate(() => mpcLevend().n === 4), 'vier in de rij tellen alle vier mee (' + await H.page.evaluate(() => mpcLevend().n) + ')');
    meld(await tot(H.page, () => !pvp.coop.kooiRij.length && hyenas.length + snakes.length + scorps.length === 4, null, 15000), 'vier dieren achter elkaar uit de twee kooien');
    await H.page.evaluate(() => { for (const q of MPC_LIJSTEN) mpcZet(q, []); });
    const kant = await H.page.evaluate(() => { const oud = pvp.coop.kooiRij; let l = 0, r = 0, bij = true; for (let i = 0; i < 40; i++){ pvp.coop.kooiRij = []; const f = dyeKooiRij; dyeKooiRij = () => {}; const p = dyeSpawn({ k: 'hyena' }); dyeKooiRij = f; if (p.kooi) r++; else { l++; bij = bij && vhA(p.x) < -19 && !!p.na; } } pvp.coop.kooiRij = oud; return [l, r, bij]; });
    meld(Math.abs(kant[0] - kant[1]) <= 2 && kant[2], 'even vaak links (uit het rotshol) als rechts (uit een kooi): ' + kant);
    meld(await H.page.evaluate(() => dyeSpawn({ k: 'bandiet' }) === null), 'een mens komt uit de deuren');
  }
  // Wie is waar (VHB) en Kivuli bij de poort (VHP): de host beslist, de gasten zien hetzelfde, en de klok van de gesprekken loopt gelijk. Alleen wie het hek zag zakken mag ernaar vragen
  const open = async P => { await H.page.evaluate(P => { VHB.vast = { j: '', l: '', w: '', p: 0, ...P }; Object.assign(pvp.regels.coop, { kivuli: P.k ? 4 : 0, kivVaak: 1 }); const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.klok = 0; C.ronde = pvp.regels.coop.winkelNa; for (const q of MPC_LIJSTEN) mpcZet(q, []); }, P);
    for (const r of R) meld(await tot(r.page, P => vhb && pvp.coop.inWinkel && vhb.j === P.j && vhb.l === P.l && !!vhb.k === !!P.k && kiv.aan === !!P.k, { j: '', l: '', k: 0, ...P }, 20000), r.wie + ': het plan ' + JSON.stringify(P)); };
  const dicht = async () => { await H.page.evaluate(() => { pvp.coop.ronde = 0; pvpZend({ t: 'winkelUit' }); }); for (const r of R) await r.page.evaluate(() => { stadTrapFade = null; world = vhX(-8); ph = 0; mpcWinkelUit(); }); await wacht(900); for (const r of R) meld(await tot(r.page, () => !vhb && !jasusis.some(s => s.jal) && !vhnS.poort, null, 6000), r.wie + ': de winkel dicht, iedereen weg'); };
  if (doe('plan')){
    await open({ k: 1, j: 'kelder', l: 'kelder' }); await zet(G, 7, 'kelder');
    for (const r of R) meld(await tot(r.page, () => vhb.s > 0, null, 4000), r.wie + ': de gast gaat de kelder in, de klok loopt bij iedereen');
    await wacht(6000); await zet(H, 8, 'kelder'); await wacht(4500);
    const a = await Promise.all(R.map(r => r.page.evaluate(() => ({ s: +(vhb.s + (performance.now() - vhb.nu) / 1000).toFixed(1), nu: Date.now(), t: +vhnS.t.toFixed(1), x: vhnS.jal && +vhnS.jal.x.toFixed(2), jer: jer.plek, kiv: +vhkA(kiv.x).toFixed(2) })))); meld(Math.abs(a[0].s - a[1].s - (a[0].nu - a[1].nu) / 1000) < 0.8 && a.every(q => q.t > 0 && q.jer === 'dc'), 'dezelfde ronde op hetzelfde moment ' + JSON.stringify(a));
    for (const r of R) await schiet(r, 'samen_' + r.wie, 100);
    await zet(G, 2, 'kelder'); await wacht(400); await G.page.evaluate(() => eDruk());   // de fakkel in de hoek (VHN.hoek)
    for (const r of R) meld(await tot(r.page, () => vhnS.hoek > 0 && level.fakkels.filter(f => f.sinds).length === 1, null, 3000), r.wie + ': de gast steekt de fakkel in de hoek aan, bij iedereen');
    meld(await H.page.evaluate(() => vhbNetUit().f === 1), 'wie er later in komt krijgt hem brandend');
    await dicht(); for (const r of R) meld(await r.page.evaluate(() => vhnS.hoek === -1), r.wie + ': na het bezoek is hij uit'); await open({ j: 'hof', l: 'hof' });
    meld(await tot(G.page, () => jer.plek === 'vh' && jasusis.some(s => s.jal && s.set), null, 6000), 'de gast ziet Jeradi en Jalusi in de hof'); await wacht(3000);
    const b = await Promise.all(R.map(r => r.page.evaluate(() => [vhA(jer.x), vhA(jasusis.find(s => s.jal).x)].map(x => +x.toFixed(1))))); meld(Math.abs(b[0][0] - b[1][0]) < 0.8 && Math.abs(b[0][1] - b[1][1]) < 0.5, 'op dezelfde plek ' + JSON.stringify(b)); await zet(G, b[1][0] > 9 ? b[1][0] - 2 : b[1][0] + 2, 'hof'); await schiet(G, 'hof_gast', 900);
    await dicht(); await open({ l: 'winkel', w: 'duka' }); meld(await tot(G.page, () => jasusis.some(s => s.jal && binnenBij(s.x) && binnenBij(s.x).winkel), null, 6000), 'de gast: Jalusi staat in de winkel van Duka'); await dicht();
  }
  if (doe('poort')){
    const stand = r => r.page.evaluate(() => { const P = vhnS.poort; if (!P) return null; const t = P.t; P.t = Math.max(t, 20); vhpPraat(); const menu = praatKeusAan ? praatKeusOpties.map(o => o.naam).join(', ') : winkelUIAan ? 'winkel' : ''; praatKeusDicht(); if (winkelUIAan) winkelUIDicht(); P.t = t; return { t: +t.toFixed(1), gezien: P.gezien, menu }; });
    for (const [eerst, later] of [[H, G], [G, H]]){
      await open({ k: 1, j: 'hof', p: 1 }); for (const r of R){ await zet(r, 5, 'hof'); meld(await tot(r.page, () => vhpKlaar(), null, 40000), r.wie + ': de beelden zijn geladen'); }
      await zet(eerst, 11, 'kelder');
      meld(await tot(eerst.page, () => vhnNu() && vhnS.poort && vhnS.poort.gezien, null, 5000), eerst.wie + ' komt als eerste binnen en ziet het hek zakken');
      meld(await tot(later.page, () => !!vhnS.poort && vhnS.poort.t > VHP.klap, null, 9000), later.wie + ': de scene loopt door terwijl hij nog buiten is');
      await zet(later, 11, 'kelder'); await wacht(500);
      const a = await stand(eerst), b = await stand(later);
      meld(a && a.gezien && /gate/.test(a.menu), eerst.wie + ' kan naar de poort vragen ' + JSON.stringify(a));
      meld(b && !b.gezien && b.menu === 'winkel', later.wie + ' kwam later en krijgt gewoon zijn winkel ' + JSON.stringify(b));
      meld(a && b && Math.abs(a.t - b.t) < 0.8, 'de scene staat bij allebei op hetzelfde moment');
      const v = await Promise.all(R.map(r => r.page.evaluate(() => kiv.voorraad.join()))); meld(v[0] === v[1] && v[0].length > 5, 'dezelfde voorraad: ' + v[0]); await dicht();
    }
  }
  if (doe('hof')){
    await H.page.evaluate(() => { VHB.vast = { j: 'kelder', l: '', p: 0 }; });   // Kivuli en Jeradi in de kelder, zonder Jalusi
    await G.page.evaluate(() => { dead = true; lives = 0; });   // de gast ligt dood: hij staat op bij de grens
    await H.page.evaluate(() => { Object.assign(pvp.regels.coop, { kivuli: 1, kivVaak: 1, kivDuka: 2 }); const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.klok = 0; C.ronde = pvp.regels.coop.winkelNa; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
    for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'open' && level.verfhof.open, null, 15000), r.wie + ': The Dye Court is open');
    meld(await H.page.evaluate(() => document.getElementById('wcbord').textContent.toLowerCase().includes('dye yard')), 'het bord: ' + await H.page.evaluate(() => document.getElementById('wcbord').textContent));
    meld(await tot(G.page, () => !dead && !stadTrapFade && vhA(world) < -3 && vhA(world) > -8, null, 5000), 'de dode gast staat weer op (' + await G.page.evaluate(() => vhA(world).toFixed(2)) + ')');
    await zet(H, -4.6); await schiet(H, 'grens_open', 1500);
    await H.page.keyboard.down('ArrowRight');
    meld(await tot(H.page, () => pvp.coop.wc.in && vhA(world) > 0.2, null, 9000), 'de host loopt de hof in, langs de kooien (' + await H.page.evaluate(() => vhA(world).toFixed(2)) + ')');
    await H.page.keyboard.up('ArrowRight');
    await zet(G, -1.2); await wacht(300);
    for (const r of R) meld(await tot(r.page, () => pvp.coop.wc.in && wachtRol('wc') >= 0, null, 3000), r.wie + ': binnen, de stadswacht staat er');
    await H.page.evaluate(() => { world = vhX(-3); }); await wacht(300);
    meld(await H.page.evaluate(() => vhA(world) >= -1.51), 'niet terug voorbij de wacht (' + await H.page.evaluate(() => vhA(world).toFixed(2)) + ')');
    // de drie deuren: Duka, Bibi Shani en het luik
    for (const [wie, wat] of [['duka', 'winkel'], ['shani', 'shani']]){
      const d = await H.page.evaluate(w => { const b = binnenLijst().find(b => b.kamer && b.kamer.rechts && b.kamer.rechts.hof === w); return b ? { r: b.r, l: b.l, deur: kivDeur(b).x } : null; }, wie);
      meld(!!d, 'de kamer van ' + wie);
      const a = await H.page.evaluate(w => { const d = vhDeur(w); return d && [vhA(d.x), d.h]; }, wie);
      if (!a){ meld(false, 'geen deur naar ' + wie); continue; }
      await H.page.evaluate(([a, h]) => { world = vhX(a + 0.1); ph = h; onGround = true; jump = null; }, a); await wacht(300);
      if (wie === 'shani') await tot(H.page, () => shaniHuisOpen(), null, 8000);
      await schiet(H, 'deur_' + wie, 300);
      meld(await e(H) === 'in', 'E bij de deur van ' + wie + ' (' + a[0].toFixed(2) + ')');
      meld(await tot(H.page, w => !stadTrapFade && binnenBij(world) && binnenBij(world).kamer && (binnenBij(world).kamer.rechts || {}).hof === w, wie, 5000), 'de host is binnen bij ' + wie);
      if (wie === 'shani') meld(await tot(H.page, () => shani.plek === 'huis' && shani.a > 0.9, null, 8000), 'Bibi Shani is thuis (' + await H.page.evaluate(() => shani.plek) + ')');
      await schiet(H, 'kamer_' + wie, 1200);
      await H.page.evaluate(x => { world = x; }, d.deur); await wacht(300);
      meld(await e(H) === 'uit', 'E bij de deur binnen: terug naar de hof');
      meld(await tot(H.page, () => !stadTrapFade && !binnenBij(world) && vhA(world) > 0, null, 5000), 'de host staat weer in de hof (' + await H.page.evaluate(() => vhA(world).toFixed(2)) + ')');
    }
    for (const r of R) meld(await r.page.evaluate(() => vhkLuik && kiv.aan && kiv.tempel === 'kelder'), r.wie + ': Kivuli is er, het luik staat open');
    await H.page.evaluate(() => { world = vhX(VKELDER.luik); ph = vhHofH(); onGround = true; jump = null; }); await wacht(300); await schiet(H, 'luik', 300);
    meld(await e(H) === 'in', 'E bij het luik');
    meld(await tot(H.page, () => !stadTrapFade && vhkNu(), null, 5000), 'de host is in de kelder');
    await H.page.evaluate(() => { world = vhkX(vhkPlek('kivuli')) - 150; ph = vhkGrond(world); });
    meld(await tot(H.page, () => kivKanPraat(), null, 15000), 'Kivuli staat klaar (' + await H.page.evaluate(() => kiv.fase + ' ' + kiv.anim) + ')');
    meld(await tot(G.page, () => jer.plek === 'dc' && vhkA(jer.x) > 4.2 && vhkA(jer.x) < 6.7, null, 4000), 'gast: Jeradi staat ook in de kelder');
    await schiet(H, 'kelder', 1200);
    meld(await H.page.evaluate(() => vhnNu() && !vhnS.jal && !vhnS.poort && kiv.x === vhkX(vhkPlek('kivuli'))), 'de nieuwe kelder, met Kivuli op zijn plek, en zonder Jalusi');
    if (shots) for (const [u, n] of [[1, 'avond'], [2, 'nacht'], [0, 'dag']]){ await H.page.evaluate(u => { vhLicht = u; world = vhkX(11.6); ph = vhkGrond(world); }, u); await schiet(H, 'kelder_' + n, 900); }
    await H.page.evaluate(() => { world = kiv.x - 60; }); await wacht(300);
    await H.page.evaluate(() => eDruk());
    meld(await tot(H.page, () => kiv.mijnUI || kiv.praat, null, 4000), 'E bij Kivuli: hij praat');
    await schiet(H, 'kivuli', 1500);
    await H.page.evaluate(() => { if (winkelUIAan) winkelUIDicht(); world = jer.x + 60; ph = vhkGrond(world); }); await wacht(1200);
    await H.page.evaluate(() => eDruk());
    meld(await tot(H.page, () => jer.gesprek || jer.act !== 'rust' || winkelUIAan, null, 4000), 'E bij Jeradi');
    await schiet(H, 'jeradi', 1200);
    await H.page.evaluate(() => { if (winkelUIAan) winkelUIDicht(); world = vhkX(VKELDER.uit + 0.3); ph = vhkGrond(world); }); await wacht(400);
    meld(await e(H) === 'uit' && await tot(H.page, () => !stadTrapFade && vhA(world) > 0 && !vhkNu(), null, 5000), 'de trap op, terug in de hof');
    await zet(H, 14, 'hof'); await zet(G, 16, 'hof'); await wacht(700);
    for (const r of R) meld(await tot(r.page, () => { const b = document.getElementById('wcbord'); return b.classList.contains('hint') && /guard/.test(b.textContent); }, null, 3000), r.wie + ': de tekst dat Ready bij de wacht is');
    await schiet(H, 'hof_samen', 500);
    // Ready bij de wacht, en terug
    for (const r of R) await zet(r, -1.3);
    await wacht(400);
    for (const r of R){ await r.page.evaluate(() => eDruk()); await wacht(300); if (r === H) await schiet(H, 'ready', 300); await r.page.evaluate(() => eDruk()); await wacht(400); }
    for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'terug', null, 4000), r.wie + ': iedereen Ready, terug naar The Dye Yard');
    await zet(H, -8); await wacht(900);
    meld(await H.page.evaluate(() => !!pvp.coop.wc), 'de gast nog niet terug: nog open');
    await zet(G, -9);
    for (const r of R) meld(await tot(r.page, () => !pvp.coop.wc && !pvp.coop.inWinkel && !level.verfhof.open && Math.abs(vhA(cliffAt().wall) + 3.2) < 0.01, null, 5000), r.wie + ': de hof is weer dicht');
    for (const r of R) meld(await tot(r.page, () => !kiv.aan && !jer.plek && !shani.plek, null, 6000), r.wie + ': de verkopers zijn weg');
    await schiet(H, 'dicht', 600);
    meld(await tot(H.page, () => pvp.coop.fase === 'wacht' || pvp.coop.fase === 'golf', null, 3000), 'de volgende ronde loopt');
  }
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --wc --deel kelder: de waterkelder (WKEL) met twee schermen, op een ervan alles een tiende groter: staat de ander op dezelfde plek tussen de bogen, op de trap
// en op straat, ziet hij de fakkel aangaan, blijft de winkelronde open zolang er iemand beneden is, en is de fakkel er bij het volgende bezoek weer uit
async function wcKelder(R){
  const H = R[0], G = R[1], A = W => W.page.evaluate(() => { const q = pvpAnderen()[0], g = pvp.anders[q].g, n = pvpAnderNu(q); return g ? { nu: +vhkA(n.x).toFixed(2), beeld: +vhkA(g.x).toFixed(2), h: Math.round(g.h) } : null; });
  await G.page.evaluate(() => { sizeEl.value = Number(sizeEl.value) * 1.1; }); await wacht(700); await tot(G.page, () => !dead && !stadTrapFade, null, 8000);
  const zet = (W, a) => W.page.evaluate(a => { stadTrapFade = null; world = vhkX(a); ph = camFloor = vhkGrond(world); onGround = true; jump = null; pvh = 0; camEase = null; camVast = true; }, a);
  meld(await H.page.evaluate(() => CHAR_H * nowScale()) !== await G.page.evaluate(() => CHAR_H * nowScale()), 'een Amir is op de twee schermen anders lang');
  await zet(H, 7.6); await zet(G, 9); await wacht(1500);
  for (const a of [7.6, 3.2, 12.75]){ await zet(H, a); await wacht(1500); const q = await A(G); meld(q && Math.abs(q.nu - a) < 0.03 && Math.abs(q.beeld - a) < 0.05, 'de gast ziet de host op ' + a + ' Amir (' + JSON.stringify(q) + ')'); }
  { const q = await A(H); meld(q && Math.abs(q.nu - 9) < 0.03, 'de host ziet de gast op 9 Amir (' + JSON.stringify(q) + ')'); }
  await zet(H, 7.6); await wacht(800); if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'kelder_' + r.wie + '.png') });
  await zet(G, 3.28); await wacht(400); await G.page.evaluate(() => eDruk());
  for (const r of R) meld(await tot(r.page, () => vhfK() === 1 && level.fakkels.filter(f => f.vhk).length === 1, null, 4000), r.wie + ': de fakkel die de gast aansteekt brandt');
  await G.page.evaluate(() => { const M = kvoorMaat(nowScale()); stadTrapFade = null; world = M.kx; ph = camFloor = terrainH(M.kx); camVast = true; }); await wacht(1200);
  const gx = await G.page.evaluate(() => world); meld(await H.page.evaluate(gx => Math.abs(pvpAnderNu(pvpAnderen()[0]).x - gx) < 2, gx), 'weer op straat: gewoon zijn plek op de straat');
  // iedereen Ready terwijl de host nog beneden is: de ronde wacht tot hij er ook is
  await H.page.evaluate(() => { pvp.coop.wc.fase = 'terug'; }); await G.page.evaluate(() => { pvp.coop.wc.fase = 'terug'; world = WC.terugX - 200; }); await wacht(1500);
  meld(await H.page.evaluate(() => pvp.coop.inWinkel && !!pvp.coop.wc && vhkNu()), 'met iemand in de kelder gaat de Water Court niet dicht');
  await H.page.evaluate(() => { world = WC.terugX - 200; ph = camFloor = terrainH(world); camVast = true; });
  for (const r of R) meld(await tot(r.page, () => !pvp.coop.wc && !kvoorOpen(), null, 6000), r.wie + ': is hij terug, dan gaat alles dicht, ook de kelder');
  for (const r of R) meld(await r.page.evaluate(() => { wcOpen(false); return vhnS.hoek === -1 && !level.fakkels.some(f => f.vhk); }), r.wie + ': het volgende bezoek is de fakkel uit');
}
async function wcProef(R){
  const H = R[0], G = R[1];
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; wantSound = true; started = false; tryPlay(); });   // geluid aan: de muziek van de Water Court (wcMuz)
  if (shots){ await H.page.evaluate(() => { world = 120; ph = terrainH(world); }); await wacht(900); await H.page.screenshot({ path: path.join(shots, 'wc_dicht.png') }); }
  await G.page.evaluate(() => { dead = true; lives = 0; });   // de gast ligt dood: hij hoort op de brug op te staan
  if (opt('--kivv', null)) await H.page.evaluate(v => { const oud = kivBesluit; kivBesluit = (...a) => { const kv = oud(...a); if (kv) kv.v = v; return kv; }; }, Number(opt('--kivv', null)));   // --kivv 2: Kivuli in die versie
  await H.page.evaluate(() => { Object.assign(pvp.regels.coop, { kivuli: 1, kivVaak: 1, kivDuka: 2 }); const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; for (const q of MPC_LIJSTEN) mpcZet(q, []); });   // kivDuka 2: Duka komt niet terug
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'open' && level.rechtsWall === WC.rechts, null, 15000), r.wie + ': de Water Court is open (grens ' + await r.page.evaluate(() => level.rechtsWall) + ')');
  if (opt('--deel', null) === 'kelder'){ await wcKelder(R); return; }
  for (const r of R) meld(await tot(r.page, () => document.getElementById('wcbord') && document.getElementById('wcbord').classList.contains('on'), null, 3000), r.wie + ': het bord staat in beeld');
  if (shots){ await wacht(600); await H.page.screenshot({ path: path.join(shots, 'wc_bord.png') }); }
  meld(await tot(G.page, () => !dead && !stadTrapFade && Math.abs(world - WC.brug) < 40, null, 5000), 'de dode gast staat op de brug (' + await G.page.evaluate(() => Math.round(world) + ', levens ' + lives) + ')');
  meld(await H.page.evaluate(() => !binnenBij(world)), 'de host staat nog op straat (geen fade naar de winkel)');
  // de host door de deur van Duka (gevel 5): binnen, en de klok van Kivuli loopt bij iedereen
  await H.page.evaluate(() => { const d = { gevel: 5, verdieping: 0 }, sc = nowScale(), m = stadDeurMaat(d, sc); world = m.cx; ph = stadDeurVloer(d, sc) ?? m.vloer; onGround = true; jump = null; });
  await wacht(300);
  meld(await H.page.evaluate(() => { const a = binnenEBij(); return a && a.soort; }) === 'in' && await H.page.evaluate(() => binnenE()), 'E bij de deur van Duka');
  meld(await tot(H.page, () => !stadTrapFade && !!binnenBij(world), null, 5000), 'de host staat in de winkel');
  for (const r of R) meld(await tot(r.page, () => kiv.aan && kiv.klok != null, null, 4000), r.wie + ': Kivuli\'s klok loopt (' + await r.page.evaluate(() => kiv.klok == null ? 'geen' : kiv.klok.toFixed(1)) + ')');
  meld(await H.page.evaluate(() => { const a = binnenEBij(); world = MPC_WINKEL_KAMER.deur; return true; }) && await H.page.evaluate(() => { const a = binnenEBij(); return a ? a.soort : null; }) === 'uit', 'E bij de deur binnen is naar buiten, niet Ready');
  meld(await tot(H.page, () => kivKanPraat(), null, 15000), 'Kivuli staat (versie ' + await H.page.evaluate(() => kiv.v) + ')');   // zoals in het spel: zijn 45 s duren langer dan het binnenkomen
  for (const r of R) await r.page.evaluate(() => { if (kiv.klok != null) kiv.klok = 0.1; });   // Kivuli gaat, en Duka komt niet
  meld(await tot(H.page, () => kiv.dukaFase === 'buiten', null, 40000), 'Kivuli is weg en Duka kwam niet (' + JSON.stringify(await H.page.evaluate(() => ({ v: kiv.v, fase: kiv.fase, anim: kiv.anim, df: kiv.dukaFase, weg: kiv.weg, klok: kiv.klok, x: Math.round(kiv.x), sier: (kiv.b && kiv.b.sierDeuren || []).map(d => d.x), r: kiv.b && kiv.b.r, t: +kiv.t.toFixed(1), world: Math.round(world) }))) + ')');
  await wacht(800);
  for (const r of R) meld(await r.page.evaluate(() => pvp.coop.inWinkel && pvp.coop.wc && pvp.coop.wc.fase === 'open'), r.wie + ': de Water Court blijft open');
  // de muziek: op de straat van Ishmul de gewone, voorbij de guard die van de Water Court (wcMuz)
  await G.page.evaluate(() => { world = WC.terugX - 60; ph = terrainH(world); });
  await wacht(2200);
  meld(await G.page.evaluate(() => !wcMuz.binnen && !wcMuz.m && !wcMuz.bronnen.length && bg.volume > 0.2), 'gast op de straat van Ishmul: de gewone muziek, geen Water Court (' + await G.page.evaluate(() => wcMuz.m.toFixed(2) + ', bg ' + bg.volume.toFixed(2)) + ')');
  await G.page.evaluate(() => { world = WC.dorpX + 30; ph = terrainH(world); });
  meld(await tot(G.page, () => wcMuz.binnen && wcMuz.m === 1 && wcMuz.bronnen.length === 2 && bg.volume < 0.01 && wcMuz.lus && acRuimte && acRuimte.state === 'running', null, 8000), 'gast voorbij de guard: de muziek van de Water Court, de gewone stil (' + await G.page.evaluate(() => JSON.stringify({ m: wcMuz.m, b: wcMuz.bronnen.length, bg: +bg.volume.toFixed(3), lus: wcMuz.lus && +wcMuz.lus.duration.toFixed(3), ac: acRuimte && acRuimte.state, weg: wcMuz.weg })) + ')');
  meld(await G.page.evaluate(() => Math.abs(wcMuz.lus.duration - (WC_MUZ.lus[1] - WC_MUZ.lus[0])) < 0.002), 'de lus is tien maten (' + await G.page.evaluate(() => wcMuz.lus.duration.toFixed(3)) + ' s)');
  await G.page.evaluate(() => { world = WC.terugX + 40; ph = terrainH(world); });   // tussen guard en straat: blijft binnen
  await wacht(600);
  meld(await G.page.evaluate(() => wcMuz.binnen && wcMuz.m === 1), 'tussen de guard en de straat blijft de muziek van de Water Court');
  // naar de dorpeling: voorbij de grens kom je niet terug
  for (const r of R) await r.page.evaluate(() => { world = WC.grens + 40; ph = terrainH(world); onGround = true; jump = null; facing = -1; });
  await wacht(300);
  for (const r of R) await r.page.evaluate(() => { world = 1200; ph = terrainH(world); });   // verderop in de Water Court
  await wacht(300);
  for (const r of R) meld(await r.page.evaluate(() => { const b = document.getElementById('wcbord'); return b.classList.contains('on') && b.classList.contains('hint') && b.classList.contains('links') && /guard/.test(b.textContent); }), r.wie + ': in de Water Court staat in wit dat Ready bij de guard is, met een pijl naar hem');
  if (shots) await H.page.screenshot({ path: path.join(shots, 'wc_hint.png') });
  // de stadswacht bij de dichte stadspoort aan het eind (WACHT, rol 'poort'): E en hij zegt dat je niet verder mag
  await H.page.evaluate(() => { world = WC.poortX - 60; ph = terrainH(world); onGround = true; jump = null; facing = 1; });
  await wacht(400);
  meld(await H.page.evaluate(() => { eDruk(); const i = wachtRol('poort'); const w = wachtLijst[i]; return i >= 0 && (w.wil.includes('variatie') || w.anim !== 'adem') && performance.now() < wachtPoortZeg; }), 'de wacht bij de stadspoort praat op E (zijn wolkje en een variatie, wachtPraat)');
  if (shots){ await wacht(500); await H.page.screenshot({ path: path.join(shots, 'wc_poortwacht.png') }); }
  // de galerij van de Water Court: twee deuren naar de kamer boven (gevel 4 en de verdieping boven Duka, zoals in Stad 18)
  for (const g of [4, 5]){
    const ok = await H.page.evaluate(g => {
      const sc = nowScale(), d = { gevel: g, verdieping: 1 }, dm = stadDeurMaat(d, sc), v = stadDeurVloer(d, sc);
      if (!dm || v === null) return false;
      world = dm.cx; ph = v; onGround = true; jump = null; facing = 1;
      const e = binnenEBij(world); return !!(e && e.soort === 'in' && e.doel.x < WC.boven.r && e.doel.x > WC.boven.l);
    }, g);
    meld(ok, 'de deur van gevel ' + g + ' op de galerij gaat naar de kamer boven');
    if (shots && g === 4){ await wacht(500); await H.page.screenshot({ path: path.join(shots, 'wc_galerij.png') }); }
  }
  for (const r of R) await r.page.evaluate(() => { world = WC.grens + 40; ph = terrainH(world); });
  meld(await H.page.evaluate(() => { mpcKlaarDruk(); return !pvp.coop.mijnKlaar; }), 'Ready buiten de guard (het winkelscherm, R) telt niet');
  for (const r of R) await r.page.evaluate(() => { keys['ArrowLeft'] = true; });
  await wacht(1200);
  for (const r of R){ const x = await r.page.evaluate(() => { keys['ArrowLeft'] = false; return Math.round(world); }); meld(x >= 340, r.wie + ': niet terug voorbij de dorpeling (' + x + ')'); }
  for (const r of R){
    meld(await r.page.evaluate(() => { eDruk(); return wcZegTekst(); }) === 'Are you ready for the next round? (E)', r.wie + ': de dorpeling vraagt of je ready bent');
    if (shots && r === H){ await wacht(300); await H.page.screenshot({ path: path.join(shots, 'wc_dorpeling.png') }); meld(await H.page.evaluate(() => wachtLijst[wachtRol('wc')].anim === 'praat'), 'de stadswacht op de grens praat op E'); }
    await r.page.evaluate(() => eDruk());
    await wacht(500);
    console.log('  ' + r.wie + ' zegt: ' + await r.page.evaluate(() => wcZegTekst()));
  }
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'terug', null, 4000), r.wie + ': iedereen Ready, terug naar Ishmul');
  for (const r of R) meld(await tot(r.page, () => document.getElementById('wcbord').classList.contains('links'), null, 2000), r.wie + ': het bord wijst terug');
  // de host terug, de gast nog niet: nog dicht niet
  await H.page.evaluate(() => { world = -1000; ph = terrainH(world); });
  await wacht(1500);
  meld(await H.page.evaluate(() => !!pvp.coop.wc), 'de host is terug, de gast nog niet: nog open');
  console.log('  banner host: ' + await H.page.evaluate(() => pvp.banner));
  await G.page.evaluate(() => { world = -1300; ph = terrainH(world); });
  for (const r of R) meld(await tot(r.page, () => !pvp.coop.wc && !pvp.coop.inWinkel && level.rechtsWall == null, null, 5000), r.wie + ': iedereen in Ishmul: de Water Court is dicht');
  for (const r of R) meld(await tot(r.page, () => !wcMuz.m && !wcMuz.bronnen.length && Math.abs(bg.volume - muzDoelVol()) < 0.01 && bg.volume > 0.2, null, 4000), r.wie + ': terug in Ishmul: de gewone muziek weer (bg ' + await r.page.evaluate(() => bg.volume.toFixed(2)) + ')');
  meld(await tot(H.page, () => pvp.coop.fase === 'wacht' || pvp.coop.fase === 'golf', null, 3000), 'de pauze naar de volgende ronde loopt (' + await H.page.evaluate(() => pvp.coop.fase) + ')');
  if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'wc_' + r.wie + '.png') });
}
// --arena: de arena van Co-op op Ishmul (ARN_COOP). Met de arena na het eerste bezoek aan de Water Court: het bord "The arena
// is calling", de guard aan de straatkant zegt Ready niet, Ready bij de wacht van de arenapoort, de freeze met de poort die
// optakelt, de fade, iedereen in de arena; Ready bij Mfalme Mchanga van iedereen, de drie rondes (hyena's, slangen, en de
// chasers van de looprand), het goud, terug naar de Water Court om te winkelen, en dan zoals altijd terug naar Ishmul.
// node tools/mptest.js --arena --spelers 2 [--shots map]
// --arena --lagen: de arena met twee lagen (ARN_BRES), in de fase wacht. Zonder --lagen: geen bres, geen richels
async function lagenProef(R){
  const H = R[0], G = R[1], aan = args.includes('--lagen'), spoor = args.includes('--spoor');
  const st = []; for (const r of R) st.push(await r.page.evaluate(() => ({ bres: arnBresNu, stukken: arnPlats(nowScale()).length, richels: (level.opblokken || []).filter(b => b.richel).length })));
  for (const r of R){                                // de vloer tot de onderrand van het scherm (arnZak)
    const o = await r.page.evaluate(() => ({ zoom: viewZoom(), over: H - (H * 0.82 + camY + H * 0.18 * viewZoom()) }));
    meld(o.over < 1, r.wie + ': geen kale rand onder de arenavloer ' + JSON.stringify(o));
  }
  if (!aan){ meld(st.every(s => s.bres === 0 && s.stukken === 1 && s.richels === 0), 'zonder het vinkje: geen bres en geen richels ' + JSON.stringify(st)); return; }
  meld(st.every(s => s.bres > 0 && s.bres === st[0].bres && s.stukken === 2 && s.richels === 3), 'iedereen dezelfde bres en drie richels ' + JSON.stringify(st));
  for (const r of R) meld(await tot(r.page, () => imgReady(arnImgs[arnMeta.bressen[arnBresNu].vol[0]]) && imgReady(arnImgs[arnMeta.bresVolk[0]]) && imgReady(opblokImgs.richel), null, 8000), r.wie + ': de lagen zijn geladen');
  // elke speler, om de beurt met echte toetsen: de drie richels op, over de looprand, en door de bres omlaag
  for (const r of R){
    const p = r.page; await p.bringToFront();
    const voorbij = (k, px, ms) => tot(p, ([px, l]) => { const m = arnMaat(nowScale()), x = (world - m.L) / m.k; return l ? x <= px : x >= px; }, [px, k === 'ArrowLeft'], ms);
    const LOOP = await p.evaluate(() => { world = arnMaat(nowScale()).wx(2650); ph = 0; pvh = 0; onGround = true; jump = null; return arnPlats(nowScale())[0].topH / CHAR_H; });
    await wacht(400);
    let ok = true;
    for (const [h, k, afzet, doel] of [[0.56, null], [1.12, 'ArrowLeft', 2595, 2350], [1.68, 'ArrowRight', 2325, 2600], [LOOP, null]]){
      if (spoor) await p.evaluate(() => { clearInterval(window.__si); window.__s = []; let f = 0; const r = () => { f++; const m = arnMaat(nowScale()); window.__s.push([Math.round((world - m.L) / m.k), +(ph / CHAR_H).toFixed(2), jump ? jump.phase : '-', keys.ArrowLeft ? 'L' : '', keys.ArrowRight ? 'R' : '']); window.__sr = requestAnimationFrame(r); }; cancelAnimationFrame(window.__sr); window.__t0 = performance.now(); r(); });
      if (k){ await p.keyboard.down(k); await voorbij(k, afzet, 9000); }
      await p.keyboard.down('ArrowUp');
      if (k){ await voorbij(k, doel, 9000); await p.keyboard.up(k); }
      ok = ok && await tot(p, h => onGround && Math.abs(ph / CHAR_H - h) < 0.03, h, 9000);
      await p.keyboard.up('ArrowUp'); await tot(p, () => onGround && !jump, null, 3000); await wacht(200);
      if (spoor) console.log('spoor', r.wie, h, await p.evaluate(() => (window.__s.length / (performance.now() - window.__t0) * 1000).toFixed(0) + ' fps ' + window.__s.slice(0, 40).map(q => q.join(' ')).join(', ')));
    }
    meld(ok, r.wie + ': via de richels op de looprand (' + await p.evaluate(() => (ph / CHAR_H).toFixed(2)) + ')');
    if (shots) await p.screenshot({ path: path.join(shots, 'arena_lagen_richel_' + r.wie + '.png') });
    await p.evaluate(() => { world = arnMaat(nowScale()).wx(1750); }); await wacht(1200);
    if (shots) await p.screenshot({ path: path.join(shots, 'arena_lagen_boven_' + r.wie + '.png') });
    await p.keyboard.down('ArrowLeft'); await tot(p, () => !onGround, null, 12000); await p.keyboard.up('ArrowLeft');
    meld(await tot(p, () => { const m = arnMaat(nowScale()), x = (world - m.L) / m.k, g = arnMeta.bressen[arnBresNu].gat; return onGround && ph < 1 && x > g[0] - 60 && x < g[1]; }, null, 4000), r.wie + ': door de bres op de arenavloer');
    await wacht(800);
    if (shots) await p.screenshot({ path: path.join(shots, 'arena_lagen_beneden_' + r.wie + '.png') });
  }
  // de chaser op de looprand, bij de host: iedereen rechts van de bres op de looprand, hij links: hij blijft aan zijn kant
  await H.page.bringToFront();
  const zet = px => Promise.all(R.map(r => r.page.evaluate(([px, i]) => { const m = arnMaat(nowScale()); world = m.wx(px + i * 60); ph = px > 1500 ? arnPlats(nowScale())[0].topH : 0; pvh = 0; onGround = true; jump = null; }, [px, R.indexOf(r)])));
  await zet(1700); await wacht(600);
  await H.page.evaluate(() => { arnChaserSpawn(0); const c = window.__c = pvp.coop.arena.lijst.pop(); window.__cs = []; window.__ct = setInterval(() => { const m = arnMaat(nowScale()); window.__cs.push([Math.round((c.x - m.L) / m.k), Math.round((c.base || 0) + (c.air || 0)), c.state]); }, 30); });
  await wacht(6000);
  if (shots) await H.page.screenshot({ path: path.join(shots, 'arena_lagen_chaser.png') });
  const c = await H.page.evaluate(() => { const g = arnMeta.bressen[arnBresNu].gat, l = window.__cs, top = arnPlats(nowScale())[0].topH; return { g, max: Math.max(...l.map(q => q[0])), laag: Math.min(...l.map(q => q[1])), top: Math.round(top), eind: l[l.length - 1] }; });
  meld(c.max > 1000 && c.max <= c.g[0] && c.laag >= c.top - 2, 'de chaser rent over de looprand en stopt voor de bres (' + JSON.stringify(c) + ')');
  await zet(1100); await H.page.evaluate(() => { window.__cs.length = 0; });
  meld(await tot(H.page, () => !(window.__c.air > 0) && (window.__c.base || 0) < 1, null, 6000), 'iedereen beneden: de chaser springt van de looprand af');
  const af = await H.page.evaluate(() => { clearInterval(window.__ct); const g = arnMeta.bressen[arnBresNu].gat; return { g, los: window.__cs.find(q => q[1] < arnPlats(nowScale())[0].topH - 5), eind: window.__cs[window.__cs.length - 1] }; });
  meld(af.los && af.los[0] <= af.g[0], 'en niet door de bres (' + JSON.stringify(af) + ')');
  await H.page.evaluate(() => { for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  await wacht(500);
}
// The Arena (ARN_LV): dezelfde bres, ronde en naam bij iedereen, elke soort op zijn plek bij de gast, de zijpoorten, en na winkelNa rondes de
// Water Court en terug met doorgetelde rondes. Het spel van een speler staat in tools/arenalevel_test.js
async function arenaKaartProef(R){
  const H = R[0], gasten = R.slice(1);
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; pvp.regels.coop.winkelNa = 2; pvp.regels.coop.pauze = 5; });
  for (const r of R) meld(await tot(r.page, () => arnAan() && pvp.coop.fase === 'arena' && pvp.coop.arena && pvp.coop.arena.fase === 'wacht', null, 8000), r.wie + ': begint in de arena');
  const bres = await H.page.evaluate(() => arnBresNu);
  for (const g of gasten) meld(await tot(g.page, b => arnBresNu === b, bres, 5000), g.wie + ': dezelfde bres als de host (' + bres + ')');
  const klaar = async () => { for (const r of R) await r.page.evaluate(() => { world = amWx(level.arenaMeester.arena) + 0.9 * CHAR_H * nowScale(); ph = 0; onGround = true; jump = null; facing = -1; });
    for (const r of R){ await tot(r.page, () => am && am.fase === 'idle', null, 12000); await r.page.evaluate(() => amKies(1)); } };
  await klaar();
  for (const r of R) meld(await tot(r.page, () => pvp.coop.ronde === 1 && pvp.coop.arena.fase === 'vecht' && /Round 1/.test(am.banner), null, 9000), r.wie + ': ronde 1 (' + await r.page.evaluate(() => am.bannerSub) + ')');
  const naam = await H.page.evaluate(() => pvp.coop.arena.lv.naam);
  for (const g of gasten) meld(await g.page.evaluate(n => am.bannerSub === n, naam), g.wie + ': dezelfde naam (' + naam + ')');
  // een eigen rij met alles erin, zonder maximum
  await H.page.evaluate(() => { const A = pvp.coop.arena; A.rij = []; A.klok = 99; });
  meld(await tot(H.page, () => am.fase === 'weg' || am.fase === 'vecht', null, 45000), 'de toespraak is klaar');
  await H.page.evaluate(() => { const A = pvp.coop.arena; for (const q of MPC_LIJSTEN) mpcZet(q, []); A.eenh = []; A.max = { samen: 40, onder: 40, boven: 40 };
    A.rij = 'groen@R knock@G krb@H schb_m@BL zweep@BR hyena@P1 scorp@P2 zwart@P3 kooi@ZL reinier@ZR'.split(' ').map(q => q.split('@')); A.klok = 0; A.lv = { ...A.lv, t: 0.3 }; });
  for (const r of R) await r.page.evaluate(() => { world = arnMaat(nowScale()).wx(3250); });
  for (const g of gasten) meld(await tot(g.page, () => am.poortDoel.every(q => q === 1) && arnZR.u > 0.5, null, 15000), g.wie + ': de beestenpoorten en de rechter zijpoort gaan open');
  meld(await tot(H.page, () => !pvp.coop.arena.rij.length && pvp.coop.arena.eenh.length === 10, null, 25000), 'host: alle tien zijn er');
  await wacht(1200);
  const stand = r => r.page.evaluate(() => { const top = arnPlats(nowScale())[0].topH, l = L => L.filter(o => mpcLeeft(o) && Math.abs((o.base || 0) - top) < 4).length;
    return { slang: l(snakes), krb: l(kruisbogen), schb: l(schildmannen), zweep: l(zweepmannen), hyena: hyenas.length, scorp: scorps.length, kooi: kooimannen.length, reinier: reinieren.length }; });
  const h = JSON.stringify(await stand(H));
  meld(h === '{"slang":2,"krb":1,"schb":1,"zweep":1,"hyena":1,"scorp":1,"kooi":1,"reinier":1}', 'host: vijf boven en vijf beneden ' + h);
  for (const g of gasten){ const s = JSON.stringify(await stand(g)); meld(s === h, g.wie + ': ziet hetzelfde ' + s); }
  if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'arenakaart_' + r.wie + '.png') });
  // de rondes en de winkel
  const weg = () => H.page.evaluate(() => { const A = pvp.coop.arena; A.rij = []; A.eenh = []; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  await weg();
  for (const r of R) meld(await tot(r.page, () => pvp.coop.arena.fase === 'gewonnen', null, 6000), r.wie + ': ronde 1 gewonnen');
  for (const r of R) meld(await tot(r.page, () => pvp.coop.ronde === 2 && pvp.coop.arena.r === 2, null, 15000), r.wie + ': ronde 2');
  await wacht(300); await weg();
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'open' && pvp.coop.wc.arena && !stadTrapFade, null, 20000), r.wie + ': de Water Court, de arena is weer aan de beurt');
  for (const r of R){ await r.page.evaluate(() => { world = WC.poortX - 60; ph = terrainH(world); onGround = true; jump = null; facing = 1; }); await wacht(250); await r.page.evaluate(() => { eDruk(); eDruk(); }); await wacht(300); }
  for (const r of R) meld(await tot(r.page, () => !stadTrapFade && arnAan() && !pvp.coop.wc && pvp.coop.arena && pvp.coop.arena.fase === 'wacht', null, 12000), r.wie + ': terug in de arena');
  const b2 = await H.page.evaluate(() => arnBresNu); for (const g of gasten) meld(await tot(g.page, b => arnBresNu === b, b2, 4000), g.wie + ': de bres van dit bezoek (' + b2 + ')');
  await wacht(1200); await klaar();
  for (const r of R) meld(await tot(r.page, () => pvp.coop.ronde === 3 && pvp.coop.arena.r === 1, null, 9000), r.wie + ': ronde 3 telt door');
  meld(await tot(H.page, () => pvp.coop.arena.lijst.length > 0, null, 15000), 'er komen weer vijanden');
}
async function arenaProef(R){
  const H = R[0], G = R[1];
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  meld(await H.page.evaluate(() => !!(level.arenaPlaat && level.arenaPlaat.strook && arnStrook())), 'de arena zit als strook in Ishmul');
  await H.page.evaluate(() => { const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'open' && pvp.coop.wc.arena, null, 15000), r.wie + ': de Water Court is open en de arena is aan de beurt');
  for (const r of R) await r.page.evaluate(() => { world = 1500; ph = terrainH(world); onGround = true; jump = null; });
  await wacht(600);
  for (const r of R) meld(await r.page.evaluate(() => { const b = document.getElementById('wcbord'); return !!b && b.classList.contains('on') && /arena is calling/.test(b.textContent) && !b.classList.contains('links'); }), r.wie + ': het bord zegt The arena is calling, met een pijl naar rechts');
  if (shots) await H.page.screenshot({ path: path.join(shots, 'arena_bord.png') });
  // de guard aan de straatkant zegt hier geen Ready
  await H.page.evaluate(() => { world = WC.dorpX + 20; ph = terrainH(world); });
  await wacht(200);
  meld(await H.page.evaluate(() => { eDruk(); eDruk(); return !pvp.coop.mijnKlaar && /arena/.test(wcZegTekst()); }), 'de guard aan de straatkant stuurt je naar de arenapoort (' + await H.page.evaluate(() => wcZegTekst()) + ')');
  // Ready bij de wacht van de arenapoort
  for (const r of R){
    await r.page.evaluate(() => { world = WC.poortX - 60; ph = terrainH(world); onGround = true; jump = null; facing = 1; });
    await wacht(250);
    meld(await r.page.evaluate(() => { eDruk(); return /arena is calling/i.test(arnPoortTekst()); }), r.wie + ': de wacht van de arenapoort vraagt of je ready bent');
    if (shots && r === H){ await wacht(300); await H.page.screenshot({ path: path.join(shots, 'arena_wacht.png') }); }
    await r.page.evaluate(() => eDruk());
    await wacht(400);
  }
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'arena' && stadTrapFade && stadTrapFade.vries > 0, null, 4000), r.wie + ': iedereen Ready: alles staat stil');
  await wacht(1300);
  meld(await H.page.evaluate(() => { const p = arnWcPoort(); return p && p.hekOpen > 0.2 && p.hekOpen < 1; }), 'de arenapoort takelt op (' + await H.page.evaluate(() => { const p = arnWcPoort(); return p ? p.hekOpen.toFixed(2) : '-'; }) + ')');
  if (shots) await H.page.screenshot({ path: path.join(shots, 'arena_poort.png') });
  for (const r of R) meld(await tot(r.page, () => !stadTrapFade && arnAan() && !pvp.coop.wc && pvp.coop.arena && pvp.coop.arena.fase === 'wacht', null, 8000), r.wie + ': in de arena (' + await r.page.evaluate(() => Math.round(world)) + ')');
  meld(await H.page.evaluate(() => pvp.coop.fase === 'arena'), 'de host speelt de fase arena');
  await wacht(1500);
  if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'arena_in_' + r.wie + '.png') });
  for (const r of R){ const x = await r.page.evaluate(() => { keys['ArrowRight'] = true; return 0; }); }
  await wacht(1500);
  for (const r of R){ const ok = await r.page.evaluate(() => { keys['ArrowRight'] = false; const m = arnMaat(nowScale()); return world <= m.wx(m.M.poorten.r.binnen); }); meld(ok, r.wie + ': niet terug door de zijpoort'); }
  await lagenProef(R);
  // Ready bij Mfalme Mchanga: E groet, dan kiest iedereen Ready in het menu (amKies); pas als iedereen Ready is begint ronde 1
  for (const r of R) await r.page.evaluate(() => { world = amWx(level.arenaMeester.arena) + 0.9 * CHAR_H * nowScale(); ph = 0; onGround = true; jump = null; facing = -1; });
  meld(await tot(H.page, () => am && am.fase === 'idle', null, 12000), 'Mfalme Mchanga draait zich om als hij in beeld komt, en wacht (' + await H.page.evaluate(() => am && am.fase) + ')');
  for (const r of R){ await tot(r.page, () => am && am.fase === 'idle', null, 8000); await r.page.evaluate(() => eDruk()); }
  await wacht(800);
  await H.page.evaluate(() => amKies(1));
  await wacht(600);
  meld(await H.page.evaluate(() => pvp.coop.arena.klaar[0] && pvp.coop.arena.fase === 'wacht'), 'de host is Ready, de ronde wacht op de gast');
  if (shots){ await wacht(200); await H.page.screenshot({ path: path.join(shots, 'arena_klaar.png') }); }
  // een nieuw wapen dat bij de host nog niet klaarstaat: iedereen is Ready, maar de ronde wacht (WAPK, arnWapWacht)
  const wapVast = () => H.page.evaluate(() => { window.__wk = wapKlaar; wapKlaar = () => false; delete wapTeam().ok[0]; }), wapLos = () => H.page.evaluate(() => { wapKlaar = window.__wk; });
  const wapTekst = async wat => { for (const r of R) meld(await tot(r.page, () => /Preparing weapons.*Waiting for/.test(pvp.banner), null, 5000), r.wie + ': ' + wat); };
  const wapStok = await G.page.evaluate(() => pvp.wapen[pvp.mij] === 'stok' && !mpVuur()); await wapVast();
  if (wapStok) await G.page.evaluate(() => { mpKoop().hout = mpKoop().klauw = true; });
  for (const r of R.slice(1)) await r.page.evaluate(() => amKies(1));
  await wapTekst('iedereen Ready, maar ronde 1 wacht op het nieuwe wapen'); await wacht(1500);
  meld(await H.page.evaluate(() => pvp.coop.arena.fase === 'wacht' && pvp.coop.arena.r === 0), 'ronde 1 is nog niet begonnen');
  if (wapStok){ meld(await tot(G.page, () => WAPK.fase === 'aan' && !document.getElementById('wapkaart').classList.contains('klein'), null, 20000), G.wie + ': het kaartje in de arena, op gewone grootte'); if (shots) await G.page.screenshot({ path: path.join(shots, 'arena_wapen.png') }); }
  await wapLos();
  for (const r of R) meld(await tot(r.page, () => pvp.coop.arena && pvp.coop.arena.r === 1 && am && (am.fase === 'lach' || am.fase === 'spreek'), null, 6000), r.wie + ': iedereen Ready: ronde 1, hij lacht');
  const ronde = async (r, wat) => {
    meld(await tot(H.page, rr => pvp.coop.arena.r === rr && pvp.coop.arena.poortenUit >= 3, r, 45000), 'ronde ' + r + ': uit alle drie de poorten kwam iets (' + await H.page.evaluate(() => JSON.stringify(pvp.coop.arena.plan)) + ')');
    if (r === 3){
      // elke chaser: zijn hoogste punt boven de arenavloer en of hij in de lucht was (bijgehouden in het venster van de host)
      await H.page.evaluate(() => { window.__chs = new Map(); window.__chT = setInterval(() => { for (const b of bandieten) if (b.chaser){ const o = window.__chs.get(b) || { max: 0, lucht: false }; o.max = Math.max(o.max, (b.base || 0) + (b.air || 0)); if (b.air > 0) o.lucht = true; window.__chs.set(b, o); } }, 30); });
      meld(await tot(H.page, () => pvp.coop.arena.chasers >= 3, null, 12000), 'ronde 3: drie chasers van de looprand');
      meld(await tot(H.page, () => window.__chs.size >= 3 && [...window.__chs.values()].every(o => o.lucht), null, 6000), 'de chasers springen van de looprand naar beneden (' + await H.page.evaluate(() => JSON.stringify([...window.__chs.values()].map(o => Math.round(o.max)))) + ')');
      if (shots) await H.page.screenshot({ path: path.join(shots, 'arena_chaser.png') });
      meld(await tot(H.page, () => { const l = bandieten.filter(b => b.chaser && mpcLeeft(b)); return l.length >= 3 && l.every(b => !(b.air > 0) && (b.base || 0) < 1); }, null, 8000), 'de chasers staan op de arenavloer');
      await H.page.evaluate(() => clearInterval(window.__chT));
    }
    await wacht(1200);
    const nHost = await H.page.evaluate(() => pvp.coop.arena.lijst.filter(mpcLeeft).length);
    for (const g of R.slice(1)) meld(await tot(g.page, n => MPC_LIJSTEN.filter(q => !q.los).reduce((s, q) => s + q.l().filter(o => mpcLeeft(o)).length, 0) >= n, nHost, 5000), g.wie + ': ziet de vijanden van ronde ' + r + ' (' + nHost + ')');
    if (shots) await H.page.screenshot({ path: path.join(shots, 'arena_ronde' + r + '.png') });
    meld(await H.page.evaluate(() => { const m = arnMaat(nowScale()), P = m.M.poorten; return pvp.coop.arena.lijst.every(o => o.x >= m.wx(P.l.binnen) && o.x <= m.wx(P.r.binnen)); }), 'ronde ' + r + ': iedereen blijft tussen de zijpoorten');
    const goud0 = await H.page.evaluate(() => pvp.coop.goud);
    await H.page.evaluate(() => { for (const o of pvp.coop.arena.lijst){ o.state = o.state && bandieten.includes(o) ? 'dood' : 'dood'; o.dead = true; o.hp = 0; } for (const q of MPC_LIJSTEN) mpcZet(q, []); });
    for (const r2 of R) meld(await tot(r2.page, rr => pvp.coop.arena && pvp.coop.arena.fase === 'gewonnen' && pvp.coop.arena.r === rr, r, 5000), r2.wie + ': ronde ' + r + ' gewonnen');
    await wacht(1500);
    meld(await H.page.evaluate(g => pvp.coop.goud > g, goud0), 'goud voor de ronde (' + goud0 + ' naar ' + await H.page.evaluate(() => pvp.coop.goud) + ')');
    if (shots) await H.page.screenshot({ path: path.join(shots, 'arena_gewonnen' + r + '.png') });
  };
  await ronde(1);
  // de gast valt: de revive-ton komt bij de host, binnen de zijpoorten; de gast blijft liggen tot de arena uit is
  await G.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  await H.page.evaluate(() => { MPC.reviveNa = 0.5; });
  meld(await tot(H.page, () => { const m = arnMaat(nowScale()), P = m.M.poorten; return Object.values(pvp.coop.reviveTon).some(t => t && !t.weg && t.x > m.wx(P.l.binnen) && t.x < m.wx(P.r.binnen)); }, null, 8000), 'de gast ligt neer: de revive-ton staat in de arena');
  await H.page.evaluate(() => { MPC.reviveNa = 999; });
  for (const r of R) meld(await tot(r.page, () => pvp.coop.arena && pvp.coop.arena.r === 2 && am && am.bannerT > 0 && /Round 2/.test(am.banner), null, 9000), r.wie + ': de banner Round 2, vanaf de tribune');
  await ronde(2);
  await wapVast(); await wapTekst('ook ronde 3 wacht op een nieuw wapen'); meld(await H.page.evaluate(() => pvp.coop.arena.r === 2 && pvp.coop.arena.fase === 'gewonnen'), 'ronde 3 is nog niet begonnen'); await wapLos();
  await ronde(3);
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'open' && !pvp.coop.wc.arena && pvp.coop.inWinkel && !stadTrapFade && Math.abs(world - ARN_COOP.terug) < 600, null, 15000), r.wie + ': terug in de Water Court om te winkelen (' + await r.page.evaluate(() => Math.round(world)) + ')');
  meld(await H.page.evaluate(() => pvp.coop.fase === 'winkel'), 'de host is in de fase winkel');
  meld(await G.page.evaluate(() => !dead && lives >= 1), 'de gast die in de arena neer lag staat weer');
  if (shots) await H.page.screenshot({ path: path.join(shots, 'arena_terug.png') });
  // en dan zoals altijd: Ready bij de guard aan de straatkant, terug naar Ishmul
  for (const r of R){ await r.page.evaluate(() => { world = WC.grens + 40; ph = terrainH(world); onGround = true; jump = null; facing = -1; }); await wacht(200); await r.page.evaluate(() => { eDruk(); eDruk(); }); await wacht(300); }
  for (const r of R) meld(await tot(r.page, () => pvp.coop.wc && pvp.coop.wc.fase === 'terug', null, 4000), r.wie + ': Ready bij de guard, terug naar Ishmul');
  for (const r of R) await r.page.evaluate(() => { world = -1000; ph = terrainH(world); });
  meld(await tot(H.page, () => !pvp.coop.wc && (pvp.coop.fase === 'wacht' || pvp.coop.fase === 'golf'), null, 6000), 'terug in Ishmul: de pauze naar de volgende ronde (' + await H.page.evaluate(() => pvp.coop.fase) + ')');
  meld(await tot(H.page, () => !arnZakNu && Math.abs(camY) < 1, null, 4000), 'en de camera staat weer op de gewone hoogte');
  meld(await H.page.evaluate(() => !amPub.bron), 'het publiek is stil buiten de arena');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --geheim: het geheim van de winkel bij elke speler. Iedereen in de winkel (Kofara, Ishmul of The Raid), de host laat Duka zich
// omdraaien (achterin, rug), en elke speler springt tegen de toonbank aan naar links: komt hij erachter?
// De tweede ronde ook door het doek naar de kist en terug
// node tools/mptest.js --geheim --kaart ishmul   (of dye, raid)
async function geheimProef(R){
  const H = R[0];
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  const metKiv = args.includes('--kiv');
  await H.page.evaluate(() => { winkelGeheimZak = [true]; });   // dit bezoek met het geheim (WINKEL.geheim.zak)
  await H.page.evaluate(k => { Object.assign(pvp.regels.coop, k ? { kivuli: 1, kivVaak: 1, kivDuka: 1 } : { kivuli: 0 }); const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; for (const q of MPC_LIJSTEN) mpcZet(q, []); }, metKiv);
  for (const r of R) await tot(r.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 15000);
  // Kofara, Ishmul en The Raid: de winkel ligt achter een deur van de hof of de markt, dus zet ieder binnen
  for (const r of R) await r.page.evaluate(() => { if (!binnenBij(world)){ world = MPC_WINKEL_KAMER.plek[pvp.mij]; ph = 0; onGround = true; jump = null; } });
  for (const r of R) meld(await tot(r.page, () => { const b = binnenBij(world); return !!(b && b.winkel && winkelImgs && winkelKlaar()); }, null, 15000), r.wie + ': in de winkel');
  await wacht(800);
  if (metKiv){
    for (const r of R) console.log('  ' + r.wie + ' kiv: ' + JSON.stringify(await r.page.evaluate(() => ({ aan: kiv.aan, v: kiv.v, duka: kiv.duka, fase: kiv.fase, dicht: kivToonbankDicht() }))));
    meld(await tot(H.page, () => kivKanPraat(), null, 15000) && await H.page.evaluate(() => kivPraat()), 'de host praat met Kivuli');
    await wacht(1500);
    for (const r of R) console.log('  ' + r.wie + ' klok: ' + await r.page.evaluate(() => kiv.klok == null ? 'geen' : kiv.klok.toFixed(1)));
    for (const r of R) await r.page.evaluate(() => { if (kiv.klok != null) kiv.klok = 0.1; });   // de klok om: hij vertrekt, Duka komt terug
    for (const r of R) meld(await tot(r.page, () => !kivToonbankDicht(), null, 30000), r.wie + ': Duka is terug, de toonbank is open (' + JSON.stringify(await r.page.evaluate(() => ({ fase: kiv.fase, df: kiv.dukaFase, x: Math.round(kiv.x || 0), duka: winkelMan.fase + '/' + winkelMan.anim }))) + ')');
  }
  const stand = () => { const b = binnenBij(world), w = b && b.winkel; return { aan: winkelGeheim.aan, achter: winkelGeheim.achter, kivDicht: kivToonbankDicht(), anim: winkelMan.anim, fase: winkelMan.fase, rug: dukaRug(winkelMan), om: winkelGeheimOm(), world: Math.round(world), wx: w ? w.x : null, ph: Math.round(ph), scale: +nowScale().toFixed(3), geheim: !!(w && w.geheim), dukaGast: dukaGast() }; };
  for (const r of R) console.log('  ' + r.wie + ' voor: ' + JSON.stringify(await r.page.evaluate(stand)));
  if (args.includes('--schap')){
    // de schap-actie: Duka staat even met zijn rug naar de winkel (DUKA.anims.schap.om). Haal je zo het doek, gebukt?
    for (const r of [...R.slice(1), R[0]]){
      await H.page.evaluate(() => { dukaRegie = null; const M = winkelMan; M.fase = 'actie'; dukaZet(M, 'schap'); M.t = 0; });
      await r.page.evaluate(() => { const b = binnenBij(world); world = b.winkel.x + PLAYER_HALF_W * CHAR_H * nowScale() + 2; ph = 0; onGround = true; jump = null; facing = -1; winkelGeheim.achter = false; });
      meld(await tot(r.page, () => winkelGeheimOm(), null, 5000), r.wie + ': Duka bij het schap, met zijn rug naar de winkel');
      const t0 = Date.now();
      await r.page.evaluate(() => { keys['ArrowLeft'] = true; startJump(); });
      await tot(r.page, () => winkelGeheim.achter && onGround && ph < 2, null, 3000);
      const land = (Date.now() - t0) / 1000;
      const maat = await r.page.evaluate(() => { const b = binnenBij(world), w = b.winkel; return { tot: Math.round(world - winkelGeheimDeurX(w, nowScale())), kruip: Math.round(330 * walkK() * CRAWL_SPEED), lopen: Math.round(330 * walkK()), vrij: Math.round(WINKEL.geheim.vrij * (w.x - winkelGeheimDeurX(w, nowScale()))) }; });
      await r.page.evaluate(() => { keys['ArrowDown'] = true; keys['ArrowLeft'] = true; });
      const uit = await r.page.evaluate(() => new Promise(res => { const t0 = performance.now(); const id = setInterval(() => {
        const b = binnenBij(world), dx = b && b.winkel ? winkelGeheimDeurX(b.winkel, nowScale()) : NaN;
        const klaar = Math.abs(world - dx) < 60 || world < dx;
        if (dukaRegie || klaar || performance.now() - t0 > 12000){ clearInterval(id); res({ gesnapt: !!dukaRegie, bijDoek: klaar, s: +((performance.now() - t0) / 1000).toFixed(2), nog: Math.round(world - dx), duka: winkelMan.anim + ' ' + dukaNr(winkelMan) }); }
      }, 20); }));
      await r.page.evaluate(() => { keys['ArrowDown'] = false; keys['ArrowLeft'] = false; });
      if (uit.gesnapt){ const t1 = Date.now(); await tot(r.page, () => !dukaRegie, null, 20000); uit.vast = +((Date.now() - t1) / 1000).toFixed(1); uit.voorToonbank = await r.page.evaluate(() => { const b = binnenBij(world); return !!b && world > b.winkel.x; }); }
      console.log('  ' + r.wie + ': geland na ' + land.toFixed(2) + ' s, maat ' + JSON.stringify(maat) + ', daarna ' + JSON.stringify(uit));
      await r.page.evaluate(() => { winkelGeheim.achter = false; winkelGeheim.betrap = 0; winkelGeheim.sluip = 0; dukaRegie = null; const b = binnenBij(world) || binnenLijst()[0]; world = b.winkel.x + 300; });
      await wacht(1500);
    }
    return;
  }
  for (let ronde = 0; ronde < 2; ronde++){
    for (const r of [...R.slice(1), R[0]]){   // de gasten eerst: wordt de host gesnapt, dan draait Duka zich bij iedereen om
      await H.page.evaluate(() => { dukaRegie = null; const M = winkelMan, o = winkelOpbouw(M.w); M.pos = M.doel = Math.min(0.97, (o.tbB - o.deurX + WINKEL.geheim.achterNaast) / o.tbB); M.fase = 'achterin'; M.flip = false; dukaZet(M, 'rug'); M.klok = 60; });
      await wacht(1200);
      await r.page.evaluate(() => { const b = binnenBij(world); world = b.winkel.x + PLAYER_HALF_W * CHAR_H * nowScale() + 2; ph = 0; onGround = true; jump = null; facing = -1; keys['ArrowLeft'] = true; });
      await wacht(300);
      const voor = await r.page.evaluate(stand);
      await r.page.evaluate(() => { keys['ArrowLeft'] = true; startJump(); window.__phMax = 0; window.__phT = setInterval(() => { window.__phMax = Math.max(window.__phMax, ph); }, 10); });
      await wacht(700);
      await r.page.evaluate(() => { keys['ArrowLeft'] = false; });
      await wacht(900);
      const na = await r.page.evaluate(stand); na.phMax = await r.page.evaluate(() => { clearInterval(window.__phT); return Math.round(window.__phMax); });
      meld(na.achter && na.world < na.wx, r.wie + ' (ronde ' + (ronde + 1) + '): over de toonbank. voor ' + JSON.stringify(voor) + ' na ' + JSON.stringify(na));
      // het doek: E naar de achterkamer, de kist met goud (maar een speler krijgt het), en de boog terug voor de toonbank
      if (ronde === 1){
        await H.page.evaluate(() => { winkelMan.klok = 60; });
        await r.page.evaluate(() => { world = winkelGeheimDeurX(binnenBij(world).winkel, nowScale()); ph = 0; winkelGeheim.sluip = 0; winkelGeheim.sluipX = NaN; });
        await r.page.keyboard.press('e');
        meld(await tot(r.page, () => { const b = binnenBij(world); return !!b && !b.winkel && Math.abs(world - MPC_ACHTERKAMER.deur) < 400 && !stadTrapFade; }, null, 6000), r.wie + ': door het doek naar de achterkamer');
        const kist = await r.page.evaluate(() => { const k = kisten.find(q => Math.abs(q.x - MPC_ACHTERKAMER.kist) < 5); if (!k) return null; world = k.x + 40; ph = 0; return { h: k.h, open: k.open, goud: pvp.coop.goud }; });
        await r.page.screenshot({ path: '/tmp/achterkamer_' + r.wie + '.png' });
        await r.page.keyboard.press('e'); await wacht(2500);
        const na2 = await r.page.evaluate(() => { const k = kisten.find(q => Math.abs(q.x - MPC_ACHTERKAMER.kist) < 5); return { open: !!k && k.open, goud: pvp.coop.goud }; });
        meld(!!kist && kist.h < 60 && na2.open, r.wie + ': de kist in de achterkamer. voor ' + JSON.stringify(kist) + ' na ' + JSON.stringify(na2));
        await r.page.evaluate(() => { world = MPC_ACHTERKAMER.deur; ph = 0; });
        await wacht(200); await r.page.keyboard.press('e');
        meld(await tot(r.page, () => { const b = binnenBij(world); return !!b && !!b.winkel && world > b.winkel.x && !stadTrapFade; }, null, 6000), r.wie + ': door de boog terug voor de toonbank');
      }
      // weer terug voor de toonbank, en het geheim niet laten afgaan
      await r.page.evaluate(() => { winkelGeheim.achter = false; winkelGeheim.betrap = 0; winkelGeheim.sluip = 0; dukaRegie = null; const b = binnenBij(world) || binnenLijst()[0]; world = b.winkel.x + 300; });
    }
  }
}
// --schuil: de gast zit in de schuilplaats achter het waterrad, de host staat ervoor. Eerst een reeks beelden van de host terwijl de gast
// ver weg is: per beeldpunt het donkerste en lichtste dat het water, de vogels en het licht er zelf van maken. Dan doet de gast alles wat hij kan
// (en stuurt elk bericht met een beeld of klank) en telt de proef de punten die daar ruim buiten vallen
async function schuilProef(R){
  const [H, G] = R, wapen = vuur.includes('gast') ? 'vuur' : stokken.includes('gast') ? 'stok' : 'speer', deel = opt('--deel', 'alles');   // --deel emotes, aanval, toetsen of berichten
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await H.page.evaluate(() => { pvp.regels.coop.kivuli = 0; const C = pvp.coop; C.rij = []; C.fase = 'pauze'; C.t = C.pauzeT = 9e9; for (const q of MPC_LIJSTEN) mpcZet(q, []); setInterval(() => { C.rij = []; for (const q of MPC_LIJSTEN) if (!window.__vij) mpcZet(q, []); }, 100); });
  for (const r of R) await r.page.evaluate(() => { wd.boven = true; wd.x = vhX(3 - HAVEN.nul); wd.h = 0; wdDoe('stil', { wacht: 9999 }); setInterval(() => { if (koeS && koeS.vogels) koeS.vogels.length = 0; }, 100); });   // de waterdraagster en de witte vogels blijven uit beeld
  meld(await G.page.evaluate(w => (vuurAan() ? 'vuur' : stokAan() ? 'stok' : 'speer') === w, wapen), 'de gast speelt met: ' + wapen);
  const zet = (r, a, y, kijk) => r.page.evaluate(([a, y, kijk]) => { hvG = { fase: null, y0: null }; world = vhX(a - HAVEN.nul); ph = (HAVEN.straat - y) * CHAR_H; vhNeer = false; vhVg = null; camFloor = ph; onGround = true; pvh = 0; jump = null; camEase = null; camVast = true; vhCamZet = true; facing = kijk; }, [a, y, kijk]);
  const erin = () => G.page.evaluate(() => { const S = HAVEN.geheim; hvG = { fase: 'kamer', y0: null }; world = vhX(30.2 - HAVEN.nul); ph = hvGVloer(); camFloor = ph; onGround = true; pvh = 0; jump = null; });
  await H.page.addScriptTag({ content: `window.__meet = (n, wat) => new Promise(klaar => { const c = document.createElement('canvas'), w = c.width = 480, h = c.height = 270, g = c.getContext('2d', { willReadFrequently: true }); let i = 0;
    if (wat === 'basis'){ window.__lo = new Uint8Array(w * h * 3).fill(255); window.__hi = new Uint8Array(w * h * 3); }
    const uit = { max: 0, som: 0, bij: 0, vak: null }, stap = () => { g.drawImage(cv, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let mis = 0, bij = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
      for (let p = 0, k = 0; p < d.length; p += 4, k += 3){ let e = 0; for (let j = 0; j < 3; j++){ const v = d[p + j]; if (wat === 'basis'){ if (v < __lo[k + j]) __lo[k + j] = v; if (v > __hi[k + j]) __hi[k + j] = v; } else e = Math.max(e, __lo[k + j] - v, v - __hi[k + j]); }
        const q = p / 4, x = q % w, y = q / w | 0; if (e > 26 && y > 40 && !(y > 236 && x > 190)){ mis++; if (x > 236 && y > 144) bij++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
      uit.bij = Math.max(uit.bij, bij); uit.som += mis; if (mis > uit.max){ uit.max = mis; uit.vak = [x0, y0, x1, y1]; if (mis > 100 || bij > 6) window.__erg = c.toDataURL('image/jpeg', 0.8); } if (++i < n) setTimeout(() => requestAnimationFrame(stap), 45); else klaar(uit); }; requestAnimationFrame(stap); });` });
  await zet(H, 29.2, 2.148, 1); await zet(G, 3, 0.21, 1); await wacht(2500);
  let ruis = null; for (let i = 0; i < 4 && !(ruis && ruis.max < 150 && ruis.bij < 5); i++){ await H.page.evaluate(() => __meet(70, 'basis')); ruis = await H.page.evaluate(() => __meet(25)); }   // opnieuw als er net iets anders door het beeld ging
  console.log('ruis van het level zelf: ' + JSON.stringify(ruis));
  const grens = Math.max(120, ruis.max * 2), slecht = u => u.max > grens || u.bij > Math.max(8, ruis.bij * 2);   // bij: alleen de muur en de steiger voor de schuilplaats, daar beweegt niets
  await erin(); await tot(H.page, () => (pvpAnderNu(1) || {}).vb === 2, null, 5000);
  meld(await H.page.evaluate(() => (pvpAnderNu(1) || {}).vb === 2), 'de host weet dat de gast in de schuilplaats zit');
  await H.page.evaluate(() => { window.__klank = []; if (typeof hvDofLog !== 'undefined') hvDofLog = window.__klank; window.__luid = [];   // elk ander geluid bij de host
    for (const [n, f] of Object.entries({ houtRaak, shoveKlap, vgSpeel, islotGeluid, gkKlapBeeld, vsIjzerKlank })) window[n] = function(...a){ window.__luid.push(n); return f.apply(this, a); }; });
  let n = 0;
  const proef = async (naam, doe, ms = 25) => {
    const st = await G.page.evaluate(() => hvG.fase); if (st !== 'kamer') await erin();
    const m = H.page.evaluate(k => { window.__erg = null; return __meet(k); }, ms); await doe(); const u = await m; n++;
    meld(!slecht(u), 'niets te zien: ' + naam + ' ' + JSON.stringify(u));
    if (slecht(u) && shots){ fs.mkdirSync(shots, { recursive: true }); const e = await H.page.evaluate(() => window.__erg); if (e) fs.writeFileSync(path.join(shots, 'schuil_' + n + '.jpg'), Buffer.from(e.split(',')[1], 'base64')); }
  };
  const K = G.page.keyboard, toets = async (t, d = 60) => { await K.press(t, { delay: d }); };
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await H.page.screenshot({ path: path.join(shots, 'schuil_' + wapen + '_host.png') }); await G.page.screenshot({ path: path.join(shots, 'schuil_' + wapen + '_gast.png') }); }
  await proef('lopen', async () => { await K.down('ArrowRight'); await wacht(500); await K.up('ArrowRight'); await K.down('ArrowLeft'); await wacht(500); await K.up('ArrowLeft'); });
  meld(!(await H.page.evaluate(() => window.__klank.length)), 'voetstappen zijn buiten niet te horen');
  await proef('springen', async () => { await toets('ArrowUp', 200); await wacht(900); });
  meld(await H.page.evaluate(() => window.__klank.some(k => k[0] === 'land')), 'de landing na een sprong: een doffe plof ' + JSON.stringify(await H.page.evaluate(() => window.__klank)));
  // de emotes (Y, dan 1 of 2): de flex van zijn wapen en de Rosa Jihad Bomber. Aan het eind dezelfde twee naast de host, als tegenproef
  if (deel === 'alles' || deel === 'emotes'){
    await G.page.evaluate(() => { const o = ppHeeft; ppHeeft = id => id === BOMMER.id || o(id); bomLaad(); });
    const emote = n => async () => { await toets('y'); await wacht(150); await toets(String(n)); window_ok = await G.page.evaluate(n => new Promise(k => { let ok = false, t = 0; const i = setInterval(() => { ok = ok || (n === 2 ? bomT >= 0 : vaFlex >= 0 || stokFlexVan !== null || mkFlexT >= 0); if (ok || ++t > 20){ clearInterval(i); k(ok); } }, 50); }), n); await wacht(2600); };
    let window_ok = false; const stil = async () => { await erin(); await wacht(1200); };
    await stil(); await proef('de flex', emote(1), 45); meld(window_ok, 'de gast doet zijn flex echt');
    await stil(); await proef('de Rosa Jihad Bomber', emote(2), 45); meld(window_ok, 'de gast heeft zijn bommetje echt boven zijn hoofd');
    await stil(); await proef('de flex en het bommetje samen', async () => { await emote(1)(); await emote(2)(); }, 70);
    if (wapen === 'vuur') meld(await H.page.evaluate(() => window.__klank.some(k => k[0] === 'vuur')), 'het aansteken van de flex klinkt dof door de muur');
    const luid = await H.page.evaluate(() => window.__luid); meld(!luid.length, 'geen gewoon geluid van de emotes ' + JSON.stringify([...new Set(luid)]));
    await zet(G, 30.2, 2.148, -1); await wacht(1500); const u = H.page.evaluate(() => __meet(45)); await emote(2)(); const b = await u;
    meld(b.bij > 60, 'tegenproef: naast de host ziet hij hem wel ' + JSON.stringify(b));
    if (shots) await H.page.screenshot({ path: path.join(shots, 'schuil_emote_buiten.png') });
    await G.page.evaluate(() => { hvG = { fase: 'kamer', y0: null }; }); await stil();
    if (deel === 'emotes'){ for (const r of R) console.log(r.wie, [...r.fouten].map(f => f.slice(0, 160)).join(' | ')); return; }
  }
  const fris = () => G.page.evaluate(() => { const S = HAVEN.geheim; world = vhX(30.2 - HAVEN.nul); ph = hvGVloer(); pvh = 0; onGround = true; jump = null; facing = -1; jav = jav2 = null; spear = spearFound = true; vsLading = 1; gkKoelT = 0; });
  await fris(); await proef('slaan', async () => { for (let i = 0; i < 4; i++){ await toets('f'); await wacht(260); } });
  meld(await H.page.evaluate(() => window.__klank.some(k => k[0] === 'klap')), 'een slag of steek: een doffe klap');
  await fris(); await proef('werpen of de lange vlam', async () => { await K.down(wapen === 'vuur' ? 'f' : ' '); await wacht(1300); await K.up(wapen === 'vuur' ? 'f' : ' '); await wacht(500); });
  await fris(); await proef('slag in de lucht (backjump)', async () => { await toets('ArrowUp', 220); await toets('f'); await wacht(900); });
  await fris(); await proef('omlaag slaan in de lucht (grondklap)', async () => { await toets('ArrowUp', 260); await K.down('ArrowDown'); await toets('f'); await K.up('ArrowDown'); await wacht(900); });
  await fris(); await proef('rollen', async () => { await toets('v'); await wacht(700); });
  if (wapen !== 'speer') meld(await H.page.evaluate(k => window.__klank.some(q => q[0] === k), wapen === 'vuur' ? 'vuur' : 'slam'), (wapen === 'vuur' ? 'de vlam' : 'de grondklap') + ' klinkt dof door de muur');
  if (deel === 'alles' || deel === 'toetsen'){
  for (const t of ['c', 'f', 'q', 'r', 'v', 'x', 'g', 'z', '1', '2', '3']) await proef('toets ' + t, async () => { await toets(t, 150); await wacht(400); }, 16);
  }
  if (deel === 'alles' || deel === 'berichten'){
  // elk bericht met een beeld of klank, ook van spullen die hij nu niet heeft
  const zend = m => G.page.evaluate(m => { const x = Math.round(world), h = Math.round(ph); pvpZend(JSON.parse(JSON.stringify(m).replace(/"X"/g, x).replace(/"H"/g, h).replace(/"X1"/g, x + 60))); }, m);
  for (const [naam, m] of Object.entries({ duw: { t: 'shvK', x: 'X', b: 'H', k: 1, ax: 'X', ah: 'H', z: 0 }, 'rake klap': { t: 'vp', x: 'X', h: 'H', k: 1 }, stoot: { t: 'vp', st: 1, x: 'X', h: 'H', k: 1 }, 'fakkel aan': { t: 'vp', fx: 1, x: 'X', h: 'H', k: 1 }, blok: { t: 'blokK', x: 'X', h: 'H' },
    grondklap: { t: 'gk', x: 'X', x2: 'X1', d: 1, b: 600, v: 'H' }, geestspeer: { t: 'gs', k: 'w', x: 'X', h: 'H', d: 1 }, 'leven terug': { t: 'ah', x: 'X', h: 'H' }, 'dolk gebroken': { t: 'db', x: 'X', h: 'H', d: 1, kt: 1, s: 'dolk' },
    'verkoolde grond': { t: 'vk', l: [['X', 90, 'H'], ['X1', 90, 'H']], h: 'H', d: 6, k: 1 }, mieren: { t: 'isl', k: 'ants', x: 'X', h: 'H', f: 1, n: 1 }, botten: { t: 'isl', k: 'bones', x: 'X', h: 'H', f: 1, n: 2 }, slangen: { t: 'isl', k: 'fangs', x: 'X', h: 'H', f: 1, n: 3 },
    klei: { t: 'isl', k: 'klei', x: 'X', h: 'H', f: 1, n: 4 }, amulet: { t: 'wk', s: 'knock', a: 'bandieten', id: 1, x: 'X', h: 'H' } }))
    await proef(naam, async () => { await zend(m); if (naam === 'klei'){ await K.down('ArrowRight'); await wacht(500); await K.up('ArrowRight'); } else await wacht(500); }, 14);
  // wat in zijn stand meegaat: Kovu wakker, stokken en speren op de grond
  await proef('Kovu wakker', async () => { await G.page.evaluate(() => { window.__kw = kovuWakker; kovuWakker = true; kovuVloer = ph; }); await wacht(500); await G.page.evaluate(() => { kovuWakker = window.__kw; }); }, 16);
  for (const op of [false, true]) await proef('stokken op de ' + (op ? 'balen' : 'grond'), async () => { await G.page.evaluate(op => { window.__ls = losseStokken.slice(); losseStokken.push(op ? { x: vhX(29.1 - HAVEN.nul), h: hvYH(HAVEN.geheim.balen[1]), f: 1, rot: 0 } : { x: world, h: hvGVloer(), f: 1, rot: 0 }); }, op); await wacht(500); await G.page.evaluate(() => { losseStokken.length = 0; losseStokken.push(...window.__ls); }); }, 16);
  await H.page.evaluate(() => { pvp.anders[1].ls = [[pvpAnderNu(1).x, pvpAnderNu(1).h, 1, 0]]; }); await proef('speer op de grond', () => wacht(500), 14); await H.page.evaluate(() => { pvp.anders[1].ls = [[vhX(29.1 - HAVEN.nul), hvYH(HAVEN.geheim.balen[1]), 1, 0]]; }); await proef('speer op de balen', () => wacht(500), 14); await H.page.evaluate(() => { pvp.anders[1].ls = null; });
  }
  await proef('de kist', async () => { await G.page.evaluate(() => { const k = hvGKist(); if (k){ world = k.x; } }); await wacht(200); await toets('e'); await wacht(1200); }, 30);
  const luid = await H.page.evaluate(() => window.__luid); meld(!luid.length, 'geen gewoon geluid van de gast bij de host ' + JSON.stringify([...new Set(luid)]));
  console.log('doffe klanken bij de host: ' + JSON.stringify(await H.page.evaluate(() => window.__klank.map(k => k[0] + ' ' + k[1].toFixed(2)))));
  // een vijand buiten kiest de host, ook al staat de gast dichterbij
  meld(await H.page.evaluate(() => { const g = pvpAnderNu(1); return mpcDoel({ x: g.x, base: ph }, 'hyenas') === 0; }), 'vijanden zoeken de gast in de schuilplaats niet op');
  // wie dood is en meekijkt: de camera gaat niet mee naar binnen
  await proef('dood in de schuilplaats', async () => { await G.page.evaluate(() => { godMode = false; lives = 0.5; invuln = 0; hurtPlayer(true); }); await wacht(900); }, 25);
  meld(await H.page.evaluate(() => { const g = pvpAnderNu(1); return g.d ? g.vb === 2 : null; }) !== false, 'zijn lijf blijft achter de muur');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --trapzien: een teamgenoot op de trap van een winkel met diepte (kwNetStand, kwAnderIn)
async function trapZienProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; });
  await H.page.evaluate(() => { pvp.regels.coop.kivuli = 0; const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  meld(await tot(G.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 40000), 'de winkelronde'); await tot(H.page, () => pvp.coop.inWinkel, null, 5000);
  await H.page.evaluate(() => shaniZetNu('huis')); await tot(G.page, () => shaniHuisOpen(), null, 10000);
  await H.page.evaluate(() => { world = kamerX(shaniWinkel(), shaniWinkel().kamer.trap.stap.l - 48); ph = 0; onGround = true; jump = null; facing = 1; });
  await G.page.evaluate(() => { world = kamerX(shaniWinkel(), shaniWinkel().kamer.trap.stap.l - 12); ph = 0; onGround = true; jump = null; facing = 1; }); await wacht(900);
  const zien = () => H.page.evaluate(() => { const g = pvpAnderNu(1); return g && { kd: g.kd || null, diep: kwAnderDiep(g), x: Math.round(g.x) }; });
  meld(!(await zien()).diep, 'op de vloer: geen eigen diepte ' + JSON.stringify(await zien()));
  await G.page.keyboard.down('ArrowRight'); await tot(G.page, () => (world - binnenBij(world).X0) / binnenBij(world)._u > binnenBij(world).kamer.trap.stap.l + 8, null, 5000); await G.page.keyboard.press('ArrowUp', { delay: 60 });
  await tot(G.page, () => kwNu.rise > 0.7, null, 4000); await G.page.keyboard.up('ArrowRight'); await wacht(500);
  const op = await zien(); meld(op.diep && op.kd[0] < 255 && op.kd[1] > 50, 'de host ziet de gast op de trap ' + JSON.stringify(op));
  await foto('op');
  await G.page.keyboard.down('ArrowRight'); meld(await tot(G.page, () => { const b = binnenBij(world); return b && b.shani && !stadTrapFade; }, null, 8000), 'de gast komt boven bij Bibi Shani');
  await G.page.keyboard.up('ArrowRight'); await wacht(500);
  meld(!(await zien()).diep, 'en is weg uit de kamer van de host'); await foto('boven');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
  async function foto(n){ if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'trapzien_' + n + '_' + r.wie + '.png') }); } }
}
// --zwaardduka: Duka en Brother's Blade in Co-op (DZWAARD). Beiden met de speer; de gast geeft Duka het zwaard, allebei zien ze de
// reeks, en de gast krijgt Golden Opportunity. Dan met volle speerplekken, en de host die overslaat.
// node tools/mptest.js --zwaardduka --spelers 2
async function zwaardDukaProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; DKOVU.traag = 2; window._hints = []; const f = flashHint; flashHint = (t, d) => { _hints.push(t); return f(t, d); }; });
  await H.page.evaluate(() => { pvp.regels.coop.kivuli = 0; const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; C.jasKlok = 0; for (const q of MPC_LIJSTEN) mpcZet(q, []); });
  meld(await tot(G.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 40000), 'iedereen in de winkel');
  await tot(H.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 5000); await wacht(500);
  const bijToonbank = () => { world = MPC_WINKEL_KAMER.toonbank + 40; ph = 0; onGround = true; jump = null; buitZwaardGeef(); };
  await H.page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 250; ph = 0; onGround = true; jump = null; });
  meld(await G.page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 40; return !dukaKovuMag(); }), 'zonder het zwaard niets te geven');
  await G.page.evaluate(bijToonbank);
  meld(await tot(G.page, () => (binnenEBij() || {}).soort === 'bijl', null, 15000), 'de gast met het zwaard: E bij de toonbank');
  await G.page.evaluate(() => binnenE()); await wacht(300);
  meld(await G.page.evaluate(() => /Brother's Blade/.test(document.getElementById('praatkeus').textContent)), 'het keuzemenu noemt het zwaard');
  await foto('keus');
  meld(await G.page.evaluate(() => { const K = mpKoop(), o = K.pathfinder; K.pathfinder = 1 + RUG_MAX; dukaKovuGeef(); const r = buitHeb('zwaard') && !dukaKovuMijn; K.pathfinder = o; return r; }), 'met volle speerplekken houdt hij het zwaard');
  await G.page.evaluate(() => { praatKies(1); });
  meld(await G.page.evaluate(() => !buitHeb('zwaard') && dukaKovuMijn && !mpKoop().gouden && lrolHeb('speer')), 'het zwaard is weg, de speer er nog niet');
  const gSlot = await G.page.evaluate(() => pvp.mij);
  meld(await tot(H.page, p => dukaKovu && dukaKovu.p === p && dukaKovuNuZ(), gSlot, 30000), 'de host speelt de reeks van het zwaard');
  meld(await tot(G.page, p => dukaKovu && dukaKovu.p === p && dukaKovuNuZ(), gSlot, 30000), 'de gast ook');
  meld(await tot(G.page, () => /Brother's Blade/.test(dukaZeg.tekst), null, 10000) && await tot(H.page, () => /Brother's Blade|smith/.test(dukaZeg.tekst), null, 3000), 'allebei zien ze wat Duka zegt');
  meld(await tot(H.page, () => dukaKovu && dukaKovu.stap === 3 && dukaKovu.breekT > 1, null, 20000) && await tot(G.page, () => dukaKovu && dukaKovu.stap === 3, null, 3000), 'het breekt bij allebei'); await foto('breekt');
  meld(await tot(G.page, () => mpKoop().gouden === true && gsAan() && gsInHand(), null, 30000), 'de gast heeft Golden Opportunity in de hand');
  meld(await tot(H.page, () => _hints.some(t => /gives Duka Brother's Blade/.test(t)) && _hints.some(t => /receives Golden Opportunity/.test(t)), null, 5000), 'de host leest wie geeft en wie krijgt');
  meld(await tot(H.page, () => !dukaKovu && winkelMan.fase === 'rust', null, 15000) && await tot(G.page, () => !dukaKovu, null, 5000), 'daarna weer gewone Duka bij allebei');
  meld(await H.page.evaluate(() => !mpKoop().gouden), 'de host heeft er geen');
  await H.page.evaluate(bijToonbank); await tot(H.page, () => (binnenEBij() || {}).soort === 'bijl', null, 15000);
  await H.page.evaluate(() => { binnenE(); praatKies(1); });
  meld(await tot(G.page, () => dukaKovu && dukaKovu.p === 0 && dukaKovuNuZ(), null, 10000), 'de gast ziet de reeks van de host');
  await tot(H.page, () => dukaKovuSkipMag(), null, 5000); await H.page.evaluate(() => dukaKovuSkip());
  meld(await H.page.evaluate(() => mpKoop().gouden === true && !dukaKovuBezig()), 'Enter slaat over: de host heeft hem meteen');
  meld(await tot(G.page, () => !dukaKovu, null, 5000) && await G.page.evaluate(() => mpKoop().gouden === true), 'en de gast is de reeks kwijt en heeft de zijne nog');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
  async function foto(n){ if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'zwaardduka_' + n + '_' + r.wie + '.png') }); } }
}
// node tools/mptest.js --kovuduka --spelers 2 --stokken host,gast
async function kovuDukaProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; DKOVU.traag = 3; });
  await H.page.evaluate(() => { pvp.regels.coop.kivuli = 0; const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; C.jasKlok = 0; for (const q of MPC_LIJSTEN) mpcZet(q, []); });   // jasKlok: op The Raid houdt een spion die nog toeslaat de ronde open   // Duka, niet Kivuli
  meld(await tot(G.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 15000), 'iedereen in de winkel');
  await tot(H.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 5000);
  await wacht(500);
  const bijToonbank = () => { world = MPC_WINKEL_KAMER.toonbank + 40; ph = 0; onGround = true; jump = null; buitZet('bijl'); mpKoop().kovu = false; };
  await G.page.evaluate(bijToonbank);
  await H.page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 250; ph = 0; onGround = true; jump = null; });
  meld(await tot(G.page, () => (binnenEBij() || {}).soort === 'bijl', null, 15000), 'de gast met de bijl: E bij de toonbank is de bijl aan Duka');
  await H.page.evaluate(() => { window._hints = []; const f = flashHint; flashHint = (t, d) => { _hints.push(t); return f(t, d); }; });
  await G.page.evaluate(() => { binnenE(); praatKies(1); });
  meld(await G.page.evaluate(() => !buitHeb('bijl') && !mpKoop().kovu), 'de bijl is weg, Kovu nog niet');
  const gSlot = await G.page.evaluate(() => pvp.mij);
  meld(await tot(H.page, p => dukaKovu && dukaKovu.p === p, gSlot, 30000), 'de host speelt de reeks voor de gast');
  meld(await tot(G.page, p => dukaKovu && dukaKovu.p === p && winkelMan.fase === 'kovu', gSlot, 30000), 'de gast ziet de reeks ook');
  await tot(G.page, () => dukaKovu && dukaKovu.stap === 3, null, 20000);
  const loop = await Promise.all(R.map(r => r.page.evaluate(() => dukaKovu ? dukaKovu.stap + '@' + dukaKovu.t.toFixed(2) : '-')));
  meld(new Set(loop.map(x => x.split('@')[0])).size === 1, 'dezelfde stap bij allebei (' + loop.join(' ') + ')');
  if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'kovuduka_' + r.wie + '.png') }); }
  meld(await H.page.evaluate(() => _hints.some(t => /gives Duka the Veteran's Axe/.test(t))), 'de host ziet wie Duka de bijl gaf');
  await G.page.evaluate(() => { const f = dukaKovuKrijg; dukaKovuKrijg = () => { if (dukaKovuMijn) window._krijgNaVlucht = dukaKovuVangst.length > 0 && !dukaKovuVlucht; return f(); }; });
  meld(await tot(G.page, () => !!dukaKovuVlucht || dukaKovuVangst.length > 0, null, 30000), 'Kovu vliegt bij de gast');
  meld(await tot(H.page, () => !!dukaKovuVlucht || dukaKovuVangst.length > 0, null, 5000), 'en bij de host');
  meld(await tot(G.page, () => mpKoop().kovu === true, null, 10000), 'de gast krijgt Kovu');
  meld(await G.page.evaluate(() => window._krijgNaVlucht === true), 'pas als hij in zijn hand landt');
  meld(await tot(H.page, () => _hints.some(t => /receives Kovu/.test(t)), null, 5000), 'de host ziet dat de gast Kovu krijgt');
  meld(await G.page.evaluate(() => kovuAan()), 'kovuAan bij de gast');
  meld(await tot(H.page, () => !dukaKovu && winkelMan.fase === 'rust', null, 15000) && await tot(G.page, () => !dukaKovu, null, 5000), 'daarna weer gewone Duka bij allebei');
  // de host
  await H.page.evaluate(bijToonbank);
  meld(await tot(H.page, () => (binnenEBij() || {}).soort === 'bijl', null, 15000), 'de host met de bijl: ook E bij de toonbank');
  await H.page.evaluate(() => { binnenE(); praatKies(1); });
  meld(await tot(G.page, () => dukaKovu && dukaKovu.p === 0, null, 10000), 'de gast ziet de reeks van de host');
  meld(await tot(H.page, () => mpKoop().kovu === true, null, 40000), 'de host krijgt Kovu');
  meld(await G.page.evaluate(() => mpKoop().kovu === true), 'en de gast heeft de zijne nog');
  await tot(H.page, () => !dukaKovu, null, 15000);
  // Ready van iedereen tijdens de reeks (op gewone snelheid, zodat het aftellen ruim voor het eind klaar is)
  for (const r of R) await r.page.evaluate(() => { DKOVU.traag = 1; });
  await G.page.evaluate(bijToonbank);
  meld(await tot(G.page, () => (binnenEBij() || {}).soort === 'bijl', null, 15000), 'de gast nog een keer met de bijl');
  await G.page.evaluate(() => { binnenE(); praatKies(1); });
  meld(await tot(H.page, () => dukaKovu && dukaKovu.stap === 1, null, 20000), 'de host begint de reeks');
  for (const r of R) await r.page.evaluate(() => mpcKlaarDruk(true));
  await wacht(await H.page.evaluate(() => MPC_WINKEL_WEG.aftel * 1000) + 1500);
  meld(await G.page.evaluate(() => pvp.coop.inWinkel && /Waiting for Duka/.test(mpcVertrekTekst)), 'Ready van iedereen tijdens de reeks: het aftellen wacht op Duka');
  meld(await tot(G.page, () => !pvp.coop.inWinkel, null, 90000), 'na de overhandiging gaat de winkel dicht');
  for (const r of R) await r.page.evaluate(() => { DKOVU.traag = 3; });
  meld(await G.page.evaluate(() => mpKoop().kovu === true && !buitHeb('bijl') && !dukaKovuMijn), 'de gast heeft Kovu');
  // de rem: met wachtMax 0 gaat de winkel meteen dicht, en Kovu komt er toch
  await H.page.evaluate(() => { pvp.regels.coop.kivuli = 0; const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; C.jasKlok = 0; for (const q of MPC_LIJSTEN) mpcZet(q, []); });   // jasKlok: op The Raid houdt een spion die nog toeslaat de ronde open   // Duka, niet Kivuli
  await tot(G.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 40000);
  await tot(H.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 5000);
  await wacht(500);
  for (const r of R) await r.page.evaluate(() => { DKOVU.wachtMax = 0; });
  await G.page.evaluate(bijToonbank);
  await tot(G.page, () => (binnenEBij() || {}).soort === 'bijl', null, 15000);
  await G.page.evaluate(() => { binnenE(); praatKies(1); });
  await tot(H.page, () => dukaKovu && dukaKovu.stap === 2, null, 20000);
  for (const r of R) await r.page.evaluate(() => mpcKlaarDruk(true));
  meld(await tot(G.page, () => !pvp.coop.inWinkel, null, 15000), 'met wachtMax 0: de winkel gaat dicht tijdens de reeks');
  meld(await G.page.evaluate(() => mpKoop().kovu === true && !buitHeb('bijl') && !dukaKovuMijn), 'de gast heeft Kovu toch (' + await G.page.evaluate(() => JSON.stringify({ kovu: mpKoop().kovu, bijl: buitHeb('bijl'), mijn: dukaKovuMijn, kiv: !!kivDukaWeg() })) + ')');
  meld(await H.page.evaluate(() => !dukaKovu && !dukaKovuRij.length && !dukaKovuVlucht), 'de host is de reeks kwijt');
  // een gast die nog laadt: de host wacht op hem (DKOVU.gever), zodat hij het begin niet mist
  await H.page.evaluate(() => { const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; C.jasKlok = 0; for (const q of MPC_LIJSTEN) mpcZet(q, []); });   // jasKlok: op The Raid houdt een spion die nog toeslaat de ronde open
  await tot(G.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 40000);
  await tot(H.page, () => pvp.coop.inWinkel && !stadTrapFade, null, 5000);
  await wacht(500);
  for (const r of R) await r.page.evaluate(() => { DKOVU.wachtMax = 90; });
  await G.page.evaluate(() => { window._laadKlaar = false; const f = dukaKovuKlaar; dukaKovuKlaar = () => window._laadKlaar && f(); });
  await G.page.evaluate(bijToonbank);
  await tot(G.page, () => (binnenEBij() || {}).soort === 'bijl', null, 15000);
  await G.page.evaluate(() => { binnenE(); praatKies(1); });
  await wacht(3000);
  meld(await H.page.evaluate(() => !dukaKovu && dukaKovuRij.length === 1), 'de gast laadt nog: de host wacht met de reeks');
  await G.page.evaluate(() => { window._laadKlaar = true; });
  meld(await tot(H.page, () => dukaKovu && dukaKovu.stap === 1, null, 5000), 'de gast is klaar: de host begint');
  meld(await tot(G.page, () => dukaKovu && dukaKovu.stap === 1, null, 5000), 'en de gast ziet het begin');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// --sperenzien: de gast draagt een Pathfinder in de hand, een Shield Piercer en Ardhi's Reach op de rug, met gif; de host
// moet dat allemaal in de stand van de gast zien, en zijn eigen gif mag er niet door veranderen
async function sperenZienProef(R){
  const [H, G] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await H.page.evaluate(() => { world = -1500; ph = 0; facing = -1; gifHits = 0; });
  await G.page.evaluate(() => { world = -1750; ph = 0; facing = 1; RUG_MAX = 2; spearFound = true; spear = true; speerBlauw = 'pathfinder';
    rugSperen.length = 0; rugSperen.push({ blauw: 'piercer' }, { blauw: 'ardhi' }); gifHits = 7; pfAantal = () => 1; spAantal = () => 1; ardhiAantal = () => 1; });
  meld(await tot(H.page, () => { const g = pvpAnderen().map(p => pvp.anders[p].g)[0];
    return g && g.gi === 7 && Array.isArray(g.rg) && g.rg.length === 2 && [g.sp, ...g.rg].sort().join() === 'ardhi,pathfinder,piercer'; }, null, 6000),
    'de host ziet bij de gast de drie speersoorten (een in de hand, twee op de rug) en gif (7 treffers)');
  await wacht(1500);
  meld(await H.page.evaluate(() => gifHits === 0 && gifBron.lijst.length === 0), 'het gif van de gast laat het gif en de druppels van de host met rust');
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await H.page.screenshot({ path: path.join(shots, 'speren_host.png') }); await G.page.screenshot({ path: path.join(shots, 'speren_gast.png') }); }
  await G.page.evaluate(() => { jav = { x: -1600, h: 0, sa: 0.3, dir: -1, state: 'grond', t: 1, blauw: 'piercer', wob: 0, sag: 0, kantel: 0, los: 0 }; });
  meld(await tot(H.page, () => { const g = pvpAnderen().map(p => pvp.anders[p].g)[0]; return g && g.j && g.j.b === 'piercer'; }, null, 4000), 'de host ziet de geworpen Shield Piercer van de gast');
  await wacht(800);
  if (shots) await H.page.screenshot({ path: path.join(shots, 'speren_worp_host.png') });
}
// --multikill: de reeks telt per speler (mpcKill, mpcKillVan). De gast doodt vier slangen: het woord en "Come on, then!" alleen bij
// hem; dan de host; dan om en om (geen reeks over twee spelers heen); en een dood zonder dader geeft niemand een woord. Daarna het
// revive-symbool: "I got you, rafiki!" bij allebei. node tools/mptest.js --multikill --spelers 2
async function mkProef(R){
  const [H, G] = R, gp = await G.page.evaluate(() => pvp.mij);
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC_LEIBAND.max = 1e9; wantSound = true; window.__w = []; window.__z = [];
    const b = pvpBanner; pvpBanner = function(t){ if (/Kill$/.test(t)) window.__w.push(t); return b.apply(this, arguments); };
    const z = banStemSpeel; banStemSpeel = function(k){ for (const n in amirZegSnd) if (k === amirZegSnd[n]) window.__z.push(n); return z.apply(this, arguments); }; });
  await H.page.evaluate(() => { const C = pvp.coop; C.rij = []; C.fase = 'proef'; });
  const zet = async n => {                          // n slangen, en wachten tot ze een nummer hebben en bij de gast staan
    await H.page.evaluate(n => { for (const q of MPC_LIJSTEN) mpcZet(q, []); pvp.coop.reeks = {}; for (let i = 0; i < n; i++) mpcSpawn({ k: 'slang' }); }, n);
    await tot(H.page, n => snakes.length === n && snakes.every(s => s.mpId != null), n, 8000);
    const ids = await H.page.evaluate(() => snakes.map(s => s.mpId));
    meld(await tot(G.page, ids => ids.every(i => snakes.some(s => s.mpId === i)), ids, 8000) && ids.length === n, n + ' slangen bij allebei');
    return ids;
  };
  const sla = (r, id) => r.page.evaluate(id => { const s = snakes.find(s => s.mpId === id); if (!s) return false; const f = atkFrame; atkFrame = 4;
    try { if (pvp.host){ if (enemyTakeHit(s)){ s.state = 'dying'; vijandDood(false, s); } } else enemyTakeHit(s); } finally { atkFrame = f; } return true; }, id);
  const uit = async () => { await wacht(900); const u = []; for (const r of R) u.push(await r.page.evaluate(() => { const u = window.__w.join() + '|' + window.__z.join(); window.__w = []; window.__z = []; return u; })); return u; };
  const vier = 'Double Kill,Triple Kill,Multi Kill|komop';
  for (const [wie, r, wil] of [['gast', G, ['|', vier]], ['host', H, [vier, '|']]]){
    const ids = await zet(4);
    for (const id of ids){ await sla(r, id); await wacht(250); }
    const u = await uit(); meld(u.join() === wil.join(), 'vier kills van de ' + wie + ' (host, gast): ' + JSON.stringify(u));
  }
  let ids = await zet(4);
  for (let i = 0; i < 4; i++){ await sla(i % 2 ? G : H, ids[i]); await wacht(250); }
  let u = await uit(); meld(u.join() === 'Double Kill|,Double Kill|', 'om en om: ieder zijn eigen Double Kill: ' + JSON.stringify(u));
  ids = await zet(3);
  await H.page.evaluate(() => { for (const s of snakes){ s.state = 'dying'; vijandDood(false, s); } });
  u = await uit(); meld(u.join() === '|,|', 'drie doden zonder dader: geen reeks: ' + JSON.stringify(u));
  await H.page.evaluate(p => { pvpZend({ t: 'symPak', id: -1, voor: p, x: Math.round(world), h: Math.round(ph) }); mpcSymboolOp(p); }, gp);
  u = await uit(); meld(u.join() === '|rafiki,|rafiki', 'de revive: rafiki bij allebei: ' + JSON.stringify(u));
}
// --tonproef: de gast raakt een ton drie keer, de host telt en breekt hem. Daarna moeten bij iedereen alle
// stukken stil liggen en het houtgeluid ophouden (eerst stuiterden ze bij een lage framerate eindeloos, met elke keer een klik)
async function tonProef(R){
  const [H, G] = R;
  meld(await tot(H.page, () => pvp.coop && pvp.coop.ronde >= 1 && tonnen.some(t => !t.weg), null, 60000), 'ronde 1 en een ton');
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC_LEIBAND.max = 1e9; window.__hout = 0; const o = houtRaak; houtRaak = function(){ window.__hout++; return o.apply(this, arguments); }; });
  const id = await G.page.evaluate(() => { const t = tonnen.find(t => !t.weg && t.mpId != null); if (!t) return null; return t.mpId; });
  meld(id != null, 'de gast staat bij de ton');
  for (let i = 0; i < 3; i++){ await G.page.evaluate(id => tonRaak(tonnen.find(t => t.mpId === id), 1, true), id); await wacht(700); }   // zoals een steek: de gast meldt, de host telt
  for (const r of R) meld(await tot(r.page, id => { const t = tonnen.find(t => t.mpId === id); return t && t.weg; }, id, 5000), r.wie + ': de steken van de gast breken de ton');
  await wacht(5000);
  for (const r of R){
    const s = await r.page.evaluate(() => ({ klik: window.__hout, los: tonStukken.filter(s => !s.rust && !s.weg).length }));
    meld(s.los === 0 && s.klik < 60, r.wie + ': na 5 s liggen alle stukken stil en klinkt het hout niet meer (' + s.klik + ' klikken, ' + s.los + ' nog in beweging)');
  }
}
// --loskalebas: de gast heeft een volle tas en krijgt een kalebas uit een ton: die valt op de grond, ligt ook bij de host,
// de tas gaat niet over zijn maat, de host pakt hem (dan is hij bij de gast weg); een tweede blijft liggen tot 10 s in de
// volgende ronde (LOS_KAL)
async function losKalProef(R){
  const [H, G] = R;
  meld(await tot(H.page, () => pvp.coop && pvp.coop.ronde >= 1, null, 60000), 'ronde 1 loopt');
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC_LEIBAND.max = 1e9; });
  const g = await G.page.evaluate(() => { hppotionCarry = invMax() - invGebruikt() + hppotionCarry; hppotionHud();
    const x = Math.round(world - 300); mpcBuitKrijg('kalebas', x, terrainH(x)); return { kal: hppotionCarry, max: invMax(), gebruikt: invGebruikt(), los: hppotions.filter(p => p.los != null).length, x }; });
  meld(g.gebruikt <= g.max && g.los === 1, 'gast: de tas blijft ' + g.gebruikt + ' van ' + g.max + ' en de kalebas ligt op de grond');
  meld(await tot(H.page, () => hppotions.some(p => p.los != null), null, 3000), 'host: de kalebas van de gast ligt ook bij de host');
  await H.page.evaluate(x => { hppotionCarry = 0; hppotionHud(); world = x; ph = terrainH(x); }, g.x);
  meld(await tot(H.page, () => !hppotions.some(p => p.los != null) && hppotionCarry === 1, null, 4000), 'host: loopt ertegenaan en pakt hem');
  meld(await tot(G.page, () => !hppotions.some(p => p.los != null), null, 3000), 'gast: de kalebas is ook bij de gast weg');
  await G.page.evaluate(() => { const x = Math.round(world + 900); mpcBuitKrijg('kalebas', x, terrainH(x)); });
  await wacht(1500);
  for (const r of R) await r.page.evaluate(() => { pvp.coop.ronde++; });
  await wacht(5000);
  for (const r of R) meld(await r.page.evaluate(() => hppotions.some(p => p.los != null)), r.wie + ': 5 s in de volgende ronde ligt hij er nog');
  for (const r of R) meld(await tot(r.page, () => !hppotions.some(p => p.los != null), null, 9000), r.wie + ': na 10 s in de volgende ronde is hij weg');
}
// terugkomen na een refresh (MP_TERUG): de gast heeft goud en spullen, ververst zijn pagina midden in de ronde, ziet
// Rejoin Co-op in het hoofdmenu en komt terug op zijn slot met zijn spullen, naast de host. Eerst terwijl de host de oude
// lijn nog heeft, dan nadat de host hem al kwijt was (met twee spelers speelt de host dan alleen door). Daarna: een
// verkeerd token wordt geweigerd, en Escape gooit de stand weg. node tools/mptest.js --terug --spelers 2
// de tassen in Co-op (--tassen, met --winkeleerst): ieder koopt zijn eigen tassen op volgorde, Undo, en het Hunter's Pack:
// op de grond bij iedereen te zien, E vraagt het de host (tegelijk E: een krijgt het), uit de kar via 'tasvond' en een per
// ronde, Equip, en geen pack meer als iedereen er een heeft (tasNodig). Zie notities/tassen.md
// --kivuli: iedere speler een ding, een kalebas voor het team (kivWegUit, kivOp). node tools/mptest.js --kivuli
async function kivuliProef(R){
  const [H, G] = R, laatste = R[R.length - 1];
  const stand = r => r.page.evaluate(() => ({ v: kiv.voorraad.join(), haken: kiv.slots.filter(Boolean).length, klok: kiv.klok, knop: document.querySelectorAll('#kmhaken .km-haak').length }));
  const koop = (r, k) => r.page.evaluate(k => { kivSel(kiv.slots.indexOf(k)); const g = pvp.coop.goud; wkkKoop(); return { niet: mpcWinkelNiet(MPC_WINKEL.find(q => q.k === k)), betaald: g - pvp.coop.goud, tas: islotTas[k] || 0 }; }, k);
  const bezoek = async voorraad => {
    for (const r of R) await r.page.evaluate(v => { winkelUIDicht(); pvp.coop.goud = 500; islotTas = {}; kivStart({ v: 1, duka: false, voorraad: v }); }, voorraad);
    for (const r of R) await tot(r.page, () => kiv.fase === 'rust', null, 60000);
    for (const r of R) await r.page.evaluate(() => { lives = 1; world = kiv.x + 130; facing = -1; binnenE(); });
    for (const r of R) meld(await tot(r.page, () => kivMantel(), null, 5000), r.wie + ': de mantel is open');
  };
  for (const r of R) meld(await tot(r.page, () => pvp.coop.inWinkel, null, 20000), r.wie + ': in de winkel');
  // hij heeft altijd minstens een ding per speler bij zich, geen twee dezelfde, en alles past op de zes haken
  const vr = await H.page.evaluate(() => { const R = pvp.regels.coop, oud = [R.kivVaak, pvp.spelers], uit = {}; R.kivVaak = 1;
    for (const n of [1, 2, 3, 4]){ pvp.spelers = [0, 1, 2, 3].slice(0, n); uit[n] = [9, 0, true];
      for (let i = 0; i < 40; i++){ const v = kivBesluit().voorraad, d = v.filter(k => k !== 'kalebas'); uit[n] = [Math.min(uit[n][0], d.length), Math.max(uit[n][1], v.length), uit[n][2] && new Set(v).size === v.length]; } }
    [R.kivVaak, pvp.spelers] = oud; return uit; });
  meld([1, 2, 3, 4].every(n => vr[n][0] >= Math.max(2, n) && vr[n][1] <= 6 && vr[n][2]), 'genoeg verschillende dingen voor 1 tot 4 spelers ' + JSON.stringify(vr));
  await bezoek(['kalebas', 'bones', 'ants', 'klei']);
  let k = await koop(H, 'bones'); await wacht(500);
  meld(k.betaald === 25 && k.tas > 0 && /only one thing/.test(k.niet), H.wie + ': koopt bones, een tweede ding mag niet ' + JSON.stringify(k));
  if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'kivuli_' + r.wie + '.png') }); }
  for (const r of R){ const s = await stand(r); meld(s.v === 'kalebas,ants,klei' && s.knop === 3, r.wie + ': alleen bones is weg ' + JSON.stringify(s)); }
  k = await koop(G, 'kalebas'); await wacht(500);
  meld(k.betaald === 5, G.wie + ': koopt de kalebas');
  for (const r of R){ const s = await stand(r); meld(s.v === 'ants,klei' && s.knop === 2, r.wie + ': nu ook de kalebas weg ' + JSON.stringify(s)); }
  k = await koop(G, 'ants'); await wacht(500);
  meld(k.betaald === 25 && k.tas > 0, G.wie + ': na de kalebas ook nog een ding ' + JSON.stringify(k));
  if (R.length > 2){
    meld((await stand(H)).klok > 3, 'niet iedereen kocht al: hij blijft');
    k = await koop(laatste, 'klei'); await wacht(500);
    meld(k.betaald === 30, laatste.wie + ': koopt ook zijn ding');
  }
  for (const r of R) meld((await stand(r)).klok <= 3, r.wie + ': niemand kan nog iets kopen, hij gaat');
  // een slapend amulet: een voor het team, en het telt als je ding
  await bezoek(['kalebas', 'bones', 'ward_slang']);
  k = await koop(G, 'ward_slang'); await wacht(500);
  meld(k.betaald === 120, G.wie + ': koopt het amulet');
  for (const r of R){ const s = await stand(r); meld(s.v === 'kalebas,bones', r.wie + ': het amulet is weg, de rest hangt er ' + JSON.stringify(s)); }
  meld((await koop(H, 'bones')).betaald === 25, H.wie + ': koopt nog gewoon zijn ding');
  // een episode: de een koopt de kalebas voor de ander binnen is
  const ep = await laatste.page.evaluate(() => { const C = pvp.coop, oud = C.ep; winkelUIDicht(); kivStart(null); C.ep = { i: 0 };
    C.kivEp = { i: 0, kv: { v: 1, duka: false, voorraad: ['kalebas', 'bones', 'ants'] } };
    kivWegUit('kalebas', 0); kivWegUit('bones', 0); kivEpBinnen();
    const uit = { v: kiv.voorraad.join(), had: !!kiv.had[0] }; C.ep = oud; C.kivEp = null; kivStart(null); return uit; });
  meld(ep.v === 'ants' && ep.had, 'later binnen in een episode: de kalebas en bones zijn al weg, de rest niet ' + JSON.stringify(ep));
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// het Kill Book in Co-op (--killbook): de bladzijde gaat naar wie de laatste klap gaf (mkDoor), een val telt voor niemand, en het
// boek zet het spel niet stil. Zie notities/kill-book.md
async function killbookProef(R){
  const [H, G] = R, boek = r => r.page.evaluate(() => Object.keys(kbO().g).sort().join());
  for (const r of R){ meld(await tot(r.page, () => running && !laadWacht && menuBalkAan, null, 60000), r.wie + ': in het spel'); await r.page.evaluate(() => { godMode = true; kbO(true); }); }
  const kill = door => H.page.evaluate(door => { banLaad(); const m = makeBandiet(world - 400, -1); m.base = terrainH(world - 400); bandieten.push(m); if (door != null) m.mkDoor = door; kbKill(m); bandieten.splice(bandieten.indexOf(m), 1); }, door);
  await H.page.evaluate(() => { kbO().g = {}; }); await G.page.evaluate(() => { kbO().g = {}; });
  await kill(null); await wacht(600);
  meld(await boek(H) === '' && await boek(G) === '', 'een val: van niemand');
  await kill(1); meld(await tot(G.page, () => kbO().g.bandit === 1, null, 5000) && await boek(H) === '', 'de kill van de gast staat alleen bij de gast');
  meld(await G.page.evaluate(() => kbO().t.bandit === 1) && await H.page.evaluate(() => !kbO().t.bandit), 'de killteller: een bij de gast, niets bij de host');
  await G.page.evaluate(() => { window._d = 0; const o = tlogBron; tlogBron = function(){ o.apply(this, arguments); window._d = tlog.dader; }; godMode = false; invuln = 0; });
  await H.page.evaluate(() => { tlogHint('kooimannen', 'cage'); mpcWissel = { p: 1 }; try { hurtPlayer(true, 0.01); } finally { mpcWissel = null; } });
  meld(await tot(G.page, () => window._d === 'cage', null, 5000), 'een klap die de host uitrekent: de gast weet van wie'); await G.page.evaluate(() => { godMode = true; });
  await G.page.evaluate(() => { kbO().g = {}; }); await kill(0); await wacht(800);
  meld(await boek(H) === 'bandit' && await boek(G) === '', 'de kill van de host staat alleen bij de host');
  for (const r of R){
    await r.page.keyboard.press('k'); await wacht(500);
    const a = await r.page.evaluate(() => [kbOpen, paused, performance.now()]);
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await r.page.screenshot({ path: path.join(shots, 'killbook_' + r.wie + '.png') }); }
    meld(await r.page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('#mptk .mptk')].map(e => e.getBoundingClientRect().right)) <= Math.min(...[...document.querySelectorAll('.kbtab')].map(e => e.getBoundingClientRect().left))), r.wie + ': de teamgenoten staan niet over de tabbladen');
    await r.page.keyboard.press('l'); await wacht(300); const b = await r.page.evaluate(() => [kbOpen, qbAan]); await r.page.keyboard.press('l');
    meld(a[0] && !a[1] && !b[0] && b[1] && await r.page.evaluate(() => !qbAan), r.wie + ': het boek zet samen niets stil, en L gaat naar het questlog ' + JSON.stringify([a, b]));
  }
  // een stuk van de bladzijde van Rainibe (KBS): ze rollen erom, wie alles heeft of geen testernaam heeft doet niet mee, en iedereen past: op de grond
  for (const [i, r] of R.entries()) await r.page.evaluate(i => { localStorage.setItem('amir.rol', 'tester'); localStorage.setItem('amir.tester', 'proef' + i); kbO(true); kbO().s = {}; }, i);
  const rol = r => r.page.evaluate(() => { const L = lrollen.find(q => q.w.stuk && !q.uit); return L ? L.r.join() : null; }), kies = (r, k) => r.page.evaluate(k => lrolKies(lrollen.find(q => q.w.stuk && !q.uit).id, k), k);
  const start = () => H.page.evaluate(() => { const L = Object.assign(buitRol(''), { stuk: 'reinier', ward: null, tas: 0, bijl: false, brief: 0 }), n = kisten.length; buitKistZet({ x: Math.round(world), h: ph, loot: L, direct: true }, true); const j = kisten[n].inhoud.findIndex(x => x.s === 'stuk'); mpcKistPak(kisten[n].id, j, pvp.mij); });
  const heb = n => tot(H.page, n => kbStukVan(1, 'reinier') === n, n, 9000);
  meld(await heb(0), 'de host weet dat de gast nog geen stuk heeft');
  await start(); meld(await tot(G.page, () => lrollen.some(q => q.w.stuk), null, 5000) && await rol(H) === '0,1', 'een stuk uit de kist: het team rolt'); await wacht(300); if (shots) await G.page.screenshot({ path: path.join(shots, 'killbook_rol.png') });
  await kies(G, 1); await kies(H, 0);
  meld(await tot(G.page, () => kbStukken('reinier') === 1 && invLijst().includes('stuk_reinier'), null, 5000) && await H.page.evaluate(() => kbStukken('reinier') === 0), 'de gast wint en heeft het, de host niet');
  await start(); await tot(G.page, () => lrollen.some(q => q.w.stuk && !q.uit), null, 5000); await kies(G, 0); await kies(H, 0);
  meld(await tot(G.page, () => losTassen.some(t => t.d && t.d.stuk), null, 5000), 'iedereen past: het ligt op de grond'); await wacht(300); if (shots) await G.page.screenshot({ path: path.join(shots, 'killbook_grond.png') });
  await G.page.evaluate(() => { const t = losTassen.find(t => t.d && t.d.stuk); world = t.x; ph = t.h; losTasE(); }); meld(await tot(G.page, () => kbStukken('reinier') === 2, null, 5000), 'de gast raapt het op met E');
  await G.page.evaluate(() => { kbO().s.reinier = 7; }); await heb(7); await start(); await wacht(500);
  meld(await rol(H) === null && await H.page.evaluate(() => kbStukken('reinier') === 1), 'de gast heeft alle zeven: de host krijgt het zonder rol');
  // uit de wereld: van een vijand op de grond. Missen ze hem allebei, dan rollen ze erom, ook als de gast op E drukt
  await G.page.evaluate(() => { kbO().s.reinier = 3; }); await heb(3);
  await H.page.evaluate(() => { kbO().z.wereld_reinier = [1, 1]; mpcKill({ mpSoort: 'bandiet', x: world, base: terrainH(world) }); });
  meld(await tot(G.page, () => losTassen.some(t => t.d && t.d.stuk && t.d.rol), null, 5000), 'een vijand laat een stuk vallen, ook bij de gast'); await wacht(300); if (shots) await G.page.screenshot({ path: path.join(shots, 'killbook_wereld.png') });
  await G.page.evaluate(() => { const t = losTassen.find(t => t.d && t.d.stuk); world = t.x; ph = t.h; losTasE(); });
  meld(await tot(H.page, () => lrollen.some(q => q.w.stuk && !q.uit), null, 5000) && await rol(H) === '0,1', 'missen ze het allebei: ze rollen erom');
  await tot(G.page, () => lrollen.some(q => q.w.stuk && !q.uit), null, 5000); await kies(G, 0); await kies(H, 1); meld(await tot(H.page, () => kbStukken('reinier') === 2, null, 5000) && await G.page.evaluate(() => kbStukken('reinier') === 3 && !losTassen.some(t => t.d && t.d.stuk)), 'de host wint het');
  await G.page.evaluate(() => { kbO().s.reinier = 7; }); await heb(7);
  await H.page.evaluate(() => { localStorage.setItem('amir.rol', ''); }); meld(await H.page.evaluate(() => !kbStukIemand('reinier') && kbStukTrek('reinier') === null), 'niemand kan er een gebruiken: er valt er geen');
  await H.page.evaluate(() => { localStorage.setItem('amir.rol', 'tester'); });
  for (const r of R){ const f = [...r.fouten].filter(t => !/ERR_TUNNEL/.test(t)); meld(!f.length, r.wie + ': geen fouten ' + f.join(' | ')); }   // ERR_TUNNEL: het Apps Script achter een dichte proxy
}
async function tassenProef(R){
  const [H, G] = R;
  for (const r of R) meld(await tot(r.page, () => pvp.coop.inWinkel, null, 20000), r.wie + ': in de winkel');
  for (const r of R) await r.page.evaluate(() => { pvp.coop.goud = 200; });
  const koop = await G.page.evaluate(() => {
    const q = MPC_WINKEL.find(q => q.k === 'tas'), uit = [];
    for (let i = 0; i < 4; i++){ uit.push(q.naam + ':' + mpcWinkelPrijs(q) + ':' + (mpcWinkelNiet(q) || 'ok')); mpcWinkelKoop(q); }
    return { uit, tas: pvp.coop.koop.tas, max: invMax(), goud: pvp.coop.goud };
  });
  meld(koop.tas === 3 && koop.max === 10 && koop.goud === 35 && /^Cloth Bundle:15:ok,Ochre Pouch:50:ok,Trader's Sack:100:ok,Trader's Sack:0:The biggest/.test(koop.uit.join()),
       G.wie + ': drie tassen op volgorde (165 goud), de vierde niet te koop ' + JSON.stringify(koop));
  const undo = await G.page.evaluate(() => { mpcUndo(); return { tas: pvp.coop.koop.tas, max: invMax(), goud: pvp.coop.goud }; });
  meld(undo.tas === 2 && undo.max === 8 && undo.goud === 135, G.wie + ': Undo, terug naar de Ochre Pouch ' + JSON.stringify(undo));
  meld(await H.page.evaluate(() => invMax() === 4 && !pvp.coop.koop.tas), H.wie + ': de host heeft er niets van (ieder zijn eigen tas)');
  // het pack op de grond: de host legt het (zoals na een kill), de gast ziet het en pakt het met E (de host beslist)
  const x = await H.page.evaluate(() => { const x = Math.round(world); losTasLeg(x, Math.round(ph), { tas: 4 }); return x; });
  meld(await tot(G.page, () => losTassen.length === 1, null, 4000), G.wie + ': ziet het Hunter\'s Pack op de grond (ltas)');
  const pak = await G.page.evaluate(x => { world = losTassen[0].x; ph = losTassen[0].h; return losTasE(); }, x);
  meld(pak && await tot(G.page, () => buitHeb('tas') && /tas/.test(invLijst().join()), null, 4000), G.wie + ': E pakt het via de host, het zit in zijn tas');
  meld(await tot(H.page, () => losTassen.length === 0, null, 4000), H.wie + ': het pack is bij de host weg (ltasPak)');
  // Drop: alles uit de tas valt op de grond en de ander kan het pakken (LOS_DING), met de charges die er nog in zitten
  const pakD = () => G.page.evaluate(() => { const t = losTassen[0]; world = t.x; ph = t.h; losTasE(true); });
  for (const [soort, zet, heb] of [['kalebas', 'hppotionCarry = 1', 'hppotionCarry'], ['gif', 'gifCarry = 1', 'gifCarry'], ['isl_bonesXL', 'islotTas.bonesXL = 3', 'islotTas.bonesXL || 0'],
      ['isl_kalVol', 'islotTas.kalVol = 1', 'islotTas.kalVol || 0'], ['brief', "buitZet('brief', 3)", "+buitWaarde('brief') || 0"]]){
    const voor = await G.page.evaluate(h => eval(h), heb), n = await H.page.evaluate(([z, h]) => { eval(z); invHud(); return eval(h); }, [zet, heb]);
    await H.page.evaluate(s => { ph += 200; onGround = false; invDingWeg(s); ph -= 200; onGround = true; }, soort);
    const ligt = await tot(G.page, () => losTassen.length === 1, null, 4000), hh = await H.page.evaluate(h => [eval(h), losTassen[0].h, Math.round(ph)], heb);
    if (soort === 'isl_bonesXL' && shots){ await wacht(400); fs.mkdirSync(shots, { recursive: true }); await H.page.screenshot({ path: path.join(shots, 'drop_ding.png') }); }
    await pakD();
    const kreeg = await tot(G.page, ([h, w]) => eval(h) === w, [heb, voor + n], 4000);
    meld(ligt && kreeg && hh[0] === 0 && Math.abs(hh[1] - hh[2]) < 2 && await tot(H.page, () => !losTassen.length, null, 4000), 'Drop ' + soort + ': op de vloer, bij de host weg, de gast pakt het (' + n + ') ' + JSON.stringify(hh));
  }
  // twee dingen liggen naast elkaar; met een volle tas blijft het liggen en houdt het E niet tegen
  await H.page.evaluate(() => { hppotionCarry = 2; invDingWeg('kalebas'); invDingWeg('kalebas'); });
  meld(await tot(G.page, () => losTassen.length === 2 && Math.abs(losTassen[0].x - losTassen[1].x) > 10, null, 4000), 'twee dingen liggen naast elkaar');
  meld(await G.page.evaluate(() => { const o = hppotionCarry; hppotionCarry += invMax() - invGebruikt(); const t = losTassen[0]; world = t.x; ph = t.h;
    const r = losTasNiet(t) === 'Your bag is full.' && losTasE(true) === false && losTasE() === true && losTassen.length === 2; hppotionCarry = o; return r; }), G.wie + ': volle tas: het blijft liggen, en E blijft vrij voor een winkel');
  // de bijl: wie geen stokken heeft kan hem niet pakken
  const wapD = await H.page.evaluate(() => pvp.spelers.map(p => pvp.wapen[p]));
  for (const r of R) await r.page.evaluate(() => { losTassen.length = 0; pvp.wapen[pvp.spelers[0]] = 'stok'; pvp.wapen[pvp.spelers[1]] = 'speer'; });
  await H.page.evaluate(() => { buitZet('bijl'); invDingWeg('bijl'); });
  await tot(G.page, () => losTassen.length === 1, null, 4000); await pakD();
  meld(await G.page.evaluate(() => !buitHeb('bijl') && losTassen.length === 1 && losTasNiet(losTassen[0]) === 'Only a stick fighter can carry it.'), G.wie + ": Veteran's Axe op de grond, met de speer niet te pakken");
  await G.page.evaluate(() => { pvp.wapen[pvp.mij] = 'stok'; }); await pakD();
  meld(await tot(G.page, () => buitHeb('bijl') && !lrollen.length, null, 4000) && await H.page.evaluate(() => !buitHeb('bijl')), G.wie + ': met de stokken wel, zonder rollen');
  for (const r of R) await r.page.evaluate(w => { pvp.spelers.forEach((p, i) => { pvp.wapen[p] = w[i]; }); buitZet('bijl', false); buitZet('brief', false); losTassen.length = 0; islotTas = {}; hppotionCarry = 0; gifCarry = 0; invHud(); }, wapD);
  // tegelijk E: alleen een krijgt het. De gast heeft er al een in zijn tas, dus eerst Drop (weer op de grond)
  await G.page.evaluate(() => { buitZet('tas', false); invHud(); });
  await H.page.evaluate(() => { const x = Math.round(world); losTasLeg(x, Math.round(ph), { tas: 4 }); });
  meld(await tot(G.page, () => losTassen.length === 1, null, 4000), G.wie + ': ziet het tweede pack');
  await Promise.all([G.page.evaluate(() => { world = losTassen[0].x; ph = losTassen[0].h; losTasE(); }),
                     H.page.evaluate(() => { world = losTassen[0].x; ph = losTassen[0].h; losTasE(); })]);
  await wacht(1500);
  const tegelijk = [await H.page.evaluate(() => buitHeb('tas')), await G.page.evaluate(() => buitHeb('tas'))];
  meld(tegelijk.filter(Boolean).length === 1, 'tegelijk E: precies een krijgt het pack ' + JSON.stringify(tegelijk));
  await H.page.evaluate(() => { buitZet('tas', false); invHud(); });
  await G.page.evaluate(() => { if (!buitHeb('tas')) buitZet('tas'); });
  const eq = await G.page.evaluate(() => { tasEquip(4); return { tas: pvp.coop.koop.tas, max: invMax(), heb: buitHeb('tas') }; });
  meld(eq.tas === 4 && eq.max === 12 && !eq.heb, G.wie + ': Equip, 12 plekken ' + JSON.stringify(eq));
  // de zakken van het Caravan Pack op mis, zodat ze de proeven van het Hunter's Pack niet storen
  await H.page.evaluate(() => { buitZakken.tasMens_5 = Array(50).fill(false); for (const p of pvp.spelers) buitZakken['tasKar' + p + '_5'] = Array(50).fill(false); });
  // de kar: een pack per ronde. Alleen de zak van de host is raak: hij vindt het; daarna trekt niemand meer deze ronde
  await H.page.evaluate(() => { pvp.coop.tasRonde = null; buitZakken['tasKar' + pvp.mij] = [true]; for (const p of pvp.spelers) if (p !== pvp.mij) buitZakken['tasKar' + p] = [false]; tasKarTrek(); });
  meld(await H.page.evaluate(() => buitHeb('tas')), H.wie + ': vond het Hunter\'s Pack in de kar');
  const nog = await H.page.evaluate(() => { buitZet('tas', false); for (const p of pvp.spelers) buitZakken['tasKar' + p] = [true]; tasKarTrek(); return buitHeb('tas') || !buitZakken['tasKar' + pvp.mij].length; });
  meld(!nog, H.wie + ': dezelfde ronde geen tweede pack uit de kar (tasRondeVrij)');
  // het team rolt om het Hunter's Pack (TASDROP[4].rol). Mist er maar een, dan is het meteen van hem, ook als de trek van de ander was
  await tot(H.page, () => pvp.coop.tasHeb && pvp.coop.tasHeb[pvp.spelers.find(p => p !== pvp.mij)] === 4, null, 8000);
  await H.page.evaluate(() => { pvp.coop.tasRonde = null; buitZakken['tasKar' + pvp.mij] = [false]; for (const p of pvp.spelers) if (p !== pvp.mij) buitZakken['tasKar' + p] = [true]; tasKarTrek(); });
  meld(await H.page.evaluate(() => { const r = buitHeb('tas') && !lrollen.length; buitZet('tas', false); return r; }), H.wie + ': de gast heeft het al, het pack uit de kar is meteen van de host');
  // geen van beiden heeft het: van de grond, uit de kar en uit de baaskist begint een rol
  await G.page.evaluate(() => { pvp.coop.koop.tas = 3; invHud(); });
  await tot(H.page, () => pvp.coop.tasHeb[pvp.spelers.find(p => p !== pvp.mij)] === 3, null, 8000);
  const rolOm = async (n, hKnop, gKnop) => {
    for (const r of R) meld(await tot(r.page, () => lrollen.some(L => L.w.tas === 4 && !L.uit) && document.querySelectorAll('#lrolui button').length === 2 && /Hunter's Pack/.test(document.getElementById('lrolui').textContent), null, 4000), r.wie + ": rollen om het Hunter's Pack, " + n);
    if (shots && n === 'van de grond'){ fs.mkdirSync(shots, { recursive: true }); await G.page.screenshot({ path: path.join(shots, 'rol_pack.png') }); }
    await H.page.click('#lrolui ' + hKnop); await G.page.click('#lrolui ' + gKnop);
  };
  const rolWeg = async () => { for (const r of R) await tot(r.page, () => !lrollen.length, null, 12000); };
  await H.page.evaluate(() => { pvp.coop.tasRonde = null; buitZakken.tasMens = [true]; tasMensTrek({ x: Math.round(world), base: Math.round(ph), mpSoort: 'bandiet' }); });
  await tot(G.page, () => losTassen.length === 1, null, 4000);
  await G.page.evaluate(() => { world = losTassen[0].x; ph = losTassen[0].h; losTasE(); });
  await rolOm('van de grond', '.pas', '.rol');
  meld(await tot(G.page, () => buitHeb('tas') && !losTassen.length, null, 4000) && await H.page.evaluate(() => !buitHeb('tas')), G.wie + ': rolt, de host past: het pack is van hem');
  await rolWeg(); await G.page.evaluate(() => { buitZet('tas', false); invHud(); });
  await tot(H.page, () => pvp.coop.tasHeb[pvp.spelers.find(p => p !== pvp.mij)] === 3, null, 8000);
  await H.page.evaluate(() => { pvp.coop.tasRonde = null; for (const p of pvp.spelers) buitZakken['tasKar' + p] = [true]; tasKarTrek(); });
  await rolOm('uit de kar', '.pas', '.pas');
  meld(await tot(G.page, () => losTassen.length === 1 && losTassen[0].d.tas === 4 && !losTassen[0].d.rol, null, 4000), 'iedereen past: het pack ligt op de grond, zonder rol');
  await rolWeg(); for (const r of R) await r.page.evaluate(() => { losTassen.length = 0; });
  await H.page.evaluate(() => buitKistZet({ x: Math.round(world), h: Math.round(ph), direct: true, loot: { goud: 1, item: 'bones', kalebas: 1, tas: 4 } }, true));
  await H.page.evaluate(() => { const i = kisten.findIndex(k => k.loot && k.loot.tas), k = kisten[i]; k.open = true; k.gegeven = true; mpcKistPak(k.id, k.inhoud.findIndex(x => x.s === 'tas'), pvp.mij); });
  await rolOm('uit de baaskist', '.rol', '.pas');
  meld(await tot(H.page, () => buitHeb('tas'), null, 4000) && await G.page.evaluate(() => !buitHeb('tas')), H.wie + ': rolt, de gast past: van de host');
  await rolWeg(); await H.page.evaluate(() => { buitZet('tas', false); invHud(); });
  await G.page.evaluate(() => { pvp.coop.koop.tas = 4; invHud(); });
  // heeft iedereen er een, dan valt er geen meer (tasNodig): de gast meldde het de host met 'tasHeb'
  meld(await tot(H.page, () => !!(pvp.coop.tasHeb && pvp.spelers.every(p => p === pvp.mij || pvp.coop.tasHeb[p] === 4)), null, 8000), H.wie + ': weet dat de gast het pack al heeft (tasHeb)');
  meld(await H.page.evaluate(() => tasNodig(4)), H.wie + ': zelf nog zonder, dus het kan nog vallen (tasNodig)');
  const g1 = await G.page.evaluate(() => pvp.coop.goud);
  const alle = await H.page.evaluate(() => { buitZet('tas'); pvp.coop.tasRonde = null; for (const p of pvp.spelers) buitZakken['tasKar' + p] = [true];
    buitZakken.tasMens = [true]; tasKarTrek(); tasMensTrek({ x: world, base: ph, mpSoort: 'bandiet' });
    return { nodig: tasNodig(4), ronde: pvp.coop.tasRonde, grond: losTassen.length, zak: buitZakken.tasMens.length }; });
  await wacht(1000);
  meld(!alle.nodig && alle.ronde === null && !alle.grond && alle.zak === 1 && await G.page.evaluate(g1 => pvp.coop.goud === g1, g1),
       'iedereen heeft het: geen pack uit de kar of van een mens, de zak blijft dicht ' + JSON.stringify(alle));
  // het Caravan Pack (TASSEN[5]): valt nog als iedereen het Hunter's Pack heeft, gaat voor het Hunter's Pack, en deelt de limiet per ronde
  const cp = await H.page.evaluate(() => { pvp.coop.tasRonde = null; buitZakken.tasMens_5 = [true]; buitZakken.tasMens = [true];
    const o = { x: Math.round(world), base: Math.round(ph), mpSoort: 'bandiet' }; tasMensTrek(o); const een = losTassen.map(t => t.d); buitZakken.tasMens_5 = [true]; tasMensTrek(o);
    return { een, na: losTassen.length }; });
  meld(cp.een.length === 1 && cp.een[0].tas === 5 && cp.na === 1, H.wie + ': een Caravan Pack uit een kill, dezelfde ronde geen tweede tas ' + JSON.stringify(cp));
  meld(await tot(G.page, () => losTassen.length === 1 && losTassen[0].d.tas === 5, null, 4000), G.wie + ': ziet het Caravan Pack op de grond');
  await G.page.evaluate(() => { world = losTassen[0].x; ph = losTassen[0].h; losTasE(); });
  for (const r of R) meld(await tot(r.page, () => lrollen.some(L => L.w.tas === 5 && !L.uit) && document.querySelectorAll('#lrolui button').length === 2 && /Caravan Pack/.test(document.getElementById('lrolui').textContent), null, 4000), r.wie + ': rollen om het Caravan Pack');
  if (shots) await G.page.screenshot({ path: path.join(shots, 'rol_caravan.png') });
  await H.page.click('#lrolui .pas'); await G.page.click('#lrolui .rol');
  meld(await tot(G.page, () => buitHeb('tas5') && !losTassen.length, null, 4000) && await H.page.evaluate(() => !buitHeb('tas5')), G.wie + ': rolt, de host past: het is van hem');
  await rolWeg();
  // Equip terwijl de host het Hunter's Pack al heeft: het oude verdwijnt, bij allebei (tasOudWeg)
  const co = await G.page.evaluate(() => { tasEquip(5); return { tas: pvp.coop.koop.tas, max: invMax(), uit: INV_DING.tas5.uitleg() }; });
  await wacht(1200); const leeg = []; for (const r of R) leeg.push(await r.page.evaluate(() => losTassen.length));
  meld(co.tas === 5 && co.max === 14 && leeg.join() === '0,0', G.wie + ": Equip, niemand heeft het oude Hunter's Pack nodig: er valt niets " + JSON.stringify([co, leeg]));
  // de host kan het wel gebruiken: het ligt op de grond, bij allebei, en blijft tot het shopgebied (rest)
  await H.page.evaluate(() => { buitZet('tas', false); });
  await G.page.evaluate(() => { pvp.coop.koop.tas = 4; buitZet('tas5'); tasEquip(5); });
  await tot(G.page, () => losTassen.length === 1, null, 4000);
  const cq = await G.page.evaluate(() => ({ tas: pvp.coop.koop.tas, max: invMax(), grond: losTassen.map(t => t.d.tas), rest: losTassen.every(t => t.d.rest === 1), niet: losTassen[0] ? losTasNiet(losTassen[0]) : '' }));
  meld(cq.tas === 5 && cq.max === 14 && cq.grond.join() === '4' && cq.rest && /bigger bag/.test(cq.niet), G.wie + ": Equip, 14 plekken, het Hunter's Pack op de grond " + JSON.stringify(cq));
  meld(await tot(H.page, () => losTassen.length === 1 && losTassen[0].d.tas === 4, null, 4000), H.wie + ": ziet het Hunter's Pack van de gast liggen");
  await H.page.evaluate(() => { buitZet('tas', false); world = losTassen[0].x; ph = losTassen[0].h; losTasE(); });
  meld(await H.page.evaluate(() => buitHeb('tas')) && await tot(G.page, () => !losTassen.length, null, 4000), H.wie + ': raapt het op, bij de gast weg');
  meld(await tot(H.page, () => pvp.spelers.every(p => p === pvp.mij || pvp.coop.tasHeb[p] === 5) && !tasNodig(4) && tasNodig(5), null, 8000), H.wie + ": de gast telt mee voor het Hunter's Pack, het Caravan Pack kan nog vallen");
  // uit de kar: de gast heeft het Caravan Pack al, dus het is meteen van de host, zonder goud of rol
  const g2 = await G.page.evaluate(() => pvp.coop.goud);
  await H.page.evaluate(() => { pvp.coop.tasRonde = null; for (const p of pvp.spelers) buitZakken['tasKar' + p + '_5'] = [p !== pvp.mij]; tasKarTrek(); });
  meld(await H.page.evaluate(() => { const r = buitHeb('tas5') && !lrollen.length; buitZet('tas5', false); return r; }), H.wie + ': de trek van de gast, die het al heeft: het Caravan Pack is van de host');
  await wacht(600); meld(await G.page.evaluate(g => pvp.coop.goud === g, g2), G.wie + ': geen goud voor een tweede');
  // het amulet (WARD): de host trekt het uit een menselijke kill (de zak raak), het valt op de grond, de gast pakt het via de host
  const am = await H.page.evaluate(() => { pvp.coop.wardRonde = null; buitZakken.wardMens = [true]; buitZakken.wardSoort = ['schorpioen'];
    const o = { x: Math.round(world), base: Math.round(ph), mpSoort: 'bandiet' }; wardMensTrek(o); const t = losTassen.find(t => t.d && t.d.ward); return t ? t.d.ward : null; });
  meld(am && am.s === 'schorpioen' && !am.b, H.wie + ': een Scorpion Ward uit een kill op de grond ' + JSON.stringify(am));
  meld(await H.page.evaluate(() => { buitZakken.wardMens = [true]; const n = losTassen.length; wardMensTrek({ x: Math.round(world), base: Math.round(ph), mpSoort: 'bandiet' }); return losTassen.length === n; }), H.wie + ': dezelfde ronde geen tweede (wardRondeVrij)');
  meld(await tot(G.page, () => losTassen.some(t => t.d && t.d.ward), null, 4000), G.wie + ': ziet het amulet op de grond');
  await G.page.evaluate(() => { const t = losTassen.find(t => t.d && t.d.ward); world = t.x; ph = t.h; losTasE(); });
  // het team rolt erom (LROL): niemand heeft er een, dus allebei; alleen met de muis
  for (const r of R) meld(await tot(r.page, () => lrollen.length === 1 && lrollen[0].r.length === 2 && document.querySelectorAll('#lrolui button').length === 2, null, 4000), r.wie + ': het rolvenster met Roll en Pass');
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await G.page.screenshot({ path: path.join(shots, 'rol_open.png') }); }
  meld(await H.page.evaluate(() => { const o = (lrollen[0].eind - performance.now()) / 1000; return o > 35 && o <= 45; }), 'het aftellen begon bij de E, op 45 seconden');
  await H.page.click('#lrolui .pas'); await G.page.click('#lrolui .rol');
  meld(await tot(G.page, () => wardTas().length === 1 && wardTas()[0].s === 'schorpioen' && lrollen[0] && lrollen[0].win === pvp.mij, null, 4000), G.wie + ': rolt, de host past: het zit in zijn tas');
  meld(await tot(H.page, () => !losTassen.some(t => t.d && t.d.ward) && !wardAlle().length && lrollen[0].win != null, null, 4000), H.wie + ': bij de host weg, en niet van hem');
  await wacht(300); if (shots) await H.page.screenshot({ path: path.join(shots, 'rol_uitslag.png') });
  // wie er een heeft rolt niet mee: de host is de enige zonder, de gast loot, de host past, dan mag iedereen het pakken
  await wacht(4500);                                   // de gast meldt wat hij heeft (tasHebStap)
  const gooi = d => H.page.evaluate(d => losTasLeg(Math.round(world), Math.round(ph), Object.assign({ rol: 1 }, d.bijl ? { bijl: 1 } : { ward: wardNieuw(d.ward) })), d);
  const pakE = r => r.page.evaluate(() => { const t = losTassen[losTassen.length - 1]; world = t.x; ph = t.h; losTasE(); });
  await gooi({ ward: 'slang' }); await tot(G.page, () => losTassen.length === 1, null, 4000); await pakE(G);
  meld(await tot(G.page, () => lrollen.some(R => !R.uit && R.r.length === 1 && !R.r.includes(pvp.mij)) && document.querySelectorAll('#lrolui button:disabled').length === 1 && !document.querySelector('#lrolui button:not(:disabled)'), null, 4000), G.wie + ': heeft er al een, alleen een grijze knop');
  meld(await tot(H.page, () => !!document.querySelector('#lrolui .pas'), null, 4000), H.wie + ': alleen hij mag kiezen');
  if (shots) await G.page.screenshot({ path: path.join(shots, 'rol_magniet.png') });
  await H.page.click('#lrolui .pas');
  meld(await tot(G.page, () => losTassen.length === 1 && !losTassen[0].d.rol, null, 4000), 'iedereen past: het ligt er weer, zonder rol');
  await pakE(G);
  meld(await tot(G.page, () => wardAlle().length === 2, null, 4000), G.wie + ': pakt het dan gewoon, zijn tweede');
  // de enige zonder loot zelf: meteen van hem, geen venster
  await tot(H.page, () => !lrollen.length, null, 12000);
  await gooi({ ward: 'slang' }); await pakE(H);
  meld(await H.page.evaluate(() => wardAlle().length === 1 && !lrollen.length), H.wie + ': de enige zonder, meteen van hem');
  // allebei een: allebei rollen, verschillende worpen, de hoogste wint; de winnaar met een volle tas vindt het bij zijn voeten
  for (const r of R) await r.page.evaluate(() => { hppotionCarry += Math.max(0, invMax() - invGebruikt()); invHud(); });
  await gooi({ ward: 'schorpioen' }); await tot(G.page, () => losTassen.length === 1, null, 4000); await pakE(G);
  for (const r of R){ await r.page.waitForSelector('#lrolui .rol', { timeout: 4000 }); await r.page.click('#lrolui .rol'); }
  await tot(H.page, () => lrollen[0] && lrollen[0].uit, null, 4000);
  const wp = await H.page.evaluate(() => { const L = lrollen[0], v = Object.values(L.n); return { n: L.n, goed: v.length === 2 && v[0] !== v[1] && L.n[L.win] === Math.max(...v), win: L.win }; });
  meld(wp.goed, 'iedereen heeft er een: allebei rollen, de hoogste wint ' + JSON.stringify(wp));
  for (const r of R) meld(await tot(r.page, w => losTassen.length === 1 && losTassen[0].d.voor === w && (pvp.mij === w ? losTasNiet(losTassen[0]) === 'Your bag is full.' : /belongs to/.test(losTasNiet(losTassen[0]))), wp.win, 4000), r.wie + ': de tas van de winnaar was vol, het ligt klaar voor hem alleen');
  for (const r of R) await r.page.evaluate(() => { losTassen.length = 0; hppotionCarry = 0; invHud(); });
  // Veteran's Axe (Kovu) uit de baaskist: alleen de stokken rollen; de tijd loopt af, wie niets koos past
  await tot(H.page, () => !lrollen.length, null, 12000);
  const wap = await H.page.evaluate(() => pvp.spelers.map(p => pvp.wapen[p]));
  for (const r of R) await r.page.evaluate(() => { for (const p of pvp.spelers) pvp.wapen[p] = 'stok'; });
  await H.page.evaluate(() => buitKistZet({ x: Math.round(world), h: Math.round(ph), direct: true, loot: { goud: 1, item: 'bones', kalebas: 1, bijl: true } }, true));
  await H.page.evaluate(() => { const i = kisten.findIndex(k => k.loot && k.loot.bijl), k = kisten[i]; k.open = true; k.gegeven = true; mpcKistPak(k.id, k.inhoud.findIndex(x => x.s === 'bijl'), pvp.mij); });
  for (const r of R) meld(await tot(r.page, () => lrollen.some(L => L.w.bijl && !L.uit) && /Kovu/.test(document.getElementById('lrolui').textContent), null, 4000), r.wie + ": Veteran's Axe uit de kist, rollen (Kovu)");
  await G.page.click('#lrolui .rol'); if (shots) await G.page.screenshot({ path: path.join(shots, 'rol_kovu.png') });
  meld(await H.page.evaluate(() => !buitHeb('bijl') && kisten.find(k => k.loot && k.loot.bijl).inhoud.some(x => x.s === 'bijl' && x.weg && x.rol)), 'de bijl is uit de kist, nog van niemand');
  await H.page.evaluate(() => { lrollen.find(L => !L.uit).eind = performance.now() - 1; });
  meld(await tot(G.page, () => buitHeb('bijl'), null, 4000) && await H.page.evaluate(() => !buitHeb('bijl')), G.wie + ': de tijd is om, de host koos niets: de bijl is van hem');
  for (const r of R) await r.page.evaluate(w => { pvp.spelers.forEach((p, i) => { pvp.wapen[p] = w[i]; }); buitZet('bijl', false); }, wap);
  await H.page.evaluate(() => wardZet(null));
  // de teller: de gast doodt een schorpioen (zijn treffer bij de host), de host meldt het met tk en de soort
  await G.page.evaluate(() => { const s = wardAlle().find(s => s.s === 'schorpioen'); s.aan = true; s.b = 'schorpioen'; s.n = 0; wardZet(s); });
  await H.page.evaluate(gp => { const s = { x: Math.round(world), base: Math.round(ph), state: 'walk', mpId: 9901, mpSoort: 'scorp' }; scorps.push(s); s.tlogGp = gp; s.tlogGt = performance.now(); vijandDood(false, s); }, await G.page.evaluate(() => pvp.mij));
  meld(await tot(G.page, () => wardNu().n === 1 && wardDrupen.length > 0 && buffs.get('ward') && buffs.get('ward').n === '1/' + WARD.doel.schorpioen, null, 4000), G.wie + ': zijn kill telt (de teller, de sapdruppel)');
  meld(await H.page.evaluate(() => !wardNu()), H.wie + ': de host telt niets mee');
  meld(await G.page.evaluate(() => JSON.parse(JSON.stringify(pvp.coop.koop)).wards.some(s => s.n === 1)), G.wie + ': de stand zit in koop (mee in de episode en de rejoin)');
  if (shots){ await G.page.evaluate(() => invUIOpen()); await wacht(500); fs.mkdirSync(shots, { recursive: true }); await G.page.screenshot({ path: path.join(shots, 'tassen_gast.png') }); await G.page.evaluate(() => invUIDicht()); }
  for (const r of R){ if (r.fouten.size){ console.log(r.wie + ' fouten:'); for (const f of r.fouten) console.log('  ' + f); } }
}
// --wapen: Preparing weapons (WAPK) met twee spelers. De gast koopt Lion Claw (of met --vuur gast de zware fakkel): bij de host gaat het
// ook klaarstaan, het vertrek wacht op wie nog niet klaar is, met zijn naam erbij, en de host ziet de wissel in een keer.
// node tools/mptest.js --wapen --cb --spelers 2 --stokken gast [--shots map]
async function wapenProef(R){
  const [H, G] = R, k = vuur.includes('gast') ? 'zwarefakkel' : 'klauw', soort = vuur.includes('gast') ? 'vuur:z' : 'stok:klauw';
  meld(await tot(H.page, () => pvp.coop && pvp.coop.ronde >= 1, null, 60000), 'ronde 1 loopt');
  for (const r of R) await r.page.evaluate(() => { godMode = true; });
  meld(await tot(H.page, () => wapTeam().ok[0] === wapStand() && wapTeam().ok[1] === wapStand()), 'aan het begin staat alles bij allebei klaar');
  await H.page.evaluate(() => { const v = mpcVersieNaWinkel(); pvp.coop.winkelVersie = v; pvp.coop.fase = 'naarWinkel'; pvpZend({ t: 'winkel', g: false, kv: null, v, ar: 0, kt: 0 }); mpcWinkelIn(false, null); });
  for (const r of R) meld(await tot(r.page, () => pvp.coop.inWinkel && !stadTrapFade), r.wie + ': in de winkel');
  // de host houdt zijn kant vast: alsof zijn toestel het wapen van de gast nog niet klaar heeft
  await H.page.evaluate(() => { window.__wk = wapKlaar; wapKlaar = (p, s) => p === 1 ? (window.__wk(p, s), false) : window.__wk(p, s); });
  const t = Date.now(); await G.page.evaluate(k => { pvp.coop.goud = 900; pvp.coop.koop.hout = true; mpcWinkelKoop(MPC_WINKEL.find(q => q.k === k)); }, k);
  for (const r of R) console.log('     ' + r.wie + ': ' + await r.page.evaluate(() => new Promise(k => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t > 2000 ? k(Math.round(n / 2)) : requestAnimationFrame(f); }; f(); })) + ' beelden per seconde');
  meld(await tot(H.page, s => wapTeam().kit[1] === s, soort, 5000), 'de host weet wat de gast kocht');
  meld(await tot(G.page, () => wapTeam().ok[1] === wapStand(), null, 30000), 'bij de gast staat het klaar (' + (Date.now() - t) + ' ms)');
  meld(await tot(G.page, s => WAPK.hand === s && pvp.coop.inWinkel, soort, 8000), 'de gast heeft het meteen aan, nog in de winkel en voor Ready');
  for (const r of R) await r.page.evaluate(() => { if (winkelUIAan) winkelUIDicht(); mpcKlaarDruk(true); });
  await wacht(4500); const naam = await H.page.evaluate(() => mpSpelerNoem(0));
  for (const r of R) meld(await r.page.evaluate(n => pvp.coop.inWinkel && pvp.banner.includes('Preparing weapons\u2026 Waiting for ' + n), naam), r.wie + ': het vertrek wacht op de host, met zijn naam erbij', await r.page.evaluate(() => pvp.banner));
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await G.page.screenshot({ path: path.join(shots, 'wapen_gast_wacht.png') }); await H.page.screenshot({ path: path.join(shots, 'wapen_host_wacht.png') }); }
  await H.page.evaluate(() => { wapKlaar = window.__wk; });
  for (const r of R) meld(await tot(r.page, () => !pvp.coop.inWinkel, null, 20000), r.wie + ': het staat klaar, en iedereen gaat naar buiten');
  meld(await tot(G.page, s => WAPK.hand === s, soort, 5000), 'de gast heeft zijn nieuwe wapen in de hand');
  await wacht(1500); const hy = await H.page.evaluate(() => { const g = pvp.anders[1] && pvp.anders[1].nu; return String(g && g.im); });
  meld(k === 'klauw' ? /stokken_klauw/.test(hy) : /\|z/.test(hy), 'en de host ziet hem ermee (' + hy.slice(-60) + ')');
  meld(await tot(H.page, () => pvp.coop.ronde >= 2, null, 40000), 'de volgende ronde begint gewoon');
  for (const r of R){ const m = await r.page.evaluate(() => ({ n: KLEURMIS.n, wat: KLEURMIS.wat })); meld(!m.n, r.wie + ': geen frame zonder outfit', m); if (r.fouten.size) for (const f of r.fouten) console.log('  ' + r.wie + ' ' + f); }
}
async function terugProef(R){
  const [H, G] = R;
  meld(await tot(H.page, () => pvp.coop && pvp.coop.ronde >= 1, null, 60000), 'ronde 1 loopt');
  for (const r of R) await r.page.evaluate(() => { godMode = true; MPC_LEIBAND.max = 1e9; });
  const terug = async (hostWeetHet, ronde) => {
    await G.page.evaluate(() => { const C = pvp.coop; C.goud = 77; hppotionCarry = 2; C.koop.amulet = 3; if (mpVuur()){ C.koop.stootsterk = C.koop.stootbeide = C.koop.kalgroot = true; kal.n = 3; kal.d = 1; zhCarry = 1; } });
    // de eerste keer: de speer uit zijn hand ligt verderop in de grond, en een tweede ligt los nog verder
    const gStok = stokken.includes('gast');            // --stokken gast: na het terugkomen weer de stokken (de keuze van de host, niet van dit apparaat)
    const ligt = ronde.startsWith('de oude') && !gStok && !vuur.includes('gast') ? await G.page.evaluate(() => {
      const k = world - 520 > endWall() + 220 ? -1 : 1;   // binnen de wereld: een speer voorbij de rand haalt het spel zelf terug
      const a = Math.round(world + k * 260), b = Math.round(world + k * 520);
      spear = false; spearFound = false; spearX = a; spearH = null; speerBlauw = false;
      losseSperen.push({ x: b, h: terrainH(b), zij: 1, soort: 'eigen', blauw: false, wiebel: 0 });
      return [a, b];
    }) : null;
    await wacht(1600);
    const R0 = await G.page.evaluate(() => mpTerugLees());
    meld(!!R0 && R0.st && R0.st.goud === 77 && R0.st.kal === 2, ronde + ': de gast bewaart zijn stand (goud ' + (R0 && R0.st && R0.st.goud) + ')');
    await G.page.reload();
    await G.page.waitForFunction(() => typeof pvpVerbonden === 'function' && typeof mpCoopStart === 'function');
    // waar hij neergezet wordt, op dat moment gemeten: daarna kan een chaser hem of de host al honderden px wegduwen
    await G.page.evaluate(() => { const o = mpTerugNaLos; mpTerugNaLos = function(){ o(); const A = pvp.anders[0] && pvp.anders[0].nu; window.__neer = [world, A ? A.x : null]; }; });
    const gVuur = vuur.includes('gast'); if (gVuur) await G.page.evaluate(() => localStorage.removeItem('amir.mpvuur'));
    if (gStok) await G.page.evaluate(() => localStorage.removeItem('amir.mpwapen'));   // het wapen moet van de host komen (herin)
    await wacht(1500);
    meld(await G.page.evaluate(() => { showMenu('menuMain'); return getComputedStyle(document.getElementById('btnterug')).display !== 'none'; }), ronde + ': na de refresh staat Rejoin Co-op in het hoofdmenu');
    await G.opzet();
    if (hostWeetHet){
      await H.page.evaluate(() => pvpGastWeg(1, 'A player left.'));
      await wacht(500);
      meld(await H.page.evaluate(() => !!pvp && !pvp.weg && !!pvp.coop && running && !pvp.spelers.includes(1)), ronde + ': de host speelt door zonder de gast');
    }
    // de knop zelf, met een nagebootste lijn in plaats van PeerJS
    const tok = await G.page.evaluate(() => { const R = mpTerugLees(); pvpJoin = () => pvpVerbonden(window.__maakConn('h'), false); document.getElementById('btnterug').click(); return pvpTerugTok; });
    await H.page.evaluate(tok => { const c = window.__maakConn('g1'); c.metadata = { terug: tok }; pvpNieuweGast(c); }, tok);
    if (!meld(await tot(G.page, () => pvp && pvp.coop && running && !laadWacht && pvp.los && !pvp.herin, null, 120000), ronde + ': de gast laadt het potje en speelt weer')){
      console.log('  gast:', await G.page.evaluate(() => JSON.stringify({ pvp: !!pvp, fase: pvp && pvp.fase, coop: !!(pvp && pvp.coop), running, laadWacht, status: document.getElementById('pvpstatus') && document.getElementById('pvpstatus').textContent })), [...G.fouten].join(' | '));
      return;
    }
    await wacht(2500);
    const g = await G.page.evaluate(() => ({ goud: pvp.coop.goud, kal: hppotionCarry, am: pvp.coop.koop.amulet, ronde: pvp.coop.ronde, mij: pvp.mij, x: world,
      vij: MPC_LIJSTEN.reduce((n, q) => n + (q.los ? 0 : q.l().filter(o => o.mpId != null && mpcLeeft(o)).length), 0), lobby: pvp.fase }));
    const h = await H.page.evaluate(() => ({ ronde: pvp.coop.ronde, spelers: pvp.spelers.join(), ziet: pvpAnderen().includes(1), x: world,
      vij: MPC_LIJSTEN.reduce((n, q) => n + (q.los ? 0 : q.l().filter(o => mpcLeeft(o)).length), 0) }));
    meld(g.mij === 1 && h.spelers.includes('1') && h.ziet, ronde + ': terug op slot 1, de host ziet hem weer (' + h.spelers + ')');
    meld(g.goud === 77 && g.kal === 2 && g.am === 3, ronde + ': zijn goud en spullen zijn terug (goud ' + g.goud + ', kalebassen ' + g.kal + ', amulet ' + g.am + ')');
    meld(g.ronde === h.ronde && g.lobby === 'coop', ronde + ': dezelfde ronde als de host (' + g.ronde + ' en ' + h.ronde + ')');
    meld(Math.abs(g.vij - h.vij) <= 1, ronde + ': dezelfde vijanden (gast ' + g.vij + ', host ' + h.vij + ')');
    for (const [w, r] of [['gast', G], ['host', H]]){ const k = await r.page.evaluate(() => ({ n: KLEURMIS.n, wat: KLEURMIS.wat, br: pvp.broek.join(), kl: outfitsNu().map(q => q.id).join() })); meld(!k.n && !!k.kl, ronde + ': bij de ' + w + ' alles op kleur na het terugkomen (' + k.kl + (k.n ? ', mis ' + k.n + ': ' + k.wat.join(', ') : '') + ')'); }
    const neer = await G.page.evaluate(() => window.__neer); meld(!!neer && neer[1] != null && Math.abs(neer[0] - neer[1]) < 400, ronde + ': naast de host (' + neer + (await H.page.evaluate(() => dead) ? ', de host ligt dood' : '') + ')');
    const vroeg = await G.page.evaluate(() => { const A = pvp.anders[0], g = A.g, l = lives; A.g = null; world = -2550; pvp.herin = { st: null }; mpTerugNaLos(); A.g = g; lives = l; return [world, A.nu.x]; });
    meld(Math.abs(vroeg[0] - vroeg[1]) < 400, ronde + ': ook als er nog geen beeld van de host is (' + vroeg + ')');
    const wp = await G.page.evaluate(() => ({ w: pvp.wapen[pvp.mij], stok: STOK_AAN, hand: spear || spearFound, br: pvp.broek[pvp.mij], lijst: mpBroekLijst() === MP_VACHT }));
    if (gVuur) meld(await G.page.evaluate(() => vsBashUp('sterk') && vsBashUp('beide') && !vsBashUp('vaart') && vsStootN === 2 && zhCarry === 1), ronde + ': zijn upgrades en de Impundulu Seed zijn er nog');
    if (gVuur){ const k = await G.page.evaluate(() => [kalAan(), kal.n, kalMax(), kal.d]); meld(k.join() === 'true,3,6,1', ronde + ': er zitten nog 3 van de 6 slokken in zijn kalebas (' + k + ')'); }
    if (gVuur) meld(await G.page.evaluate(() => mpVuur() && vsAan() && vuurAan() && mpBroekLijst() === MP_VUUR && /^vu/.test(pvp.broek[1])) && await tot(H.page, () => mpVuurVan(1) && !!vaVan(pvp.anders[1].g.im) && Array.isArray(pvp.anders[1].g.vv), null, 5000), ronde + ': weer de vuurspuwer, ook bij de host (' + wp.w + ', ' + wp.br + ')'); else
    if (gStok) meld(wp.w === 'stok' && wp.stok && !wp.hand && wp.lijst, ronde + ': weer met de stokken, zonder speer in de hand (' + wp.w + ', ' + wp.br + ')');
    else meld(wp.w === 'speer' && !wp.stok, ronde + ': weer met de speer (' + wp.w + ')');
    if (gStok){                                       // STOK_SPEER: zet iets toch een speer in zijn hand, dan is hij het volgende beeld weg
      await G.page.evaluate(() => { spear = true; spearFound = true; });
      await wacht(400);
      meld(await G.page.evaluate(() => !spear && !spearFound), ronde + ': een speer in de hand van de stokspeler is meteen weer weg (stokSpeerWeg)');
    }
    if (ligt){
      const sp = await G.page.evaluate(l => ({ hand: spearFound, xs: losseSperen.filter(s => s.soort === 'eigen').map(s => Math.round(s.x)),
        pak: l.map(x => { const w = world; world = x; const b = losBij(); world = w; return !!b; }) }), ligt);
      meld(!sp.hand && ligt.every(x => sp.xs.includes(x)) && sp.pak.every(Boolean), ronde + ': zijn speren liggen weer waar ze lagen en zijn op te rapen (' + sp.xs.join(', ') + ')');
    }
  };
  await terug(false, 'de oude lijn hangt nog');
  await terug(true, 'de host was hem kwijt');
  // een verkeerd token: geweigerd, het potje loopt door
  await H.page.evaluate(() => { const c = window.__maakConn('g8'); c.metadata = { terug: 'nep' }; pvpNieuweGast(c); window.__nep = c; });
  await wacht(800);
  meld(await H.page.evaluate(() => !window.__nep.open && pvp.spelers.join() === '0,1'), 'een verkeerd token wordt geweigerd');
  // Escape: de gast gaat alleen weg en kan terug, de host speelt door. Een nieuwe Join of Leave gooit de stand weg
  await G.page.evaluate(() => toMenu());
  await wacht(500);
  meld(await G.page.evaluate(() => !pvp && !!mpTerugLees() && getComputedStyle(document.getElementById('btnterug')).display !== 'none') && await H.page.evaluate(() => running && pvp.fase === 'coop'), 'na Escape blijft Rejoin staan en speelt de host door');
  await G.page.evaluate(() => { mpTerugWeg(); showMenu('menuMain'); });
  meld(await G.page.evaluate(() => getComputedStyle(document.getElementById('btnterug')).display === 'none'), 'en in het hoofdmenu geen knop');
}
// Feathers of the Bennu (BN) en de zelf-revive: de gast valt, de host (met de speer) blaast de veren met G, de bol houdt een
// vijand en een gifbal buiten, de gast staat op. Dan valt de gast met een hart in de tas (het klopt op zijn lijk) en met de
// veren (de bol om zijn lijk), en is het geen game over zolang dat kan. node tools/mptest.js --bennu --spelers 2
async function bnProef(R){
  const [H, G] = R, allen = R.map(r => r.page);
  for (const p of allen) await p.evaluate(() => { godMode = true; MPC.reviveNa = 999; });
  await H.page.evaluate(() => { world = -1500; ph = 0; facing = -1; });
  await G.page.evaluate(() => { world = -2200; ph = 0; });
  await wacht(800);
  await G.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  meld(await tot(H.page, () => pvpAnderen().some(p => pvp.anders[p].g && pvp.anders[p].g.d), null, 6000), 'de host ziet de gast dood liggen');
  meld(await H.page.evaluate(() => { bnCarry = 1; bnLaad(); return mpcWinkelVoorMij(MPC_WINKEL.find(q => q.k === 'bennu')) && !mpcWinkelVoorMij(MPC_WINKEL.find(q => q.k === 'zilverhart')); }), 'de veren staan in de winkel van de speerspeler, het hart niet');
  await tot(H.page, () => bnKlaar(), null, 8000);
  await H.page.evaluate(() => { cv.focus(); bnGebruik(); });
  meld(await H.page.evaluate(() => !!bnNu && bnCarry === 0 && bnNu.voor !== 'dummy'), 'het ritueel loopt en de veren zijn uit de tas');
  meld(await tot(G.page, () => bnAnder.length === 1 && !bnAnder[0].zelf, null, 3000), 'de gast krijgt het bericht');
  await tot(H.page, () => bnNu && bnNu.t > BN_T[BN_LOS] + 600, null, 8000);
  const sch = await H.page.evaluate(() => {
    const W = bnBolWereld(bnNu, nowScale()); if (!W) return 'geen bol';
    const v = { x: W.x + 5, base: 0, state: 'loop', hp: 3 }; bandieten.push(v);
    const g = { x: W.x - W.r * 0.5, h: W.hc, vx: 0, vh: 0, age: 0, trail: [] }; venom.push(g);
    bnSchild(nowScale());
    const uit = Math.abs(v.x - W.x) >= W.r - 1, weg = !venom.includes(g);
    bandieten.splice(bandieten.indexOf(v), 1);
    return uit && weg ? 'ok' : 'vijand ' + (uit ? 'buiten' : 'binnen') + ', gif ' + (weg ? 'weg' : 'binnen') + ' (r ' + Math.round(W.r) + ')';
  });
  meld(sch === 'ok', 'de bol duwt een vijand naar de rand en houdt een gifbal tegen (' + sch + ')');
  meld(await tot(G.page, () => !dead && lives === 1 && invuln > 1, null, 12000), 'de veren brengen de gast terug');
  meld(await tot(H.page, () => !bnNu, null, 8000), 'het ritueel van de host is klaar');
  // zelf: met een hart in de tas
  await G.page.evaluate(() => { zhCarry = 1; zhLaad(); world = -2300; ph = 0; });
  await wacht(400);
  const lijkX = await G.page.evaluate(() => Math.round(world));
  await G.page.evaluate(() => { invuln = 0; lives = 1; hurtPlayer(true); });
  meld(await tot(G.page, () => dead, null, 3000), 'de gast valt met een hart in de tas');
  meld(await tot(H.page, () => zhLijst.some(z => z.zelf), null, 6000), 'het hart klopt op zijn lijk, ook bij de host');
  const hartX = await G.page.evaluate(() => { const z = zhLijst.find(z => z.zelf); return z ? z.x : null; });
  const lijkNu = await G.page.evaluate(() => Math.round(world));
  meld(await tot(G.page, () => !dead && zhCarry === 0 && zhOntwaakT === 0 && invuln > 2, null, 8000), 'hij staat zelf op, met zijn abilities');
  meld(hartX != null && Math.abs(hartX - lijkNu) < 3 && Math.abs(await G.page.evaluate(() => Math.round(world)) - lijkNu) < 3, 'het hart lag op zijn lijk en hij staat daar op (' + lijkX + ' voor de val, lijk ' + lijkNu + ', hart ' + hartX + ')');
  // zelf: met de veren, en iedereen dood: nog geen game over
  await G.page.evaluate(() => { bnCarry = 1; bnLaad(); });
  await tot(G.page, () => bnKlaar(), null, 8000);
  await wacht(3000);
  for (const p of allen) await p.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  meld(await tot(H.page, () => dead && pvp.spelers.every(mpcDood), null, 4000), 'iedereen ligt');
  await wacht(1000);
  meld(await H.page.evaluate(() => pvp.coop.fase !== 'uit'), 'geen game over: de gast heeft de veren nog');
  meld(await tot(G.page, () => bnNu && bnNu.zelf, null, 4000), 'de veren gaan gloeien op zijn lijk');
  meld(await tot(H.page, () => bnAnder.some(b => b.zelf), null, 3000), 'de host ziet ze ook');
  meld(await tot(G.page, () => !dead && bnCarry === 0, null, 12000), 'de veren brengen hem zelf terug');
  meld(await G.page.evaluate(() => { const b = bnNu; return !b || Math.abs(world - b.tx) < 3 && Math.abs(world - b.x) > 100; }), 'verderop, niet op zijn lijk');
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
async function epProef(R){
  const [H, G] = R, allen = R.map(r => r.page);
  const elk = async (f, arg, max) => { for (const r of R) if (!await tot(r.page, f, arg, max)) return r.wie; return null; };
  const klaar = i => elk(i => running && !laadWacht && pvp.coop && pvp.coop.ep && pvp.coop.ep.i === i && pvp.coop.fase === 'ep' && level.name.startsWith('Co-op ' + (i + 1)), i, 60000);
  meld(await klaar(0) === null, 'level 1 loopt bij iedereen');
  for (const p of allen) await p.evaluate(() => { MPC_LEIBAND.max = 1e9; });   // deze proef zet spelers ver uit elkaar neer: het leiband uit (--hl test het)
  meld(await tot(H.page, () => pvp.coop.allenKlaar, null, 20000), 'de host ziet dat iedereen geladen is');
  for (const p of allen) await p.evaluate(() => { godMode = true; });
  const xs = await Promise.all(allen.map(p => p.evaluate(() => Math.round(world))));
  meld(new Set(xs).size === R.length, 'ieder een eigen startplek (' + xs.join(', ') + ')');
  await G.page.evaluate(() => { world = -1450; ph = 0; });
  meld(await tot(H.page, () => snakes.some(s => mpcLeeft(s)) && world > -600, null, 8000), 'de slang komt bij de gast, terwijl de host nog bij de start staat');
  meld(await tot(G.page, () => snakes.some(s => s.mpId != null), null, 5000), 'en de gast ziet hem');
  meld(await tot(H.page, () => snakes.some(s => s.mpSoort === 'slang'), null, 3000), 'hij telt mee voor de punten (mpSoort)');
  await H.page.evaluate(() => { world = levelEndX() - 30; ph = 0; });
  await wacht(1500);
  meld(await H.page.evaluate(() => pvp.coop.fase === 'ep'), 'de host alleen bij de fakkels: het level is niet uit');
  // een revive midden in het level, bij de host
  await H.page.evaluate(() => { MPC.reviveNa = 1; world = -6100; ph = 0; });
  if (R[2]) await R[2].page.evaluate(() => { world = -6250; ph = 0; });   // de ton komt bij de levende die het dichtst bij het lijk staat
  await G.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  meld(await tot(G.page, () => dead, null, 3000), 'de gast valt');
  meld(await tot(H.page, () => Object.keys(pvp.coop.reviveTon).length > 0, null, 6000), 'er komt een revive-ton');
  const tx = await H.page.evaluate(() => Object.values(pvp.coop.reviveTon)[0].x);
  meld(Math.abs(tx + 6100) <= 330 && await H.page.evaluate(x => !inGap(x), tx), 'de ton staat bij de host, midden in het level (' + Math.round(tx) + ')');
  meld(await tot(G.page, x => tonnen.some(t => t.revive && !t.weg && Math.abs(t.x - x) < 2), tx, 5000), 'de gast ziet de ton ook');
  for (let i = 0; i < 3; i++){ await H.page.evaluate(() => { const t = tonnen.find(t => t.revive && !t.weg); if (t) tonRaak(t, 1, true); }); await wacht(300); }
  meld(await tot(H.page, () => pvp.coop.symbolen.length > 0 || !Object.keys(pvp.coop.doodT).length, null, 4000), 'de ton is stuk en het symbool valt');
  await H.page.evaluate(() => { if (pvp.coop.symbolen.length) world = pvp.coop.symbolen[0].x; });   // met drie kan de tweede gast het al gepakt hebben
  meld(await tot(G.page, () => !dead && lives === 1 && Math.abs(world + 6100) < 600, null, 6000), 'de gast staat op naast de host (' + await G.page.evaluate(() => Math.round(world)) + ')');
  // samen naar de fakkels
  await H.page.evaluate(() => { MPC.reviveNa = 20; });
  const sc1 = await H.page.evaluate(() => { pvp.coop.score += 77; pvp.coop.kills += 3; return pvp.coop.score; });   // een stand die mee moet
  for (const p of allen) await p.evaluate(() => { godMode = true; world = levelEndX() - 30; ph = 0; });
  meld(await tot(H.page, () => pvp.coop.fase === 'klaar' || (pvp.coop.ep.i === 1), null, 5000), 'iedereen bij de fakkels: level 1 is uit');
  meld(await klaar(1) === null, 'level 2 loopt bij iedereen');
  meld(await H.page.evaluate(s => pvp.coop.score >= s && pvp.coop.ep.s0 >= s, sc1), 'de score gaat mee naar level 2 (' + sc1 + ' en ' + await H.page.evaluate(() => pvp.coop.score) + ')');
  // game over in level 2, en R speelt level 2 opnieuw
  await H.page.evaluate(() => pvp.coop.allenKlaar = pvp.coop.allenKlaar);
  await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
  for (const p of allen) await p.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  meld(await elk(() => pvp.coop.fase === 'uit' && /Game over/.test(pvpEl('mpeind').textContent) && /level 2/.test(pvpEl('mpeind').textContent), null, 8000) === null, 'iedereen dood: game over in level 2, bij iedereen');
  for (const p of allen) await p.evaluate(() => mpCoopOpnieuw());
  meld(await klaar(1) === null, 'R bij iedereen: level 2 opnieuw');
  // door naar 3 en het slot
  await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
  for (const p of allen) await p.evaluate(() => { godMode = true; world = levelEndX() - 30; ph = 0; });
  meld(await klaar(2) === null, 'level 3 loopt bij iedereen');
  await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
  for (const p of allen) await p.evaluate(() => { godMode = true; world = levelEndX() - 30; ph = 0; });
  meld(await elk(() => pvp.coop.fase === 'uit' && /Episode complete/.test(pvpEl('mpeind').textContent), null, 10000) === null, 'na level 3: Episode complete, bij iedereen');
  for (const p of allen) await p.evaluate(() => mpCoopOpnieuw());
  meld(await klaar(0) === null && await H.page.evaluate(() => pvp.coop.score === 0), 'R bij iedereen: weer level 1, score 0');
  for (const r of R){ if (r.fouten.size){ console.log(r.wie + ' fouten:'); for (const f of r.fouten) console.log('  ' + f); } }
}
// de hinderlaag (--hl): The Smugglers' Cellar, level 1 en level 7
// de winkels in de Co-op episode (--winkel): The Smugglers' Cellar vanaf level 3
async function winkelProef(R){
  const [H, G] = R, allen = R.map(r => r.page);
  const elk = async (f, arg, max) => { for (const r of R) if (!await tot(r.page, f, arg, max)) return r.wie; return null; };
  const klaar = i => elk(i => running && !laadWacht && pvp.coop && pvp.coop.ep && pvp.coop.ep.i === i && pvp.coop.fase === 'ep' && level.name.startsWith('Ambush ' + (i + 1)), i, 60000);
  meld(await klaar(2) === null, 'Ambush 3 loopt bij iedereen');
  await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
  for (const p of allen) await p.evaluate(() => { godMode = true; MPC_LEIBAND.max = 1e9; });
  // de deuren van de winkels: elk tussen twee hinderlagen (of voor de eerste), dus te halen zonder dat de lijn het tegenhoudt
  const deuren = await H.page.evaluate(() => [2, 3, 5].map(i => {
    const lv = COOPEP2_LEVELS[i], b = lv.binnen[0], sc = nowScale();
    const oud = level; level = readLevel(JSON.stringify(lv));
    const dm = stadDeurMaat({ gevel: b.gevel, verdieping: 0 }, sc); level = oud;
    const lijnen = lv.hinderlagen.map(h => h.x);
    return { i, x: dm && Math.round(dm.cx), lijnen, eind: lv.kelder ? lv.kelder.x : lv.ends[0].x };
  }));
  for (const d of deuren) meld(d.x != null && d.x > d.eind && !d.lijnen.some(l => l > d.x - 120 && l < d.x + 120),
    'Ambush ' + (d.i + 1) + ': de winkeldeur op ' + d.x + ', niet op een lijn (' + d.lijnen.join(', ') + ')');
  // goud: een kill geeft iedereen goud
  const g0 = await G.page.evaluate(() => pvp.coop.goud);
  await H.page.evaluate(() => mpcKill({ mpSoort: 'bandiet' }));
  meld(await tot(G.page, g => pvp.coop.goud > g, g0, 4000), 'een kill geeft de gast goud (' + g0 + ' naar ' + await G.page.evaluate(() => pvp.coop.goud) + ')');
  meld(await H.page.evaluate(() => /Gold \d+/.test(pvpEl('pvpscore').textContent)), 'het goud staat in de HUD (' + await H.page.evaluate(() => pvpEl('pvpscore').textContent) + ')');
  // de kist: allebei tegelijk E, maar maar een krijgt het goud, en bij allebei is hij open
  meld(await H.page.evaluate(() => kisten.length === 1), 'er staat een kist in Ambush 3');
  for (const p of allen) await p.evaluate(() => { hinder.stand[0] = 'vrij'; });
  const kg = await Promise.all(allen.map(p => p.evaluate(() => { const k = kisten[0]; world = k.x; ph = k.h; onGround = true; jump = null; leibandOud = null; return pvp.coop.goud; })));
  await wacht(200);
  await Promise.all(allen.map(p => p.evaluate(() => kistE())));
  meld(await elk(() => kisten[0].open, null, 4000) === null, 'de kist is bij iedereen open');
  await wacht(800);
  const kn = await Promise.all(allen.map(p => p.evaluate(() => pvp.coop.goud)));
  const winst = kn.map((g, i) => g - kg[i]);
  meld(winst.filter(w => w === 20).length === 1 && winst.filter(w => w === 0).length === allen.length - 1, 'maar een speler krijgt het goud (' + winst.join(', ') + ')');
  // de eerste hinderlaag als open, zodat de gast bij de deur mag staan
  for (const p of allen) await p.evaluate(() => { hinder.stand[0] = 'vrij'; });
  const dx = deuren[0].x;
  await G.page.evaluate(x => { world = x; ph = 0; onGround = true; jump = null; leibandOud = null; }, dx);
  await wacht(300);
  meld(await G.page.evaluate(() => { const a = binnenEBij(); return a && a.soort === 'in'; }), 'E bij de deur: naar binnen');
  await G.page.evaluate(() => binnenE());
  meld(await tot(G.page, () => !stadTrapFade && binnenBij(world), null, 6000), 'de gast staat in de winkel (' + await G.page.evaluate(() => Math.round(world)) + ')');
  await wacht(500);
  meld(await G.page.evaluate(() => !!binnenBij(world)), 'de lijn van de volgende hinderlaag trekt hem niet terug de straat op');
  await G.page.evaluate(() => { const b = binnenBij(world); world = b.winkel.x + 60; onGround = true; });
  await wacht(200);
  await G.page.evaluate(() => binnenE());
  meld(await G.page.evaluate(() => winkelUIAan && !paused && winkelUIEl.classList.contains('coop')), 'de winkel is open, in Co-op-stijl, en het spel loopt door');
  const knoppen = await G.page.evaluate(() => [...document.querySelectorAll('#wkcoop .wkcoopknop')].map(b => b.id));
  const zou = await G.page.evaluate(() => MPC_WINKEL.filter(q => mpcWinkelVoorMij(q)).length);
  meld(knoppen.length >= zou, 'alles van Survival te koop (' + knoppen.length + ' knoppen: ' + knoppen.join(' ') + ')');
  meld(await G.page.evaluate(() => document.getElementById('wkklaar').style.display === 'none'), 'geen Ready in de episode');
  meld(await H.page.evaluate(() => !paused), 'de host speelt gewoon door');
  await G.page.evaluate(() => { pvp.coop.goud = 300; mpcWinkelToon(); for (const k of ['slot', 'leven', 'gif', 'kracht']) document.getElementById('wkc_' + k).click(); });
  const na = await G.page.evaluate(() => ({ g: pvp.coop.goud, fc: mpcFcModus(), kr: pvp.coop.koop.kracht, rug: RUG_MAX, lv: pvp.levens, gif: gifCarry }));
  meld(na.fc && na.kr && na.rug === 2 && na.lv === 4 && na.gif === 1, 'gekocht: Full Circle, more damage, slot, extra life, gif (' + JSON.stringify(na) + ')');
  await G.page.evaluate(() => winkelUIDicht());
  meld(await G.page.evaluate(() => !winkelUIAan && !paused), 'Close: de winkel dicht');
  // samen naar het eind: level 4, met alles mee
  for (const p of allen) await p.evaluate(() => { hinder.stand = hinder.stand.map(() => 'vrij'); world = levelEndX() - 30; ph = 0; });
  meld(await klaar(3) === null, 'Ambush 4 loopt bij iedereen');
  const mee = await G.page.evaluate(() => ({ g: pvp.coop.goud, fc: pvp.coop.koop.fc, rug: RUG_MAX, rugN: rugSperen.length, lv: pvp.levens, lives, gif: gifCarry }));
  meld(mee.g === na.g + 10 && mee.fc && mee.rug === 2 && mee.rugN === 2 && mee.lv === 4 && mee.lives === 4 && mee.gif === 1,
    'mee naar level 4: goud plus 10, Full Circle, het slot gevuld, 4 levens, het gif (' + JSON.stringify(mee) + ')');
  // de kist van level 4 opent de gast alleen: hij krijgt het goud, de host niets, en bij de host is hij ook open
  const hg = await H.page.evaluate(() => pvp.coop.goud);
  await G.page.evaluate(() => { hinder.stand = hinder.stand.map(() => 'vrij'); const k = kisten[0]; world = k.x; ph = k.h; onGround = true; jump = null; leibandOud = null; });
  await wacht(200);
  await G.page.evaluate(() => kistE());
  meld(await tot(G.page, g => pvp.coop.goud === g + 25, mee.g, 4000) && await tot(H.page, () => kisten[0].open, null, 3000)
       && await H.page.evaluate(g => pvp.coop.goud === g, hg), 'de gast opent de kist alleen: 25 goud voor hem, bij de host open en geen goud');
  await G.page.evaluate(() => { pvp.coop.goud -= 25; });
  // game over in level 4: R geeft het goud van het begin van level 4 terug
  await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
  await G.page.evaluate(() => { pvp.coop.goud = 1; });
  for (const p of allen) await p.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  meld(await elk(() => pvp.coop.fase === 'uit', null, 8000) === null, 'iedereen dood: game over');
  for (const p of allen) await p.evaluate(() => mpCoopOpnieuw());
  meld(await klaar(3) === null, 'R: level 4 opnieuw');
  meld(await G.page.evaluate(g => pvp.coop.goud === g && pvp.coop.koop.fc && RUG_MAX === 2, mee.g), 'het goud en de upgrades van het begin van level 4 (' + await G.page.evaluate(() => pvp.coop.goud) + ')');
  for (const r of R){ if (r.fouten.size){ console.log(r.wie + ' fouten:'); for (const f of r.fouten) console.log('  ' + f); } }
}
// The Clay City samen (--klei): de host is de designer, de eerste gast een tester. node tools/mptest.js --klei --spelers 2
async function kleiProef(R, zwaar, van, totM){   // --levels 3-4: alleen die levels (de rest van de proef hoort bij 7)
  const [H, G] = R, allen = R.map(r => r.page);
  const elk = async (f, arg, max) => { for (const r of R) if (!await tot(r.page, f, arg, max)) return r.wie; return null; };
  const klaar = i => elk(i => running && !laadWacht && pvp.coop && pvp.coop.ep && pvp.coop.ep.i === i && pvp.coop.fase === 'ep' && level.name.startsWith('Clay City ' + (i + 1)), i, 90000);
  await H.page.evaluate(() => { tlogZet(TLOG.rolKey, 'designer'); });
  await G.page.evaluate(() => { tlogZet(TLOG.rolKey, 'tester'); tlogZet(TLOG.naamKey, 'Proef'); });
  for (const p of allen) await p.evaluate(() => { window.__log = []; tlogStuur = v => { window.__log.push(v); }; MPC_LEIBAND.max = 1e9; });
  let goud = 0;
  for (let i = van; i <= totM; i++){
    meld(await klaar(i) === null, 'level ' + (i + 1) + ' loopt bij iedereen');
    meld(await tot(H.page, () => pvp.coop.allenKlaar, null, 20000), 'level ' + (i + 1) + ': iedereen geladen');
    for (const p of allen) await p.evaluate(() => { godMode = true; });
    const st = await Promise.all(allen.map(p => p.evaluate(([i, z]) => ({ n: level.spawns.length, wil: kleiZwaar(KLEI_LEVELS[i], z).spawns.length, sneak: sneakAan(), sluip: level.tips.some(t => /creep up/.test(t.t)) }), [i, zwaar])));
    meld(st.every(s => s.n === s.wil && !s.sneak && !s.sluip), 'level ' + (i + 1) + ': ' + st[0].n + ' groepen op ' + zwaar + ', bij iedereen gelijk, geen sluipaanval ' + JSON.stringify(st));
    if (args.includes('--rejoin')){                      // de gast ververst: hetzelfde level op dezelfde moeilijkheid, met zijn goud
      await G.page.evaluate(() => { pvp.coop.goud = 77; world = -900; }); await wacht(1600);
      await G.page.reload();
      await G.page.waitForFunction(() => typeof pvpVerbonden === 'function' && typeof mpCoopStart === 'function');
      await wacht(1000); await G.opzet();
      const tok = await G.page.evaluate(() => { showMenu('menuMain'); pvpJoin = () => pvpVerbonden(window.__maakConn('h'), false); document.getElementById('btnterug').click(); return pvpTerugTok; });
      await H.page.evaluate(tok => { const c = window.__maakConn('g1'); c.metadata = { terug: tok }; pvpNieuweGast(c); }, tok);
      meld(await tot(G.page, () => pvp && pvp.coop && running && !laadWacht && pvp.los && !pvp.herin, null, 60000), 'Rejoin: de gast speelt weer mee');
      const t = await G.page.evaluate(() => ({ n: level.spawns.length, naam: level.name, sneak: sneakAan(), goud: pvp.coop.goud }));
      meld(t.n === st[0].n && !t.sneak && t.goud === 77 && t.naam.startsWith('Clay City ' + (i + 1)), 'hetzelfde level en dezelfde moeilijkheid, met zijn goud (' + JSON.stringify(t) + ')');
      for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
      return;
    }
    if (i > van){ const g = await G.page.evaluate(() => pvp.coop.goud); meld(g >= goud + 10, 'het goud van de gast gaat mee, plus 10 (' + goud + ' naar ' + g + ')'); }
    // de gast loopt alleen het level door, de host blijft bij de start: elke spawn moet komen, en de gast ziet vijanden
    const eind = await H.page.evaluate(() => levelEndX());
    let gezien = 0;
    for (let x = -300; x > eind + 250; x -= 350){
      await G.page.evaluate(x => { world = x; ph = terrainH(x); pvh = 0; onGround = true; jump = null; }, x);
      await wacht(260);
      gezien = Math.max(gezien, await G.page.evaluate(() => MPC_LIJSTEN.reduce((n, q) => n + q.l().filter(o => o.mpId != null).length, 0)));
    }
    meld(await H.page.evaluate(() => level.spawns.every(s => s.used)), 'level ' + (i + 1) + ': elke spawn kwam bij de gast (' + await H.page.evaluate(() => level.spawns.filter(s => !s.used).map(s => s.k + ' ' + s.x).join(', ')) + '), hij zag er ' + gezien + ' tegelijk');
    meld(gezien > 0, 'level ' + (i + 1) + ': de gast ziet de vijanden van de host');
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await G.page.screenshot({ path: path.join(shots, 'klei_' + (i + 1) + '_gast.png') }); }
    if (i === 1 || i === 3 || i === 5 || i === 6){       // de winkel: de gast koopt, de host speelt door
      // eerst de vijanden weg: met een vijand in de buurt gaat de deur niet open (stadInGevecht)
      await H.page.evaluate(() => { for (const q of MPC_LIJSTEN) q.l().length = 0; });
      await tot(G.page, () => !stadInGevecht(), null, 8000);
      const dx = await G.page.evaluate(() => { const b = level.binnen[0], m = stadDeurMaat({ gevel: b.gevel, verdieping: 0 }, nowScale()); return m && m.cx; });
      await G.page.evaluate(x => { world = x; ph = 0; onGround = true; jump = null; }, dx); await wacht(300);
      if (args.includes('--debug')) console.log(await G.page.evaluate(() => JSON.stringify({ world, ph, onGround, dead, hurt, vast: amirVast(), bij: binnenEBij(), hl: pvp.coop.fase })), dx);
      await G.page.evaluate(() => binnenE());
      meld(await tot(G.page, () => !stadTrapFade && binnenBij(world), null, 6000), 'level ' + (i + 1) + ': de gast staat in de winkel');
      if (i === 3) meld(await H.page.evaluate(() => !!pvp.coop.kivEp) && await tot(G.page, () => pvp.coop.kivEp && pvp.coop.kivEp.gestart, null, 5000), 'Kivuli staat in de winkel van level 4');
      else {
        await G.page.evaluate(() => { const b = binnenBij(world); world = b.winkel.x + 60; onGround = true; }); await wacht(200);
        await G.page.evaluate(() => binnenE());
        meld(await G.page.evaluate(() => winkelUIAan && !paused) && await H.page.evaluate(() => !paused), 'de toonbank gaat open en het spel loopt door');
        if (i === 1){ await G.page.evaluate(() => { pvp.coop.goud = 100; mpcWinkelToon(); mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'leven')); }); meld(await G.page.evaluate(() => pvp.levens === 4 && pvp.coop.goud < 100), 'de gast koopt een extra leven'); }
        await G.page.evaluate(() => winkelUIDicht());
      }
    }
    if (i === 2){                                        // een revive op de brug
      await H.page.evaluate(() => { MPC.reviveNa = 1; for (const q of MPC_LIJSTEN) q.l().length = 0; world = -5600; ph = terrainH(-5600); });
      await G.page.evaluate(() => { world = -5500; ph = terrainH(-5500); }); await wacht(500);
      await G.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
      meld(await tot(H.page, () => Object.keys(pvp.coop.reviveTon).length > 0, null, 8000), 'een gast valt op de brug: er komt een revive-ton');
      for (let k = 0; k < 3; k++){ await H.page.evaluate(() => { const t = tonnen.find(t => t.revive && !t.weg); if (t) tonRaak(t, 1, true); }); await wacht(300); }
      await tot(H.page, () => pvp.coop.symbolen.length > 0, null, 4000);
      await H.page.evaluate(() => { const s = pvp.coop.symbolen[0]; if (s){ world = s.x; ph = terrainH(s.x); } });
      meld(await tot(G.page, () => !dead && Math.abs(world + 5600) < 700, null, 8000), 'hij staat op bij de host');
      await H.page.evaluate(() => { MPC.reviveNa = 20; });
    }
    if (i === 4){                                        // game over: hetzelfde level, dezelfde moeilijkheid
      for (const p of allen) await p.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
      meld(await elk(() => pvp.coop.fase === 'uit', null, 15000) === null, 'iedereen dood: game over');
      for (const p of allen) await p.evaluate(() => mpCoopOpnieuw());
      meld(await klaar(4) === null && await G.page.evaluate(n => level.spawns.length === n, st[0].n), 'opnieuw: level 5 met dezelfde vijanden');
      await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
    }
    goud = await G.page.evaluate(() => pvp.coop.goud);
    if (i === 6) for (const p of allen) await p.evaluate(() => { window.__log.length = 0; });
    for (const p of allen) await p.evaluate(() => { godMode = true; world = levelEndX() - 30; ph = 0; onGround = true; jump = null; });
  }
  if (totM < 6){ for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten'); return; }
  meld(await elk(() => pvp.coop.fase === 'uit' && /Episode complete/.test(pvpEl('mpeind').textContent), null, 15000) === null, 'na level 7: Episode complete, bij iedereen');
  const L = await G.page.evaluate(() => window.__log.filter(v => v.soort === 'eind').map(v => ({ ep: v.epAlles, map: v.map, zwaar: v.zwaar })));
  meld(L.length === 1 && L[0].ep === true && L[0].zwaar === zwaar, 'de tester logt een keer epAlles: 5 Play Points (' + JSON.stringify(L) + ')');
  await H.page.evaluate(() => mpNaarLobby(true));
  meld(await elk(() => pvp && pvp.fase === 'lobby' && pvpEl('mpkleizwaar').querySelectorAll('button').length === 3, null, 8000) === null, 'terug in de lobby, met de keuze van de moeilijkheid');
  if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'klei_lobby_' + r.wie + '.png') });
  for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten');
}
// The Back Streets samen (--wijk): altijd de speer, de modus van de host, een laatste stuk en een trucje voor het team, de beloning op
// ieders eigen apparaat. node tools/mptest.js --wijk --spelers 2 [--zwaar easy|normal|nightmare] [--levels 3-3] [--deel val] [--rejoin]
// Voor de start (in de lobby): de keuze van het wapen staat vast en komt terug bij een andere episode
async function wijkLobby(H, G, zwaar, kaart, lobby){
  const stand = () => Promise.all([H, G].map(r => r.page.evaluate(() => pvp.wapen.slice(0, 2).join())));
  const wap = async wil => { let w; for (let k = 0; k < 20; k++){ w = await stand(); if (w.every(q => q === wil)) break; await wacht(250); } return w; };
  const kies = k => H.page.evaluate(k => mpWijzig(() => { pvp.inst.modus = 'ep'; pvp.inst.kaart = k; }), k);
  await kies('0'); await wacht(400); await G.page.evaluate(() => mpWapenZet('stok')); await wacht(400);
  const voor = await wap('speer,stok'); await kies(kaart); await wacht(500);
  const erin = await wap('speer,speer'), vast = await G.page.evaluate(() => { mpWapenZet('stok'); return pvpEl('mpwpstok').disabled && /spear/.test(pvpEl('mpwpuitleg').textContent); }), nog = await wap('speer,speer');
  lobby.push([voor.every(w => w === 'speer,stok') && erin.concat(nog).every(w => w === 'speer,speer') && vast, 'een straat gekozen: iedereen de speer, en dat staat vast ' + JSON.stringify([voor, erin, nog])]);
  await kies('0'); await wacht(500); const uit = await wap('speer,stok');
  lobby.push([uit.every(w => w === 'speer,stok'), 'een andere episode: de gast heeft zijn stokken terug ' + JSON.stringify(uit)]);
  await kies(kaart); await wacht(400);
  await H.page.evaluate(z => { const b = [...pvpEl('mpkleizwaar').querySelectorAll('button')].find(b => b.dataset.w === z); b.click(); }, zwaar); await wacht(400);
  lobby.push([await G.page.evaluate(z => pvp.inst.wijk === z && pvpEl('mpkleizwaar').querySelectorAll('button').length === 3, zwaar), 'de host kiest ' + zwaar + ', de gast ziet het']);
  lobby.push([(await wap('speer,speer')).every(w => w === 'speer,speer'), 'en iedereen heeft weer de speer']);
}
async function wijkProef(R, zwaar, van, totM){
  const LAATST = await R[0].page.evaluate(() => WIJK_LEVELS.length - 1);
  const [H, G] = R, allen = R.map(r => r.page), rejoin = args.includes('--rejoin'), val = rejoin || opt('--deel', '') === 'val';
  const elk = async (f, arg, max) => { for (const r of R) if (!await tot(r.page, f, arg, max)) return r.wie; return null; };
  const klaar = async i => await elk(i => running && !laadWacht && pvp.coop && pvp.coop.ep && pvp.coop.ep.i === i && pvp.coop.fase === 'ep' && level.name === WIJK_LEVELS[i].name && !document.getElementById('wijkui').classList.contains('on'), i, 90000)
    || (await tot(H.page, () => pvp.coop.allenKlaar, null, 30000) ? null : 'allenKlaar');
  const paneel = (s, max = 25000) => elk(s => document.getElementById('wijkui').classList.contains('on') && wijkS.soort === s, s, max);
  const foto = async n => { if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'wijk_' + n + '_' + r.wie + '.png') }); } };
  const einde = () => { for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten'); };
  const veilig = aan => Promise.all(allen.map(p => p.evaluate(aan => { clearInterval(window.__veilig); if (aan) window.__veilig = setInterval(() => { invuln = 1; }, 40); else invuln = 0; }, aan)));
  const leeg = () => H.page.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los){ const l = q.l(); for (const o of l.slice()) if (mpcLeeft(o)){ mpcKill(o); l.splice(l.indexOf(o), 1); } } });
  const naar = (p, x) => p.evaluate(x => { world = x; ph = 0; pvh = 0; onGround = true; jump = null; }, x);
  const gelijk = async (i, cp, van = cp) => {      // van: het stuk waar deze poging begon
    const st = await Promise.all(allen.map(p => p.evaluate(() => ({ sp: level.spawns.map(s => (s.kind || '') + s.k + (s.ton != null ? 't' + s.ton : s.x)).join(), n: level.spawns.length, start: level.start || 0, cp: wijkS.cp, m: wijkModus(), sneak: sneakAan(), rek: level.wapenrekken.length, stok: stokAan() }))));
    // dezelfde straat solo, op dezelfde modus en vanaf hetzelfde stuk
    const wil = await H.page.evaluate(([i, cp]) => { const w = wijkS.cp; wijkS.cp = cp; const n = wijkZwaar(WIJK_LEVELS[i]).spawns.length; wijkS.cp = w; return n; }, [i, van]);
    meld(st.every(s => s.sp === st[0].sp && s.n === wil && s.m === zwaar && s.cp === cp && s.start === (van || 0) && !s.sneak && !s.stok), 'straat ' + (i + 1) + ': bij iedereen dezelfde ' + wil + ' spawns op ' + zwaar + (cp == null ? '' : ' vanaf ' + cp) + ' ' + JSON.stringify(st.map(s => [s.n, s.m, s.cp, s.start])));
  };
  const drie = i => Promise.all(allen.map(p => p.evaluate(i => { const w = pvp.regels.wijk, uit = WIJK.standen.map(m => { pvp.regels.wijk = m; return wijkZwaar(WIJK_LEVELS[i]).spawns.map(s => (s.kind || '') + s.k + s.x).join(); }); pvp.regels.wijk = w; return uit.join('|'); }, i)));
  const vallen = async () => { await veilig(false); for (const p of allen) await p.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); }); return paneel('dood'); };
  const punten = i => Promise.all(allen.map(p => p.evaluate(i => { const o = wijkLees(); return { p: (o.punten[i] || []).slice().sort().join(), u: (o.uit[i] || []).join(), log: window.__log.filter(v => v.soort === 'eind').length, nieuw: document.querySelectorAll('#wijkui .wpunt.nieuw').length }; }, i)));
  const log = () => Promise.all(allen.map(p => p.evaluate(() => { window.__log = []; tlogStuur = v => { window.__log.push(v); }; MPC_LEIBAND.max = 1e9; })));
  const terug = async () => {                          // de gast ververst en belt terug, zoals bij --klei
    await wacht(1600); await G.page.reload();
    await G.page.waitForFunction(() => typeof pvpVerbonden === 'function' && typeof mpCoopStart === 'function');
    await wacht(1000); await G.opzet();
    const tok = await G.page.evaluate(() => { showMenu('menuMain'); pvpJoin = () => pvpVerbonden(window.__maakConn('h'), false); document.getElementById('btnterug').click(); return pvpTerugTok; });
    await H.page.evaluate(tok => { const c = window.__maakConn('g1'); c.metadata = { terug: tok }; pvpNieuweGast(c); }, tok);
    const ok = await tot(G.page, () => pvp && pvp.coop && running && !laadWacht && pvp.los && !pvp.herin, null, 120000);
    await log(); return ok;
  };
  // samen de straat door: in sprongen, en alles wat leeft valt (zoals tools/wijk_test.js)
  const door = async () => {
    const t0 = Date.now(); let gezien = 0, x = await H.page.evaluate(() => world);
    await veilig(true);
    while (Date.now() - t0 < 200000){
      const st = await H.page.evaluate(() => ({ regie: !!hinderVast(), leeft: MPC_LIJSTEN.filter(q => !q.los).flatMap(q => q.l()).filter(o => mpcLeeft(o) && Math.abs(o.x - world) < 1500).length, klaar: pvp.coop.fase !== 'ep', x: world, eind: levelEndX() }));
      if (st.klaar) break;
      if (st.leeft && !st.regie){ await wacht(500); gezien = Math.max(gezien, await G.page.evaluate(() => MPC_LIJSTEN.reduce((n, q) => n + q.l().filter(o => o.mpId != null).length, 0))); await leeg(); }
      // straat 7 (DEAL): de host slaat de ton stuk, en ieder krijgt zijn eigen kaart zonder dat het spel stopt
      await H.page.evaluate(() => { if (!level.deal || !dealS || dealS.fase !== 'ton') return; const t = tonnen.find(t => t.src === level.tonnen[level.deal.les]); if (t && !t.weg) tonBreek(t, 0, false); });
      if (await H.page.evaluate(() => !!dealKaart)){
        meld(await tot(G.page, () => !!dealKaart, null, 4000) && (await Promise.all(allen.map(p => p.evaluate(() => paused)))).every(q => !q), 'de kaart van Sinister Dealings komt bij allebei, en het spel loopt door'); await wacht(900); await foto('deal_kaart');
        await H.page.keyboard.press('Enter'); meld(await H.page.evaluate(() => !dealKaart && dealS.fase === 'markt') && await G.page.evaluate(() => !!dealKaart), 'de host klikt hem weg, die van de gast blijft staan');
        await wacht(2500); await G.page.keyboard.press('Enter'); meld(await G.page.evaluate(() => !dealKaart && dealS.fase === 'markt'), 'en de gast klikt zijn eigen weg');
      }
      if (!st.regie){ x = Math.max(st.eind - 20, st.x - 260); for (const p of allen) await naar(p, x); }   // iedereen mee: blijft er een achter, dan houdt een hinderlaag de rest vast
      await wacht(180);
    }
    return gezien;
  };
  // --deel extra: wat er in een straat voor ieder apart is, en elk trucje door de gast
  const extra = async i => {
    await veilig(true); await H.page.evaluate(() => { window.__ruim = setInterval(() => { for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; }, 100); });
    const beurs = await Promise.all(allen.map(p => p.evaluate(i => [pvp.coop.goud, WIJK_LEVELS[i].beurs || 0, MPC_WINKEL.filter(mpcWinkelVoorMij).map(q => q.k).join()], i)));
    meld(beurs.every(b => b[0] === b[1] && b[2] === beurs[0][2]), 'ieder begint met het geld van de straat, en de winkel verkoopt bij ieder hetzelfde ' + JSON.stringify(beurs));
    if (i === 1){
      const k = await Promise.all(allen.map(p => p.evaluate(() => kv && { p: !!kv.pauze, z: kv.zakken.length })));
      meld(k.every(q => q && !q.p && q.z === k[0].z && q.z > 0), 'de karavaan staat er bij allebei, zonder pauze ' + JSON.stringify(k));
    }
    const rek = await H.page.evaluate(() => level.wapenrekken.map(r => r.x));
    if (rek.length){
      const n = () => Promise.all(allen.map(p => p.evaluate(() => wapenrekken.map(r => r.n).join())));
      const voor = await n(); await naar(G.page, rek[0]);   // het eerste: voor een verder rek houdt de lijn van een hinderlaag hem tegen
      await G.page.evaluate(() => { spear = false; spearFound = false; jav = null; spearX = null; }); await wacht(400);
      await G.page.evaluate(() => rekTrek()); await wacht(1500);
      const na = await n();
      meld(na[0] === voor[0] && na[1] !== voor[1], 'het wapenrek: de gast pakt een speer, dat van de host blijft vol ' + JSON.stringify([voor, na]));
    }
    if (i === 4) for (const r of [G, H]){
      meld(await r.page.evaluate(() => jer.plek === 'wijk'), r.wie + ': Jeradi is er');
      let open = false;
      for (let k = 0; k < 6 && !open; k++){ await r.page.evaluate(() => { world = jer.x + 120; ph = 0; onGround = true; }); await wacht(300); await r.page.evaluate(() => jerE()); open = await tot(r.page, () => winkelUIAan && gifCarry === 1, null, 4000); }
      meld(open, r.wie + ': E bij Jeradi, en een gratis flesje');
      await r.page.evaluate(() => winkelUIDicht()); await wacht(500);
    }
    // de trucjes van de andere straten, met de kill van de gast. Alleen de telling: de stand van de vijand zetten we zelf
    await naar(H.page, -900); await naar(G.page, -1000); await wacht(600);
    const t = await H.page.evaluate(() => { const uit = {}, was = wijkS, kill = (o, p) => { mpcTrefStempel(o, p); wijkKill(Object.assign(o, { mkDoor: undefined })); return wijkS.truc; };
      const nieuw = j => { wijkS = wijkNieuw(j); }, o = (k, meer) => Object.assign({ mpSoort: k, base: 0 }, meer), T = pvp.coop.t, g = pvp.anders[1].nu, h0 = ph;
      nieuw(1); uit.zweep = [kill(o('zweepman'), 1), kill(o('zweepman', { wijkOpen: T }), 1)];
      nieuw(2); ph = 900; uit.hoogHost = kill(o('bandiet'), 1); ph = h0;   // de host staat hoog, de gast niet: telt niet
      const gh = g.h; g.h = 900; uit.hoogGast = kill(o('bandiet'), 1); g.h = gh;
      nieuw(3); uit.schild = [kill(o('schildman'), 1), kill(o('schildman', { wijkOpen: T }), 1)];
      nieuw(4); uit.gif = [kill(o('kruisboog'), 1), kill(o('kruisboog', { wijkGif: T }), 1)];
      nieuw(5); uit.dubbel = [kill(o('bandiet'), 0), kill(o('bandiet'), 1), kill(o('bandiet'), 1)];   // ieder een telt niet, twee van de gast wel
      nieuw(6); uit.ton = [kill(o('jasusi', { tonDuur: 5, tonKlaar: true }), 1), kill(o('jasusi', { tonDuur: 5 }), 1)];
      nieuw(7); uit.vijf = [1, 0, 1, 1, 1, 1].map(p => kill(o('bandiet'), p));
      wijkS = was; return uit; });
    meld(JSON.stringify(t) === JSON.stringify({ zweep: [false, true], hoogHost: false, hoogGast: true, schild: [false, true], gif: [false, true], dubbel: [false, false, true], ton: [false, true], vijf: [false, false, false, false, false, true] }), 'elk trucje rekent met wie de kill maakte ' + JSON.stringify(t));
  };
  await H.page.evaluate(() => { tlogZet(TLOG.rolKey, 'designer'); });
  await G.page.evaluate(() => { tlogZet(TLOG.rolKey, 'tester'); tlogZet(TLOG.naamKey, 'Proef'); });
  await log();
  for (let i = van; i <= totM; i++){
    meld(await klaar(i) === null, 'straat ' + (i + 1) + ' loopt bij iedereen');
    if (i === van) await foto('begin');
    const d = await drie(i); meld(d.every(x => x === d[0]) && new Set(d[0].split('|')).size > 1, 'straat ' + (i + 1) + ': op elke modus bij iedereen dezelfde spawns (' + d[0].split('|').map(l => l.split(',').length) + ')');
    await gelijk(i, null);
    if (val){
      const stuk = await H.page.evaluate(i => WIJK_LEVELS[i].stukken[0], i), nm = zwaar === 'nightmare';
      await veilig(true); await H.page.evaluate(() => { window.__ruim = setInterval(() => { for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; }, 100); });
      await G.page.evaluate(() => { pvp.coop.goud = 77; });
      for (const p of allen) await p.evaluate(() => { if (level.deal && dealS) dealS.fase = 'markt'; });   // straat 7: alsof de kaart al weg is
      // de gast is er als eerste voorbij, de host staat nog achter
      await naar(G.page, stuk - 80);
      if (nm){ await wacht(1500); meld(await H.page.evaluate(() => wijkS.cp == null), 'Nightmare: geen laatste stuk'); }
      else meld(await tot(H.page, s => wijkS.cp === s, stuk, 8000) && await tot(G.page, () => /Checkpoint/.test(pvp.banner), null, 3000), 'de gast komt als eerste voorbij het stuk: Checkpoint voor het team');
      if (rejoin){
        await tot(G.page, () => ((mpTerugLees() || {}).st || {}).goud === 77, null, 8000);   // zijn stand is bewaard (op een drukke machine duurt dat langer)
        meld(await terug(), 'Rejoin in de straat: de gast speelt weer mee');
        await gelijk(i, stuk, null); await veilig(true);
        const mee = await G.page.evaluate(() => [pvp.coop.goud, wijkAan(), !!pvp.solo]); meld(mee.join() === '77,true,false', 'met zijn goud ' + JSON.stringify(mee));
      }
      await H.page.evaluate(() => clearInterval(window.__ruim));
      meld(await vallen() === null, 'iedereen neer: het paneel bij allebei'); await foto('dood');
      const kn = await Promise.all(allen.map(p => p.evaluate(() => [...document.querySelectorAll('#wijkui button')].map(b => b.id || b.dataset.m).join())));
      meld(kn[0] === 'easy,normal,nightmare,wijkga' + (nm ? '' : ',wijkheel') + ',wijkweg' && kn[1] === 'wijkweg' && await G.page.evaluate(() => /Waiting for the host/.test(document.getElementById('wijkui').textContent) && !paused) && await H.page.evaluate(() => !paused), 'alleen de host heeft knoppen, en niemand staat op pauze ' + JSON.stringify(kn));
      await G.page.keyboard.press('Enter'); await G.page.keyboard.press('ArrowRight'); await wacht(400);
      meld(await H.page.evaluate(z => wijkModus() === z && wijkS.soort === 'dood', zwaar), 'Enter en de pijltjes van de gast doen niets');
      if (!nm){
        await H.page.evaluate(() => document.querySelector('#wijkui [data-m=easy]').click());
        meld(await tot(G.page, () => /Easy/.test(document.querySelector('#wijkui .wmodus').textContent), null, 3000), 'de gast ziet welke modus de host kiest');
        await H.page.evaluate(z => document.querySelector('#wijkui [data-m=' + z + ']').click(), zwaar); await wacht(300);
      }
      if (rejoin){
        meld(await terug() && await tot(G.page, () => wijkS.soort === 'dood' && document.getElementById('wijkui').classList.contains('on'), null, 5000), 'Rejoin na de val: de gast ziet hetzelfde paneel');
        meld(await G.page.evaluate(() => wijkS.gevallen === 1), 'en de val telt een keer');
      }
      await H.page.evaluate(() => document.getElementById('wijkga').click());
      meld(await klaar(i) === null, 'Try again: iedereen speelt weer'); await veilig(true);
      await gelijk(i, nm ? null : stuk);
      const na = await G.page.evaluate(() => [pvp.coop.goud, lives, dead, Math.round(world)]);
      meld(na[1] === 3 && !na[2] && (nm ? na[3] > -400 && na[0] !== 77 : na[0] === 77 && Math.abs(na[3] - stuk) < 400), nm ? 'Nightmare: de straat van voren af aan ' + JSON.stringify(na) : 'bij het laatste stuk, met volle levens en zijn eigen goud ' + JSON.stringify(na));
      // het trucje, door de gast: zand in de ogen van een bandiet (het echte bericht), en dan zijn kill
      if (i === 0){
        await H.page.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; const o = makeBandiet(world - 260); bandieten.push(o); window.__o = o; });
        meld(await tot(H.page, () => __o.mpId != null && __o.mpSoort === 'bandiet', null, 5000), 'een bandiet voor de gast');
        const id = await H.page.evaluate(() => __o.mpId);
        await tot(G.page, id => bandieten.some(o => o.mpId === id), id, 5000);
        await G.page.evaluate(id => { const o = bandieten.find(o => o.mpId === id); world = o.x + 90; pvpZend({ t: 'stofR', a: 'bandieten', id }); }, id);
        meld(await tot(H.page, () => __o.wijkZand != null, null, 4000), 'het zand van de gast telt bij de host');
        await H.page.evaluate(() => { mpcTrefStempel(__o, 1); mpcKill(__o); bandieten.splice(bandieten.indexOf(__o), 1); });
        meld(await elk(() => wijkS.truc && /Spearhead/.test(pvp.banner), null, 4000) === null, 'het trucje van de gast: Spearhead earned bij allebei');
        await foto('truc');
      }
    }
    if (opt('--deel', '') === 'markt' && i === 7){       // straat 8: Jasusi na ronde 1, op het scherm van de gast
      await veilig(true); for (const p of allen) await p.evaluate(() => hinderVrijLokaal(0));
      await naar(H.page, -3400); await naar(G.page, -3500);
      if (zwaar === 'nightmare') meld(await tot(G.page, () => jasusis.some(s => !s.vermom && jasLeeft(s)), null, 12000), 'hij duikt op, ook bij de gast');
      else {
        if (zwaar === 'normal'){
          meld(await tot(G.page, () => jasusis.filter(s => s.vermom && s.state === 'goed').length > 1, null, 12000), 'de gast ziet de burgers');
          const waar = await H.page.evaluate(() => { const s = jasusis.find(s => s.vermom && !s.vrede && s.state === 'goed'); return s && s.x; });
          if (waar != null) await naar(G.page, waar + 150);   // hij wandelt: loop naar hem toe
          meld(await tot(G.page, () => jasusis.some(s => s.vermom && s.state !== 'goed'), null, 15000), 'een burger onthult zich bij de gast'); await foto('straat8_doek');
        }
        await naar(G.page, -4330); meld(await tot(G.page, () => jasusis.some(s => s.state === 'sabo'), null, 12000), 'hij saboteert de ton bij de gast'); await wacht(900); await foto('straat8_ton');
        meld(await tot(G.page, () => { const t = tonnen.find(t => t.src === level.tonnen[level.tonnen.length - 1]); return !t || t.weg; }, null, 20000), 'te laat: de ton is ook bij de gast stuk');
      }
      einde(); return;
    }
    if (opt('--deel', '') === 'markt'){                  // straat 7: de gast loopt alleen de markt op, en een burger bij hem blijkt de spion
      await veilig(true); for (const p of allen) await p.evaluate(() => { if (dealS) dealS.fase = 'markt'; });
      await naar(H.page, -4700); await naar(G.page, -5300); await wacht(900);
      const burgers = await G.page.evaluate(() => jasusis.filter(s => s.vermom && s.state === 'goed').map(s => [s.vermom, !!s.gaat, !!s.kl])); await foto('markt_burgers');
      meld(burgers.length > 2 && new Set(burgers.map(b => b[0])).size === 2, 'de gast ziet de burgers lopen ' + JSON.stringify(burgers));
      await naar(G.page, -6050); meld(await tot(G.page, () => jasusis.some(s => s.vermom && s.state === 'onthul'), null, 12000), 'een burger bij de gast gooit zijn doek af'); await foto('markt_doek');
      meld(await tot(G.page, () => jasusis.some(s => s.vermom && s.state !== 'goed' && s.set !== 'doek' && s.set !== 'onthul'), null, 8000), 'en komt met zijn dolk'); await foto('markt_dolk');
      await naar(G.page, -7050); meld(await tot(G.page, () => jasusis.some(s => s.state === 'sabo'), null, 12000), 'hij saboteert de ton bij de gast'); await wacht(1200); await foto('markt_ton');
      meld(await tot(G.page, () => { const t = tonnen.find(t => t.src === level.tonnen[2]); return !t || t.weg; }, null, 15000), 'te laat: de ton is ook bij de gast stuk'); await foto('markt_stuk'); einde(); return;
    }
    if (opt('--deel', '') === 'extra'){ await extra(i); einde(); return; }
    const gezien = await door();
    meld(gezien > 0, 'straat ' + (i + 1) + ': de gast zag de vijanden van de host (' + gezien + ' tegelijk)');
    const open = await H.page.evaluate(() => level.spawns.filter(q => !q.used && q.kv == null).map(q => q.kind + q.x).join());
    meld(!open, 'straat ' + (i + 1) + ': iedereen kwam' + (open ? ', niet: ' + open : ''));
    meld(await paneel('klaar') === null, 'straat ' + (i + 1) + ' uit: het paneel bij allebei'); await wacht(1200);
    const P = await punten(i), wil = val ? (zwaar === 'nightmare' ? 'heel,uit' : i === 0 || i === 6 ? 'truc,uit' : 'uit') : null;
    meld(P.every(q => q.u === zwaar && q.p.includes('uit') && (val ? q.p === wil : q.p.includes('heel')) && q.p === P[0].p && q.nieuw === q.p.split(',').length), 'de beloning een keer, op beide apparaten ' + JSON.stringify(P));
    if (i === van || i === LAATST) await foto('klaar' + (i + 1));
    if (rejoin){
      meld(await terug() && await tot(G.page, () => wijkS.soort === 'klaar' && document.getElementById('wijkui').classList.contains('on'), null, 5000), 'Rejoin aan het eind: de gast ziet het paneel van de straat');
      meld((await punten(i))[1].p === P[1].p, 'en krijgt niets dubbel');
    }
    if (i < LAATST) await H.page.evaluate(() => document.getElementById('wijkga').click());
    if (i === totM && i < LAATST) meld(await klaar(i + 1) === null && await elk(() => wijkS.gevallen === 0 && wijkS.cp == null && !wijkS.truc, null, 2000) === null, 'Next street: iedereen naar straat ' + (i + 2) + ', met een schone lei');
  }
  if (totM === LAATST) meld(await H.page.evaluate(() => !document.getElementById('wijkmeer')), 'na de laatste straat geen knop naar Survival (dat doet de lobby)');
  if (totM < LAATST){                                  // de gast gaat alleen: de host speelt door, en Rejoin staat klaar
    await veilig(true); await G.page.evaluate(() => mpGastUit());
    meld(await tot(H.page, () => !pvp.spelers.includes(1) && pvp.coop.fase === 'ep', null, 8000), 'de gast gaat weg: de host speelt door');
    meld(await G.page.evaluate(() => !pvp && document.getElementById('btnterug').style.display !== 'none'), 'de gast heeft Rejoin in het menu');
    einde(); return;
  }
  await H.page.evaluate(() => document.getElementById('wijkweg').click());
  meld(await elk(() => pvp && pvp.fase === 'lobby' && !document.getElementById('wijkui').classList.contains('on') && !paused && pvp.wapen[pvp.mij] === 'speer', null, 8000) === null, 'terug naar de lobby, iedereen');
  await foto('lobby');
  einde();
}
// The Ember Road samen (--gloed): de host is de designer, de eerste gast een tester met een kleiner venster (in de hof is een Amir op
// elk scherm anders lang). node tools/mptest.js --gloed --spelers 2 [--levels 3-3] [--deel markt] [--rejoin] [--vuur gast]
async function gloedProef(R, van, totM){
  const [H, G] = R, allen = R.map(r => r.page), rejoin = args.includes('--rejoin'), alleenMarkt = rejoin || opt('--deel', '') === 'markt';
  const elk = async (f, arg, max) => { for (const r of R) if (!await tot(r.page, f, arg, max)) return r.wie; return null; };
  const klaar = i => elk(i => running && !laadWacht && pvp.coop && pvp.coop.ep && !pvp.coop.ep.markt && pvp.coop.ep.i === i && pvp.coop.fase === 'ep' && level.name.startsWith('Ember Road ' + (i + 1) + ':'), i, 90000);
  const markt = i => elk(i => marktNu() && pvp.coop.ep.i === i && running && !laadWacht && vhStartLv === level && kiv.aan && jer.plek === 'vh' && shaniHuisOpen(), i, 90000);
  const foto = async (r, n) => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await r.page.screenshot({ path: path.join(shots, 'gloed_' + n + '_' + r.wie + '.png') }); } };
  const einde = () => { for (const r of R) console.log(r.wie, r.fouten.size ? [...r.fouten].join(' | ') : 'geen fouten'); };
  const leeg = () => H.page.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; });
  // op plek a (Amir vanaf links in de hof), op de brug of eronder
  const zet = (p, a, op) => p.evaluate(([a, op]) => { world = vhX(a); ph = op === 'brug' ? vhStraatH() : vhGrond(world); vhNeer = op !== 'brug'; vhVg = null; camFloor = ph; onGround = true; pvh = 0; jump = null; }, [a, op]).then(() => wacht(500));
  const koop = (p, k) => p.evaluate(k => mpcWinkelKoop(MPC_WINKEL.find(q => q.k === k)), k);
  await G.page.setViewportSize({ width: 1100, height: 600 });
  await H.page.evaluate(() => { tlogZet(TLOG.rolKey, 'designer'); });
  await G.page.evaluate(() => { tlogZet(TLOG.rolKey, 'tester'); tlogZet(TLOG.naamKey, 'Proef'); });
  for (const p of allen) await p.evaluate(() => { window.__log = []; tlogStuur = v => { window.__log.push(v); }; });
  const terug = async () => {                          // de gast ververst en belt terug, zoals bij --klei
    await wacht(1600); await G.page.reload();
    await G.page.waitForFunction(() => typeof pvpVerbonden === 'function' && typeof mpCoopStart === 'function');
    await wacht(1000); await G.opzet();
    const tok = await G.page.evaluate(() => { showMenu('menuMain'); pvpJoin = () => pvpVerbonden(window.__maakConn('h'), false); document.getElementById('btnterug').click(); return pvpTerugTok; });
    await H.page.evaluate(tok => { const c = window.__maakConn('g1'); c.metadata = { terug: tok }; pvpNieuweGast(c); }, tok);
    return tot(G.page, () => pvp && pvp.coop && running && !laadWacht && pvp.los && !pvp.herin, null, 60000);
  };
  const kivStand = p => p.evaluate(() => [kiv.voorraad.join(), shaniWaar.voorraad.join(), shaniWaar.kort].join(' | '));
  // door de poort: de gast eerst, hij wacht, haalt het weer weg, en pas met iedereen gaat het team verder
  const poort = async (i, lang) => {
    for (const p of allen) await zet(p, -2, 'brug');
    await G.page.keyboard.press('e');
    meld(await tot(H.page, () => pvp.coop.wkKlaar[1] === true, null, 4000) && await G.page.evaluate(() => pvp.coop.mijnKlaar && marktNu()), 'plein ' + (i + 1) + ': de gast is Ready, en het team wacht');
    if (lang){
      meld(await G.page.evaluate(() => /Waiting for/.test(pvp.banner) && /Not ready/.test(document.getElementById('wkteam').textContent)) && await H.page.evaluate(() => /ready/.test(pvp.banner)), 'bij allebei staat op wie het team wacht (' + await G.page.evaluate(() => pvp.banner) + ' / ' + await H.page.evaluate(() => pvp.banner) + ')');
      for (const r of R) await foto(r, 'poort');
      await wacht(500); await G.page.keyboard.press('e');
      meld(await tot(H.page, () => !pvp.coop.wkKlaar[1], null, 4000), 'nog een keer E: niet meer Ready');
      await H.page.keyboard.press('e'); await wacht(900);
      meld(await H.page.evaluate(() => marktNu() && pvp.coop.mijnKlaar), 'alleen de host Ready: het team blijft');
      await G.page.keyboard.press('e');
    } else await H.page.keyboard.press('e');
    if (R.length > 2){                                 // met meer gasten: pas door als de laatste ook op E drukt
      await wacht(900); meld(await H.page.evaluate(() => marktNu()), 'plein ' + (i + 1) + ': een gast nog niet Ready, het team blijft');
      for (const r of R.slice(2)) await r.page.keyboard.press('e');
    }
    meld(await klaar(i + 1) === null, 'iedereen Ready: door naar level ' + (i + 2));
  };
  const gelijk = async i => {
    const st = await Promise.all(allen.map(p => p.evaluate(() => ({ sp: level.spawns.map(s => (s.kind || '') + s.k + (s.ton != null ? 't' + s.ton : s.x)).join(), n: level.spawns.length, sneak: sneakAan(), sluip: level.tips.some(t => /creep up/.test(t.t)) }))));
    meld(st.every(s => s.sp === st[0].sp && !s.sneak && !s.sluip), 'level ' + (i + 1) + ': bij iedereen dezelfde ' + st[0].n + ' spawns, geen sluipaanval');
  };
  const plein = async i => {
    meld(await markt(i) === null, 'plein ' + (i + 1) + ': iedereen is er, met alle handelaren');
    const s = await Promise.all(allen.map(kivStand));
    meld(s.every(x => x === s[0]) && s[0].split(',').length > 2, 'plein ' + (i + 1) + ': Kivuli en Shani hebben bij iedereen hetzelfde (' + s.join(' // ') + ')');
    return s[0];
  };
  meld(await klaar(van) === null, 'level ' + (van + 1) + ' loopt bij iedereen');
  if (alleenMarkt){
    const i = van;
    await tot(H.page, () => pvp.coop.allenKlaar, null, 20000); await gelijk(i);
    for (const p of allen) await p.evaluate(() => { pvp.coop.goud = 900; });
    await H.page.evaluate(() => mpEpVolgende());
    await plein(i);
    meld(await elk(() => pvp.coop.goud === 900, null, 100) === null, 'het goud gaat mee naar het plein');
    // de plekken: de gast heeft een kleiner venster, en toch staat iedereen op dezelfde plek van de hof
    await zet(G.page, 8.41, 'hof'); await tot(H.page, () => Math.abs(vhA(pvp.anders[1].g.x) - 8.41) < 0.1, null, 6000);
    const pl = await H.page.evaluate(() => [vhA(pvp.anders[1].g.x), pvp.anders[1].g.h - vhGrond(pvp.anders[1].g.x)]);
    meld(Math.abs(pl[0] - 8.41) < 0.1 && Math.abs(pl[1]) < 15, 'de host ziet de gast op dezelfde plek van de hof ' + JSON.stringify(pl));
    const jp = await Promise.all(allen.map(p => p.evaluate(() => +vhA(jer.x).toFixed(2))));
    meld(Math.abs(jp[0] - jp[1]) < 0.6, 'Jeradi loopt bij allebei op dezelfde plek (' + jp + ')');
    for (const r of R) await foto(r, 'hof');
    const had = {};
    for (const r of [G, H]){
      const p = r.page, w = r.wie;
      await zet(p, 8.41, 'hof'); await p.keyboard.press('e');
      meld(await tot(p, () => !stadTrapFade && !!binnenBij(world) && dukaHier(), null, 6000), w + ': binnen bij Duka');
      await p.evaluate(() => { world = binnenBij(world).winkel.x + 40; }); await wacht(300); await p.keyboard.press('e');
      meld(await tot(p, () => winkelUIAan, null, 5000), w + ': zijn toonbank gaat open');
      await koop(p, 'kalebas'); await koop(p, 'tas');
      meld(await p.evaluate(() => hppotionCarry >= 1 && pvp.coop.koop.tas >= 1), w + ': een kalebas en een tas van Duka');
      await p.evaluate(() => winkelUIDicht()); await wacht(300);
      await zet(p, 8.383, 'brug'); await p.keyboard.press('e');
      meld(await tot(p, () => !stadTrapFade && !!binnenBij(world) && shaniHuisOpen(), null, 6000), w + ': binnen bij Bibi Shani');
      await p.evaluate(() => { world = shani.x + 90; }); await wacht(500); await p.keyboard.press('e');
      meld(await tot(p, () => shaniWaar.mijnUI, null, 6000), w + ': haar riem gaat open');
      const sk = await p.evaluate(() => { const k = shaniWaar.slots.find(k => k && k !== 'kalebas'), g = pvp.coop.goud; mpcWinkelKoop(MPC_WINKEL.find(q => q.k === k)); return [k, g - pvp.coop.goud]; });
      meld(sk[1] > 0 && await elk(k => !shaniWaar.voorraad.includes(k), sk[0], 4000) === null, w + ': koopt ' + sk[0] + ' bij Shani, weg bij iedereen');
      await p.evaluate(() => winkelUIDicht()); await wacht(300);
      let jo = false;                                   // hij wandelt: loopt hij net weg, dan er weer naartoe
      for (let k = 0; k < 5 && !jo; k++){ await zet(p, 10, 'hof'); await p.evaluate(() => { world = jer.x + 60; ph = vhGrond(world); }); await wacht(200); await p.keyboard.press('e'); jo = await tot(p, () => jerWaar.mijnUI, null, 4000); }
      meld(jo, w + ': Jeradi doet zijn kistje open');
      const jk = await p.evaluate(() => { const n = islotAantal('fangs'), k = jerWaar.slots.includes('fangs'); mpcWinkelKoop(MPC_WINKEL.find(q => q.k === 'fangs')); return [k, n, islotAantal('fangs')]; });
      meld(jk[0] && jk[2] > jk[1], w + ': een zak slangen van Jeradi, van elk een per speler ' + JSON.stringify(jk));
      await p.evaluate(() => winkelUIDicht()); await wacht(300);
      await p.evaluate(() => { world = vhX(VKELDER.luik); ph = vhGrond(world); }); await wacht(400); await p.keyboard.press('e');
      meld(await tot(p, () => !stadTrapFade && vhkNu(world), null, 6000), w + ': door het luik naar de kelder');
      await p.evaluate(() => { world = kiv.x + 110; }); await tot(p, () => kivKanPraat() && kiv.fase === 'rust', null, 20000); await p.keyboard.press('e');
      meld(await tot(p, () => kivMantel(), null, 15000), w + ': Kivuli doet zijn mantel open');
      const kk = await p.evaluate(() => { const k = kiv.slots.find(s => s && s !== 'kalebas' && !/^ward/.test(s)), n = islotAantal(k); mpcWinkelKoop(MPC_WINKEL.find(q => q.k === k)); return [k, n, islotAantal(k)]; });
      meld(kk[2] > kk[1] && await elk(k => !kiv.voorraad.includes(k), kk[0], 4000) === null, w + ': koopt ' + kk[0] + ' bij Kivuli, weg bij iedereen');
      await foto(r, 'kivuli');
      await p.evaluate(() => winkelUIDicht()); await wacht(300);
    }
    // een Ward die nog moet drinken: allebei een andere slang
    const ward = (p, b) => p.evaluate(b => { const st = wardNieuw('slang'); st.aan = true; st.b = b; st.n = 1; wardZet(st); islot[0] = 'fangs'; }, b);
    await ward(H.page, 'zwart'); await ward(G.page, 'knock');
    meld(await tot(H.page, () => pvp.coop.lrolHeb && pvp.coop.lrolHeb[1] && pvp.coop.lrolHeb[1].slang === 'knock', null, 6000), 'de host weet welke slang de Ward van de gast drinkt');
    const stand = p => p.evaluate(() => JSON.stringify({ g: pvp.coop.goud, tas: islotTas, slot: islot, kal: hppotionCarry, t: pvp.coop.koop.tas, imm: shaniImm, w: (wardNu() || {}).b }));
    for (const r of R) had[r.wie] = await stand(r.page);
    if (rejoin){                                       // de gast ververst op het plein: dezelfde waar, dezelfde spullen, en de poort wacht op hem
      await zet(H.page, -2, 'brug'); await H.page.keyboard.press('e'); await wacht(500);
      const voor = await kivStand(H.page);
      // de host is Ready: zonder de gast zou het plein uit zijn, dus haalt hij het eerst weg
      await H.page.keyboard.press('e'); await tot(H.page, () => !pvp.coop.mijnKlaar, null, 3000);
      meld(await terug() && await markt(i) === null, 'Rejoin: de gast is terug op het plein, met alle handelaren');
      await G.page.evaluate(() => { window.__log = []; tlogStuur = v => { window.__log.push(v); }; });
      meld(await kivStand(G.page) === voor, 'Kivuli en Shani hebben wat ze bij de host hebben (' + await kivStand(G.page) + ' // ' + voor + ')');
      meld(await stand(G.page) === had.gast, 'en hij heeft zijn spullen nog (' + await stand(G.page) + ')');
      meld(await G.page.evaluate(() => islotKivKoop), 'bij Kivuli heeft hij al gekocht');
    }
    await poort(i, true);
    for (const r of R) meld(await stand(r.page) === had[r.wie], r.wie + ': alles mee naar het volgende level (' + await stand(r.page) + (await stand(r.page) === had[r.wie] ? '' : ' was ' + had[r.wie]) + ')');
    await gelijk(i + 1);
    const sl = p => p.evaluate(() => { const l = level.spawns.map(s => WARD.slangen.includes(s.k) ? s.k : s.kind).filter(k => WARD.slangen.includes(k)); return l.join(); });
    const sg = await sl(G.page);
    meld(sg && sg.split(',').every((k, n) => k === ['zwart', 'knock'][n % 2]), 'de slangen zijn om en om voor de twee Wards (' + sg + ')');
    if (rejoin){
      meld(await terug(), 'Rejoin: de gast is terug in het level');
      await gelijk(i + 1);
      meld(await stand(G.page) === had.gast && await sl(G.page) === sg, 'met zijn spullen en dezelfde slangen (' + await stand(G.page) + ')');
    }
    // game over: het level opnieuw (niet het plein), met wat ieder aan het begin had
    await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
    for (const p of allen) await p.evaluate(() => { pvp.coop.goud += 50; islotTas = {}; godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
    meld(await elk(() => pvp.coop.fase === 'uit', null, 15000) === null, 'iedereen dood: game over');
    for (const p of allen) await p.evaluate(() => mpCoopOpnieuw());
    meld(await klaar(i + 1) === null, 'opnieuw: hetzelfde level, niet het plein');
    for (const r of R) meld(await stand(r.page) === had[r.wie], r.wie + ': met de stand van het begin van het level (' + await stand(r.page) + ')');
    meld(await sl(G.page) === sg && await sl(H.page) === sg, 'en dezelfde slangen');
    // wat er valt is ook voor de gast
    await H.page.evaluate(() => { godMode = true; losTasLeg(Math.round(world) - 60, terrainH(world - 60), { tas: 4 }); });
    await G.page.evaluate(() => { godMode = true; }); 
    meld(await tot(G.page, () => losTassen.length > 0, null, 5000), 'een tas die valt ligt ook bij de gast');
    await G.page.evaluate(() => { world = losTassen[0].x; ph = terrainH(world); onGround = true; }); await wacht(400); await G.page.keyboard.press('e');
    meld(await tot(G.page, () => buitHeb('tas'), null, 5000) && await tot(H.page, () => !losTassen.length, null, 4000), 'hij raapt hem op met E, en bij de host is hij weg');
    // iemand gaat weg terwijl de host bij de poort op hem wacht: hij telt niet meer mee
    await H.page.evaluate(() => mpEpVolgende()); await plein(i + 1);
    await zet(H.page, -2, 'brug'); await H.page.keyboard.press('e'); await wacht(900);
    meld(await H.page.evaluate(() => marktNu() && pvp.coop.mijnKlaar), 'de host is Ready en wacht op de gast');
    await H.page.evaluate(() => pvpGastWeg(1));
    if (R.length > 2){                                 // wie er nog is telt wel mee: het team wacht nog op hem
      await wacht(1200); meld(await H.page.evaluate(() => marktNu()), 'de gast gaat weg: het team wacht nog op wie er wel is');
      for (const r of R.slice(2)){ await zet(r.page, -2, 'brug'); await r.page.keyboard.press('e'); }
    }
    meld(await tot(H.page, i => running && !laadWacht && !pvp.coop.ep.markt && pvp.coop.ep.i === i, i + 2, 60000), 'de gast gaat weg: de host gaat door');
    einde(); return;
  }
  for (let i = van; i <= totM; i++){
    if (i > van) await poort(i - 1, false);
    meld(await tot(H.page, () => pvp.coop.allenKlaar, null, 20000), 'level ' + (i + 1) + ': iedereen geladen');
    for (const p of allen) await p.evaluate(() => { godMode = true; });
    await gelijk(i);
    let gezien = 0, x = 0;
    const loop = async (naar, stap = 400) => {         // de gast (en de host vlak achter hem) naar een plek toe, zodat elke losse spawn komt
      while (x > naar){ x = Math.max(naar, x - stap);
        for (const p of allen) await p.evaluate(x => { world = x; ph = terrainH(x); pvh = 0; onGround = true; jump = null; }, x);
        await wacht(130); gezien = Math.max(gezien, await G.page.evaluate(() => MPC_LIJSTEN.reduce((n, q) => n + q.l().filter(o => o.mpId != null).length, 0))); }
    };
    const hl = await H.page.evaluate(() => (level.hinderlagen || []).map(h => h.x));
    for (let h = 0; h < hl.length; h++){
      await loop(hl[h] + 60); await leeg();
      const vecht = await tot(H.page, h => hinder.stand[h] === 'vecht', h, 20000), ook = await tot(G.page, h => hinder.stand[h] === 'vecht' || !!hinder.regie, h, 4000);
      const op = await tot(H.page, h => level.spawns.every(s => s.hl !== h || s.used), h, 12000);
      gezien = Math.max(gezien, await G.page.evaluate(() => MPC_LIJSTEN.reduce((n, q) => n + q.l().filter(o => o.mpId != null).length, 0)));
      if (h === hl.length - 1) for (const r of R) await foto(r, 'level' + (i + 1));
      await leeg();
      meld(vecht && ook && op && await tot(H.page, h => hinder.stand[h] === 'vrij', h, 12000) && await tot(G.page, h => hinder.stand[h] === 'vrij', h, 4000), 'level ' + (i + 1) + ', hinderlaag ' + (h + 1) + ': begint, iedereen komt, en hij gaat bij allebei open ' + JSON.stringify([vecht, ook, op]));
    }
    await loop(await H.page.evaluate(() => levelEndX()) + 260);
    if (!hl.length) for (const r of R) await foto(r, 'level' + (i + 1));
    meld(await H.page.evaluate(() => level.spawns.every(s => s.used)), 'level ' + (i + 1) + ': elke spawn kwam (' + await H.page.evaluate(() => level.spawns.filter(s => !s.used).map(s => s.k + ' ' + s.x).join(', ')) + ')');
    meld(gezien > 0, 'level ' + (i + 1) + ': de gast ziet de vijanden van de host (' + gezien + ' tegelijk)');
    await leeg();
    if (i === 9) await G.page.evaluate(() => { window.__log.length = 0; });
    for (const p of allen) await p.evaluate(() => { godMode = true; world = levelEndX() - 30; ph = terrainH(world); onGround = true; jump = null; });
    if (i < 9) await plein(i);
  }
  if (totM < 9){ einde(); return; }
  meld(await elk(() => pvp.coop.fase === 'uit' && /Episode complete/.test(pvpEl('mpeind').textContent), null, 15000) === null, 'na level 10: Episode complete, bij iedereen');
  const L = await G.page.evaluate(() => window.__log.filter(v => v.soort === 'eind').map(v => ({ ep: v.epAlles, map: v.map })));
  meld(L.length === 1 && L[0].ep === true, 'de tester logt een keer epAlles: 5 Play Points (' + JSON.stringify(L) + ')');
  await H.page.evaluate(() => mpNaarLobby(true));
  meld(await elk(() => pvp && pvp.fase === 'lobby' && pvpEl('mpkaart').value[0] === 'e' && pvpEl('mpkleizwaar').style.display === 'none', null, 8000) === null, 'terug in de lobby, zonder keuze van de moeilijkheid');
  for (const r of R) await foto(r, 'lobby');
  einde();
}
async function hlProef(R){
  const [H, G] = R, allen = R.map(r => r.page);
  const elk = async (f, arg, max) => { for (const r of R) if (!await tot(r.page, f, arg, max)) return r.wie; return null; };
  const klaar = i => elk(i => running && !laadWacht && pvp.coop && pvp.coop.ep && pvp.coop.ep.i === i && pvp.coop.fase === 'ep' && level.name.startsWith('Ambush ' + (i + 1)) && pvp.coop.allenKlaar !== false, i, 60000);
  const zet = (p, x) => p.evaluate(x => { world = x; ph = 0; leibandOud = null; }, x);
  const zetAllen = async x => { for (const p of allen) await zet(p, x); };
  const ruim = () => H.page.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los) q.l().forEach(o => { o.hp = 0; o.fase = 'dood'; o.doodT0 = 1; }); });
  meld(await klaar(0) === null, 'Ambush 1 loopt bij iedereen');
  await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
  for (const p of allen) await p.evaluate(() => { godMode = true; });
  // het leiband: de host springt ver vooruit, de gasten staan bij de start
  await zetAllen(-400); await wacht(400);
  await H.page.evaluate(x => { world = x; }, -400 - MPCLEI - 300);
  await wacht(300);
  const lx = await H.page.evaluate(() => Math.round(world));
  meld(lx >= -400 - MPCLEI - 5 && lx <= -400 - MPCLEI + 100, 'het leiband: de host komt niet verder dan ' + MPCLEI + ' van de anderen (' + lx + ')');
  // de lijn: de host loopt alleen naar de hinderlaag
  await zet(H.page, -2600); await wacht(200);
  await H.page.evaluate(() => { leibandOud = null; world = -3500; });
  await wacht(400);
  const hx = await H.page.evaluate(() => Math.round(world));
  meld(hx >= -3000, 'de lijn houdt de host tegen (' + hx + ')');
  await wacht(1200);
  meld(await H.page.evaluate(() => hinder.stand[0] === 'wacht' && !hinder.regie), 'alleen aan de lijn: de hinderlaag wacht op het team');
  // het hele team erbij: de regie begint bij iedereen
  await zetAllen(-3050);
  meld(await elk(() => hinder && hinder.regie && hinder.regie.i === 0, null, 4000) === null, 'iedereen aan de lijn: de regie begint bij iedereen');
  meld(await elk(() => amirVast() && document.getElementById('hlbalken').classList.contains('on'), null, 2000) === null, 'balken in beeld en Amir staat vast');
  meld(await tot(G.page, () => hinderCamX() !== null && Math.abs(camEase - hinderCamX()) < 300, null, 4000), 'de camera van de gast gaat naar het shot (' + await G.page.evaluate(() => hinderCamX()) + ')');
  meld(await tot(H.page, () => bandieten.filter(b => mpcLeeft(b)).length >= 2, null, 4000), 'de bandieten van shot 1 komen binnen');
  meld(await tot(G.page, () => bandieten.length >= 2, null, 4000), 'en de gast ziet ze');
  meld(await elk(() => hinder.stand[0] === 'vecht' && !hinder.regie && !amirVast(), null, 9000) === null, 'na de regie: het gevecht, Amir kan weer');
  meld(await tot(H.page, () => level.spawns.filter(s => s.hl === 0).every(s => s.used), null, 4000), 'alle vijanden van de hinderlaag zijn er');
  await H.page.evaluate(x => { world = x; }, -3050 + MPCLEI + 300); await wacht(300);
  meld(await H.page.evaluate(x => Math.round(world) === x, -3050 + MPCLEI + 300), 'in het gevecht staat het leiband uit (' + await H.page.evaluate(() => Math.round(world)) + ')');
  await zetAllen(-6000); await wacht(300);
  meld(await H.page.evaluate(() => world >= hinderGrens(0) && hinderGrens(0) < -3000), 'in het gevecht schuift de lijn tot achter de verste vijand (' + await H.page.evaluate(() => Math.round(hinderGrens(0))) + ') en niet verder');
  await ruim();
  meld(await elk(() => hinder.stand[0] === 'vrij', null, 6000) === null, 'alle vijanden op: de lijn gaat open bij iedereen');
  await zetAllen(-3500); await wacht(300);
  meld(await H.page.evaluate(() => world < -3400), 'en het team kan verder');
  // de tweede hinderlaag: een dode teamgenoot houdt hem tegen
  await zetAllen(-5700);   // nog buiten MPC_HL.verzamel van de tweede lijn (-6500): anders begint de regie voor de gast dood is
  await G.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  await tot(G.page, () => dead, null, 3000);
  await zetAllen(-6450);   // ook de dode: zijn lijk ligt bij de lijn
  await wacht(1500);
  meld(await H.page.evaluate(() => hinder.stand[1] === 'wacht' && !hinder.regie), 'een teamgenoot dood: de hinderlaag wacht op de revive' + (process.env.HL_DBG ? ' ' + await H.page.evaluate(() => JSON.stringify([hinder.stand, !!hinder.regie, world, pvpAnderNu(1)]).slice(0, 300)) + ' gast dood ' + await G.page.evaluate(() => dead) : ''));
  await G.page.evaluate(() => { mpcOpstaan(world, 0); godMode = true; });
  await tot(G.page, () => !dead, null, 3000);
  meld(await tot(H.page, () => hinder.regie && hinder.regie.i === 1, null, 5000), 'weer levend: de regie begint');
  await tot(H.page, () => hinder.stand[1] === 'vecht', null, 10000);
  await tot(H.page, () => level.spawns.filter(s => s.hl === 1).every(s => s.used), null, 4000);
  await ruim();
  meld(await elk(() => hinder.stand[1] === 'vrij', null, 6000) === null, 'de tweede lijn gaat open');
  // elke hinderlaag van level 2 tot en met 6: geen vijand op je bij FIGHT!, en elke vijand te halen vanaf de lijn
  for (let lv = 1; lv <= 5; lv++) if (!process.env.HL_LV || process.env.HL_LV.split(',').includes(String(lv + 1))) await hlLevel(lv);
  // door naar level 7: de kelder
  await H.page.evaluate(() => { pvp.coop.ep.door = true; pvpZend({ t: 'epnaar', i: 6 }); mpCoopStart(6); });
  meld(await klaar(6) === null, 'Ambush 7 loopt bij iedereen');
  await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
  for (const p of allen) await p.evaluate(() => { godMode = true; });
  for (let i = 0; i < 3; i++){
    const x = await H.page.evaluate(i => level.hinderlagen[i].x - 50 + 0, i);
    await zetAllen(x + 50);
    await wacht(200); await zetAllen(x + 50);
    if (shots){                                       // --shots map: de regie in beeld, per shot
      fs.mkdirSync(shots, { recursive: true });
      await tot(H.page, i => hinder.regie && hinder.regie.i === i, i, 8000);
      for (let k = 0; k < 4; k++){ await wacht(k ? 1900 : 1700); await G.page.screenshot({ path: path.join(shots, 'hl7_' + (i + 1) + '_' + (k + 1) + '.png') }); }
    }
    const ok = await tot(H.page, i => hinder.stand[i] === 'vecht', i, 16000);
    if (i === 2) meld(await G.page.evaluate(() => kelderState.fase !== 'dicht'), 'het shot From the cellar laat het luik openvliegen, ook bij de gast');
    await tot(H.page, i => level.spawns.filter(s => s.hl === i).every(s => s.used), i, 6000);
    const hoeveel = await H.page.evaluate(i => level.spawns.filter(s => s.hl === i && s.used).length + ' van ' + level.spawns.filter(s => s.hl === i).length, i);
    meld(ok, 'hinderlaag ' + (i + 1) + ' van level 7: regie en gevecht (' + hoeveel + ' vijanden binnen)');
    await ruim();
    meld(await elk(i => hinder.stand[i] === 'vrij', i, 6000) === null, 'hinderlaag ' + (i + 1) + ' open');
  }
  const kx = await H.page.evaluate(() => level.kelder.x + 120);
  async function hlLevel(lv){
    await H.page.evaluate(lv => { pvp.coop.ep.door = true; pvpZend({ t: 'epnaar', i: lv }); mpCoopStart(lv); }, lv);
    if (await klaar(lv) !== null){ meld(false, 'Ambush ' + (lv + 1) + ' laadt niet'); return; }
    await tot(H.page, () => pvp.coop.allenKlaar, null, 20000);
    for (const p of allen) await p.evaluate(() => { godMode = true; });
    if (process.env.HL_DEUR) console.log(await H.page.evaluate(() => JSON.stringify(level.spawns.filter(s => s.deur).map(s => [s.hl, s.deur.gevel, s.deur.verdieping, Math.round((stadDeurMaat(s.deur, nowScale()) || {}).cx)])) + ' lijnen ' + (level.hinderlagen || []).map(h => h.x)));
    const n = await H.page.evaluate(() => level.hinderlagen.length);
    for (let i = 0; i < n; i++){
      const x = await H.page.evaluate(i => level.hinderlagen[i].x, i);
      await zetAllen(x + 50); await wacht(200); await zetAllen(x + 50);
      await tot(H.page, i => hinder.regie && hinder.regie.i === i, i, 8000);
      await tot(H.page, i => hinder.stand[i] === 'vecht', i, 16000);
      // het moment van FIGHT!: hoe dicht staat de dichtstbijzijnde vijand bij een speler
      const dichtT = await H.page.evaluate(() => { let m = 1e9, wie = ''; const xs = [world].concat(pvpAnderen().map(p => (pvpAnderNu(p) || {}).x).filter(v => v != null));
        for (const q of MPC_LIJSTEN) if (!q.los) for (const o of q.l()) if (mpcLeeft(o)) for (const px of xs) if (Math.abs(o.x - px) < m){ m = Math.abs(o.x - px); wie = q.k + '@' + Math.round(o.x) + (hinder.voor && hinder.voor.has(o) ? ' (al voor de regie)' : ''); } return Math.round(m) + ' ' + wie; });
      const dicht = parseFloat(dichtT);
      meld(dicht > 200, 'Ambush ' + (lv + 1) + ', hinderlaag ' + (i + 1) + ': bij FIGHT! staat geen vijand op je (dichtstbij ' + dichtT + ')');
      await tot(H.page, i => level.spawns.filter(s => s.hl === i).every(s => s.used), i, 8000);
      await wacht(6000);                                 // even laten lopen: wie niet komt, blijft staan
      const ver = await H.page.evaluate(i => { const g = hinderGrens(i), uit = [];
        for (const q of MPC_LIJSTEN) if (!q.los) for (const o of q.l()) if (mpcLeeft(o) && o.x < g - 150) uit.push(q.k + '@' + Math.round(o.x));
        return { g: Math.round(g), uit }; }, i);
      meld(!ver.uit.length, 'Ambush ' + (lv + 1) + ', hinderlaag ' + (i + 1) + ': elke vijand te halen vanaf de lijn (' + ver.g + ')' + (ver.uit.length ? ' buiten: ' + ver.uit.join(' ') : ''));
      await ruim();
      meld(await elk(i => hinder.stand[i] === 'vrij', i, 6000) === null, 'Ambush ' + (lv + 1) + ', hinderlaag ' + (i + 1) + ' open');
    }
  }
  await zet(H.page, kx); await wacht(1500);
  meld(await H.page.evaluate(() => pvp.coop.fase === 'ep'), 'de host alleen bij de kelder: het level is niet uit');
  await zetAllen(kx);
  meld(await elk(() => pvp.coop.fase === 'uit' && /Episode complete/.test(pvpEl('mpeind').textContent), null, 10000) === null, 'het hele team bij de kelder: Episode complete');
  for (const r of R){ if (r.fouten.size){ console.log(r.wie + ' fouten:'); for (const f of r.fouten) console.log('  ' + f); } }
}
const MPCLEI = 1600;   // MPC_LEIBAND.max
// de vaste proef: wat de spelers niet vanzelf doen, stap voor stap, met OK of FOUT per stap. R de ramen (host, gast,
// en met drie spelers gast2), L wat er in de lobby gebeurde
const meld = (ok, t) => { console.log((ok ? 'OK   ' : 'FOUT ') + t); if (!ok) process.exitCode = 1; return !!ok; };
// --vier: vier vensters. Ieder een eigen, geldige startplek, iedereen ziet de drie anderen op hun plek, en in The Raid de
// spionnen en de prijzen met vier spelers (RAID_JAS.vier), ook als er daarna een weggaat
async function vierProef(R, L){
  for (const [ok, t] of L) meld(ok === true, t + (ok === true ? '' : ' (' + ok + ')'));
  const [H] = R;
  for (const r of R) await r.page.evaluate(() => { godMode = true; });
  const st = await Promise.all(R.map(r => r.page.evaluate(() => ({ mij: pvp.mij, x: world, start: mpStarts()[pvp.mij] }))));
  meld(st.every((v, i) => v.mij === i && Number.isFinite(v.x) && Number.isFinite(v.start)) && new Set(st.map(v => v.start)).size === 4, 'vier geldige startplekken ' + JSON.stringify(st));
  for (const r of R) meld(await tot(r.page, () => pvpAnderen().length === 3 && pvpAnderen().every(p => pvp.anders[p].g && Math.abs(pvp.anders[p].g.x - mpStarts()[p]) < 400), null, 15000), r.wie + ' ziet de drie anderen op hun plek');
  if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of R) await r.page.screenshot({ path: path.join(shots, 'vier_' + r.wie + '.png') }); }
  meld(await tot(H.page, () => pvp.coop.ronde >= 1, null, 60000), 'ronde 1 loopt');
  if (await H.page.evaluate(() => !!(level.raid && level.raid.length))){
    meld(await tot(H.page, () => jasusis.filter(s => s.state === 'goed').length === 2, null, 15000), 'twee vermomde spionnen in plaats van een');
    for (const r of R){ const p = await r.page.evaluate(() => [1, 2, 3].map(patPrijs).join()); meld(p === '70,125,170', r.wie + ': de patrouilles kosten 70, 125, 170 (' + p + ')'); }
    const t = await H.page.evaluate(() => {
      const c = pvp.regels.coop, a = [c.spionnen, c.spionAantal], uit = [];
      for (const [s, n] of [[0, 1], [1, 1], [2, 2], [3, 3]]){ c.spionnen = s; c.spionAantal = n; uit.push(jasRaidStand() + 'x' + jasRaidAantal()); }
      [c.spionnen, c.spionAantal] = a; return uit.join();
    });
    meld(t === '0x2,2x2,3x3,3x3', 'vaker en een meer, nooit boven 3, Off blijft Off (' + t + ')');
    await H.page.evaluate(() => { pvp.coop.jasRonde = 2; pvp.coop.jasKlok = 0.1; });
    meld(await tot(H.page, () => jasusis.filter(s => s.state !== 'goed').length === 2, null, 8000), 'ze slaan met zijn tweeen tegelijk toe');
    for (const r of R.slice(1)) meld(await tot(r.page, () => jasusis.filter(s => s.state !== 'goed').length === 2, null, 8000), r.wie + ' ziet ze allebei');
  }
  if (await H.page.evaluate(() => pvp.regels.kaart === 'heist')){
    // The Heist: ronde 1 komt uit de set voor vier, en dan het zwaarste konvooi met twee karren (v10a) tot en met het alarm
    const id = await H.page.evaluate(() => pvp.coop.heist && pvp.coop.heist.id);
    meld(/^v1/.test(id || ''), 'ronde 1 komt uit de set voor vier (' + id + ')');
    await H.page.evaluate(() => { heistTrek = () => heistPuzzel('v10a'); for (const q of MPC_LIJSTEN) mpcZet(q, []); kv = null; pvp.coop.fase = 'wacht'; pvp.coop.klok = 0.2; });
    for (const r of R) meld(await tot(r.page, () => kv && kv.twee && level.spawns.length === heistLeden(heistPuzzel('v10a')).length, null, 15000), r.wie + ': twee karren met alle leden');
    for (const [i, r] of R.entries()) await r.page.evaluate(x => { world = x; ph = 771; }, [-1100, -2900, -1000, -3000][i]);
    meld(await tot(H.page, () => kv.fase === 'rij', null, 15000), 'alle vier op een dak: de stoet vertrekt');
    meld(await tot(H.page, () => kv.fase === 'staat', null, 45000), 'de stoet staat stil');
    const n = await H.page.evaluate(() => kv.leden.length), tel = n => [bandieten, hyenas, kruisbogen, schildmannen, zweepmannen, kooimannen, reinieren].flat().filter(m => m.kvLid).length === n;
    for (const r of R.slice(1)) meld(await tot(r.page, tel, n, 10000) && await tot(r.page, () => kv.fase === 'staat', null, 5000), r.wie + ' ziet alle ' + n + ' leden stilstaan');
    if (shots) for (const r of R) await r.page.screenshot({ path: path.join(shots, 'heist_' + r.wie + '.png') });
    await H.page.evaluate(() => kvAlarm());
    for (const r of R) meld(await tot(r.page, () => kv.alarm && kv.dissel.t >= 0 && kv.twee.dissel.t >= 0, null, 8000), r.wie + ': alarm, beide dissels vallen');
  }
  await wacht(5000);
  await H.page.evaluate(() => pvpGastWeg(3));
  meld(await tot(R[1].page, () => pvp.spelers.length === 3, null, 8000), 'de vierde gaat weg: de rest speelt door');
  meld(await R[1].page.evaluate(() => jasRaidStand() === 1 && jasRaidAantal() === 1 && patPrijs(1) === 30), 'met drie spelers weer de gewone spionnen en prijzen');
  // fouten in de code en ontbrekende bestanden tellen; een 504 of een volle browser (vier vensters op een machine) alleen melden
  for (const r of R){
    const l = [...r.fouten], erg = l.filter(f => /^(fout:|404 )/.test(f));
    meld(!erg.length, r.wie + ': geen fout in de code en geen 404' + (erg.length ? ' (' + erg.slice(0, 6).join(' | ') + ')' : ''));
    if (l.length > erg.length) console.log('     ' + r.wie + ', van de machine: ' + l.filter(f => !erg.includes(f)).length + ' meldingen');
  }
}
async function proef(R, L){
  const [H, G, G2] = R, drie = !!G2, allen = R.map(r => r.page);
  const elk = async (f, arg, max) => { for (const r of R) if (!await tot(r.page, f, arg, max)) return r.wie; return null; };
  if (L) for (const [ok, t] of L) meld(ok, t);
  const zet = p => p.evaluate(() => { godMode = true; });
  for (const p of allen) await p.evaluate(() => { MPC_LEIBAND.max = 1e9; });   // deze proef zet spelers ver uit elkaar neer: het leiband uit (--hl test het)
  meld(await tot(H.page, () => pvp.coop && pvp.coop.ronde >= 1 && tonnen.some(t => !t.weg), null, 60000), 'ronde 1 loopt en er staat een ton (host)');
  for (const p of allen) await zet(p);
  if (drie){
    const st = await Promise.all(R.map(r => r.page.evaluate(() => ({ mij: pvp.mij, x: Math.round(world), anders: pvpAnderen(), broek: pvp.broek.filter(Boolean) }))));
    meld(st.every((v, i) => v.mij === i), 'ieder zijn eigen slot (' + st.map(v => v.mij).join(', ') + ')');
    meld(new Set(st.map(v => v.x)).size === 3, 'drie startplekken (' + st.map(v => v.x).join(', ') + ')');
    meld(st.every(v => v.anders.length === 2), 'iedereen ziet de twee anderen (' + st.map(v => v.anders.join('+')).join(', ') + ')');
    meld(st.every(v => v.broek.join() === st[0].broek.join()) && new Set(st[0].broek).size === 3, 'drie verschillende broeken, bij iedereen dezelfde (' + st[0].broek.join(', ') + ')');
    const ziet = await G2.page.evaluate(() => { const g = pvp.anders[1].g; return g && Math.abs(g.x - mpStarts()[1]) < 400; });
    meld(ziet, 'de tweede gast ziet de eerste gast op zijn plek (doorgestuurd door de host)');
  }
  meld(await tot(G.page, () => tonnen.some(t => !t.weg && t.mpId != null)), 'de ton staat ook bij de gast');
  if (drie) meld(await tot(G2.page, () => tonnen.some(t => !t.weg && t.mpId != null)), 'en bij de tweede gast');
  const voor = await G.page.evaluate(() => ({ g: pvp.coop.goud, k: hppotionCarry, id: tonnen.find(t => !t.weg).mpId }));
  const voor2 = drie ? await G2.page.evaluate(() => ({ g: pvp.coop.goud, k: hppotionCarry })) : null;
  for (let i = 0; i < 3; i++){ await G.page.evaluate(id => tonRaak(tonnen.find(t => t.mpId === id), 1, true), voor.id); await wacht(400); }
  meld(await tot(H.page, id => tonnen.find(t => t.mpId === id).weg, voor.id, 5000), 'drie treffers van de gast breken de ton bij de host');
  meld(await elk(id => tonnen.find(t => t.mpId === id).weg, voor.id, 5000) === null, 'en bij de gasten');
  meld(await tot(G.page, v => pvp.coop.goud > v.g || hppotionCarry > v.k, voor, 5000), 'de gast krijgt wat erin zat (goud of een kalebas)');
  if (drie) meld(await G2.page.evaluate(v => pvp.coop.goud === v.g && hppotionCarry === v.k, voor2), 'de tweede gast niet (de buit is voor wie brak)');
  if (await H.page.evaluate(() => typeof raidHuis === 'function' && !!raidHuis())){
    // The Raid: de host breekt de poort en slaat twee keer op de deur van het huis van het dorpshoofd ('rpoort' met k huis)
    await H.page.evaluate(() => {
      const w = raidWal(), h = raidHuis();
      while (w.hp > 0){ w.inv = 0; raidPoortRaak(false, w); }
      for (let i = 0; i < 2; i++){ h.inv = 0; raidPoortRaak(false, h); }
    });
    meld(await elk(() => raidWal().hp === 0 && raidHuis().hp === RAID.huis.levens - 2, null, 5000) === null, 'The Raid: de poort kapot en twee klappen op de deur, bij iedereen');
    // weer heel bij de host, zonder bericht: de stand in 'cs' (raidNetUit) brengt de gasten mee
    await H.page.evaluate(() => { raidPoortZet(RAID.poort.levens); raidPoortZet(RAID.huis.levens, raidHuis()); });
    meld(await elk(() => raidWal().hp === RAID.poort.levens && raidHuis().hp === RAID.huis.levens, null, 8000) === null, 'en weer heel via de stand van de host (cs)');
  }
  meld(await tot(G.page, () => MPC_LIJSTEN.some(q => !q.los && q.l().some(o => o.mpId != null && mpcLeeft(o) && !(q.k === 'jasusis' && o.state === 'goed'))), null, 40000), 'er is een vijand bij de gast');
  const kills = await H.page.evaluate(() => pvp.coop.kills);
  const geraakt = new Set();
  for (let i = 0; i < 24; i++){                     // een taaie vijand (het duel, de elite-garde) vraagt meer treffers
    geraakt.add(await G.page.evaluate(() => {
      // een vermomde spion (The Raid) is niet te raken: een andere vijand
      const raakbaar = (q, o) => o.mpId != null && mpcLeeft(o) && !(q.k === 'jasusis' && o.state === 'goed');
      const q = MPC_LIJSTEN.find(q => !q.los && q.l().some(o => raakbaar(q, o)));
      if (!q) return '-';
      const o = q.l().find(o => raakbaar(q, o));
      if (q.k === 'snakes' || q.k === 'scorps') enemyTakeHit(o);
      else if (q.k === 'bandieten') hitBandiet(o); else if (q.k === 'hyenas') hitHyena(o); else if (q.k === 'kooimannen') hitKooiman(o);
      else if (q.k === 'zweepmannen') hitZweepman(o); else if (q.k === 'kruisbogen') hitKruisboog(o, 'steek');
      else if (q.k === 'jasusis') hitJasusi(o); else if (q.k === 'schildmannen') hitSchildman(o, 'steek'); else if (q.k === 'fosforSlangen') fosforRaak(o);
      else enemyTakeHit(o);
      return q.k + ' ' + o.mpId;
    }));
    await wacht(600);
    if (await H.page.evaluate(k => pvp.coop.kills > k, kills)) break;
  }
  meld(await H.page.evaluate(k => pvp.coop.kills > k, kills), 'treffers van de gast doden een vijand bij de host (kills ' + kills + ' -> ' + await H.page.evaluate(() => pvp.coop.kills) + ', geraakt: ' + [...geraakt].join(', ') + ')');
  meld(await elk(k => pvp.coop.kills > k, kills, 3000) === null, 'en de gasten zien de score mee');
  if (drie){
    // een vijand vlak bij de tweede gast gaat achter hem aan, en een slag van die vijand komt bij hem aan (au2), niet bij de eerste
    const doel = await H.page.evaluate(() => {
      const g = pvpAnderNu(2), b = mpcMaak({ k: 'bandiet', hard: false }, g.x - 120, 1, terrainH(g.x - 120));
      b.mpSoort = 'bandiet'; const d = mpcDoel(b); b.hp = 0; bandieten.splice(bandieten.indexOf(b), 1); return d;
    });
    meld(doel === 2, 'een vijand bij de tweede gast kiest hem als doel (' + doel + ')');
    await G2.page.evaluate(() => { godMode = false; invuln = 0; lives = 3; drawLives(); });
    await G.page.evaluate(() => { lives = 3; });
    await H.page.evaluate(() => { mpcWisselIn(2); try { hurtPlayer(true); } finally { mpcWisselUit(); } });
    meld(await tot(G2.page, () => lives === 2, null, 3000), 'een slag van een vijand die achter de tweede gast aan zit raakt hem (au2)');
    meld(await G.page.evaluate(() => lives === 3), 'en niet de eerste gast');
    await G2.page.evaluate(() => { godMode = true; lives = 3; drawLives(); });
  }
  // de losse speren van een ander (pvpLosZend, pvpLosTeken): een speer die de gast liet liggen zien de anderen ook, en weer weg als hij weg is
  const lsX = await G.page.evaluate(() => { const x = Math.round(world) - 200; losseSperen.push({ x, h: terrainH(x), zij: 1, soort: 'eigen', blauw: false, wiebel: 0 }); return x; });
  meld(await tot(H.page, v => ((pvp.anders[1] || {}).ls || []).some(q => q[0] === v), lsX, 3000), 'de host ziet de losse speer van de gast');
  if (drie) meld(await tot(G2.page, v => ((pvp.anders[1] || {}).ls || []).some(q => q[0] === v), lsX, 3000), 'en de tweede gast (doorgestuurd door de host)');
  await G.page.evaluate(x => { const i = losseSperen.findIndex(s => s.x === x); if (i >= 0) losseSperen.splice(i, 1); }, lsX);
  meld(await elk(v => pvp.mij === 1 || !((pvp.anders[1] || {}).ls || []).some(q => q[0] === v), lsX, 3000) === null, 'opgeraapt: bij iedereen weer weg');
  // de versie van de map (MPC_VERSIE): iedereen dezelfde, met de fakkels aan de muren, en om de drie rondes een andere
  const versie = () => Promise.all(R.map(r => r.page.evaluate(() => mpcVersieNu + ':' + (level.fakkels || []).length)));
  const v0 = await versie();
  // The Raid houdt de fakkels van het level in elke versie (fakkelsLevel): daar mag de avond fakkels hebben
  const vastFak = await H.page.evaluate(() => !!mpcKaart().fakkelsLevel);
  meld(new Set(v0).size === 1 && (vastFak ? /^avond:[1-9]\d*$/ : /^(dag:0|avond:0|maan:0|(nacht|donker):[1-9]\d*)$/).test(v0[0]), 'iedereen dezelfde versie van de map (' + v0.join(' ') + ')');
  await H.page.evaluate(() => { const C = pvp.coop; for (const q of MPC_LIJSTEN) mpcZet(q, []); C.rij = []; C.ronde = 3; C.fase = 'wacht'; C.klok = 0; });
  // een map met een vaste versie (Ishmul speelt altijd overdag) wisselt niet: dan blijft het bij iedereen die versie
  const vast = await H.page.evaluate(() => (mpcKaart().versies || []).length === 1);
  if (vast){ await H.page.waitForTimeout(4000); meld((await versie()).every(v => v.split(':')[0] === v0[0].split(':')[0]), 'ronde 4: de map heeft een vaste versie en blijft hem houden'); }
  else meld(await elk(v => mpcVersieNu !== v, v0[0].split(':')[0], 4000) === null, 'ronde 4: een andere versie van de map, bij iedereen');
  const v1 = await versie();
  meld(new Set(v1).size === 1, 'en weer bij iedereen dezelfde (' + v1.join(' ') + ')');
  // de wacht op de galerij slaapt niet elke nacht (WACHT.galerij.slaapZak): de knikker van de host geldt bij iedereen
  const ws = await Promise.all(R.map(r => r.page.evaluate(() => mpcWachtWakker)));
  meld(new Set(ws).size === 1, 'de wacht op de galerij: bij iedereen dezelfde nacht (' + ws.map(w => w ? 'wakker' : 'slaapt').join(' ') + ')');
  if (await H.page.evaluate(() => WACHT.galerij.slaap.includes(mpcVersieNu))){   // en een nacht waarin hij wakker blijft, ook bij de gasten
    await H.page.evaluate(() => { wachtSlaapZak = [false]; mpcVersieWissel(mpcVersieNu); });
    meld(await elk(() => mpcWachtWakker, null, 3000) === null, 'een wakkere nacht: de wacht op de galerij slaapt bij niemand');
  }
  // de winkel (stuk 3): de ronde is op na winkelNa rondes, iedereen naar de winkelkamer, kopen, Ready en terug
  const goudVoor = await Promise.all(R.map(r => r.page.evaluate(() => pvp.coop.goud)));
  await H.page.evaluate(() => { const C = pvp.coop; C.rij = []; C.fase = 'golf'; C.ronde = pvp.regels.coop.winkelNa; C.jasKlok = 0; for (const q of MPC_LIJSTEN) mpcZet(q, []); });   // jasKlok: op The Raid houdt een spion die nog toeslaat de ronde open
  // Ishmul heeft geen fade maar de Water Court (WC): wacht tot hij open is en zet iedereen in de winkel van Duka, alsof hij erheen liep
  const wcMap = await H.page.evaluate(() => wcKaart()), rmMap = await H.page.evaluate(() => rmKaart());
  if (rmMap){                                         // The Raid: de markt in het dorp (RM); iedereen in de winkel van Duka, alsof hij door de deur van zijn hut ging
    meld(await elk(() => !!(pvp.coop.rm && pvp.coop.inWinkel), null, 12000) === null, 'The Raid: de markt gaat open in plaats van de fade');
    for (const r of R) await r.page.evaluate(() => { stadTrapFade = null; dead = false; world = MPC_WINKEL_KAMER.plek[pvp.mij]; ph = binnenVloer(world, 0); onGround = true; jump = null; });
  }
  if (wcMap){
    meld(await elk(() => !!(pvp.coop.wc && pvp.coop.inWinkel), null, 12000) === null, 'Ishmul: de Water Court gaat open in plaats van de fade');
    for (const r of R) await r.page.evaluate(() => { stadTrapFade = null; dead = false; world = MPC_WINKEL_KAMER.plek[pvp.mij]; ph = binnenVloer(world, 0); onGround = true; jump = null; });
  }
  meld(await elk(() => pvp.coop.inWinkel && !stadTrapFade && !!binnenBij(world), null, 12000) === null, 'na winkelNa rondes: iedereen in de winkelkamer');
  if (drie) meld(new Set(await Promise.all(R.map(r => r.page.evaluate(() => Math.round(world))))).size === 3, 'ieder op zijn eigen plek in de kamer');
  const goudNa = await Promise.all(R.map(r => r.page.evaluate(() => pvp.coop.goud)));
  meld(goudNa.every((g, i) => g >= goudVoor[i] + 5), 'iedereen krijgt het goud van de overleefde ronde (' + goudVoor.join('/') + ' -> ' + goudNa.join('/') + ')');
  const scherm = await G.page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 40; onGround = true; jump = null; binnenE();
    // de winkel als kamer (WKK): de borden met hun uitstalplekken in plaats van een paneel met tabs; alles wat bij zijn
    // wapen hoort (de spullen van Kivuli staan alleen bij hem), Give gold een keer per teamgenoot
    const L = WKK.cats.flatMap(c => wkkLijst(c.k)), geef = L.filter(e => e.q.k === 'geef').length;
    return winkelUIAan && winkelUIEl.classList.contains('coop') && wkkAan() && L.length > 5 && geef === pvp.spelers.length - 1
      && L.every(e => mpcWinkelVoorMij(e.q) && !e.q.kivuli); });
  meld(scherm, 'E bij de toonbank: de winkelkamer met de prijslijst van Co-op (Give 5 gold per teamgenoot)');
  if (shots){ fs.mkdirSync(shots, { recursive: true }); await G.page.screenshot({ path: path.join(shots, 'winkel_scherm.png') }); await H.page.screenshot({ path: path.join(shots, 'winkel_kamer_host.png') }); }
  const hGoud = await H.page.evaluate(() => pvp.coop.goud), g2Goud = drie ? await G2.page.evaluate(() => pvp.coop.goud) : 0;
  const koop = await G.page.evaluate(() => {
    pvp.coop.goud = 300; const klik = k => { const [kk, aan] = k.split('_'); mpcWinkelKoop(MPC_WINKEL.find(q => q.k === kk), aan != null ? +aan : undefined); };   // kopen zoals Buy in de kamer
    const voorFc = fcModus(); klik('fc'); const fcGratis = pvp.coop.goud === 300;   // Full Circle is de basis: niets te kopen
    klik('rond'); klik('kracht'); klik('opp'); klik('slot'); klik('leven'); klik('geef_0');
    if (pvp.spelers.includes(2) && pvp.mij !== 2) klik('geef_2');
    return { voorFc, fcGratis, opp: !!pvp.coop.koop.opp, fc: fcModus(), rug: RUG_MAX, levens: pvp.levens, lives, goud: pvp.coop.goud };
  });
  meld(koop.voorFc === 'basis' && koop.fcGratis, 'Full Circle zit in de basis van de speer (' + koop.voorFc + ')');
  meld(koop.fc === 'kracht_rond' && koop.opp, 'Full Circle met alle drie de upgrades (' + koop.fc + ', opportunist ' + koop.opp + ')');
  meld(koop.rug === 2 && koop.levens === 4, 'het extra speerslot en een extra leven (rug ' + koop.rug + ', levens ' + koop.levens + ')');
  meld(koop.goud >= 0 && koop.goud < 300 - 5 * (drie ? 2 : 1), 'er is betaald (over: ' + koop.goud + ' van 300)');   // de prijzen zelf staan in MPC_WINKEL en veranderen
  // de Gris-gris bij de host (een eigen beurs, zodat de prijzen hierboven blijven kloppen): drie trappen, dan uitverkocht,
  // en een klap die het amulet vangt kost geen leven, een die het mist wel (GRISGRIS)
  const amu = await H.page.evaluate(() => {
    const goud = pvp.coop.goud; pvp.coop.goud = 400;
    const q = MPC_WINKEL.find(q => q.k === 'amulet');
    for (let i = 0; i < 3; i++) mpcWinkelKoop(q);
    const over3 = pvp.coop.goud; mpcWinkelKoop(q);   // een vierde keer: uitverkocht, niets betaald
    const uit = { trap: pvp.coop.koop.amulet, kans: grisGrisKans(), over: pvp.coop.goud, uitverkocht: pvp.coop.goud === over3 && over3 < 400 };
    const rnd = Math.random, voor = lives, r = running, god = godMode; godMode = false;
    running = true; invuln = 0; Math.random = () => 0; hurtPlayer(true); uit.gevangen = lives === voor && invuln > 0;
    invuln = 0; Math.random = () => 0.99; hurtPlayer(true); uit.geraakt = lives === voor - 1;
    Math.random = rnd; lives = voor; invuln = 0; hurt = 0; dead = false; running = r; godMode = god; drawLives();
    pvp.coop.goud = goud; pvp.banner = ''; return uit;
  });
  meld(amu.trap === 3 && Math.abs(amu.kans - 0.3) < 1e-9 && amu.uitverkocht,
       'Gris-gris: drie trappen, 30%, dan uitverkocht (' + JSON.stringify(amu) + ')');
  meld(amu.gevangen && amu.geraakt, 'Gris-gris: gevangen kost geen leven, gemist wel');
  meld(await tot(H.page, v => pvp.coop.goud === v + 5, hGoud, 3000), 'Give 5 gold aan de host komt bij de host aan');
  if (drie) meld(await tot(G2.page, v => pvp.coop.goud === v + 5, g2Goud, 3000), 'en Give 5 gold aan de tweede gast bij hem (via de host)');
  await G.page.evaluate(() => mpcKlaarDruk(true));
  meld(await G.page.evaluate(() => pvp.coop.mijnKlaar), 'Ready bij de gast (het scherm blijft open: Not ready kan nog)');
  meld(await tot(H.page, () => pvp.coop.wkKlaar[1] && pvp.coop.inWinkel, null, 3000), 'de host hoort het, en wacht nog');
  if (drie && !wcMap && !rmMap) meld(await tot(G2.page, () => pvp.coop.wkKlaar[1] && /1 of 2 teammates ready/.test(pvpEl('pvpbanner').textContent), null, 3000), 'de tweede gast ziet het ook (1 of 2 teammates ready)');
  await H.page.evaluate(() => mpcKlaarDruk(true));
  if (drie){
    await wacht(800);
    meld(await H.page.evaluate(() => pvp.coop.inWinkel), 'de host en een gast Ready: nog in de winkel, de tweede gast is er nog niet');
    await G2.page.evaluate(() => mpcKlaarDruk(true));
  }
  if (wcMap){                                        // de Water Court: iedereen Ready, dan loopt iedereen terug naar Ishmul
    meld(await elk(() => !!(pvp.coop.wc && pvp.coop.wc.fase === 'terug'), null, 4000) === null, 'Ishmul: iedereen Ready, terug naar Ishmul');
    for (const r of R) await r.page.evaluate(() => { world = mpStarts()[pvpStartSlot()]; ph = terrainH(world); onGround = true; jump = null; });
  }
  meld(await tot(H.page, () => !pvp.coop.inWinkel && !stadTrapFade && !binnenBij(world) && pvp.coop.fase === 'wacht' && wapenrekken[0].n === pvp.regels.coop.rek, null, 12000), 'iedereen Ready: de host weer op straat, het rek vol, de pauze loopt');   // 3 s aftellen en de fade
  if (rmMap) meld(await H.page.evaluate(() => pvp.coop.klok > RM.aftel - 3 && pvp.coop.klok <= RM.aftel + (pvp.coop.kivPauze ? KIV.tempel.pauzeExtra : 0)), 'The Raid: de volgende ronde over ' + await H.page.evaluate(() => RM.aftel) + ' s (' + await H.page.evaluate(() => pvp.coop.klok.toFixed(1)) + ')');
  meld(await elk(() => !pvp.coop.inWinkel && !stadTrapFade && !binnenBij(world), null, 6000) === null, 'en de gasten ook');
  // Full Circle rondom: een verblinde bandiet voor de host en een achter hem; de draaislag raakt ze allebei
  const rond = await H.page.evaluate(async () => {
    godMode = true; pvp.coop.koop.fc = true; pvp.coop.koop.rond = true; facing = -1;
    const voor = mpcMaak({ k: 'bandiet', hard: false }, world - 150, 1, terrainH(world - 150));
    const achter = mpcMaak({ k: 'bandiet', hard: false }, world + 150, -1, terrainH(world + 150));
    voor.verblind = 5; achter.verblind = 0;
    const hp0 = [voor.hp, achter.hp];
    atkCooldown = 0; startAttack();
    const soort = fcSoort;
    await new Promise(ok => setTimeout(ok, 1200));
    voor.hp = 0; achter.hp = 0; bandieten.length = 0;
    return { soort, voor: [hp0[0], voor.hp], achter: [hp0[1], achter.hp] };
  });
  meld(rond.soort === 'rond' && rond.voor[1] < rond.voor[0] && rond.achter[1] < rond.achter[0],
       'Full Circle rondom raakt voor en achter (' + JSON.stringify(rond) + ')');
  if (drie){
    // de revive per dode: twee gasten dood, twee revive-tonnen, de camera bij de levende host, geen game over
    await H.page.evaluate(() => { MPC.reviveNa = 1.5; for (const q of MPC_LIJSTEN) mpcZet(q, []); pvp.coop.rij = []; });
    for (const r of [G, G2]) await r.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
    meld(await tot(G.page, () => dead, null, 3000) && await tot(G2.page, () => dead, null, 3000), 'twee gasten dood');
    meld(await tot(H.page, () => Object.keys(pvp.coop.reviveTon).sort().join() === '1,2' && tonnen.filter(t => t.revive && !t.weg).length === 2, null, 6000),
         'twee revive-tonnen, een per dode');
    meld(await H.page.evaluate(() => pvp.coop.fase !== 'uit' && !dead), 'geen game over zolang de host leeft');
    const cam = await G2.page.evaluate(() => { const c = mpCoopCam(); return c != null && Math.abs(c - pvp.anders[0].g.x) < 1; });
    meld(cam, 'de camera van een dode volgt de dichtstbijzijnde levende speler');
    meld(await tot(G2.page, () => pvpEl('pvpbanner').textContent === 'Waiting for revive', null, 2000), 'bovenin: Waiting for revive');
    // de host breekt de ton van de tweede gast en pakt het symbool: alleen die staat op
    const t2 = await H.page.evaluate(() => pvp.coop.reviveTon[2].mpId);
    for (let i = 0; i < 3; i++){ await H.page.evaluate(id => tonRaak(tonnen.find(t => t.mpId === id), 1, true), t2); await wacht(250); }
    meld(await tot(H.page, () => pvp.coop.symbolen.some(S => S.voor === 2), null, 3000), 'de revive-ton van de tweede gast laat zijn symbool vallen');
    meld(await tot(G.page, () => pvp.coop.symbolen.some(S => S.voor === 2), null, 3000), 'de eerste gast ziet het symbool ook');
    await H.page.evaluate(() => { const S = pvp.coop.symbolen.find(S => S.voor === 2); world = S.x; ph = S.h; });
    meld(await tot(G2.page, () => !dead && lives === 1, null, 4000), 'de host pakt het: de tweede gast staat op met 1 leven');
    meld(await G.page.evaluate(() => dead), 'de eerste gast ligt nog');
    meld(await tot(H.page, () => !pvp.coop.reviveTon[2] && !!pvp.coop.reviveTon[1], null, 3000), 'zijn ton staat er nog, die van de tweede gast niet meer');
    await G2.page.evaluate(() => { godMode = true; });
  }
  // iedereen dood: game over en het eindscherm
  for (const r of R) await r.page.evaluate(() => { if (dead) return; godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
  meld(await tot(H.page, () => pvp.coop.fase === 'uit' && pvpEl('mpeind').classList.contains('on'), null, 5000), 'iedereen dood: game over, het eindscherm bij de host (' + JSON.stringify(await H.page.evaluate(() => ({ fase: pvp.coop.fase, eindOm: pvp.coop.eindOm, t: +pvp.coop.t.toFixed(1), dood: pvp.spelers.map(mpcDood), komt: mpcReviveKomt(), zelf: reviveZelfKan(), rz: pvpAnderen().map(p => pvpAnderNu(p) && pvpAnderNu(p).rz), h: { running, invuln: +invuln.toFixed(2), dead, godMode, hv: hinderVast(), woede: woedeAan(), exeVries: !!exeVries, bru: !!bruVries, snk: !!sneakRegie, pantser: comboPantser(), lives, grisgris: !!(pvp.coop.koop && pvp.coop.koop.amulet), stok: stokAan() } }))) + ')');
  meld(await elk(() => pvp.coop.fase === 'uit' && pvpEl('mpeind').classList.contains('on'), null, 5000) === null, 'en bij de gasten');
  console.log('     ' + await G.page.evaluate(() => pvpEl('mpeind').innerText.replace(/\n+/g, ' | ')));
  for (const r of R.slice(0, -1)) await r.page.evaluate(() => opnieuw());
  await wacht(800);
  meld(await H.page.evaluate(() => pvp.coop.fase === 'uit'), 'R bij ' + (R.length - 1) + ' van de ' + R.length + ': nog geen nieuw potje');
  await R[R.length - 1].page.evaluate(() => opnieuw());
  meld(await elk(() => pvp.coop && pvp.coop.fase !== 'uit' && !dead && !pvpEl('mpeind').classList.contains('on'), null, 8000) === null, 'R bij iedereen: een nieuw potje, bij iedereen');
  await H.page.evaluate(() => toMenu());             // midden in Co-op stopt alleen de host (of de designer) het voor iedereen (mpGastUit)
  meld(await elk(() => pvp && pvp.fase === 'lobby' && !pvp.coop && pvpEl('menuPvp').classList.contains('lobby'), null, 5000) === null,
       'Escape bij de host: iedereen in de lobby, de verbinding open');
  if (drie){
    await G2.page.evaluate(() => pvpEl('mpleave').click());
    meld(await tot(H.page, () => pvp && pvp.spelers.join() === '0,1' && pvp.fase === 'lobby', null, 4000), 'de tweede gast verlaat de lobby: de host houdt de eerste gast');
    meld(await tot(G.page, () => pvp && pvp.spelers.join() === '0,1' && pvp.fase === 'lobby', null, 4000), 'en de eerste gast weet het');
  }
  for (const r of R){ if (r.fouten.size){ console.log(r.wie + ' fouten:'); for (const f of r.fouten) console.log('  ' + f); } }
}

// elke soort, makkelijk en moeilijk, bij de host neergezet; de gast tekent ze en raakt ze. Meldt de fouten van allebei
// node tools/mptest.js --jasusi --spelers 2 --soorten jasusi --kaart dye (of ishmul, toren) [--shots map]
async function jasusiProef(H, G){
  let mis = 0; const meld = (ok, t) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t); }, map = opt('--shots', null);
  if (map) fs.mkdirSync(map, { recursive: true });
  await tot(H.page, () => pvp.coop && pvp.coop.ronde >= 1 && jasBank.friemel, null, 60000);
  for (const r of [H, G]) await r.page.evaluate(() => { godMode = true; });
  // de rondes: hooguit een (later twee) per ronde, niet in ronde 1 naast een ander, en niet op The Raid
  const t = await H.page.evaluate(() => {
    const V = pvp.regels.coop.vij, oud = { ...V }, C = pvp.coop, z = C.zakken; C.zakken = {}; for (const q of MP_SOORTEN) V[q.k] = q.uit ? 'uit' : q.var ? 'beide' : 'aan';
    const R = Array.from({ length: 13 }, () => [0, 0, 0]);          // 200 potjes van 12 rondes, elk met verse zakken
    for (let i = 0; i < 200; i++){ C.zakken = {}; for (let n = 1; n <= 12; n++){ const r = mpcRonde(n), x = r.filter(q => q.k === 'jasusi').length; R[n][0] += x / 200; R[n][1] = Math.max(R[n][1], x); R[n][2] += r.length / 200; } }
    const tel = n => R[n].map(v => +v.toFixed(2)), uit = { r1: tel(1), r4: tel(4), r7: tel(7), r10: tel(10), raid: 'jasusi' in mpcTrekKansen(V, 'raid') }; Object.assign(V, oud); C.zakken = z; return uit; });
  console.log('per ronde [gemiddeld, meest, vijanden]: ' + JSON.stringify(t));
  meld(t.r1[1] === 0 && t.r4[1] === 1 && t.r10[1] <= 2 && t.r10[0] > 0.3 && !t.raid, 'in de rondes: niet in ronde 1, hooguit een en vanaf ronde 6 twee, en niet op The Raid');
  // elke tonplek: duikt hij op de vloer van die ton op?
  const p = await H.page.evaluate(() => mpcTonPlekken().map(d => { tonnen.length = 0; const t = tonMaak(d); tonnen.push(t); let goed = 0, A = CHAR_H * nowScale(), ver = 0;
    for (let i = 0; i < 20; i++){ const q = jasCoopPlek(); if (q && jasTonGoed({ base: q.base }, t) && spawnOK(q.x, q.base)){ goed++; ver = Math.max(ver, Math.abs(q.x - t.x) / A); } } tonnen.length = 0; return [d.x != null ? d.x : 'kraam ' + d.kraam, d.dak || 0, goed, +ver.toFixed(1)]; }));
  console.log(p.map(q => q.join(' ')).join(' | ')); meld(p.filter(q => q[2] >= 18).length >= p.length * 0.8, 'bij ' + p.filter(q => q[2] >= 18).length + ' van de ' + p.length + ' tonplekken duikt hij op de vloer van de ton op');
  // een echte sloop, gezien door de gast; de spelers staan ver weg
  await H.page.evaluate(() => { window.__zet = mpcSpawn; mpcSpawn = () => {}; window.__leeg = setInterval(() => { pvp.coop.rij = []; for (const q of MPC_LIJSTEN) if (!q.los && q.k !== 'jasusis') q.l().length = 0; }, 50); jasusis.length = 0;
    const P = mpcTonPlekken().filter(d => !d.dak); let d = P[0]; for (const q of P) if (Math.min(...jasCoopSpelers().map(s => Math.abs(s.x - q.x))) > Math.min(...jasCoopSpelers().map(s => Math.abs(s.x - d.x)))) d = q;
    window.__t = mpcTonZet({ id: ++pvp.coop.tonId, ...d }); __zet({ k: 'jasusi', hard: false }); window.__s = jasusis.find(s => s.duikt); });
  for (const r of [H, G]) await r.page.evaluate(() => { window.__reeks = []; setInterval(() => { const q = jasusis.find(s => s.duikt), t = q ? q.state + ':' + q.set : 'geen'; if (__reeks[__reeks.length - 1] !== t) __reeks.push(t); }, 30); });
  await tot(G.page, () => jasusis.some(s => s.duikt && s.state === 'sabo' && s.set === 'friemel'), null, 25000).catch(() => {});
  const [hr, gr] = await Promise.all([H, G].map(r => r.page.evaluate(() => __reeks.join(' ')))); console.log('host: ' + hr + '\ngast: ' + gr);
  meld(/sabo:friemel/.test(gr), 'de gast ziet hem aan de ton friemelen');
  if (map) for (const r of [H, G]) await r.page.screenshot({ path: path.join(map, r.wie + '_sabo.png') });
  await tot(H.page, () => __t.weg, null, 15000).catch(() => {}); await wacht(500);
  const id = await H.page.evaluate(() => __t.mpId);
  meld(await H.page.evaluate(() => __t.weg) && await G.page.evaluate(id => { const t = tonnen.find(t => t.mpId === id); return !t || t.weg; }, id), 'de ton is bij allebei uit elkaar');
  // de host op een ander niveau en de gast dood: hij verdwijnt en duikt bij de host op
  const dak = await H.page.evaluate(() => { const d = mpcTonPlekken().find(d => d.dak && d.x != null); if (!d) return null; const o = tonOp(d); return { x: o.x, h: vloerBij(o.x, o.vloer.h + 60) }; });
  if (dak){
    await H.page.evaluate(d => { window.__v = setInterval(() => { world = d.x; ph = d.h; tonnen.forEach(t => t.weg = true); if (window.__s && __s.state === 'aanval') window.__steek = true; }, 15); window.__gd = mpcGastDoel; mpcGastDoel = () => false; }, dak);
    await tot(H.page, h => Math.abs(__s.base - h) < 30 && __s.alpha >= 1, dak.h, 15000).catch(() => {});
    const w = await H.page.evaluate(h => ({ b: __s.base, h, st: __s.state, a: Math.abs(__s.x - world) / (CHAR_H * nowScale()) }), dak.h); console.log(JSON.stringify(w));
    meld(Math.abs(w.b - w.h) < 30, 'staat iedereen boven, dan duikt hij boven op');
    if (map) await H.page.screenshot({ path: path.join(map, 'host_boven.png') });
    await tot(H.page, () => window.__steek, null, 12000).catch(() => {}); meld(await H.page.evaluate(() => !!window.__steek), 'en daar steekt hij');
    await H.page.evaluate(() => { mpcGastDoel = window.__gd; });
  }
  // de gast vangt zijn steek op met het stokblok (blokG): de host laat hem wankelen, en de gast ziet dat
  await H.page.evaluate(() => { __s.state = 'aanval'; jasSet(__s, 'aanval'); jasSteekBegin(__s); __s.houd = 3; }); await wacht(400);
  await G.page.evaluate(() => stokBlokGestuit(jasusis.find(s => s.duikt)));
  meld(await tot(G.page, () => jasusis.some(s => s.state === 'herstel' && s.set === 'wankel'), null, 4000), 'gast: zijn steek op mijn blok, dan zie ik hem wankelen');
  const sc = await H.page.evaluate(() => { __s.state = 'idle'; __s.alpha = 1; const v = pvp.coop.score; hitJasusi(__s); return v; }); await wacht(700);
  const na = await H.page.evaluate(() => pvp.coop.score); meld(na - sc === 10, 'een klap dood, 10 punten (' + (na - sc) + ')');
  for (const r of [H, G]){ const f = [...r.fouten].filter(f => !/ERR_TUNNEL|ERR_NAME/.test(f)); meld(!f.length, r.wie + ': geen fouten ' + f.join(' | ')); }   // zonder internet: niet zijn schuld
  console.log(mis ? mis + ' FOUT' : 'alles OK'); process.exitCode = mis ? 1 : 0;
}
async function elk(H, G){
  await tot(H.page, () => pvp.coop && pvp.coop.ronde >= 1, null, 60000);
  for (const r of [H, G]) await r.page.evaluate(() => { godMode = true; });
  const soorten = await H.page.evaluate(() => MP_SOORTEN.map(q => q.k));
  for (const k of soorten) for (const hard of [false, true]){
    await H.page.evaluate(([k, hard]) => mpcSpawn({ k, hard }), [k, hard]);
    await wacht(1500);
    await G.page.evaluate(() => {
      for (const q of MPC_LIJSTEN) if (!q.los) for (const o of q.l()) if (o.mpId != null && mpcLeeft(o)){
        o.mpGemeld = 0;
        if (q.k === 'snakes' || q.k === 'scorps') enemyTakeHit(o); else if (q.k === 'bandieten') hitBandiet(o); else if (q.k === 'hyenas') hitHyena(o);
        else if (q.k === 'kooimannen') hitKooiman(o); else if (q.k === 'zweepmannen') hitZweepman(o);
        else if (q.k === 'kruisbogen') hitKruisboog(o, 'steek'); else if (q.k === 'schildmannen') hitSchildman(o, 'steek');
        else if (q.k === 'fosforSlangen') fosforRaak(o);
      }
    });
    const st = await G.page.evaluate(() => MPC_LIJSTEN.filter(q => q.l().length).map(q => q.k + ' ' + q.l().length).join(', '));
    console.log((hard ? 'moeilijk ' : 'makkelijk ') + k + ': bij de gast ' + st);
  }
  await wacht(8000);
  console.log('kills bij de host: ' + await H.page.evaluate(() => pvp.coop.kills) + ', score ' + await H.page.evaluate(() => pvp.coop.score));
  for (const r of [H, G]){ console.log(r.wie + (r.fouten.size ? ' fouten:' : ' geen fouten')); for (const f of r.fouten) console.log('  ' + f); }
}

(async () => {
  const srv = await server();
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html' + (args.includes('--slang') ? '?gilded' : '');
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });   // muziek mag zonder tik (de muziek van de Water Court, --wc)
  const ramen = [];
  for (const wie of ['host', 'gast', 'gast2', 'gast3'].slice(0, N_SPELERS)){
    const ctx = await browser.newContext({ viewport: { width: +opt('--breed', 1280), height: +opt('--hoog', 720) }, ...(args.includes('--hapert') || args.includes('--leeg') ? { serviceWorkers: 'block' } : {}) });
    // --hapert: een haperende lijn. Het eerste verzoek van een op de drie frames van Amir (ook de skin) blijft 14 s hangen,
    // zodat de waakhond (laadWaak, na 12 s) het opnieuw vraagt met ?herh=n, en een op de drie mislukt een keer (de
    // herkansing, LAAD_OPNIEUW). Daarna moet iedereen zijn outfit gewoon dragen (zie __tenue)
    if (args.includes('--hapert')){
      const gehad = new Set(); let n = 0;
      await ctx.route(/karakters\/amir\/.*\.png/, route => {
        const k = route.request().url().split('?')[0];
        if (gehad.has(k)) return route.continue();
        gehad.add(k); n++;
        if (n % 3 === 1) return setTimeout(() => route.continue().catch(() => {}), 14000);
        if (n % 3 === 2) return route.abort('failed');
        return route.continue();
      });
    }
    const tlogRegels = [];
    if (args.includes('--tlog')){
      await ctx.addInitScript(n => { try { localStorage.setItem('amir.rol', 'tester'); localStorage.setItem('amir.tester', n); } catch (e) {} }, 'test' + wie);
      await ctx.route(/script\.google\.com/, route => {
        try { tlogRegels.push(JSON.parse(route.request().postData() || '{}')); } catch (e) {}
        route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
      });
    }
    // --cb: het Chromebook-profiel (CB, de kleine spriteset): zuiniger met geheugen, voor een machine waar twee vensters anders vastlopen
    // --cb gast: alleen deze spelers (zoals Rosa als gast op haar Chromebook en de host met de grote set)
    const cbI = args.indexOf('--cb'), cbWie = cbI < 0 ? [] : args[cbI + 1] && !args[cbI + 1].startsWith('--') ? args[cbI + 1].split(',') : ['host', 'gast', 'gast2', 'gast3'];
    if (cbWie.includes(wie)) await ctx.addInitScript(() => { try { localStorage.setItem('amir.chromebook', '1'); } catch (e) {} });
    else if (cbI >= 0) await ctx.addInitScript(() => { try { localStorage.setItem('amir.chromebook', '0'); } catch (e) {} });
    if (args.includes('--huid')) await ctx.addInitScript(h => { try { localStorage.setItem('amir.rol', 'designer'); localStorage.setItem('amir.mphuid', h); } catch (e) {} }, opt('--huid', 'ebony'));
    if (wie === 'host' && hostFps[0] > 0) await ctx.addInitScript(([fps, hik]) => {
      const raf = window.requestAnimationFrame.bind(window); let vorig = 0, wacht = 1000 / fps, rij = [], loopt = false;
      const tik = t => {                                 // een gezamenlijke tik: alles wat op dit beeld wacht gaat samen
        if (t - vorig < wacht){ raf(tik); return; }
        vorig = t; wacht = 1000 / fps + Math.random() * (hik || 0);
        const nu = rij; rij = []; loopt = false;
        for (const cb of nu) cb(t);
      };
      window.requestAnimationFrame = cb => { rij.push(cb); if (!loopt){ loopt = true; raf(tik); } return rij.length; };
    }, [hostFps[0], hostFps[1] || 0]);
    if (args.includes('--nl')) await ctx.addInitScript(() => { try { localStorage.setItem('amir.taal', 'nl'); } catch (e) {} });
    if (args.includes('--wijk')) await ctx.addInitScript(() => { let n = 0; setInterval(() => { const b = document.getElementById('laadstart'); n = b && b.classList.contains('klaar') && !b.disabled ? n + 1 : 0; if (n >= 8 && window.__auto){ n = 0; b.click(); } }, 250); });   // Start op het laadscherm van een straat: na 2 s vanzelf
    const page = await ctx.newPage();
    const fouten = new Set();
    page.on('pageerror', e => fouten.add('fout: ' + e.message + (e.stack ? ' @ ' + (e.stack.split('\n')[1] || '').trim() : '')));
    page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text().slice(0, 300)); });
    page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url().replace(/^https?:\/\/[^/]+\//, '')); });
    ramen.push({ wie, page, fouten, bus: [], tlogRegels });
  }
  // de nagebootste verbindingen, een ster: de host heeft een conn per gast ('g1', 'g2'), een gast een naar de host ('h').
  // send gaat via Node naar het venster aan de andere kant, met --net een vertraging, jitter en verlies. Het betrouwbare
  // kanaal levert per verbinding op volgorde: een verloren pakket wordt opnieuw verstuurd en alles erachter wacht. Het
  // snelle kanaal levert zonder volgorde en verliest gewoon.
  const toeval = () => Math.random() * JIT;
  const H0 = ramen[0];
  const overkant = (r, cid) => r === H0 ? { r: ramen[Number(cid.slice(1))], cid: 'h' } : { r: H0, cid: 'g' + ramen.indexOf(r) };
  for (const r of ramen){
    const laatst = {};
    r.lijn = {};
    const tel = (s, snel) => {
      if (!r.lijnAan) return;
      let t = '?'; try { t = JSON.parse(s).t || '?'; } catch (e) {}
      const k = (snel ? 'snel:' : 'vast:') + t, q = r.lijn[k] || (r.lijn[k] = { n: 0, b: 0 });
      q.n++; q.b += s.length;
    };
    await r.page.exposeFunction('__mpZend', (cid, s) => {
      tel(s, false);
      const o = overkant(r, cid); if (!o.r) return;      // een lijn naar niemand (de vierde speler in de proef)
      let at = Date.now() + LAT + toeval();
      if (Math.random() < VERLIES) at += 2 * LAT + 2 * toeval() + 20;   // kwijt: na een rondje opnieuw
      at = Math.max(at, laatst[cid] || 0); laatst[cid] = at;
      o.r.bus.push({ cid: o.cid, s, at, snel: false });
    });
    await r.page.exposeFunction('__mpSnel', (cid, s) => {
      tel(s, true);
      if (Math.random() < VERLIES) return;
      const o = overkant(r, cid); if (!o.r) return;
      o.r.bus.push({ cid: o.cid, s, at: Date.now() + LAT + toeval(), snel: true });
    });
  }
  for (const r of ramen){
    await r.page.goto(url);
    await r.page.waitForFunction(() => typeof pvpVerbonden === 'function' && typeof mpCoopStart === 'function');
    // de testers hebben alle outfits (Play Points, PP): anders draagt iedereen Outfit 1 en zijn de broeken niet te onderscheiden
    await r.page.evaluate(() => { if (typeof PP !== 'undefined') pp.bezit = Object.keys(PP.prijs); });
  }
  await Promise.all(ramen.map(r => r.page.waitForTimeout(1500)));
  for (const r of ramen){
    // na een reload (--terug) moet dit opnieuw: r.opzet
    r.opzet = () => r.page.evaluate(([geenSnel]) => {
      window.__conns = {};
      // een conn zoals PeerJS hem geeft, met cid de naam van deze lijn in Node
      window.__maakConn = cid => {
        const h = {};
        const c = { open: true, relay: false, send: o => window.__mpZend(cid, JSON.stringify(o)),
                    on: (k, f) => { h[k] = f; }, close(){ if (!c.open) return; c.open = false; if (h.close) h.close(); } };
        c.ontvang = s => { if (c.open && h.data) h.data(JSON.parse(s)); };
        if (!geenSnel){                                // het snelle kanaal van pvpSnelOpen, nagebootst
          const dc = { readyState: 'open', bufferedAmount: 0, send: s => window.__mpSnel(cid, s), close(){} };
          c.peerConnection = { createDataChannel: () => dc };
          c.ontvangSnel = s => { if (c.open && dc.onmessage) dc.onmessage({ data: s }); };
        } else c.ontvangSnel = c.ontvang;
        window.__conns[cid] = c;
        return c;
      };
      window.__ontvang = (cid, s, snel) => { const c = window.__conns[cid]; if (c) (snel ? c.ontvangSnel : c.ontvang)(s); };
      // de baan meten: elk beeld (met Date.now, dezelfde klok in alle vensters) mijn eigen plek en die van de vijanden
      // (echt), en de plek waar ik de anderen en de vijanden teken (beeld). Node legt ze aan het eind naast elkaar.
      window.__baan = { echt: {}, beeld: {} };
      const leg = (w, k, x) => { const a = w[k] || (w[k] = []); if (a.length < 20000) a.push([Date.now(), Math.round(x * 10) / 10]); };
      const meetBeeld = () => {
        requestAnimationFrame(meetBeeld);
        if (typeof pvp === 'undefined' || !pvp || !running || !pvp.coop) return;
        const B = window.__baan;
        leg(B.echt, 'amir_' + pvp.mij, playerX());
        for (const p of pvpAnderen()) leg(B.beeld, 'amir_' + p, pvp.anders[p].g.x);
        for (const q of MPC_LIJSTEN) if (!q.los) for (const o of q.l()) if (o.mpId != null && mpcLeeft(o)) leg(pvp.host ? B.echt : B.beeld, 'v' + o.mpId, o.x);
      };
      requestAnimationFrame(meetBeeld);
      showMenu('menuPvp');
    }, [geenSnel]);
    await r.opzet();
  }
  // berichten doorgeven, zo vaak als het kan
  let loopt = true;
  const pomp = async r => {
    while (loopt){
      const nu = Date.now(), klaar = r.bus.filter(b => b.at <= nu);
      if (klaar.length){
        r.bus = r.bus.filter(b => b.at > nu);
        klaar.sort((a, b) => a.at - b.at);
        await r.page.evaluate(rij => { for (const b of rij) window.__ontvang(b.cid, b.s, b.snel); }, klaar).catch(() => {});
      } else await new Promise(ok => setTimeout(ok, 4));
    }
  };
  const pompen = ramen.map(pomp);
  const [H, G, G2] = ramen;
  // verbinden: de eerste gast, dan de tweede (de host neemt hem aan zolang de lobby open is)
  const lobby = [];
  for (let i = 1; i < ramen.length; i++){
    await ramen[i].page.evaluate(() => pvpVerbonden(window.__maakConn('h'), false));
    await H.page.evaluate(i => { const c = window.__maakConn('g' + i); if (typeof pvpNieuweGast === 'function') pvpNieuweGast(c); else pvpVerbonden(c, true); }, i);
    await tot(ramen[i].page, () => pvp && pvp.fase === 'lobby', null, 5000);
  }
  for (const r of ramen) if (stokken.includes(r.wie)) await r.page.evaluate(() => pvpEl('mpwpstok').click());
  if (vuur.length){                                  // --vuur: de fakkel, via de knop
    await H.page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; }));
    for (const r of ramen) if (vuur.includes(r.wie)){ await tot(r.page, () => mpVuurMag() && getComputedStyle(pvpEl('mpwpvuur')).display !== 'none', null, 5000); await r.page.evaluate(() => pvpEl('mpwpvuur').click()); }
    const zou = ramen.map(r => vuur.includes(r.wie)).join();
    const zo = r => tot(r.page, z => pvp.spelers.map(p => mpVuurVan(p) && pvp.wapen[p] === 'stok').join() === z, zou, 8000);
    meld((await Promise.all(ramen.map(zo))).every(Boolean), 'iedereen weet wie de vuurspuwer is (' + zou + ')');
    await wacht(600);
    const ob = await Promise.all(ramen.map(r => r.page.evaluate(() => ({ b: pvp.spelers.map(p => pvp.broek[p]), t: pvpEl('mpteam').textContent }))));
    meld(ob.every(o => o.b.join() === ob[0].b.join()) && new Set(ob[0].b).size === ramen.length && ramen.every((r, i) => ob[0].b[i].startsWith('vu') === vuur.includes(r.wie)), 'ieder zijn eigen outfit (' + ob[0].b.join(', ') + ')');
    meld(ramen.every((r, i) => !vuur.some(w => w !== r.wie) || /Torch(?!bearer)/.test(ob[i].t)), 'op het kaartje van de anderen staat Torch');
    await H.page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'duel'; }));
    meld((await Promise.all(ramen.map(r => tot(r.page, () => !mpVuurIemand() && getComputedStyle(pvpEl('mpwpvuur')).display === 'none' && !pvp.broek.some(b => /^vu/.test(b || '')), null, 5000)))).every(Boolean), 'in het Duel kan hij niet: iedereen terug op zijn gewone wapen');
    await H.page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; }));
    meld((await Promise.all(ramen.map(zo))).every(Boolean), 'terug in Co-op: weer de vuurspuwer');
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await wacht(5000); for (const r of ramen) await r.page.screenshot({ path: path.join(shots, 'vuur_lobby_' + r.wie + '.png') }); }
  }
  if (stokken.length){
    // een keuze van een gast gaat via de host naar de andere gasten (MP_DOOR): met drie vensters op een machine duurt dat
    // soms een paar seconden, dus wachten tot iedereen het weet in plaats van een vaste tijd
    const zou = ramen.map(r => stokken.includes(r.wie) ? 'stok' : 'speer').join();
    for (const r of ramen) await tot(r.page, z => pvp.spelers.map(p => pvp.wapen[p] || 'speer').join() === z, zou, 8000);
    const wapens = await Promise.all(ramen.map(r => r.page.evaluate(() => pvp.spelers.map(p => pvp.wapen[p] || 'speer').join())));
    meld(wapens.every(w => w === zou), 'het wapen uit de lobby, bij iedereen hetzelfde (' + wapens.join(' / ') + ')');
    // en de outfits: ook die gaan via de host, en een stokspeler kreeg bij zijn keuze een andere (mpBroekPas)
    const bVan = r => r.page.evaluate(() => pvp.spelers.map(p => pvp.broek[p]).join());
    const b0 = await bVan(H);
    for (const r of ramen) await tot(r.page, b => pvp.spelers.map(p => pvp.broek[p]).join() === b, b0, 8000);
    // de outfits van de stoktribe (VACHT): een stokspeler kiest uit de zes, per slot een andere standaard, en iedereen ziet
    // ze, ook op de kaartjes van het team
    const ob = await Promise.all(ramen.map(r => r.page.evaluate(() => ({ b: pvp.spelers.map(p => pvp.broek[p]),
      vacht: VACHT.outfits.map(k => k.id), std: MP_VACHT_STANDAARD, namen: pvp.spelers.map(p => mpBroekNaam(pvp.broek[p])),
      // je eigen kaart staat niet in #mpteam (die is het grote vak links): per slot de kaart van die speler, en de open plekken
      kaart: pvp.spelers.map(p => { if (p === pvp.mij) return null; const cv = pvpEl('mpteam').querySelector('.mpkaart canvas[data-p="' + p + '"]');
        const sp = cv && cv.parentNode.querySelector('span'); return sp ? sp.textContent : '?'; }),
      open: pvpEl('mpteam').querySelectorAll('.mpkaart.leeg').length, max: PVP.max }))));
    const o0 = ob[0], stokSlots = ramen.map((r, i) => stokken.includes(r.wie) ? i : -1).filter(i => i >= 0);
    meld(ob.every(o => o.b.join() === o0.b.join()), 'de outfits zijn bij iedereen dezelfde (' + o0.b.join(', ') + ')');
    meld(stokSlots.every(i => o0.b[i] === o0.std[i]), 'met de stokken de standaard outfit van zijn slot (' + stokSlots.map(i => o0.namen[i]).join(', ') + ')');
    meld(new Set(o0.b).size === o0.b.length, 'iedereen een andere outfit');
    meld(ob.every((o, w) => stokSlots.every(i => i === w || (o.kaart[i] && o.kaart[i].startsWith(o0.namen[i] + ' \u00b7 Sticks')))), 'de outfit op het kaartje van het team, bij iedereen (' + ob.map(o => o.kaart.filter(k => k != null).join(' | ')).join(' / ') + ')');
    meld(ob.every(o => o.open === o.max - ramen.length), 'een open plek per vrij slot op het team, bij iedereen (' + ob.map(o => o.open).join(', ') + ' van ' + (o0.max - ramen.length) + ')');
    // in een venster een outfit kiezen: de anderen zien hem meteen, met de naam in Title Case
    const ki = stokSlots[stokSlots.length - 1];
    if (ki != null){
      await ramen[ki].page.evaluate(() => { mpBroekZet('showstopper'); });
      for (const r of ramen) await tot(r.page, i => pvp.broek[i] === 'showstopper', ki, 5000);
      await wacht(300);
      // wie hem koos heeft geen kaart van zichzelf in #mpteam: alleen de anderen kijken op zijn kaart
      const ziet = await Promise.all(ramen.filter((r, w) => w !== ki).map(r => r.page.evaluate(i => { const cv = pvpEl('mpteam').querySelector('.mpkaart canvas[data-p="' + i + '"]');
        const sp = cv && cv.parentNode.querySelector('span'); return pvp.broek[i] + '|' + (sp ? sp.textContent : '?'); }, ki)));
      meld(ziet.every(z => z === 'showstopper|Show Stopper \u00b7 Sticks'), 'een andere outfit kiezen komt bij iedereen aan (' + ziet.join(', ') + ')');
      await ramen[ki].page.evaluate(i => { mpBroekZet(MP_VACHT_STANDAARD[i]); }, ki);
      for (const r of ramen) await tot(r.page, i => pvp.broek[i] === MP_VACHT_STANDAARD[i], ki, 5000);
    }
  }
  // de tijd van elk nieuw lapje (broekLap) zodra het spel loopt: na het laadscherm hoort er niets meer bij te komen
  for (const r of ramen) await r.page.evaluate(() => {
    window.__lapT = [];
    const o = broekLap;
    broekLap = function(img, kl){
      const a = performance.now(), uit = o(img, kl), d = performance.now() - a;
      if (running && !laadWacht && !window.__lapStil && d > 1) window.__lapT.push([+d.toFixed(1), kl.id, img._skinRel || '?']);
      return uit;
    };
    // de outfits van Mkuki (mkLap): elk lapje dat pas in het spel gekleurd wordt, of dat er nog niet kon zijn (de kaart
    // nog onderweg: dan stond die beweging even in de kleuren van Outfit 1)
    window.__mkLapT = []; window.__mkLapNa = 0;
    const m = mkLap, na = naWarmStap;
    let inNa = false;                                    // wat NA_WARM in stukjes afmaakt is geen hapering in het tekenen
    naWarmStap = function(dt){ inNa = true; try { return na(dt); } finally { inNa = false; } };
    mkLap = function(img, kl){
      const C = mkLapCache.get(kl.id), had = C && C.has(img);
      const a = performance.now(), uit = m(img, kl), d = performance.now() - a;
      if (running && !laadWacht) window.__mkLapLaatst = a;
      if (!had && running && !laadWacht && inNa) window.__mkLapNa++;
      else if (!had && running && !laadWacht) window.__mkLapT.push([+d.toFixed(1), kl.id, uit ? 'nieuw' : 'leeg', (img.src || '').split('mkuki_spel/')[1] || '?', a]);
      return uit;
    };
    // het oude tenue (de leeuwenvacht met de paarse broek) terwijl de speler een andere outfit draagt: broekBeeld geeft
    // dan het oude frame terug in plaats van het skinframe of het gekleurde lapje. Per speler (ik of een teamgenoot) en
    // per reden: geen framenaam (_skinRel), niet in de skin, het skinframe nog niet geladen, geen lapje
    window.__tenue = {};
    const bb = broekBeeld;
    broekBeeld = function(basis, img, ...rest){
      const kl = rest[0] === undefined ? broekNu() : rest[0], cv = rest[1];
      const uit = bb(basis, img, ...rest);
      if (!running || laadWacht || !kl || !(kl.skin || kl.vacht) || !(img instanceof HTMLImageElement)) return uit;
      let wie = 'ik';
      for (const p in pvpBroekCv) if (pvpBroekCv[p] === cv) wie = 'speler ' + p;
      const T = window.__tenue[wie] || (window.__tenue[wie] = { n: 0, oud: 0, reden: {}, vb: {}, t: [], tl: 0 });
      T.n++; T.tl = performance.now();
      if (uit !== basis || (kl.skin && neerMk(img))) return uit;
      let reden;
      if (kl.skin){
        if (!img._skinRel) reden = 'geen framenaam';
        else if (!skinLijstLaad(kl.skin).has(img._skinRel)) reden = 'niet in de skin';
        else reden = 'skinframe laadt nog';
      } else reden = 'geen lapje';
      T.oud++; T.reden[reden] = (T.reden[reden] || 0) + 1; if (T.t.length < 20000) T.t.push(T.tl);
      const s = (img._skinRel || decodeURI(img.src || '').replace(location.origin + '/', ''));
      T.vb[reden] = T.vb[reden] || new Set(); if (T.vb[reden].size < 6) T.vb[reden].add(s);
      return uit;
    };
  });
  if (args.includes('--duel')) await H.page.evaluate(() => { window.__duel = true; });
  if (args.includes('--ep') || args.includes('--hl') || args.includes('--winkel'))
    await H.page.evaluate(k => { window.__ep = true; window.__epKaart = k; }, args.includes('--hl') ? 'b0' : args.includes('--winkel') ? 'b2' : '0');
  if (args.includes('--schuil')) for (const r of ramen) await r.page.evaluate(() => { MPC_KAARTEN.dye = { ...MPC_KAARTEN.dye, level: () => ({ ...STAD_27, wapenrekken: [{ x: -6900, n: 0 }] }), deuren: [], tonplek: [], starts: [-6300, -6200, -6100, -6000], midden: -6000, balkon: null, fakkels: [], spawn: () => null }; });   // geen Co-op kaart: de haven op de plek van Kofara
  if (opt('--kaart', null)) await H.page.evaluate(k => { window.__kaart = k; }, opt('--kaart', null));
  if (args.includes('--arena')) await H.page.evaluate(l => { window.__arena = true; window.__lagen = l; }, args.includes('--lagen'));
  if (args.includes('--klei')) await H.page.evaluate(([z, k]) => { window.__ep = true; window.__epKaart = k; pvp.inst.zwaar = z; }, [opt('--zwaar', 'hard'), 'c' + (opt('--levels', '1-7').split('-')[0] - 1)]);
  if (args.includes('--gloed')) await H.page.evaluate(k => { window.__ep = true; window.__epKaart = k; }, 'e' + (opt('--levels', '1-10').split('-')[0] - 1));
  if (args.includes('--wijk')) await H.page.evaluate(k => { window.__ep = true; window.__epKaart = k; }, 'w' + (opt('--levels', '1-8').split('-')[0] - 1));
  if (opt('--epkaart', null)) await H.page.evaluate(k => { window.__ep = true; window.__epKaart = k; }, opt('--epkaart', null));
  await H.page.evaluate(soorten => {
    mpWijzig(() => {
      pvp.inst.modus = window.__duel ? 'duel' : window.__ep ? 'ep' : 'coop';
      if (window.__ep) pvp.inst.kaart = window.__epKaart;
      else if (window.__kaart && pvp.inst.modus === 'coop') pvp.inst.kaart = window.__kaart;
      Object.assign(pvp.inst.coop, { start: 2, erbij: 1, pauze: 5 });
      if (window.__arena) Object.assign(pvp.inst.coop, { arena: true, arenaEerst: true, arenaRitme: 2, arenaLagen: !!window.__lagen });   // --arena: na het eerste bezoek aan de Water Court
      for (const q of MP_SOORTEN) pvp.inst.coop.vij[q.k] = soorten ? (soorten.includes(q.k) ? (q.var ? 'beide' : 'aan') : 'uit') : (q.var ? 'beide' : 'aan');
    });
  }, soorten ? soorten.split(',') : null);
  await H.page.waitForTimeout(400);
  if (args.includes('--wijk')) await wijkLobby(H, G, opt('--zwaar', 'normal'), 'w' + (opt('--levels', '1-8').split('-')[0] - 1), lobby);
  if (args.includes('--shop')){ const goed = await shopLobby(H, G); await browser.close(); srv.close(); process.exit(goed ? 0 : 1); }
  if (args.includes('--kijker')){ await kijkerProef(ramen, opt('--kijker', 'gast')); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (N_SPELERS === 4){
    lobby.push([await H.page.evaluate(() => pvp.spelers.join() === '0,1,2,3'), 'de host heeft vier spelers in de lobby']);
    if (opt('--kaart', null) === 'raid') lobby.push([await H.page.evaluate(() => /spies: often x2/.test(MP_BLOKKEN[0].sam(pvp.inst.coop)) || MP_BLOKKEN[0].sam(pvp.inst.coop)), 'de lobby zegt spies: often x2']);
    for (const r of ramen.slice(1)) await r.page.evaluate(() => pvpEl('mpready').click());
    await wacht(500);
  } else if (G2){
    lobby.push([await H.page.evaluate(() => pvp.spelers.join() === '0,1,2'), 'de host heeft drie spelers in de lobby']);
    const br = await Promise.all(ramen.map(r => r.page.evaluate(() => pvp.broek.slice(0, 3).join())));
    lobby.push([br.every(b => b === br[0]) && new Set(br[0].split(',')).size === 3, 'drie broekkleuren, bij iedereen dezelfde (' + br[0] + ')']);
    const kaart = () => [...pvpEl('mpteam').querySelectorAll('.mpkaart')].map(k => k.textContent).join(' | ');
    lobby.push([await G2.page.evaluate(() => pvpEl('mpteam').querySelectorAll('.mpkaart').length === 3 && /Host/.test(pvpEl('mpteam').textContent)), 'de tweede gast ziet iedereen in de lobby als kaartje (' + await G2.page.evaluate(kaart) + ')']);
    await G.page.evaluate(() => { const i = pvpEl('mpnaam'); i.value = 'Kofi'; i.dispatchEvent(new Event('input')); });
    await H.page.evaluate(() => { const i = pvpEl('mpnaam'); i.value = 'Zola'; i.dispatchEvent(new Event('input')); });
    await wacht(500);
    lobby.push([await G2.page.evaluate(() => pvp.naam[1] === 'Kofi' && pvp.naam[0] === 'Zola' && /Kofi/.test(pvpEl('mpteam').textContent)), 'een naam komt bij iedereen aan, ook via de host (' + await G2.page.evaluate(kaart) + ')']);
    // een vierde mag erbij (PVP.max 4), een vijfde niet; daarna gaat de vierde weer weg, zodat de rest met drie verder test
    await H.page.evaluate(() => { const c = window.__maakConn('g9'); pvpNieuweGast(c); window.__vierde = c; });
    await wacht(700);
    lobby.push([await H.page.evaluate(() => pvp.spelers.join() === '0,1,2,3' && window.__vierde.open), 'een vierde speler mag erbij (slot 3)']);
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await H.page.screenshot({ path: path.join(shots, 'lobby_vier.png') }); }
    await H.page.evaluate(() => { const c = window.__maakConn('g8'); pvpNieuweGast(c); window.__vijfde = c; });
    await wacht(700);
    lobby.push([await H.page.evaluate(() => pvp.spelers.length === 4 && !window.__vijfde.open), 'een vijfde speler wordt geweigerd (vol)']);
    await H.page.evaluate(() => pvpGastWeg(3));
    await wacht(500);
    lobby.push([await H.page.evaluate(() => pvp.spelers.join() === '0,1,2'), 'de vierde gaat weer weg']);
    await G.page.evaluate(() => pvpEl('mpready').click());
    await H.page.waitForTimeout(300);
    lobby.push([await H.page.evaluate(() => pvpEl('mpstart').disabled && /1 of 2/.test(pvpEl('mpstartuitleg').textContent)), 'een gast Ready: Start mag nog niet (' + await H.page.evaluate(() => pvpEl('mpstartuitleg').textContent) + ')']);
    lobby.push([await G2.page.evaluate(() => !!pvpEl('mpteam').querySelector('.mpkaart.klaar')), 'de andere gast ziet op het kaartje wie Ready is']);
    await H.page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'duel'; }));
    await H.page.waitForTimeout(200);
    lobby.push([await H.page.evaluate(() => pvpEl('mpstart').disabled && /two players/.test(pvpEl('mpstartuitleg').textContent)), 'Duel met drie spelers mag niet']);
    await H.page.evaluate(() => mpWijzig(() => { pvp.inst.modus = window.__ep ? 'ep' : 'coop'; if (window.__ep) pvp.inst.kaart = window.__epKaart; else if (window.__kaart) pvp.inst.kaart = window.__kaart; }));
    await H.page.waitForTimeout(200);
    for (const r of [G, G2]) await r.page.evaluate(() => pvpEl('mpready').click());
  } else await G.page.evaluate(() => pvpEl('mpready').click());
  await H.page.waitForTimeout(300);
  // samen beginnen: de laatste gast laadt kunstmatig lang (mpLaadVast blijft waar), dan moet de host op het laadscherm wachten
  const traag = ramen[ramen.length - 1];
  await traag.page.evaluate(() => { window.__houd = true; const o = mpLaadVast; mpLaadVast = () => window.__houd || o(); });
  if (args.includes('--winkeleerst')) await H.page.evaluate(() => { pvp.inst.coop.winkelEerst = true; });
  if (args.includes('--kvronde')) await H.page.evaluate(() => { Object.assign(pvp.inst.coop, { kvRonde: 2, winkelNa: 2 }); });   // de ronde voor elke winkel
  if (opt('--licht', null)) await H.page.evaluate(v => { pvp.inst.coop.licht = Object.fromEntries(MPC_VERSIE.soorten.map(q => [q, q === v])); }, opt('--licht', null));   // --licht maan: alleen die versie van de map   // Start in the shop
  if (args.includes('--duelwinkel')) await H.page.evaluate(() => mpWijzig(() => { Object.assign(pvp.inst.duel, { winkel: true, goud0: 100, winkelEerst: true, winkelNa: 1, goudErbij: 50 }); }));
  if (args.includes('--duelwinkel')) await wacht(600);
  if (args.includes('--duelwinkel')) for (const r of ramen.slice(1)) await r.page.evaluate(() => { if (!pvp.klaar) pvpEl('mpready').click(); });
  if (args.includes('--duelwinkel')) await wacht(400);
  const start = await H.page.evaluate(() => { const ok = !pvpEl('mpstart').disabled; mpStart(); return ok; });
  lobby.push([start, 'iedereen Ready: Start mag']);
  console.log('Start mocht: ' + start);
  await tot(H.page, () => /Waiting|Wachten/.test(document.getElementById('laadtel').textContent), null, 240000);   // drie vensters tegelijk laden duurt op een trage machine lang
  await wacht(3000);
  // --hapert: wat laat gevraagd wordt (de zonekaarten van de val) hangt nog 14 s; dan mag de host even verder laden
  if (args.includes('--hapert')) await tot(H.page, () => laadWacht && /Waiting|Wachten/.test(document.getElementById('laadtel').textContent), null, 60000);
  const hw = await H.page.evaluate(() => ({ w: laadWacht, t: document.getElementById('laadtel').textContent }));
  meld(hw.w && /Waiting|Wachten/.test(hw.t), 'een gast laadt nog: de host blijft op het laadscherm (' + hw.t + ')');
  if (!(hw.w && /Waiting|Wachten/.test(hw.t))) console.log('     host laadt nog: ' + JSON.stringify(await H.page.evaluate(() => [...laadOpen].slice(0, 6).map(im =>
    [decodeURI(im.src || '').replace(location.origin + '/', ''), im.complete, im.naturalWidth, im._laadPoging || 0, im._hangPoging || 0, Math.round(performance.now() - (im._laadSinds || 0))]).concat([laadJsonOpen, warmRij ? warmRij.length : null]))));
  await traag.page.evaluate(() => { window.__houd = false; });
  if (args.includes('--wijk')){                      // een straat: de host krijgt Start als iedereen geladen is, de gast wacht op hem
    const op = await tot(H.page, () => document.getElementById('laadstart').classList.contains('klaar'), null, 120000);
    await wacht(1500); const gw = await G.page.evaluate(() => { const b = document.getElementById('laadstart'); b.click(); return [laadWacht, b.disabled, b.textContent].join(); });
    if (shots){ fs.mkdirSync(shots, { recursive: true }); for (const r of ramen) await r.page.screenshot({ path: path.join(shots, 'wijk_laad_' + r.wie + '.png') }); }
    lobby.push([op && /^true,true,(Waiting for the host|Wachten op de host)\.\.\.$/.test(gw), 'laadscherm: de host krijgt Start, de gast wacht op hem (' + gw + ')']);
    await H.page.keyboard.press('Enter');
    for (const r of ramen) await r.page.evaluate(() => { window.__auto = true; });
  }
  let los = true;
  for (const r of ramen) los = await tot(r.page, () => running && !laadWacht, null, 90000) && los;
  meld(los, 'de gast is geladen: iedereen los');
  if (N_SPELERS === 4){ await vierProef(ramen, lobby); await browser.close(); srv.close(); process.exit(process.exitCode || 0); }
  if (args.includes('--lusfout')){
    await H.page.evaluate(() => { window.__zb = zakBlok; zakBlok = () => { throw new Error('proeffout'); }; });
    for (let i = 0; i < 12; i++){
      await H.page.waitForTimeout(2500);
      const h = await H.page.evaluate(() => ({ t: +pvp.t.toFixed(1), fase: pvp.coop.fase, r: pvp.coop.ronde, n: lusFoutN, el: document.getElementById('fout').textContent, zicht: !document.getElementById('fout').classList.contains('gone') }));
      const g = await ramen[1].page.evaluate(() => pvp ? { t: +pvp.t.toFixed(1), geh: +(pvp.peers[0] ? pvp.t - pvp.peers[0].gehoord : -1).toFixed(1) } : 'weg');
      console.log('LUS', JSON.stringify(h), JSON.stringify(g));
    }
    await H.page.evaluate(() => { zakBlok = window.__zb; });
    await H.page.waitForTimeout(8000);
    console.log('NA', JSON.stringify(await H.page.evaluate(() => ({ n: lusFoutN, zicht: !document.getElementById('fout').classList.contains('gone'), tl: tlogVast({}).fout }))));
    process.exit(0);
  }
  // --ronde N: de host springt naar ronde N (de volgende ronde is N); --geenwinkel: geen winkel tussendoor; --pauze s
  if (opt('--ronde', null) || args.includes('--geenwinkel') || opt('--pauze', null))
    await H.page.evaluate(([n, gw, pz]) => {
      const C = pvp.coop, R = pvp.regels.coop;
      if (gw) R.winkelNa = 9999;
      if (pz != null) R.pauze = pz;
      if (n){ C.ronde = n - 1; C.fase = 'wacht'; C.klok = 1; }
    }, [Number(opt('--ronde', 0)), args.includes('--geenwinkel'), opt('--pauze', null) == null ? null : Number(opt('--pauze', null))]);
  // --killer s: bij de host krijgt een vijand die langer dan s seconden leeft elke halve seconde een treffer van gast 1,
  // zodat de rondes doorlopen (de spelers van de proef komen niet overal bij, zoals een bandiet op de galerij)
  if (opt('--killer', null)) await H.page.evaluate(s => {
    setInterval(() => {
      if (!pvp.coop || pvp.coop.fase === 'uit' || !pvp.spelers.includes(1)) return;
      const nu = performance.now();
      for (const q of MPC_LIJSTEN) if (!q.los) for (const o of q.l()){
        if (!mpcLeeft(o)) continue;
        o.__geboren = o.__geboren || nu;
        if (nu - o.__geboren > s * 1000) try { mpcTrefferVanGast({ a: q.k, id: o.mpId, f: 'enemyTakeHit', p: 1 }); } catch (e) {}
      }
    }, 500);
  }, Number(opt('--killer', 10)));
  // --groei: elke 15 s per venster de beelden per seconde en de lijsten en caches die groeien
  if (args.includes('--groei')) for (const r of ramen) await r.page.evaluate(namen => {
    const G = window.__groei = { namen, n: 0, t: performance.now(), js: 0 };
    const o = safeLoop;
    safeLoop = function(now){ const a = performance.now(); o(now); G.js += performance.now() - a; G.n++; };
  }, ["FOUT_GEZIEN", "laadOpen", "laadMis", "laadKapot", "stofStraal", "sand", "rocksL", "dwarrel", "holstamScherven", "losseSperen", "wapenrekken", "beetStukken", "fakkelVonken", "straalLijst", "straalMotes", "zhTauPlekken", "grains", "wdust", "rugSperen", "speerKopie", "prooiLijst", "prooiRanden", "vachtKlCache", "broekLapCache", "mkSkinBeeld", "mkLapCache", "critZak", "critFxLijst", "dust", "snowflakes", "weerDruppels", "mistStoten", "schildStof", "chips", "tonnen", "tonLens", "dkLijst", "dkCache", "waterRingen", "waterDruppels", "waterPlonzen", "splashes", "ravijnen", "stadNachtGloed", "fakkelLichten", "stadDeurWarmCache", "stadStroken", "stadDoorgangCache", "gifVijanden", "gifWacht", "gifFx", "gifPlas", "goudVliegers", "kisten", "runeGeraakt", "runeFlits", "runeSperen", "hppotions", "hppotionFx", "venom", "splat", "snakes", "lawaaiPulsen", "scorps", "panthers", "snowPuffs", "snowFx", "hyenas", "kooimannen", "vogels", "kruisbogen", "krbPijlen", "banVonken", "banDolken", "bandieten", "murKevers", "zweepmannen", "schildmannen", "bloedRand", "fosforSlangen", "fosforBrok", "fosforGroepen", "props", "grass", "scaleCache", "persKlad", "woedeVonken", "mpNaamBakken", "ravijnStenen"]);
  if (args.includes('--winkeleerst') && !args.includes('--tassen')){   // --tassen: niet nodig, en op de standaardmap (The Dye Yard) is de winkel geen kamer
    for (const r of ramen) meld(await tot(r.page, () => pvp.coop.inWinkel && binnenBij(world), null, 10000), r.wie + ': Start in the shop, ook ' + r.wie + ' staat in de winkel');
    // E bij de deur van de winkel (WK_DEUR): de eerste vraagt, de tweede is Ready, nog een keer Not ready
    await wacht(2500);
    // Duka over de lijn: de host beslist, dus elke gast ziet dezelfde Duka (zelfde animatie, zelfde plek), op de speelbuffer na
    {
      let gelijk = 0, n = 0; const rij = [];
      for (let i = 0; i < 12; i++){
        const st = await Promise.all(ramen.map(r => r.page.evaluate(() => winkelMan.w ? [winkelMan.anim, +winkelMan.pos.toFixed(3)] : null)));
        if (st.every(Boolean)){ n++; if (st.every(x => x[0] === st[0][0] && Math.abs(x[1] - st[0][1]) < 0.06)) gelijk++; }
        rij.push(st.map(x => x && x.join('@')).join('/'));
        await wacht(600);
      }
      meld(n >= 10 && gelijk >= n - 3, 'iedereen dezelfde Duka (' + gelijk + ' van ' + n + ' gelijk: ' + rij.slice(0, 4).join(' ') + ' ...)');
    }
    const d = await ramen[1].page.evaluate(() => {
      const b = binnenBij(world), x = b.sierDeuren[0].x; world = x; ph = binnenVloer(x, 0);
      const a = binnenEBij(), uit = [a && a.soort];
      binnenE(); uit.push(pvp.coop.mijnKlaar); binnenE(); uit.push(pvp.coop.mijnKlaar); binnenE(); uit.push(pvp.coop.mijnKlaar);
      return uit;
    });
    meld(JSON.stringify(d) === '["klaar",false,true,false]', ramen[1].wie + ': E bij de deur van de winkel vraagt, dan Ready, dan Not ready (' + JSON.stringify(d) + ')');
    // de rug is gedeeld: zet de host Duka bij het schap, dan staat hij bij iedereen met zijn rug naar je toe
    await ramen[0].page.evaluate(() => { const M = winkelMan; M.fase = 'actie'; dukaZet(M, 'schap'); M.t = 2.5; });   // de host: Duka bij het schap
    await wacht(400);
    const rugG = await Promise.all(ramen.map(r => r.page.evaluate(() => dukaRug(winkelMan))));
    meld(rugG.every(x => x), 'Duka staat bij iedereen tegelijk met zijn rug naar je toe (' + JSON.stringify(rugG) + ')');
    // elk bordje (ook Team) te klikken: niet onder het doek of een andere knop, waar Amir ook staat in de kamer
    for (const r of ramen){
      const terug = await r.page.evaluate(() => { const w = world; world = MPC_WINKEL_KAMER.toonbank + 40; onGround = true; jump = null; if (!winkelUIAan) winkelUIOpen(); return w; });
      const mis = [];
      for (const dx of [-600, -300, 0, 300, 600, 900]){
        await r.page.evaluate(dx => { world = MPC_WINKEL_KAMER.toonbank + 40 + dx; onGround = true; jump = null; }, dx);
        await wacht(250);
        const uit = await r.page.evaluate(() => {
          if (!winkelUIAan || !wkk.borden.length) return ['geen bordjes'];
          const f = [];
          for (const b of wkk.borden){
            const cx = b.r.x + b.r.w / 2, cy = b.r.y + b.r.h / 2, el = document.elementFromPoint(cx, cy);
            const naam = wkkCats()[b.i].naam;
            if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) f.push(naam + ' buiten beeld');
            else if (el && el.closest && el.closest('#wkkamer')) f.push(naam + ' onder ' + (el.id || el.className));
          }
          return f;
        });
        for (const u of uit) mis.push('+' + dx + ': ' + u);
        if (shots && dx === 900){ fs.mkdirSync(shots, { recursive: true }); await r.page.screenshot({ path: path.join(shots, 'bordjes_' + r.wie + '.png') }); }
      }
      await r.page.evaluate(w => { winkelUIDicht(); world = w; }, terug);
      meld(!mis.length, r.wie + ': alle bordjes te klikken op ' + await r.page.evaluate(() => innerWidth + 'x' + innerHeight) + (mis.length ? ' (' + mis.slice(0, 4).join('; ') + ')' : ''));
    }
  }
  if (stokken.length && !args.includes('--schuil') && !args.includes('--ontwapen') && !args.includes('--nando') && !args.includes('--amuletdragen') && !args.includes('--neer') && !args.includes('--flinch') && !args.includes('--baaskist') && !args.includes('--kovuduka') && !args.includes('--kovuraak') && !args.includes('--slagvast')){   // --neer en --baaskist: niet de hele stokkenproef
    await wacht(1500);
    for (const r of ramen){
      const st = await r.page.evaluate(() => ({ aan: stokAan(), spear, rug: RUG_MAX,
        winkel: typeof MPC_WINKEL !== 'undefined' ? MPC_WINKEL.filter(q => mpcWinkelVoorMij(q)).map(q => q.k).join() : '' }));
      const wil = stokken.includes(r.wie);
      meld(st.aan === wil && (!wil || (!st.spear && st.rug === 0)), r.wie + ': ' + (wil ? 'stokken, geen speer en geen rug' : 'de speer') + ' (' + JSON.stringify(st) + ')');
      if (!args.includes('--duel')) meld(wil ? (st.winkel.includes('hout') && st.winkel.includes('slam') && !/speer|gif|fc|slot/.test(st.winkel)) : !st.winkel.includes('hout'),
        r.wie + ': de winkel voor zijn wapen (' + st.winkel + ')');
    }
    // de outfits in het spel: elk venster heeft de lapjes van elke stokspeler al achter het laadscherm gekleurd (VACHT_BAK)
    for (const r of ramen){
      const w = await r.page.evaluate(() => pvp.spelers.map(p => { const kl = broekKleurVan(pvp.broek[p]);
        if (!kl || !kl.vacht) return pvp.broek[p] + ':-'; const C = broekLapCache.get(kl.id); return pvp.broek[p] + ':' + (C ? C.n.size : 0); }));
      meld(w.every(x => /:-$/.test(x) || +x.split(':')[1] >= 200), r.wie + ': de outfits van de stokspelers vooraf gekleurd (' + w.join(', ') + ' lapjes)');
    }
    // nergens paars over in de broek: elk frame van de stokspeler in elke outfit. Paars dat na het kleuren nog precies zo
    // staat en bij de broek hoort: binnen 3 px van de omgekleurde broek (een lijn langs de rand) of een los stuk van minstens
    // 150 px binnen de rechthoek om de broek (het achterbeen achter een stok), als deel van het paars van de broek. Niet: de
    // key-rand (tint 300 en hoger), de lila vegende stok in een slag, en de dunne paarse zweem langs een arm of vuist.
    // Dit duurt lang en de host staat al die tijd stil (hij stuurt niets): zonder meer gooien de gasten na PVP.stilte
    // de verbinding weg en is de rest van de proef zonder pvp. Daarom PVP.stilte zolang ruim, in alle vensters.
    const stilteOud = await H.page.evaluate(() => PVP.stilte);
    for (const r of ramen) await r.page.evaluate(() => { PVP.stilte = 1e6; });
    const paars = await H.page.evaluate(async () => {
      window.__lapStil = true;                         // dit kleuren is de proef zelf, geen lapje uit het spel
      const ids = VACHT.outfits.slice(1).map(k => k.id), kls = ids.map(id => broekKleurVan(id));
      const beelden = new Map();
      for (const set in stokBank) for (const im of stokBank[set]) beelden.set(im._skinRel, im);
      for (const im of SKIN.imgs) if (im._skinRel && !beelden.has(im._skinRel) && !VACHT_WARM_NIET.test(im._skinRel) && VACHT_BAK.lijst.has(im._skinRel)) beelden.set(im._skinRel, im);
      const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
      const lees = cv => {
        c.width = cv.naturalWidth || cv.width; c.height = cv.naturalHeight || cv.height; g.clearRect(0, 0, c.width, c.height); g.drawImage(cv, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const isPaars = (p, i) => {
        if (p[i + 3] < 128) return false;
        const r = p[i] / 255, gr = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), d = mx - mn;
        if (!d || d / mx < 0.14 || mx < 0.12) return false;
        const t = (mx === r ? ((gr - b) / d + 6) % 6 : mx === gr ? (b - r) / d + 2 : (r - gr) / d + 4) * 60;
        return t >= 215 && t < 300;
      };
      const uit = { frames: 0, slechtst: {} }, doek = document.createElement('canvas'), orig = new Map();
      for (const [rel, im] of beelden) if (imgReady(im)){
        const p = lees(im); let n = 0;
        for (let i = 0; i < p.length; i += 4) if (isPaars(p, i)) n++;
        if (n >= 200) orig.set(rel, p);                // minder: geen broek in beeld
      }
      uit.frames = orig.size;
      const draag = pvp.spelers.map(p => pvp.broek[p]);
      for (let k = 0; k < ids.length; k++){
        for (const [rel, p0] of orig){
          const im = beelden.get(rel), W = im.naturalWidth;
          for (let n = 0; n < 50 && !broekLap(im, kls[k]); n++) await new Promise(ok => setTimeout(ok, 20));   // het masker komt nog binnen
          const p1 = lees(broekBeeld(im, im, kls[k], doek));
          let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
          for (let i = 0; i < p0.length; i += 4){
            if (!isPaars(p0, i) || (p0[i] === p1[i] && p0[i + 1] === p1[i + 1] && p0[i + 2] === p1[i + 2])) continue;
            const j = i / 4, x = j % W, y = (j - x) / W;
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
          if (x1 < 0) continue;
          x0 -= 8; y0 -= 8; x1 += 8; y1 += 8;
          const H = p0.length / 4 / W, N = W * H;
          const blijf = new Uint8Array(N), om = new Uint8Array(N);   // paars gebleven, omgekleurd paars
          let voor = 0;
          for (let j = 0; j < N; j++){
            const i = j * 4;
            if (!isPaars(p0, i)) continue;
            const zelfde = p0[i] === p1[i] && p0[i + 1] === p1[i + 1] && p0[i + 2] === p1[i + 2];
            if (zelfde) blijf[j] = 1; else { om[j] = 1; voor++; }
          }
          // losse stukken gebleven paars en hun maat
          const stuk = new Int32Array(N).fill(-1), maat = [], st = [];
          for (let j0 = 0; j0 < N; j0++){
            if (!blijf[j0] || stuk[j0] >= 0) continue;
            const id = maat.length; let n = 0; stuk[j0] = id; st.push(j0);
            while (st.length){ const j = st.pop(); n++; const x = j % W;
              for (const q of [j - 1, j + 1, j - W, j + W]) if (q >= 0 && q < N && Math.abs((q % W) - x) <= 1 && blijf[q] && stuk[q] < 0){ stuk[q] = id; st.push(q); } }
            maat.push(n);
          }
          let over = 0;
          for (let j = 0; j < N; j++){
            if (!blijf[j]) continue;
            const x = j % W, y = (j - x) / W;
            if (x < x0 || x > x1 || y < y0 || y > y1) continue;
            let bij = maat[stuk[j]] >= 150;
            for (let dy = -3; dy <= 3 && !bij; dy++) for (let dx = -3; dx <= 3 && !bij; dx++){
              const xx = x + dx, yy = y + dy;
              if (xx >= 0 && yy >= 0 && xx < W && yy < H && om[yy * W + xx]) bij = true;
            }
            if (bij) over++;
          }
          const f = over / Math.max(1, voor + over);
          if (!uit.slechtst[ids[k]] || f > uit.slechtst[ids[k]].f) uit.slechtst[ids[k]] = { f: +f.toFixed(3), rel };
        }
        if (!draag.includes(ids[k])) broekLapCache.delete(kls[k].id);   // het geheugen weer vrij
      }
      window.__lapStil = false;
      return uit;
    });
    for (const id in paars.slechtst) meld(paars.slechtst[id].f <= 0.03, 'na het kleuren geen paars in de broek, ' + id + ' over ' + paars.frames + ' frames: hooguit ' +
      (paars.slechtst[id].f * 100).toFixed(1) + '% over (' + paars.slechtst[id].rel + ')');
    // de stilte pas terug als de gasten de host weer horen (pvp.peers[0].gehoord bij), anders haken ze alsnog af
    await wacht(1500);
    for (const r of ramen) await r.page.evaluate(s => { PVP.stilte = s; }, stilteOud);
    // een stokslag van een gast bij de host: een halve treffer, met Hardwood sticks 0,75, en de counter een hele
    const gi = ramen.findIndex(r => r !== H && stokken.includes(r.wie));
    // de grondklap in Co-op: aan bij de stokspelers, 5 s afkoeling, en de golf van de gast doet bij de host zijn schade
    for (const r of ramen) if (stokken.includes(r.wie)){
      // zonder pvp (de verbinding weg) valt de afkoeling terug op die van de levels: dat apart melden
      const inPotje = await r.page.evaluate(() => !!pvp);
      meld(inPotje, r.wie + ': nog in het potje bij de grondklap');
      if (!inPotje) continue;
      const g = await r.page.evaluate(() => ({ aan: gkAan(), koel: (() => { const k = gkKoelT; gkKoelT = 0; gkFase = 'land';
        atkStok = 'grondklap'; atkFrame = STOK.ms.grondklap.length - 1; atkAcc = 0; dead = false; hurt = 0; gkStokStap(1);
        const uit = gkKoelT; gkKoelT = k; return uit; })() }));
      meld(g.aan && g.koel === 5, r.wie + ': de grondklap aan, 5 s afkoeling (' + JSON.stringify(g) + ')');
    }
    if (gi > 0 && !args.includes('--duel') && await tot(H.page, () => bandieten.some(b => mpcLeeft(b) && b.mpId != null && b.hp >= 3), null, 20000)){
      const d = await H.page.evaluate(p => {
        const b = bandieten.find(b => mpcLeeft(b) && b.mpId != null && b.hp >= 3), uit = [];
        for (const [st, hw] of [['slag', 0], ['stapslag', 1], ['draaislag', 0]]){
          const voor = b.hp; b.inv = 0; b.mpGemeld = 0; b.rust = 0;
          mpcTrefferVanGast({ p, a: 'bandieten', id: b.mpId, f: 'hitBandiet', g: [], st, sf: STOK.actief[st][0], co: 0, hw });
          uit.push(+(voor - b.hp).toFixed(2));
        }
        return uit.join() + (atkStok == null && stokHoutGast == null ? '' : ' (de stand van de host lekt)');
      }, gi);
      meld(d === '0.5,0.75,1', 'de stokslag van de gast bij de host: slag, Hardwood, counter (' + d + ')');
    }
    if (gi > 0 && !args.includes('--duel') && await tot(H.page, () => bandieten.some(b => mpcLeeft(b) && b.mpId != null), null, 30000)){
      const gk = await H.page.evaluate(p => {
        const b = bandieten.find(b => mpcLeeft(b) && b.mpId != null);
        if (!b) return 'geen bandiet';
        const uit = [];
        for (const [onder, sch, kn] of [[false, 0.5, 1], [true, 0.5, 1], [false, 1, 1.6]]){   // de laatste: Ground slam: heavier (GK.zwaar)
          if (b.hp < 2) b.hp = 3;
          const voor = b.hp; b.inv = 0; b.mpGemeld = 0; b.rust = 0;
          const x0 = onder ? b.x + 20 : b.x + 400, tot = onder ? b.x - 20 : b.x + 300;   // dir -1: onder als x tussen tot en x0
          mpcTrefferVanGast({ p, a: 'bandieten', id: b.mpId, f: 'hitBandiet', g: [], st: 'grondklap', sf: 15, co: 0, hw: 0, gk: [x0, tot, -1, sch, kn] });
          uit.push(+(voor - b.hp).toFixed(2), b.gkVan === x0 && b.gkKnock === kn ? 'van' : 'mis');
        }
        return uit.join() + (gkRaak ? ' (gkRaak lekt)' : '');
      }, gi);
      await ramen[gi].page.evaluate(() => { const r = gkRaak; gkInslag(); gkRaak = r; });   // de klap van de gast: de anderen zien hem ('gk')
      await wacht(800);
      const zie = await H.page.evaluate(() => gkFx.golven.length + gkFx.stof.length);
      meld(zie > 0, 'de host ziet de grondklap van de gast (' + zie + ' golven en wolken)');
      meld(gk === '0.5,van,1,van,1,van', 'de golf van de gast bij de host: gewoon, recht eronder en heavier (' + gk + ')');
      // de lijken: een dode vijand is binnen 6 s weg, bij de host en bij de gast
      const lid = await H.page.evaluate(() => {
        const b = bandieten.find(b => mpcLeeft(b) && b.mpId != null); if (!b) return null;
        for (let i = 0; i < 12 && mpcLeeft(b); i++){ b.inv = 0; b.rust = 0; MPC_ORIG.hitBandiet(b); }
        return mpcLeeft(b) ? null : b.mpId;
      });
      if (lid != null){
        await wacht(6500);
        const nog = [];
        for (const r of ramen) if (await r.page.evaluate(id => bandieten.some(b => b.mpId === id), lid)) nog.push(r.wie);
        meld(!nog.length, 'het lijk is binnen 6 s weg' + (nog.length ? ' (nog bij ' + nog.join() + ')' : ''));
      } else meld(false, 'het lijk: geen bandiet dood te krijgen');
    }
  }
  // de spelers: naar de dichtstbijzijnde vijand lopen en steken; R na game over
  const speler = ([stil, taai, sterf]) => {
    if (!pvp || !pvp.coop || !running) return;
    if (taai && pvp.coop.fase !== 'uit' && !dead) godMode = true;
    if (sterf && !window.__gestorven && pvp.coop.ronde >= 1 && pvp.coop.fase !== 'uit'){ window.__gestorven = true; godMode = false; lives = 1; hurtPlayer(true); }
    const lijst = MPC_LIJSTEN.filter(q => !q.los).flatMap(q => q.l()).filter(o => mpcLeeft(o));
    keys['ArrowLeft'] = keys['ArrowRight'] = false;
    if (stil || dead) return;
    // eerst de revive: het symbool pakken, of de revive-ton breken
    const S = pvp.coop.symbolen[0], rt = tonnen.find(t => t.revive && !t.weg);
    if (S || rt){
      const x = S ? S.x : rt.x, d = x - world;
      if (S) keys[d < 0 ? 'ArrowLeft' : 'ArrowRight'] = Math.abs(d) > 10;
      else if (Math.abs(d) > 140) keys[d < 0 ? 'ArrowLeft' : 'ArrowRight'] = true;
      else if (Math.abs(d) < 90) keys[d < 0 ? 'ArrowRight' : 'ArrowLeft'] = true;
      else { facing = d < 0 ? -1 : 1; startAttack(); }
      return;
    }
    let doel = null;
    for (const o of lijst) if (!doel || Math.abs(o.x - world) < Math.abs(doel.x - world)) doel = o;
    if (!doel) return;
    const d = doel.x - world;
    if (Math.abs(d) > 120) keys[d < 0 ? 'ArrowLeft' : 'ArrowRight'] = true;
    else if (Math.abs(d) < 60) keys[d < 0 ? 'ArrowRight' : 'ArrowLeft'] = true;   // te dichtbij: de steek gaat over hem heen
    else {
      facing = d < 0 ? -1 : 1;
      const laag = snakes.includes(doel) || scorps.includes(doel) || fosforSlangen.includes(doel) || hyenas.includes(doel);
      if (laag) zwaaiNu(); else startAttack();      // laag de lage zwaai, anders de stoot
    }
  };
  const meet = () => {
    const C = pvp && pvp.coop;
    if (!C) return null;
    const tel = {};
    for (const q of MPC_LIJSTEN){ const n = q.l().length; if (n) tel[q.k] = n; }
    return { fase: C.fase, ronde: C.ronde, score: C.score, kills: C.kills, dood: dead, levens: lives, tel, x: Math.round(world),
             tonnen: tonnen.filter(t => !t.weg).length, eind: C.eind };
  };
  if (args.includes('--duel') && args.includes('--duelwinkel')){ await duelWinkelProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--duel')){
    meld(await tot(H.page, () => pvp.fase === 'vecht' && running, null, 30000) && await tot(G.page, () => pvp.fase === 'vecht' && running, null, 30000), 'het Duel loopt bij allebei');
    meld(await H.page.evaluate(() => Math.round(world)) === -250 && await G.page.evaluate(() => Math.round(world)) === -2550, 'de host rechts, de gast links');
    meld(await tot(H.page, () => pvpAnderen().length === 1, null, 5000), 'de host ziet de gast');
    await G.page.evaluate(() => { godMode = false; invuln = 0; lives = 1; hurtPlayer(true); });
    meld(await tot(H.page, () => pvp.sc[0] === 1, null, 5000), 'de gast valt: de ronde naar de host');
    meld(await tot(G.page, () => pvp.ronde === 2 && pvp.fase === 'vecht' && pvp.sc[0] === 1, null, 8000), 'ronde 2 begint, de gast weet de stand');
    meld(await G.page.evaluate(() => /You 0  -  1 Opponent/.test(pvpEl('pvpscore').textContent)), 'de stand bij de gast: ' + await G.page.evaluate(() => pvpEl('pvpscore').textContent));
    if (stokken.includes('host')){                    // een stokslag van de host op de gast, die 200 px voor hem staat (de stapslag reikt ver)
      await wacht(2500);
      const hx = await H.page.evaluate(() => { laadWacht = false; godMode = false; return world; });   // de host blijft in deze opzet op het laadscherm staan (ook zonder stokken)
      await G.page.evaluate(hx => { laadWacht = false; godMode = false; invuln = 0; world = hx - 200; facing = 1; window.__l0 = lives; }, hx);
      await wacht(600);
      await H.page.evaluate(() => { facing = -1; startAttack(); });
      meld(await tot(G.page, () => lives < window.__l0, null, 3000), 'de stokslag van de host raakt de gast in het Duel');
    }
    for (const r of ramen){ if (r.fouten.size){ console.log(r.wie + ' fouten:'); for (const f of r.fouten) console.log('  ' + f); } }
    if (args.includes('--tlog')) for (const r of ramen){
      console.log(r.wie + ': tester-logging, ' + r.tlogRegels.length + ' regels:');
      for (const q of r.tlogRegels){ const { sleutel, ...rest } = q; console.log('  ' + JSON.stringify(rest)); }
    }
    loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return;
  }
  if (args.includes('--winkel')){ await winkelProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--hl')){ await hlProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--islotzien')){ await islotZienProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--geestzien')){ await geestZienProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--schildspeer')){ await schildSpeerProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--ardhizien')){ await ardhiZienProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--wardzien')){ await wardZienProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--kooiman')){ await kooiProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--wapen')){ await wapenProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--wijk')){ for (const [ok, t] of lobby) meld(ok, t); const [van, totM] = opt('--levels', '1-8').split('-').map(n => n - 1); await wijkProef(ramen, opt('--zwaar', 'normal'), van, totM); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--gloed')){ const [van, totM] = opt('--levels', '1-10').split('-').map(n => n - 1); await gloedProef(ramen, van, totM); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (vuur.length && !args.includes('--slang') && !args.includes('--schuil') && !args.includes('--ontwapen') && !args.includes('--terug') && !args.includes('--profiel') && !args.includes('--ep')){ await vuurProef(ramen, vuur); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--shove')){ await shoveProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--sperenzien')){ await sperenZienProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--kivuli')){ await kivuliProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--killbook')){ await killbookProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--tassen')){ await tassenProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--dsreset')){ await dsResetProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--terug')){ await terugProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--loskalebas')){ await losKalProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--multikill')){ await mkProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--tonproef')){ await tonProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--bennu')){ await bnProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--rugworp')){ await rugworpProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--dolkbreker')){ await dolkbrekerProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--wondlog')){ await wondLogProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--amuletdragen')){ await amuletDraagProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--flinch')){ await flinchProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--neer')){ await neerProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--teamhud')){ await teamHudProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--slagvast')){ await slagVastProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--kovuraak')){ await kovuRaakProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--arena')){ await arenaProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--patrouille')){ await patrouilleProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--markt')){ await marktProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--slang')){ await slangProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--missie')){ await missieProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--jeradi')){ await jeradiProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--shani')){ await shaniProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--dc')){ await dcProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--wc')){ await wcProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--kvronde')){ await kvRondeProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--arenakaart')){ await arenaKaartProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--tweekar')){ await tweeKarProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--heist')){ await heistProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--doodzicht')){ await doodZichtProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--karavaan')){ await karavaanProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--schuil')){ await schuilProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--trapzien')){ await trapZienProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--geheim')){ await geheimProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--zwaardduka')){ await zwaardDukaProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--kovuduka')){ await kovuDukaProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--kooihulp')){ await kooiHulpProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--baaskist')){ await buitProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--eigentoetsen')){ await eigenToetsenProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--plank')){ await plankProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--ontwapen')){ await ontwProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--nando')){ await nandoProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--reinier')){ await reiProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--zilverhart')){ await zhProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--klei')){ const [van, totM] = opt('--levels', '1-7').split('-').map(n => n - 1); await kleiProef(ramen, opt('--zwaar', 'hard'), van, totM); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--ep')){ await epProef(ramen); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--jasusi')){ await jasusiProef(H, G); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); process.exit(process.exitCode || 0); }
  if (args.includes('--elk')){ await elk(H, G); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  if (args.includes('--proef')){ await proef(ramen, lobby); loopt = false; await Promise.all(pompen); await browser.close(); srv.close(); return; }
  const profiel = args.includes('--profiel');
  if (profiel){
    for (const r of ramen) await tot(r.page, () => running && !laadWacht, null, 60000);
    await wacht(3000);                                    // de eerste beelden bakken: niet meetellen
    for (const r of ramen){
      await r.page.evaluate(() => {
        const M = window.__meet = { dt: [], js: [], vij: 0, t0: performance.now() };
        let vorig = 0;
        const o = safeLoop;
        safeLoop = function(now){
          const a = performance.now(); o(now); const b = performance.now();
          if (vorig) M.dt.push(now - vorig); vorig = now;
          M.js.push(b - a);
          if (M.js.length % 60 === 0){ let n = 0; for (const q of MPC_LIJSTEN) if (!q.los) for (const v of q.l()) if (mpcLeeft(v)) n++; M.vij = Math.max(M.vij, n); }
        };
      });
      r.cdp = await r.page.context().newCDPSession(r.page);
      await r.cdp.send('Profiler.enable');
      await r.cdp.send('Profiler.setSamplingInterval', { interval: 500 });
      await r.cdp.send('Profiler.start');
      r.lijnAan = true; r.lijn = {}; r.lijnT0 = Date.now();
    }
  }
  const t0 = Date.now();
  let volgendeShot = 0, nShot = 0;
  const doden = {}, wasDood = {}, revives = {};
  for (const r of ramen){ doden[r.wie] = 0; wasDood[r.wie] = false; revives[r.wie] = 0; }
  while ((Date.now() - t0) / 1000 < duur){
    await Promise.all(ramen.map(r => r.page.evaluate(speler, [stil, args.includes('--taai'), opt('--sterf', '').split(',').includes(r.wie)]).catch(e => r.fouten.add('speler: ' + e.message))));
    for (const r of ramen){
      const m = await r.page.evaluate(meet).catch(() => null);
      if (!m) continue;
      if (m.dood && !wasDood[r.wie]) doden[r.wie]++;
      if (!m.dood && wasDood[r.wie]) revives[r.wie]++;
      wasDood[r.wie] = m.dood;
      r.laatst = m;
    }
    const s = (Date.now() - t0) / 1000;
    if (shots && s >= volgendeShot){
      fs.mkdirSync(shots, { recursive: true });
      for (const r of ramen) await r.page.screenshot({ path: path.join(shots, r.wie + '_' + String(nShot).padStart(2, '0') + '.png') });
      nShot++; volgendeShot = s + 10;
    }
    if (args.includes('--debug') && Math.floor(s / 4) !== Math.floor((s - 0.5) / 4)) for (const r of ramen) console.log(r.wie, Math.round(s), JSON.stringify(await r.page.evaluate(() => {
      const l = MPC_LIJSTEN.filter(q => !q.los).flatMap(q => q.l().map(o => q.k + ':' + Math.round(o.x) + ':' + o.state + ':' + Math.round(o.base || 0) + ':' + (o.mpSoort || '-')));
      return { w: Math.round(world), lives, goud: pvp.coop.goud, kal: hppotionCarry, f: pvp.coop.fase, r: pvp.coop.ronde, ton: tonnen.filter(t => !t.weg).map(t => Math.round(t.x) + (t.revive ? 'R' : '')), rek: wapenrekken[0] && wapenrekken[0].n, l };
    })));
    if (args.includes('--groei') && s >= (ramen.__groeiT || 15)){
      ramen.__groeiT = (ramen.__groeiT || 15) + 15;
      for (const r of ramen){
        const g = await r.page.evaluate(() => {
          const G = window.__groei, nu = performance.now(), sec = (nu - G.t) / 1000;
          const uit = { fps: +(G.n / sec).toFixed(1), jsMs: +(G.js / Math.max(1, G.n)).toFixed(2), ronde: pvp.coop.ronde, fase: pvp.coop.fase,
                        heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, maat: {} };
          G.n = 0; G.js = 0; G.t = nu;
          for (const k of G.namen){ let v; try { v = eval(k); } catch (e) { continue; }
            const n = v == null ? 0 : v instanceof Map || v instanceof Set ? v.size : Array.isArray(v) ? v.length : typeof v === 'object' ? Object.keys(v).length : 0;
            if (n) uit.maat[k] = n; }
          const C = pvp.coop; uit.maat['C.losWeg'] = C.losWeg.size; uit.maat['C.gezien'] = C.gezien.size;
          return uit;
        }).catch(e => ({ fout: e.message }));
        console.log('groei ' + r.wie + ' ' + Math.round(s) + 's ' + JSON.stringify(g));
      }
    }
    if (H.laatst && H.laatst.eind) break;
    await new Promise(ok => setTimeout(ok, 100));
  }
  for (const r of ramen) r.net = await r.page.evaluate(() => ({
    ping: typeof pvpPings === 'function' ? pvpPings() : null, snel: typeof pvpSnelAan === 'function' ? pvpSnelAan() : false,
    baan: window.__baan })).catch(() => null);
  // per vertraging D: hoe ver het beeld afwijkt van de echte plek D ms eerder; de beste D en die afwijking
  const vergelijk = (beeld, echt) => {
    const paren = Object.keys(beeld).filter(k => echt[k] && echt[k].length > 30);
    let best = null;
    for (let D = 0; D <= 600; D += 10){
      let som = 0, n = 0;
      for (const k of paren){
        const e = echt[k]; let j = 0;
        for (const [t, x] of beeld[k]){
          const te = t - D;
          while (j < e.length - 2 && e[j + 1][0] < te) j++;
          if (te < e[0][0] || te > e[e.length - 1][0]) continue;
          const [t0, x0] = e[j], [t1, x1] = e[j + 1], xe = t1 > t0 ? x0 + (x1 - x0) * Math.max(0, Math.min(1, (te - t0) / (t1 - t0))) : x0;
          const f = Math.abs(x - xe); if (f > 300) continue;   // een sprong (een nieuwe plek, opstaan): telt niet
          som += f; n++;
        }
      }
      if (n && (!best || som / n < best.afwijking)) best = { vertraging: D, afwijking: +(som / n).toFixed(2), n };
    }
    return best;
  };
  // de andere Amirs: per venster wat hij van de anderen tekent tegen hun echte baan; de vijanden: elke gast tegen de host
  if (ramen.every(r => r.net)){
    const pak = (b, pre) => Object.fromEntries(Object.entries(b).filter(([k]) => k.startsWith(pre)));
    const echtAmir = Object.assign({}, ...ramen.map(r => pak(r.net.baan.echt, 'amir')));
    for (const r of ramen) r.net.volgt = {
      amir: Object.fromEntries(Object.keys(r.net.baan.beeld).filter(k => k.startsWith('amir_'))
              .map(k => [ramen[Number(k.slice(5))].wie, vergelijk({ [k]: r.net.baan.beeld[k] }, echtAmir)])),   // per andere speler: een doorgestuurde gast loopt een sprong verder achter
      vijanden: r !== ramen[0] ? vergelijk(pak(r.net.baan.beeld, 'v'), pak(ramen[0].net.baan.echt, 'v')) : null
    };
    for (const r of ramen) delete r.net.baan;
  }
  // nieuwe lapjes terwijl het spel liep (na het laadscherm): hoeveel, en de traagste
  for (const r of ramen){
    const L = await r.page.evaluate(() => window.__lapT || []).catch(() => []);
    const traag = L.reduce((m, x) => x[0] > m[0] ? x : m, [0]);
    meld(!L.some(x => x[0] > 4), r.wie + ': in het spel ' + L.length + ' nieuwe lapjes van meer dan 1 ms' + (L.length ? ', de traagste ' + traag[0] + ' ms (' + traag[1] + ', ' + traag[2] + ')' : ''));
    // de outfits van Mkuki: achter het laadscherm al gekleurd (MK_WARM), dus in het spel geen nieuwe lapjes
    const M = await r.page.evaluate(() => (window.__mkLapT || []).map(x => x.slice(0, 4).concat([x[4] > (window.__mkLapLaatst || 0) - 20000 ? 1 : 0]))).catch(() => []);
    const na = await r.page.evaluate(() => window.__mkLapNa || 0).catch(() => 0);
    if (na) console.log('     ' + r.wie + ': ' + na + ' outfitframes van Mkuki na het laadscherm alsnog gekleurd (NA_WARM, buiten het tekenen)');
    // met --hapert mag een zonekaart die nog onderweg is even wachten, maar de laatste 20 s moet alles op kleur zijn
    const Mlaat = M.filter(x => x[4]).length;
    meld(!M.length || (args.includes('--hapert') && !Mlaat), r.wie + ': in het spel ' + M.length + ' outfitframes van Mkuki die nog niet gekleurd waren, de laatste 20 s ' + Mlaat + (M.length ? ' (' + M.slice(0, 3).map(x => x.slice(0, 4).join(' ')).join('; ') + ')' : ''));
    // het spel telt zelf elk frame dat nog niet op kleur was (KLEURMIS): na het laadscherm hoort dat nul te zijn
    const K = await r.page.evaluate(() => typeof KLEURMIS === 'undefined' ? null : { n: KLEURMIS.n, wat: KLEURMIS.wat }).catch(() => null);
    if (K) meld(!K.n || args.includes('--hapert'), r.wie + ': ' + K.n + ' keer een frame zonder outfitkleur in beeld' + (K.n ? ' (' + K.wat.join(', ') + ')' : ''));
    // het oude tenue terwijl iemand een andere outfit draagt (zie __tenue): hoort niet voor te komen
    const T = await r.page.evaluate(() => Object.fromEntries(Object.entries(window.__tenue || {}).map(([k, t]) =>
      [k, { n: t.n, oud: t.oud, laat: t.t.filter(x => x > t.tl - 20000).length, reden: t.reden, vb: Object.fromEntries(Object.entries(t.vb).map(([a, s]) => [a, [...s]])) }]))).catch(() => ({}));
    for (const [wie, t] of Object.entries(T)){
      const pc = t.n ? (100 * t.oud / t.n).toFixed(1) : '0';
      // een plaatje dat nog onderweg is mag even het oude tenue geven (--hapert), maar het moet herstellen: de laatste 20 s niets
      meld(t.oud <= t.n * 0.01 || (args.includes('--hapert') && !t.laat), r.wie + ' ziet ' + wie + ' ' + t.oud + ' van de ' + t.n + ' keer (' + pc + '%) in het oude tenue in plaats van zijn outfit, de laatste 20 s ' + t.laat
        + (t.oud ? ' (' + Object.entries(t.reden).map(([a, n]) => a + ' ' + n + ': ' + t.vb[a].slice(0, 3).join(', ')).join('; ') + ')' : ''));
    }
  }
  if (profiel) for (const r of ramen){
    const sec = (Date.now() - r.lijnT0) / 1000; r.lijnAan = false;
    const M = await r.page.evaluate(() => {
      const M = window.__meet, srt = a => a.slice().sort((x, y) => x - y), pc = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0;
      const dt = srt(M.dt), js = srt(M.js), gem = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
      return { beelden: M.dt.length, fps: +(1000 / gem(M.dt)).toFixed(1), dtGem: +gem(M.dt).toFixed(1), dtP95: +pc(dt, 0.95).toFixed(1), dtMax: +pc(dt, 1).toFixed(0),
               haper: M.dt.filter(x => x > 50).length, jsGem: +gem(M.js).toFixed(2), jsP95: +pc(js, 0.95).toFixed(2), jsMax: +pc(js, 1).toFixed(1), vijMax: M.vij,
               heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null };
    });
    const { profile } = await r.cdp.send('Profiler.stop');
    // eigen tijd per functie (naam + regel), en de totale tijd (met wat ze aanroepen) via de boom
    const tijd = {}, per = {}, kind = {};
    const dts = profile.timeDeltas, smp = profile.samples;
    for (let i = 0; i < smp.length; i++) tijd[smp[i]] = (tijd[smp[i]] || 0) + (dts[i + 1] || 0) / 1000;
    const knoop = {}; for (const n of profile.nodes) knoop[n.id] = n;
    const sleutel = n => (n.callFrame.functionName || '(anon)') + ':' + (n.callFrame.lineNumber + 1);
    const tot_ = id => { const n = knoop[id]; let t = tijd[id] || 0; for (const c of n.children || []) t += tot_(c); n._tot = t; return t; };
    tot_(profile.nodes[0].id);
    const eigen = {}, totaal = {};
    for (const n of profile.nodes){
      const k = sleutel(n); eigen[k] = (eigen[k] || 0) + (tijd[n.id] || 0);
      // totaal alleen tellen als geen voorouder dezelfde functie is (recursie)
      totaal[k] = (totaal[k] || 0);
    }
    const ouder = {}; for (const n of profile.nodes) for (const c of n.children || []) ouder[c] = n.id;
    for (const n of profile.nodes){
      const k = sleutel(n); let o = ouder[n.id], rec = false;
      while (o != null){ if (sleutel(knoop[o]) === k){ rec = true; break; } o = ouder[o]; }
      if (!rec) totaal[k] += n._tot;
    }
    const alles = Object.values(tijd).reduce((a, b) => a + b, 0);
    const top = (o, n) => Object.entries(o).filter(([k]) => !/^\((idle|program|garbage collector|root)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, n)
      .map(([k, v]) => (100 * v / alles).toFixed(1).padStart(5) + '%  ' + k);
    const lijn = Object.entries(r.lijn).sort((a, b) => b[1].b - a[1].b);
    const bps = lijn.reduce((a, [, q]) => a + q.b, 0) / sec;
    console.log('\n== profiel ' + r.wie + ' (' + sec.toFixed(0) + ' s) ==');
    console.log(JSON.stringify(M));
    console.log('idle ' + (100 * (eigen['(idle):0'] || 0) / alles).toFixed(0) + '%, program ' + (100 * (eigen['(program):0'] || 0) / alles).toFixed(0) + '%, gc ' + (100 * (eigen['(garbage collector):0'] || 0) / alles).toFixed(0) + '%');
    console.log('verstuurd: ' + (bps / 1024).toFixed(1) + ' KB/s; ' + lijn.slice(0, 8).map(([k, q]) => k + ' ' + (q.n / sec).toFixed(1) + '/s ' + (q.b / sec / 1024).toFixed(2) + 'KB/s gem ' + Math.round(q.b / q.n) + 'B').join('; '));
    console.log('-- eigen tijd --\n' + top(eigen, 22).join('\n'));
    console.log('-- totaal (met aanroepen) --\n' + top(totaal, 30).join('\n'));
  }
  loopt = false;
  await Promise.all(pompen);
  for (const r of ramen){
    console.log('\n== ' + r.wie + ' ==');
    if (r.net) console.log('lijn: ' + JSON.stringify(r.net));
    console.log(JSON.stringify(r.laatst));
    console.log('doden: ' + doden[r.wie] + ', weer op: ' + revives[r.wie]);
    if (args.includes('--tlog')){
      console.log('tester-logging, ' + r.tlogRegels.length + ' regels:');
      for (const q of r.tlogRegels){ const { sleutel, ...rest } = q; console.log('  ' + JSON.stringify(rest)); }
    }
    if (r.fouten.size){ console.log('fouten:'); for (const f of r.fouten) console.log('  ' + f); }
    else console.log('geen fouten');
  }
  await browser.close(); srv.close();
})();
