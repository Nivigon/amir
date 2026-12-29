# Play Points (`PP`)

Testers verdienen punten met spelen en geven ze uit aan cosmetica in de **Wardrobe** in de lobby (de knop en het venster heten in het spel **Play Points Shop**, 06-12-2026) (Co-op, Duel en Co-op
solo). Het saldo staat in de Sheet "Amir testers log", tabblad **Play Points**, op de testernaam (`tlogWie`, kleine letters
zonder spaties), zodat het op elk apparaat met die naam hetzelfde is. Gebouwd op verzoek van de opdrachtgever (04-12-2026).

## Het scherm (26-12-2026)

De shop is een vol scherm (`#ppwin`, `ppWinVul`), hetzelfde vanuit de lobby (`ppWinOpen(tab, kies)`) en het hoofdmenu (`ppMenuOpen`,
knop `btnppmenu` met je saldo erop, `ppMenuSaldo`). Uit het hoofdmenu draait eronder de solo-lobby (`#start.ppmenu`), want daar
staan je outfit, tint en titel klaar; sluiten brengt je terug. Zolang de shop open is staat `#start` op `inert`.

- **Een klik past, en koopt nooit.** Wat je past staat in `pp.pas` (een outfit per wapen, een tint, een titel) en gaat niet naar de
  anderen. `ppKeus` geeft het gekozen ding van de tab met prijs, bezit en `zet`; `ppDoeHtml` maakt daar de knop onder Amir van:
  Wear, Buy en dan Confirm (`pp.zeker`, een dubbelklik telt niet), of bij te weinig punten een balk met wat je mist.
- **Tabs** (`PP_TABS`): Outfits, Skin, Titles (ook de verdiende), Fun en Guides (het Kill Book, pas als het script `gidsen: 1` meestuurt, `ppTabs`). Een nieuwe tab: een regel daar, een tak in `ppKeus` en in `ppVakHtml`.
- **Spear, Sticks en Torch** kiest welke outfits je bekijkt (`pp.wapen`), niet je wapen in de lobby. Kies je iets voor het andere wapen, dan
  wordt het alleen bewaard (`ppOutfitZet`).
- **Tekenen** gaat uit de lus van de lobby (`mpBroekStart` roept `ppTeken`): Amir elk beeld, van de stilstaande kaarten een per beeld.
  `ppWinVul` bouwt alleen opnieuw als er iets veranderde (`pp.html`) en houdt dan focus, scrollplek en een halve pin vast.
- **In een lobby met anderen** staat onderin wie er klaar is, met je eigen Ready (gast) of Start (host): `ppBalkToon`. Begint het
  potje, dan sluit de shop vanzelf.
- **Toetsen**: pijltjes lopen over de kaarten en passen meteen, Esc gaat een stap terug.
- **Je pin** staat achter How to earn. Test: `node tools/ppshop_test.js` (`--deel shop` of `solo`). Online: `node tools/mptest.js --shop --spelers 2`.

**In single player** draag je de outfit die je koos ook (`outfitEigen`, `outfitEigenKl`, `broekNu`; The Clay City, The Ember Road en The
Back Streets via `kleiCoopStart`), tot 26-12-2026 alleen je huidtint. De vuurspuwer houdt daar zijn eigen tenue, en een level met
`broekKeuze` zijn eigen keuze.

## De outfits van de vuurspuwer (27-12-2026)

