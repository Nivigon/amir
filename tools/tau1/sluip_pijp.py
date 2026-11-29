# sluip_pijp.py nr post t1 t2 t3 t4 t5 t6: tegels bij hun naamstukje (volgorde LB RB LO RO bovenL bovenR) -> g_nr_post.png
# -> aankleed -> onder -> kleur -> f_nr.png, in de werkmap.
import sys, os, glob, subprocess
D = '/tmp/claude-tool-results/22f36ea1-0041-5599-a451-d3bd71c318a4'
T = os.path.dirname(os.path.abspath(__file__))
W = '/home/claude/werk/proef'
nr, post = int(sys.argv[1]), sys.argv[2]
donker = '3'
tegels = [glob.glob(f'{D}/*{t}*.png')[0] for t in sys.argv[3:9]]
g = f'{W}/g{nr:02d}_{post[:8]}.png'
def run(*a):
    r = subprocess.run(['python3', *a], capture_output=True, text=True)
    print(r.stdout.strip(), r.stderr.strip()[-300:])
run(f'{T}/sluip_stitch.py', g, *tegels)
run(f'{T}/sluip_aankleed.py', g, str(nr), f'{W}/a{nr:02d}m.png')
run(f'{T}/sluip_onder.py', f'{W}/a{nr:02d}m.png', str(nr), f'{W}/b{nr:02d}m.png')
import json
pj=f'{W}/posts_mantel.json'
d=json.load(open(pj)) if os.path.exists(pj) else {}
d[str(nr)]=post; json.dump(d,open(pj,'w'),indent=1)
run(f'{T}/sluip_kleur.py', f'{W}/b{nr:02d}m.png', f'{W}/f{nr:02d}.png', donker)
