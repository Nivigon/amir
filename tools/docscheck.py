#!/usr/bin/env python3
"""Kijkt de documentatie na (CLAUDE.md, README.md en notities/).

    python3 tools/docscheck.py                       alles nakijken
    python3 tools/docscheck.py --tegen origin/main   ook: is de documentatie meegegaan met de code
    python3 tools/docscheck.py --hook                voor de Stop-hook van Claude Code (zie .claude/hooks/)

FOUT     stuk: een verwijzing naar een notitie die niet bestaat, een em-dash, een te lange CLAUDE.md,
         of iets om op te rapen dat achter decor kan verdwijnen (de laag van de vondsten, vondstenTeken), of een
         veranderd plaatje of geluid waarvan offline-assets.json nog de oude hash heeft, of een decorplaat (png)
         die nieuwer is dan zijn webp (tools/decor_webp.py), of een gewoon level met een vijand die de
         offline-download van spelers overslaat (ALLEEN_TEST in tools/gen-offline-manifest.py)
LET OP   waarschijnlijk verouderd: een codenaam uit de index die niet meer in de code staat, een
         notitie waar niets naar verwijst, of code die veranderde zonder dat de documentatie meeging

Het script verandert niets, het meldt alleen. Exitcode 1 bij een FOUT.
"""
import hashlib, json, os, re, subprocess, sys

import importlib

import decor_webp, figuur_palet

gen_offline = importlib.import_module('gen-offline-manifest')
gen_snij = importlib.import_module('gen-snij')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

CLAUDE_MAX = 130                      # regels; daarboven hoort het stuk in een notitie
DOCS = ('CLAUDE.md', 'README.md', 'notities/')
CODE = ('index.html', 'sw.js', 'tools/')
OVERZICHT = ['CLAUDE.md', 'notities/index.md', 'notities/levels.md', 'notities/vijanden.md',
             'notities/personages.md', 'notities/wapens.md', 'notities/audio.md', 'notities/art-stijl.md',
             'notities/regels.md', 'notities/besluiten.md']

fout, let = [], []


