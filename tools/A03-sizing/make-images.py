"""Product images for the sizing calculator, inlined so the page stays self-contained (embeddable, no requests).
Reads the family, controls and recess kit image ids from config.json, takes the library's webp, and writes images.json with small webp
data URIs (up to 520 px wide). Every picture sits on clean white: an image shot against a studio wall (`ON_WALL`) has its
light ground lifted to white (the heaters are black, so a luminance ramp keeps the product and drops the wall).
Run after changing an image id:  python3 tools/A03-sizing/make-images.py"""
import base64, io, json, os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.join(D, '..', '..', 'images', 'library')
ON_WALL = {'w-eclipse-portable'}
c = json.load(open(os.path.join(D, 'config.json')))
ids = list(dict.fromkeys([f['image'] for f in c['families'] if f['image']] + list(c['controls_images'].values())
                          + [k['image'] for k in c.get('recess_kits', {}).values() if isinstance(k, dict) and k.get('image')]))
out = {}
for i in ids:
    im = Image.open(os.path.join(LIB, i + '.webp')).convert('RGB')
    if i in ON_WALL:
        a = np.asarray(im).astype(float); t = np.clip((a.mean(axis=2) - 90) / 60, 0, 1)[..., None]
        im = Image.fromarray((a * (1 - t) + 255 * t).astype('uint8'))
    im.thumbnail((520, 360))
    b = io.BytesIO(); im.save(b, 'WEBP', quality=80); out[i] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
json.dump(out, open(os.path.join(D, 'images.json'), 'w'))
print(len(out), 'images', sum(len(v) for v in out.values()) // 1024, 'KB')