Onder **Torch** staan de acht outfits van `VUUR_OUTFIT` (id's `vu4` tot `vu11`), getekend door `mpVuurTeken`. `ppWap` is het wapen dat je
bekijkt; onder Skin en Fun valt Torch terug op Mkuki, want hij heeft geen huidtint en geen bommetje. Tot 27-12-2026 waren ze allemaal
gratis. Wie er een droeg die hij niet kocht, krijgt vanzelf Baobab Smoke (`mpBroekEigen`). Geen cadeaupunten bij deze overgang (Tom).

## Punten, titels en bezit

- **Basis**: Mkuki Outfit 1, Homefinder en Baobab Smoke (`PP.basis`): iedereen heeft ze, ook een nieuwe speler, zonder regel in de Sheet. De andere outfits kosten punten (`PP.prijs`, dezelfde tabel als
  `PP_PRIJS` in het script: Outfit 2 en 3, Ice Warder, Moss Cleaver 50; Outfit 4, Firedancer 75; Outfit 5 en 6, Dawnbreaker,
  Show Stopper 100; van de vuurspuwer Palm Wine, Copper Flame en Hibiscus Flame 50, Dusk Kindler en White Blaze 75, Bone Ember 100, Sunbird 125; de huidtinten 40). Iets zonder prijs is van iedereen. De pijltjes in de lobby slaan wat je niet hebt over (`mpBroekVrij`),
  en wie alleen de basis heeft mag dezelfde outfit dragen als een teamgenoot (de naambordjes houden ze uit elkaar).
- **Verdienen** (alleen het script rekent, `ppVerdien`, een keer per regel op `rid`): alleen nog met spelen van Co-op, op
  verzoek van de opdrachtgever (05-12-2026). Een potje Survival (`eind` zonder episode) geeft 1 per drie gehaalde rondes
  (`PP_RONDES`, (`ronde - 1`) / 3 naar beneden: wie in ronde 3 sterft krijgt niets, in ronde 4 een; op verzoek van de opdrachtgever
  (06-12-2026), eerst was het 1 per ronde), een uitgespeelde episode of campaign (`eind` met `epAlles`, ook The Clay
  City solo) geeft `PP_EPISODE` (5, eerst 10). Een gewoon level, feedback en de eerste regel van de dag geven niets meer, en er is
  geen daglimiet. Een nieuwe naam begint met 20 (`PP_WELKOM`), ook de testers die er al waren. De designer verdient niets en bezit alles.
- **De designer bezit alles, ook wat er later bijkomt** (op verzoek van de opdrachtgever, 05-12-2026): elke outfit, elke huidtint, elke
  titel (de hele lijst `PP.titels` staat in zijn Wardrobe, en rollen kost hem niets) en elk toekomstig item in
  de Wardrobe. Een nieuw item vraagt daarom zijn bezit altijd via `ppHeeft(id)`, of voor een soort met een voorvoegsel via
  `ppBezitLijst(voor, alles)`, nooit via `pp.bezit` zelf; zo krijgt de designer het zonder extra werk.
- **Titels**: in de Wardrobe voor 1 punt een willekeurige titel uit `PP.titels` (`ppTitelRol`, nooit een die je al hebt). Een titel
  is geen naam maar een ondertitel: klein, schuin en gedempt onder je naam in hetzelfde naambordje (`mpNaamBak` met `titel`), en
  op je kaartje in de lobby. Per speler `pvp.titel`, bewaard als `amir.mptitel` (alleen als je hem bezit, `mpTitelEigen`) en als
  `{t: 'titel', n}` naar de anderen (`mpTitelZet`, `mpTitelAnder`). Een gekochte titel blijft in je bezit (`titel:<titel>`, hooguit
  32 tekens). Kiezen doe je in de lobby (ook in de lobby van Co-op solo, op verzoek 07-12-2026) onder je naamveld met pijltjes door je titels en No title (`mpTitelStap`,
  `mpTitelIkToon`, `#mptitelrij`); zonder titel staat daar **Title: none** met de knop **Buy in shop**, die de shop opent (altijd zichtbaar, zodat je weet dat titels bestaan). In de Wardrobe kan het ook met een klik. Op verzoek van de opdrachtgever (06-12-2026) vervingen de titels de
  grappige namen (`naam:<naam>`), en koos zij de lijst, ook uit de oude namen. Wie zo'n oude naam al kocht,
  heeft hem als titel (`ppTitels`); de andere oude items staan nog in de Sheet maar doen niets meer. De dobbelsteen naast het naamveld blijft gratis.
- **Pincode**: de eerste keer dat het spel voor een naam het saldo vraagt (`?actie=pp`), maakt het script een pin van vier
  cijfers; die staat in de shop achter How to earn. Een ander apparaat met dezelfde naam krijgt `fout: 'pin'` en vraagt hem in de
  Wardrobe. Bewaard per naam (`amir.pppin.<naam>`).
- **Testers** (alleen de designer): onder Multiplayer de knop Testers (`ppTesters`, `?actie=pp_alle`) met iedereen, zijn pin,
  saldo, verdiend en bezit, en +10 en +50 (`pp_geef`). Punten afhalen of een pin wissen doe je in de Sheet zelf.
- **Het cadeau van Tom** (op verzoek van de opdrachtgever, 06-12-2026), **alleen voor nieuwe spelers** (Tom, 28-12-2026): het script
  antwoordt een keer `nieuw: true`, bij de eerste vraag van een naam, en het apparaat onthoudt dat (`amir.ppnieuw.<naam>`, `PP_CADEAU.nieuwKey`)
  tot het cadeau binnen is. Van 26 tot 28-12-2026 kregen ook bestaande spelers het; die punten blijven staan. De eerste keer dat zo'n nieuwe speler de lobby van Co-op of
  Survival opent (niet het Duel), krijgt hij 50 punten (genoeg voor een outfit van 50) en de pop-up "Free points for you ...
  Kind regards, Tom" (`PP_CADEAU`, `ppCadeau`, `ppCadeauToon`). Zonder iets nieuws in het Apps Script: het spel koopt voor 1 punt
  een verborgen titel `titel:~tomcadeau1` als merkje (`pp_koop`; tot 26-12-2026 was het `naam:~tomcadeau1`, maar namen
  verkoopt het script niet meer, zodat een nieuwe tester niets kreeg; wie het oude merkje heeft krijgt het niet nog eens, `ppCadeauGehad`), zodat het bezit in de Sheet onthoudt dat deze naam het had, ook op
  een ander apparaat, en geeft daarna met `pp_geef` de 50 plus dat punt terug (wie 0 punten had krijgt eerst 1 om het merkje te
  kopen). Mislukt het geven na het merkje, dan onthoudt het apparaat het bedrag (`amir.ppcadeau.<naam>`) en probeert het de
  volgende keer opnieuw. Titels en namen met `~` staan niet in de Wardrobe (`ppBezitLijst`). Een volgend cadeau is een nieuw merkje.
  De designer krijgt niets.

Het wachtwoord van de designer gaat als hash mee (`TLOG.ww`); dat is een lichte drempel, geen beveiliging, net als het rolscherm.

Namen om op te grepen: `PP`, `pp`, `ppHeeft`, `ppVraag`, `ppKoop`, `ppWinVul`, `ppTesters`.

## Verdiende titels: Snake Stiller (`PP.verdiend`, 14-12-2026)

Een titel die je niet kunt kopen of rollen maar verdient: **Snake Stiller**, voor de Challenge van The Snake Pit op Hard (zie
`notities/arenameester.md`, "De Challenge"). In de shop staat onder Titles een blok **Earned titles** met elke verdiende titel:
op slot met hoe je hem krijgt, of goud met Wear. Gehaald staat hij ook gewoon tussen je titels (goud gerand, `.ppnaam.verdiend`).
Het script zet `titel:Snake Stiller` in je bezit bij `slang:hard` (actie `pp_slang`, stap 4 hieronder); tot dan telt hij op het
apparaat waar je hem haalde (`ppTitels` kijkt ook naar `slangHeeft('hard')`). Rollen (`ppTitelRol`) kiest alleen uit `PP.titels`.
Een nieuwe verdiende titel: een regel in `PP.verdiend` en een plek waar het spel hem geeft (in het script en in het spel).

## De Rosa Jihad Bomber (`BOMMER`, 11-12-2026)

Op verzoek van de opdrachtgever: een grapje voor 1 punt (`PP.prijs.bommer`), in de shop onder **Fun**. Het spel koopt hem als
verborgen titel `titel:~bommer` (`PP.merk`, 14-12-2026): een titel kent het script al (`PP_TITEL_PRIJS`, 1 punt), dus het Apps Script
hoeft er niets voor te kennen. Het script haalt het punt af en zet `titel:~bommer` in het bezit in de Sheet; `ppHeeft('bommer')` kijkt
naar beide namen, en de `~` houdt hem uit je titels. De prijs blijft daarom 1 (gelijk aan `PP.titelPrijs`). Eerst kocht het spel
`bommer`, maar dat stond niet in het geplaatste script, zodat de koop werd geweigerd. Een zwart bommetje met een roze strik, uit Grok (`items/bommer/bron/`, plaat cb6f5329,
met de tas van Kivuli als stijlreferentie, van wit geknipt); het lontje brandt in code: de vonk flikkert (`BOMMER.vonk`), een warme gloed en vonkjes die wegspatten (`BOMMER.vonkjes`), in de lobby en in het spel. Hij gaat nooit af.

- **Aan of uit**: wie hem heeft, zet hem aan met de knop in de shop of het vinkje onder de naam in de lobby (`#mpbom`, alleen
  zichtbaar als je hem hebt, `bomVinkToon`), bewaard op dit apparaat (`amir.bommer`, `bomAan`, `bomZet`).
- **Lobby**: aan staat hij deinend boven je Amir (en op je kaartje bij de anderen, `{t: 'bom', aan}`, ook naar een nieuwe gast en een
  terugkomer); Amir staat dan iets kleiner (`BOMMER.krimp`) zodat hij erboven past. De vuurspuwer krijgt hem in `mpVuurTeken` (27-12-2026, daarvoor had hij hem niet). Het hoofd wordt per plaatje gemeten (`bomKop`:
  de bovenste brede strook, niet de speerpunt).
- **In het spel**: emote 2 van het emote-menu (`EMOTE`, Y en dan 2, of klikken): 3 s boven je hoofd (`bomY`, `BOMMER.duur`), als je
  hem hebt gekocht (het vinkje is alleen voor de lobby), met een pop erin en wegpoffen aan het eind. Boven je levensbalk
  (`bomAmirTeken`); bij een teamgenoot boven zijn naambordje (`{t: 'bomy'}`, `bomAnderTeken`).
- **Het emote-menu** (`EMOTE`, 11-12-2026): Y opent een balkje met vijf vakjes, 1 tot 5 kiest (`e.code` Digit, dus ook AZERTY),
  of klikken; het sluit na 3 s, na een keuze of met nog eens Y. 1 is de flex (de emoji als icoontje): met de stokken
  `stokFlex`, met de speer `mkFlex` (zie `notities/personages.md`), met de fakkel `vaFlexStart` (zie `notities/vuurspuwer.md`), 2 de Rosa Jihad Bomber, 3 tot 5 nog leeg. In de sandbox met de speer en in
  Test 60 blijft Y het oefendoel.

## De huidtinten (`HUID`, 04-12-2026)

In de lobby staat onder de outfit een rij rondjes, een per tint (**Skin**, `mpHuidToon`, 05-12-2026): klik en Amir ernaast
draagt hem meteen; een tint die je nog niet hebt heeft een slotje en opent de Wardrobe. Met de speer en met de stokken
(05-12-2026, op verzoek: in elke lobby, ook City Survival, met elk wapen).
In de Wardrobe onder Skin tone: Mkuki (de huid zoals hij is, gratis), Ebony (40 punten, `huid_ebony`), Onyx (40 punten, `huid_onyx`, nog donkerder, 06-12-2026). Een
tint gaat met elke outfit samen en geldt overal waar Amir de Mkuki-skin draagt, ook in single player (`huidEigen`,
bewaard in `amir.mphuid`), en ook op het oude tenue van de stokken, bij elke outfit van de stoktribe (zie hieronder).

- **De zone**: `tools/mkuki_huid_zone.py` zet de huid als zevende zone (magenta) in elke zonekaart van de Mkuki-skin, ook
  de val en de kleine set. Een vol frame neemt de huid over van zijn `_lijf.png` (zonder speer), zodat de houten speer niet
  meekleurt. Draai het opnieuw na `tools/mkuki_spel_zones.py` of `tools/neer_zones.py`.
- **Het inkleuren**: per tint een kleurverloop in vier stappen over de luminantie van de huid (`HUID.lo` tot `HUID.hi`,
  een tabel per tint, `huidLut`), zodat de tekening blijft. In `mkZonen` krijgt de huid de luminantie in plaats van de
  helderste kleur, in `mkLap` de kleur uit de tabel. Zonder tint blijft de huid zoals hij is.
- **Als outfit**: een outfit met tint heet `<outfit>~<tint>` (`huidKl`, via `broekKleurVan`), zodat elke combinatie zijn
  eigen lapjes heeft. In Multiplayer staat de tint per speler in `pvp.huid` en gaat hij als `{t: 'huid', id}` naar de
  anderen (in `MP_DOOR`, bij een nieuwe gast en bij terugkomen); tekenen gaat met `mpBroekId(p)`.
- **Passen**: klik in de shop op een tint en een outfit, en Amir draagt de combinatie (`ppBeeldId`).
- **Afstellen (designer)**: in de tab Skin staan voor de designer per tint vier kleurkiezers, van schaduw naar licht
  (`huidAfstelZet`). Amir in de lobby toont het meteen; het blijft op dat apparaat (`amir.huidAfstel`, `huidAfstelLaad`)
  tot het in de code staat. **Copy for the code** geeft de regels voor `HUID.tinten` (`huidAfstelTekst`), Reset zet een tint
  terug op de code (`HUID_STANDAARD`). Een afgestelde tint krijgt een versie in zijn id (`mk1~ebony.3`, `huidVernieuw`), zodat
  geen lapje of memo de oude kleur nog toont. Testers zien alleen de tinten uit de code.
- **De tinten**: Ebony, diep donker, en Onyx, nog donkerder (06-12-2026, de vormen blijven leesbaar; Obsidian en Midnight waren te zwart), als extra om te kopen. Honey, Copper en Albino zijn op verzoek weer
  weggehaald (05-12-2026); een nieuwe tint is een regel in `HUID.tinten` en een prijs `huid_<id>` in `PP.prijs` en `PP_PRIJS`.

- **De stokken** (05-12-2026): de gebakken maskers van de stoktribe (`karakters/amir_vacht/`, `VACHT_BAK`) hebben de huid
  in het blauwe kanaal, naast de broek (rood) en de vacht (groen). `tools/vacht_bak.js` vindt hem met `huidMasker` (de
  kleurregel van `mkuki_huid_zone.py`, zonder broek en vacht, alleen het grote stuk lijf). Het hout van een stok heeft de
  kleur van de huid, dus een frame uit een stokset ligt naast hetzelfde frame uit de vier gewone stoksets (`BASIS`): alleen
  wat daar overal gelijk is, en in dit frame gelijk aan de gewone stokken, kan huid zijn. Zo blijft ook Kovu buiten de huid;
  de ardhi- en kovu-sets zijn daarom nu ook gebakken. `broekKleur` legt de tabel (`huidLut`) op de huid. Homefinder heeft
  zonder tint geen lapje; met een tint wel, voor alleen de huid (`broekKleurVan`, `vachtKl` met `geenBroek`). In single
  player draag je je gekozen outfit met je tint (`broekNu`, `outfitEigen`). Een frame zonder gebakken masker rekent de huid zelf
  (`broekMaskers`), dan zonder de vergelijking, en kan een houten stok meekleuren.

## Het stuk Apps Script

Het hangt aan dezelfde Sheet als de notities en de highscores (Extensies, Apps Script). Zolang het er niet in staat, zegt de
Wardrobe "No connection" en heeft iedereen alleen de basis.

Een item dat het spel wel verkoopt maar het script niet kent (geen prijs in `PP_PRIJS`, of de nieuwe versie is niet
geimplementeerd) weigert het script zonder foutcode (`{ ok: false }`). Dan zegt de shop **This item is not for sale yet, ask Tom**
en blijven de knoppen aan (`ppKoop`, 14-12-2026: eerder zei hij "No connection" en werden alle koopknoppen grijs, zodat het
leek of de klik niets deed). Een nieuw item in de shop is dus een regel in `PP_PRIJS` hieronder plus een nieuwe versie implementeren
(stap 6), of, kost het 1 punt, een verborgen titel via `PP.merk` (zoals de Rosa Jihad Bomber). Een klik terwijl het saldo nog laadt wacht daarop (vroeger telde hij stil niet); een tweede klik
terwijl een koop loopt telt niet (`pp.koopt`).

1. Bovenaan in de bestaande `doPost(e)`, boven de regel van de notities:

```js
  let ppH = null; try { ppH = JSON.parse(e.postData.contents); } catch (x) {}
  if (ppH && String(ppH.soort || '').indexOf('pp_') === 0) return notitieAntwoord(ppPost(ppH));
  try { ppVerdien(ppH); } catch (x) {}
```

2. In de bestaande `doGet`, naast de regel `if (p.actie === 'open') ...`:

```js
  if (p.actie === 'pp' || p.actie === 'pp_alle') return notitieAntwoord(ppGet(p));
```

3. Onderaan het script:

```js
// ---- Play Points: punten voor testers en de Wardrobe (PP in het spel) ----
const PP_TAB = 'Play Points';
const PP_PRIJS = { mk2: 50, mk3: 50, mk4: 75, mk5: 100, mk6: 100, icewarder: 50, mosscleaver: 50, firedancer: 75, dawnbreaker: 100, showstopper: 100,
  vu11: 50, vu5: 50, vu9: 50, vu6: 75, vu4: 75, vu8: 100, vu10: 125,
  huid_ebony: 40, huid_onyx: 40, bommer: 1 };
const PP_TITEL_PRIJS = 1, PP_WELKOM = 20, PP_EPISODE = 5, PP_RONDES = 3;
const PP_WW = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';   // TLOG.ww in het spel
const PP_KOP = ['naam', 'pin', 'punten', 'verdiend', 'uitgegeven', 'bezit', 'dag', 'vandaag', 'aangemaakt'];
function ppTab(){
  const ss = SpreadsheetApp.openById(NOTITIE_SHEET);
  let sh = ss.getSheetByName(PP_TAB);
  if (!sh){ sh = ss.insertSheet(PP_TAB); sh.appendRow(PP_KOP); sh.setFrozenRows(1); }
  return sh;
}
function ppNorm(n){ return String(n || '').toLowerCase().replace(/\s+/g, '').slice(0, 20); }
function ppDag(){ return Utilities.formatDate(new Date(), 'Europe/Amsterdam', 'yyyy-MM-dd'); }
function ppTekst(v){ return "'" + String(v).replace(/^[=+\-@']+/, ''); }   // als tekst, nooit een formule
function ppZoek(sh, naam){
  const n = sh.getLastRow() - 1;
  if (n < 1) return -1;
  const i = sh.getRange(2, 1, n, 1).getValues().map(r => String(r[0]).replace(/^'/, '')).indexOf(naam);
  return i < 0 ? -1 : i + 2;
}
function ppLees(sh, r){
  const v = sh.getRange(r, 1, 1, PP_KOP.length).getValues()[0];
  return { naam: String(v[0]).replace(/^'/, ''), pin: String(v[1]).replace(/^'/, ''), punten: Number(v[2]) || 0, verdiend: Number(v[3]) || 0,
    uitgegeven: Number(v[4]) || 0, bezit: String(v[5] || '').replace(/^'/, '').split('|').filter(Boolean), dag: String(v[6]).replace(/^'/, ''),
    vandaag: Number(v[7]) || 0, aangemaakt: v[8] };
}
function ppSchrijf(sh, r, o){
  sh.getRange(r, 1, 1, PP_KOP.length).setValues([[ppTekst(o.naam), o.pin ? ppTekst(o.pin) : '', o.punten, o.verdiend, o.uitgegeven,
    o.bezit.length ? ppTekst(o.bezit.join('|')) : '', o.dag ? ppTekst(o.dag) : '', o.vandaag, o.aangemaakt]]);
}
// zoek de tester, of maak hem (met het welkomstsaldo, nog zonder pin: die komt bij de eerste vraag van het spel)
function ppHaal(sh, naam){
  let r = ppZoek(sh, naam);
  if (r < 0){
    sh.appendRow([ppTekst(naam), '', PP_WELKOM, PP_WELKOM, 0, '', '', 0, ppTekst(ppDag())]);
    r = sh.getLastRow();
  }
  return r;
}
function ppMetLock(f){ const lock = LockService.getScriptLock(); lock.waitLock(10000); try { return f(); } finally { lock.releaseLock(); } }
function ppUit(o, extra){ return Object.assign({ ok: true, punten: o.punten, bezit: o.bezit }, extra || {}); }
// punten verdienen uit de regels van de tester-log (doPost); een regel telt een keer (rid), de designer verdient niets
function ppVerdien(h){
  if (!h || h.sleutel !== 'amir-tester-2026') return;
  const naam = ppNorm(h.tester);
  if (!naam || naam === 'designer') return;
  if (h.rid){ const c = CacheService.getScriptCache(); if (c.get('pp' + h.rid)) return; c.put('pp' + h.rid, '1', 21600); }
  if (h.soort !== 'eind') return;                                          // alleen het eind van een potje Co-op telt
  const ep = h.epAlles === true || h.epAlles === 'true';
  if (h.epLevel && !ep) return;                                            // game over in een episode: niets
  const erbij = ep ? PP_EPISODE : Math.floor(Math.max(0, (Number(h.ronde) || 0) - 1) / PP_RONDES); // episode uit, of een per drie gehaalde rondes Survival
  if (!erbij) return;
  ppMetLock(() => {
    const sh = ppTab(), r = ppHaal(sh, naam), o = ppLees(sh, r);
    o.punten += erbij; o.verdiend += erbij;
    ppSchrijf(sh, r, o);
  });
}
// doGet: actie=pp (saldo, en de eerste keer een pin) of actie=pp_alle (de designer: iedereen)
function ppGet(p){
  if (p.actie === 'pp_alle'){
    if (p.ww !== PP_WW) return { ok: false };
    const sh = ppTab(), n = sh.getLastRow() - 1, l = [];
    for (let r = 2; r < n + 2; r++) l.push(ppLees(sh, r));
    return { ok: true, testers: l };
  }
  const naam = ppNorm(p.naam);
  if (!naam || naam === 'designer') return { ok: false };
  return ppMetLock(() => {
    const sh = ppTab(), r = ppHaal(sh, naam), o = ppLees(sh, r);
    if (!o.pin){ o.pin = String(1000 + Math.floor(Math.random() * 9000)); ppSchrijf(sh, r, o); return ppUit(o, { pin: o.pin, nieuw: true }); }
    if (String(p.pin || '') !== o.pin) return { ok: false, fout: 'pin' };
    return ppUit(o, { pin: o.pin });
  });
}
// doPost met soort pp_koop (iets kopen) of pp_geef (de designer geeft punten)
function ppPost(h){
  if (!h || h.sleutel !== 'amir-tester-2026') return { ok: false };
  if (h.soort === 'pp_geef'){
    if (h.ww !== PP_WW) return { ok: false };
    const naam = ppNorm(h.naam), d = Math.round(Number(h.punten) || 0);
    if (!naam) return { ok: false };
    return ppMetLock(() => {
      const sh = ppTab(), r = ppHaal(sh, naam), o = ppLees(sh, r);
      o.punten = Math.max(0, o.punten + d); if (d > 0) o.verdiend += d;
      ppSchrijf(sh, r, o); return ppUit(o);
    });
  }
  if (h.soort !== 'pp_koop') return { ok: false };
  const naam = ppNorm(h.naam), item = String(h.item || '');
  const isTitel = item.indexOf('titel:') === 0 && item.length > 6 && item.length <= 38 && item.indexOf('|') < 0;
  const prijs = isTitel ? PP_TITEL_PRIJS : PP_PRIJS[item];
  if (!naam || !prijs) return { ok: false };
  return ppMetLock(() => {
    const sh = ppTab(), r = ppZoek(sh, naam);
    if (r < 0) return { ok: false, fout: 'pin' };
    const o = ppLees(sh, r);
    if (!o.pin || String(h.pin || '') !== o.pin) return { ok: false, fout: 'pin' };
    if (o.bezit.indexOf(item) >= 0) return ppUit(o);
    if (o.punten < prijs) return { ok: false, fout: 'saldo', punten: o.punten, bezit: o.bezit };
    o.punten -= prijs; o.uitgegeven += prijs; o.bezit.push(item);
    ppSchrijf(sh, r, o); return ppUit(o);
  });
}
```

4. **The Snake Pit** (14-12-2026, `SLANG_OPSLAG` in het spel): in `ppPost`, direct boven de regel
   `if (h.soort !== 'pp_koop') return { ok: false };`:

```js
  if (h.soort === 'pp_slang') return ppSlang(h);
```

   en onderaan het script:

```js
// ---- The Snake Pit: wat een tester gehaald heeft (de lessen en de Challenge), gratis in zijn bezit (SLANG_OPSLAG in het spel) ----
// Hard geeft ook de titel Snake Stiller, die niet te koop is
const PP_SLANG = ['slang:les1', 'slang:les2', 'slang:les3', 'slang:easy', 'slang:normal', 'slang:hard'];
function ppSlang(h){
  const naam = ppNorm(h.naam), item = String(h.item || '');
  if (!naam || naam === 'designer' || PP_SLANG.indexOf(item) < 0) return { ok: false };
  return ppMetLock(() => {
    const sh = ppTab(), r = ppZoek(sh, naam);
    if (r < 0) return { ok: false, fout: 'pin' };
    const o = ppLees(sh, r);
    if (!o.pin || String(h.pin || '') !== o.pin) return { ok: false, fout: 'pin' };
    const erbij = item === 'slang:hard' ? [item, 'titel:Snake Stiller'] : [item];
    let nieuw = false;
    for (const x of erbij) if (o.bezit.indexOf(x) < 0){ o.bezit.push(x); nieuw = true; }
    if (nieuw) ppSchrijf(sh, r, o);
    return ppUit(o);
  });
}
```

5. **De guides van het Kill Book** (28-12-2026, `notities/kill-book.md`), twee kleine wijzigingen. In `PP_PRIJS` een regel erbij, voor de sluitende `};`
   (en een komma achter `bommer: 1`):

```js
  gids_sand: 5, gids_nightfang: 5, gids_moonwind: 5, gids_stoneglow: 5, gids_scorpion: 5, gids_hyena: 5,
  gids_bandit: 5, gids_whip: 5, gids_chaser: 5, gids_shield: 5, gids_crossbow: 5, gids_cage: 5, gids_jasusi: 5
```

   en `ppUit` wordt (de `gidsen: 1` zet de tab Guides in het spel aan):

```js
function ppUit(o, extra){ return Object.assign({ ok: true, gidsen: 1, punten: o.punten, bezit: o.bezit }, extra || {}); }
```

6. **De stukken van een bladzijde in het Kill Book** (29-12-2026, `KBS` in het spel, `notities/kill-book.md`). In `ppPost`, direct boven de regel
   `if (h.soort !== 'pp_koop') return { ok: false };`:

```js
  if (h.soort === 'pp_stuk') return ppStuk(h);
```

   en onderaan het script:

```js
// ---- het Kill Book: de gevonden stukken van de bladzijde van een elite, gebonden aan de speler (KBS in het spel) ----
// elke id van kleine letters: een nieuwe elite of een zeldzaam wezen vraagt hier niets meer
const PP_STUK = /^stuk:[a-z]{2,20}:[1-7]$/;
function ppStuk(h){
  const naam = ppNorm(h.naam), item = String(h.item || '');
  if (!naam || naam === 'designer' || !PP_STUK.test(item)) return { ok: false };
  return ppMetLock(() => {
    const sh = ppTab(), r = ppZoek(sh, naam);
    if (r < 0) return { ok: false, fout: 'pin' };
    const o = ppLees(sh, r);
    if (!o.pin || String(h.pin || '') !== o.pin) return { ok: false, fout: 'pin' };
    if (o.bezit.indexOf(item) < 0){ o.bezit.push(item); ppSchrijf(sh, r, o); }
    return ppUit(o);
  });
}
```

   Tot dit erin staat, bewaart alleen het apparaat de stukken; daarna stuurt het spel ze vanzelf na, zodra je het Kill Book opent.

7. Opslaan, en dan **Implementeren, Implementaties beheren**, potloodje bij de bestaande implementatie, **Versie: Nieuwe
   versie**, Implementeren (zo blijft de URL in `TLOG.url` hetzelfde).

Nagemeten met dit script in een nagebootste Sheet en het spel in Chromium: verdienen (ook een dubbele regel die niet telt),
de pin, kopen, een naam rollen, een ander apparaat met en zonder pin, en het overzicht Testers met +50.
