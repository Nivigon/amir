# De slang in de kruik: Mfezi als quest in Survival en Co-op (`SLQ`), en de gifklier

Gebouwd op 1-1-2027. Kop: `// ---- de slang in de kruik (SLQ)`. Tests: `node tools/mfezi_quest_test.js [map] [--kaart dye|ishmul|raid|heist|toren]` (alleen) en
`node tools/mptest.js --slang [--raam] --cb --spelers 2 --vuur gast [--kaart ishmul|raid|dye]` (samen).

**Nog niet live**: `SLQ_LIVE` staat uit en wacht op een eigen ja van Tom. Dan is er geen quest, geen regel in de lobby, geen bladzijde in het Kill Book en geen takel in Ishmul. Proberen (alleen spelen): `?gilded`
achter het adres; de tests doen dat zelf. Live zetten: `SLQ_LIVE` op true.

## Wat Tom wil (1-1-2027)
- Bibi Shani geeft de quest en meldt dat een zeldzame slang gespot is. Beloning: een antidote, een Better Gourd en goud. Iedereen krijgt de hele uitbetaling.
- Bij 2 van de 7 winkelbezoeken, nooit twee keer achter elkaar (2-1-2027, eerst eens per 8), in te stellen door de designer in de lobby. Mag vaker per potje.
- Mfezi komt bovenop de ronde, in welk level je ook zit.
- Ze komt alleen als iemand de quest aanneemt, net als bij Joyembe (2-1-2027): een extra uitdaging waar je zelf voor kiest, met kans op een extra beloning. Geen extra waarschuwing voor de groep inbouwen.
- Idee voor later, de story mode: de quest oppakken en dan zelf naar haar op zoek gaan.
- Ze kan vaker in een potje komen. De tweede keer zegt Shani dat er alweer een is en dat er een kolonie moet zitten (`slqKeer`, `C.slqTel` telt de aangenomen keren).
- De gifklier valt altijd, voor Torch (olie in de kalebas) en voor de speer (een flesje van Jeradi's gewone gif); stokken krijgen nog niets. Zonder quest vooraf: "Someone might know what to do with this". Pas bij Jeradi zie je wat het doet, met de keuze
  "Offer him the gland" of "Open shop".
- Ze komt uit de kruik of uit het zijraam met de takel. The Raid heeft geen luiken, daar alleen de kruik; de andere maps een luik maken of alleen kruiken.

## Keuzes van Claude
- **Kruik of raam** is een knikkerzak (`slqPlek`), een op een. De takel hangt in Ishmul (ook The Heist) aan het huis links van de brug (`rol: 'r'`). In Kofara alleen de kruik: bij elke muur staat een kraam of galerij in
  de weg, of ze houdt te weinig straat over. Is er niemand binnen 6,5 Amir, dan de kruik; blijft iedereen 12 s weg bij het raam, dan komt ze onder de straat door.
- **Niets verklapt waar ze zit** (Tom, 1-1-2027): "hides in jars" is "veel te revealing". In het Kill Book staat bij haar alleen TBA (`tba` in `KB.soorten`); Claude haalde de kruik daarom ook uit de naam, de teksten en het log van de quest.
- Naam "The Gilded Spitter", de teksten, 25 goud, en een giftand als bewijs (ze duikt weg, dus geen kop). Ieder heeft zijn eigen tand; de anderen zien hem niet.
- Een speler neemt aan voor het hele team. Neemt niemand aan, dan vervalt het aanbod als de winkel dichtgaat. Raap je de tand niet op, dan heb je hem bij de volgende winkel vanzelf.
- Nooit in dezelfde ronde als Joyembe of een karavaan; met een andere elite alleen als het de laatste ronde voor de winkel is. Niet op de kaarten The Ember Road (karavaan) en de arena.
- Blijft iedereen bij haar kruik weg, dan komt ze na 9 seconden zelf onder de straat door. Ze houdt in Survival de staartzwiep van Test 2, zonder de geparkeerde dreiging.
- Jeradi vult met de klier de hele kalebas en laat elke slok feller branden. Hij is er het volgende winkelbezoek zeker, tenzij hij in de lobby uitstaat (dan valt er geen klier).
- Speer met een volle tas: Jeradi smeert het gif er meteen op; zijn de speren al vers vergiftigd, dan houdt hij de klier. De klier valt zeker (100%): hoe zeldzaam hij is bepaalt `slqVaak`.
- **Beelden**: de klier is ontwerp B van Tom (2-1-2027, gebogen met schubben, `design/quests/gifklier.webp`, origineel in `design/quests/bron/`, het middelste). De tand is **voorlopig** Shani's tand in amber: Tom koos geen van de twee ontwerpen. Nieuwe beelden vragen Toms ja (Grok).

## Hoe het werkt
- **De lobby**: `slqVaak` (0 bij 2 van de 7 winkels, 1 eens in de 8, 2 elke winkel, 3 uit), blok Shop, Visitors. De kans is een knikkerzak (`SLQ.vaak`), nooit twee keer raak achter elkaar (`slqTrek`; Tom, 2-1-2027).
- **De host** houdt `pvp.coop.slq` bij: `st` wacht, er of tand, `n` (de ronde), `open` (wie zijn beloning nog haalt). `slqShani` hangt in `shaniHostStap`, `slqRonde` in `mpcRonde`
  en `heistHostStap`, `slqSpawn` in `mpcSpawn`, `slqDood` via `qstKill`.
- **Ieder voor zich**: `C.slqMij` is dezelfde stand als `qst.mfezi` en gaat mee bij een refresh (`slqBewaar`, `slqHerin`, `slqHerstel`). `qstAan()` is in Survival en Co-op alleen aan door `slqAan()`.
- **Een quest** kan sindsdien ook `beide` (je krijgt alles in `keuze`), `samen` (niet op te geven), `dingImg` en `klaar()` hebben.
- **Een ding voor jou alleen** op straat: `losTasZet` met `d.eigen` en een vast nummer (`SLQ.id`); oppakken gaat zonder de host.
- **Haar gif samen**: de host denkt, de stand gaat met `reinieren` mee. Druppels, spetters, grond en geluid gaan als bericht `mfe`; vliegen, raken en plassen rekent ieder zelf
  (`slqStap`, `mfeFxKern`, met `mfeStil` aan zodat niets dubbel gaat). Een druppel die brandt of raakt verdwijnt overal met `mfeWeg`. De staart raakt via `mfeZwiepRaak`, ook bij ieder zelf.
- **De klier**: `slqKlier*`. De host weet wie er een heeft (`C.slqKlier`), zodat `jerBesluit` ja zegt.
