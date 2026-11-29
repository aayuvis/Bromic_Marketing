"""Part-name map for the CAD (WORK/nauo.json): each assembly instance id in the STEP (NAUOn, the GLB node names) -> the name of the
product it places, so scene.py can sort parts into categories (fan, trim, chassis, element, ...).   python3 nauo.py MODEL.STEP OUT.json"""
import re, sys, json
txt = open(sys.argv[1], errors='replace').read().replace('\r', '')
ents = dict(re.findall(r'#(\d+)\s*=\s*(.*?);\s*\n', txt, re.S))
def args(e): return e[e.index('(') + 1:e.rindex(')')]
prod = {}                                            # PRODUCT_DEFINITION id -> product name
for k, e in ents.items():
    if e.startswith('PRODUCT_DEFINITION ') or e.startswith('PRODUCT_DEFINITION('):
        f = re.findall(r'#(\d+)', args(e))[0]       # formation
        p = re.findall(r'#(\d+)', args(ents[f]))[0]  # product
        prod[k] = re.findall(r"'([^']*)'", ents[p])[0]
out = {}
for k, e in ents.items():
    if e.startswith('NEXT_ASSEMBLY_USAGE_OCCURRENCE'):
        name = re.findall(r"'([^']*)'", e)[0]; refs = re.findall(r'#(\d+)', args(e))
        out[name] = prod.get(refs[1], '')
json.dump(out, open(sys.argv[2], 'w'), indent=0); print(len(out), 'instances;', len(set(out.values())), 'products')
