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
# Fill-in passes (_fill*.json): add accounts to a city's segment (deduped by name) and fill an empty scene.
for f in sorted(glob.glob(os.path.join(src, '_fill*.json'))):
    for p in json.load(open(f)):
        c = next((x for x in cities if x['id'] == p['id']), None)
        if not c: print('fill: no city', p['id']); continue
        for seg in ('commercial', 'residential'):
            s = c.setdefault(seg, {}); add = p.get(seg) or {}
            names = {a['n'].lower() for a in s.get('accounts') or []}
            s['accounts'] = (s.get('accounts') or []) + [a for a in add.get('accounts', []) if a['n'].lower() not in names]
            for k in ('scene', 'areas', 'channel', 'hotspots'):
                if not s.get(k) and add.get(k): s[k] = add[k]
            s['src'] = list(dict.fromkeys((s.get('src') or []) + (add.get('src') or [])))
        c['regs'] = (c.get('regs') or []) + [r for r in p.get('regs', []) if r['src'] not in {x['src'] for x in c.get('regs') or []}]
# Australia keeps the Spec Desk's climate classes (VIC and SA cool, ACT and TAS cold)
AUCL = {'melbourne': 'cool', 'adelaide': 'cool', 'canberra': 'cold', 'hobart': 'cold'}
for c in cities:
    if c['id'] in AUCL: c['clim'] = AUCL[c['id']]
seen = set()
for c in cities:
    assert c['id'] not in seen, c['id']; seen.add(c['id'])
    lo = low_c((c.get('climate') or {}).get('text'))
    c['clim'] = c.get('clim') or ('cool' if lo is None else 'cold' if lo <= -2 else 'cool' if lo <= 7 else 'mild')
    c['_low'] = None if lo is None else round(lo, 1)
json.dump(cities, open(out, 'w'), ensure_ascii=False)
for c in cities: print(f"{c['id']:28} {c['country'][:14]:14} {c['territory'][:14]:14} p{c['priority']} low={c['_low']} {c['clim']} acc={len(c['commercial'].get('accounts',[]))}/{len(c['residential'].get('accounts',[]))} regs={len(c.get('regs') or [])}")
