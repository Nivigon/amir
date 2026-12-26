# De vechtende stadswacht (WV, Test 113)

Een proef: de stadswacht van Ishmul als vijand (Tom, 22-12-2026). Misschien wordt hij de basis van een nieuw soort vijand naast de
bandieten en hun beesten. Hij staat in Test 113, in de sandbox (City guard (fights)) en in Stad 25, waar de
wacht met de caracal na het loslaten deze vechtende wacht wordt (`groei`, zie `notities/caracal.md`). Nog niet in Co-op.

Code: `WV`, `wvLijst`, `makeWachtv`, `updateWachtv`, `wvAanval`, `hitWachtv`, `wvDuwRaak`, `wvTeken`, het paneel `wvPaneelStap`.
Spawn: `k: 'wachtv'`. Frames: `karakters/stadswacht/vecht/{loop,steek,duw}/`, uit `tools/stadswacht_vecht.py`.
Test: `node tools/stadswacht_vecht_test.js [uitmap]`.

## Hoe hij vecht

- **Hij heerst over de afstand.** De steek reikt 1,5 Amir voor hem uit, plus de slide (`WV.zet.slide`, 0,45 Amir) met stof onder
  zijn voeten. Hij begint op 86% van dat bereik (`marge`), rond 1,7 Amir.
- **Eerlijk:** bij het begin van de steek liggen richting en afstand vast. Op tijd terugstappen werkt dus altijd. De speer gaat op
  borsthoogte, dus gebukt ga je eronderdoor.
- **Dichtbij** (binnen 0,85 Amir) duwt hij met de steel: geen schade, wel zo'n 1,3 Amir terug, weer in zijn bereik.
- **Na de steek** hangt hij `open` (0,7 s), hijgend (regel 19). Drie levens; na twee treffers achter elkaar volgt meteen de duw.
- Achter hem heb je 0,28 s voor hij zich omdraait (`keer`).
- **Guard: tune** (`wachtTune: true`, rechtsonder): schuiven voor de slide, de waarschuwing, het open moment, de rust en de duw.
  Bewaard in de browser (`amir_wv_zet`).

## Bewust nog niet

- Een ronde slag: Reinier heeft al een draaizwaai, en hij reikt niet verder dan de steek. Bewaard voor als zijn rug te makkelijk
  blijkt, of voor een hoofdwacht.
- Een eigen sterfanimatie, een geraakt-animatie en een zichtbare wond (Tom wil een verwonding): hij zakt nu weg en vervaagt.
- Een eigen herstel na de steek: nu dezelfde beelden achterstevoren.
- Co-op en de lijsten van Co-op (`mpcUpdate`), de sluipaanval en de executie.

## De bron

`karakters/stadswacht/bron/vecht/*.jpg` zijn beelden uit de browser, niet uit de originele mp4. Bij goedkeuring de clips downloaden en
hieruit opnieuw knippen. Grok Imagine, 22-12-2026, vanaf het ontwerp `bron/dorne_basis_3c76f90d_hoofd15.png`:

| wat | Grok-ID |
| --- | --- |
| gevechtshouding (beeld) | 3234cbcd-5ae7-499e-87c9-c63f936b2459 |
| piek van de steek (beeld) | c4f854d0-bdec-4dd5-932e-a4cb580dd7bc |
| piek van de duw (beeld) | f5160f46-9209-48be-bedd-1c75f36d3053 |
| aanloop van de duw (beeld) | 3d01d3ec-ab01-4718-8a3b-dad6729dcea0 |
| clip steek | 58b36231-6607-4c38-8049-bb24b28bfbce |
| clip duw, houding naar aanloop (`aanloop`) | 297a84e1-a3ef-400c-9b2a-75865ab622c3 |
| clip duw, aanloop naar piek (`duw`) | d3c87287-cfb9-48e3-b5c3-045f0e1bab80 |
| clip loop (lus van 17 clipframes) | cd1c2eb5-00b6-4c2a-a201-5154fce76c86 |
| afgekeurd: duw in een clip | 4c77990c-988e-4ac9-bce7-9ea0fc8a9246 |