def lees(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def notities():
    return sorted('notities/' + f for f in os.listdir('notities') if f.endswith('.md'))


def check_basis():
    docs = ['CLAUDE.md', 'README.md'] + notities()
    alle = {p: lees(p) for p in docs}

    # em-dashes (regel 5)
    for p, t in alle.items():
        for n, regel in enumerate(t.split('\n'), 1):
            if '\u2014' in regel:
                fout.append(f'{p}:{n}: em-dash, gebruik een komma of haakjes')

    # verwijzingen naar notities die niet bestaan
    for p, t in alle.items():
        regels = t.split('\n')
        for i, regel in enumerate(regels):
            if 'branch' in regel + ' '.join(regels[i + 1:i + 2]):   # een notitie op een andere branch, met opzet
                continue
            for ref in re.findall(r'notities/[\w\-]+\.md', regel):
                if not os.path.exists(ref):
                    fout.append(f'{p}: verwijst naar {ref}, maar die bestaat niet')

    # CLAUDE.md blijft kort
    n = alle['CLAUDE.md'].count('\n')
    if n > CLAUDE_MAX:
        fout.append(f'CLAUDE.md is {n} regels (max {CLAUDE_MAX}): zet de details in een notitie')

    # wezen: notities waar geen overzicht naar verwijst
    gezien = set()
    for p in OVERZICHT:
        if os.path.exists(p):
            gezien |= set(re.findall(r'notities/[\w\-]+\.md', lees(p)))
    for p in notities():
        if p not in gezien:
            let.append(f'{p}: geen overzicht verwijst ernaar (zet hem in notities/index.md, of verplaats hem naar notities/archief/)')

    # codenamen uit de index die niet meer in de code staan
    code = lees('index.html') + lees('sw.js')
    for root, _, files in os.walk('tools'):
        for f in files:
            if f.endswith(('.py', '.js')):
                try:
                    code += lees(os.path.join(root, f))
                except UnicodeDecodeError:
                    pass
    namen = set(re.findall(r'`([A-Za-z_][A-Za-z0-9_]{3,})`', lees('notities/index.md')))
    for naam in sorted(namen):
        if naam not in code:
            let.append(f'notities/index.md: `{naam}` staat niet (meer) in de code')


# Wat er in de tekenlus tussen vondstenTeken en Amir mag staan: geen decor, want dat dekt een vondst af.
NA_VONDSTEN = {'zichtTeken', 'sneakTeken', 'javDraw', 'drawSweepDust', 'gkStofAchter', 'amirSchaduw', 'rugSpeerTeken',
               'schildTeken', 'pvpSchaduwen', 'drawLichtkaart', 'mentorTeken', 'bnTekenAchter', 'zhTeken', 'vsPlasTeken',
               'islotTeken'}
VONDSTEN = ('drawKisten', 'drawMunt', 'drawLosTassen')     # alleen vanuit vondstenTeken


def check_vondsten():
    """Alles wat je kunt oprapen staat op een laag, na al het decor achter Amir."""
    code = re.sub(r'(?<!:)//[^\n]*', '', lees('index.html'))
    lus = re.search(r'\n    vondstenTeken\(groundY, scale, cx\);(.*?)const amirTekenNu = ', code, re.S)
    if not lus:
        fout.append('de tekenlus: vondstenTeken staat niet (meer) voor amirTekenNu')
        return
    for naam in re.findall(r'\b(\w*(?:Teken|[dD]raw|Schaduw|Achter)\w*)\(', lus.group(1)):
        if naam not in NA_VONDSTEN:
            fout.append(f'de tekenlus: {naam} komt na vondstenTeken, zo verdwijnt een vondst erachter. Zet decor '
                        'erboven; is het geen decor, zet de naam dan in NA_VONDSTEN (tools/docscheck.py)')
    # een uitzondering: het kistje van Joyembe (voor = true) staat met opzet voor zijn lijk en de vijanden (Tom, 1-1-2027)
    code = code.replace('drawKisten(groundY, scale, cx, true);', '')
    for naam in VONDSTEN:
        if len(re.findall(r'(?<!function )\b' + naam + r'\(', code)) != 1:
            fout.append(f'{naam} hoort precies een keer getekend te worden, in vondstenTeken')


def gewijzigd(tegen):
    """Bestanden die op deze branch anders zijn dan `tegen`, ook wat nog niet gecommit is."""
    def git(*a):
        r = subprocess.run(['git', *a], capture_output=True, text=True)
        return r.stdout.split() if r.returncode == 0 else None
    basis = git('merge-base', 'HEAD', tegen)
    basis = basis[0] if basis else tegen
    namen = git('diff', '--name-only', basis)
    if namen is None:
        return None
    return set(namen) | set(git('ls-files', '--others', '--exclude-standard') or [])


def check_lijst(tegen):
    """Elk asset dat op deze branch veranderde staat met zijn nieuwe hash in offline-assets.json. Anders houdt sw.js het nieuwe
    bestand voor een verkeerd bestand, en blijft de speler het oude uit zijn cache zien (de ren van de vuurspuwer, 23-12-2026)."""
    namen = gewijzigd(tegen)
    if namen is None:
        return
    J = json.loads(lees('offline-assets.json'))
    lijst = dict(zip(J['assets'], J['hashes']))
    for n in gen_snij.controle(sorted(namen)):
        fout.append(f'{n}: de bijgesneden versie in snij/ is nog van het oude plaatje (het spel laadt die), draai python3 tools/gen-offline-manifest.py')
    for n in sorted(namen):
        if n not in lijst:
            continue
        if os.path.exists(n):
            with open(n, 'rb') as f:
                if hashlib.sha1(f.read()).hexdigest()[:8] == lijst[n]:
                    continue
        fout.append(f'{n}: offline-assets.json heeft nog de oude versie, draai python3 tools/gen-offline-manifest.py')


# levels die alleen de designer ziet (het Test Lab)
TESTREEKS = r'(?:TEST|BAB|MUR|REI|REINA|STAD|NANDO|JOYEMBE|VUUR)_\d+'


def check_alleen_test(html=None):
    """Wat de offline-download voor spelers overslaat (ALLEEN_TEST in gen-offline-manifest.py) mag alleen in een testlevel
    staan. Een testlevel dat een gewoon level kopieert (stringify(STAD_24)) telt als gewoon level."""
    J = json.loads(lees('offline-assets.json'))
    if J.get('alleenTest') != list(gen_offline.ALLEEN_TEST):
        fout.append('offline-assets.json: alleenTest is anders dan ALLEEN_TEST, draai python3 tools/gen-offline-manifest.py')
    regels = (html if html is not None else lees('index.html')).split('\n')
    van, naam = [], None                   # per regel: in welk testlevel hij staat, of None
    for r in regels:
        m = re.match(r'const (' + TESTREEKS + r')\s*=', r)
        if m:
            naam = m.group(1)
        van.append(naam)
        if naam and re.search(r'^\}|\};?\s*(//.*)?$', r) and (r.startswith('}') or m):
            naam = None
    gewoon = {k for r, n in zip(regels, van) if n is None
              for k in re.findall(r'stringify\((' + TESTREEKS + r')(?:\.spawns)?\)', r)}
    for pad, patroon in gen_offline.ALLEEN_TEST.items():
        p, raak = re.compile(patroon), 0
        for i, (r, n) in enumerate(zip(regels, van), 1):
            if r.lstrip().startswith('//') or not p.search(r):
                continue
            raak += 1
            if n is None or n in gewoon:
                fout.append(f'index.html:{i}: {pad} zit nu ook in een gewoon level, maar de offline-download van spelers slaat '
                            'hem over: haal hem uit ALLEEN_TEST in tools/gen-offline-manifest.py en draai dat script')
        if not raak:
            let.append(f'ALLEEN_TEST: geen testlevel gebruikt {pad} nog volgens zijn patroon')


def check_meegegaan(tegen):
    namen = gewijzigd(tegen)
    if namen is None:
        let.append(f'kon niet vergelijken met {tegen} (git fetch origin main?)')
        return False
    code = any(n.startswith(CODE) for n in namen)
    docs = any(n.startswith(DOCS) for n in namen)
    if code and not docs:
        let.append('de code is veranderd maar CLAUDE.md, README.md en notities/ niet: '
                   'werk de notitie van het onderwerp bij, en notities/besluiten.md bij een nieuw besluit')
        return True
    return False


def main():
    args = sys.argv[1:]
    if '--hook' in args:
        # Alleen de vraag of de documentatie meeging; stil als alles klopt.
        if check_meegegaan('origin/main'):
            print('Documentatie bijhouden (CLAUDE.md, "Bijhouden"): ' + let[-1] + '. '
                  'Draai daarna python3 tools/docscheck.py. Was er echt niets te documenteren, zeg dat dan kort.',
                  file=sys.stderr)
            sys.exit(2)
        sys.exit(0)
    check_basis()
    check_vondsten()
    for r in decor_webp.controle():
        fout.append(r + ' (python3 tools/decor_webp.py, dan tools/gen-offline-manifest.py)')
    vol = figuur_palet.controle()
    if vol:
        let.append(f'{len(vol)} frames in volle kleur, bijvoorbeeld {vol[0]} (python3 tools/figuur_palet.py)')
    tegen = args[args.index('--tegen') + 1] if '--tegen' in args else None
    check_lijst(tegen or 'origin/main')
    check_alleen_test()
    if tegen:
        check_meegegaan(tegen)
    for r in fout:
        print('FOUT   ', r)
    for r in let:
        print('LET OP ', r)
    if not fout and not let:
        print('OK: de documentatie klopt')
    sys.exit(1 if fout else 0)


if __name__ == '__main__':
    main()
