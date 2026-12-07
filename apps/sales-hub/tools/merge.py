# Merge the researched city files into one list and set each city's sizing climate class from its sourced winter lows.
# python3 merge.py <dir with *.json> <out.json>
import json, re, sys, glob, os
src, out = sys.argv[1], sys.argv[2]
cities = []
for f in sorted(glob.glob(os.path.join(src, '*.json'))):
    if os.path.basename(f).startswith('_'): continue
    cities += json.load(open(f))
def low_c(t):
    # the first figure after "low(s)", in the unit that follows it (°F converted)
    m = re.search(r'lows?\b', t or '')
    if not m: return None
    rest = t[m.end():]
    n = re.search(r'([−-])?\s?(\d+(?:\.\d+)?)', rest); u = re.search(r'°\s*([CF])', rest)
    if not n or not u: return None
    v = float(n.group(2)) * (-1 if n.group(1) else 1)
    return (v - 32) * 5 / 9 if u.group(1) == 'F' else v
seen = set()
for c in cities:
    assert c['id'] not in seen, c['id']; seen.add(c['id'])
    lo = low_c((c.get('climate') or {}).get('text'))
    c['clim'] = c.get('clim') or ('cool' if lo is None else 'cold' if lo <= -2 else 'cool' if lo <= 7 else 'mild')
    c['_low'] = None if lo is None else round(lo, 1)
json.dump(cities, open(out, 'w'), ensure_ascii=False)
for c in cities: print(f"{c['id']:28} {c['country'][:14]:14} {c['territory'][:14]:14} p{c['priority']} low={c['_low']} {c['clim']} acc={len(c['commercial'].get('accounts',[]))}/{len(c['residential'].get('accounts',[]))} regs={len(c.get('regs') or [])}")
