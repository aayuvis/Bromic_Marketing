"""Composite the full-quality recess-kit film (v4, owner's review 28 Nov 2026): locked-off CAD plates and per-state CAD renders
(render_hq.py) + particles, cavity tint, labels, kinetic type, the Bromic logo bug. Plates are only ever reduced (2240 x 1260 ->
1920 x 1080), never enlarged; overlays are drawn at 2x and reduced (anti-aliased). Subtitles are NOT drawn here: they differ per voice
version (US, AU) and are burned in at encode time from subs.py's ASS file, so both versions share one picture.
Every 3D point (particles, label anchors, dimension lines) is projected with the same camera maths as the render (shots.py).
  python3 compose_hq.py WORK h F0 F1      16:9 frames
  python3 compose_hq.py WORK v F0 F1      9:16 Reels frames (beat KIT + the hero end)
  python3 compose_hq.py WORK loop F0 F1   6 s silent loop frames
Frames go to WORK/<qh|qv|ql>/NNNNN.png, or as raw RGB24 to stdout with PIPE=1 (make_hq.sh pipes them straight into the encoder)."""
import sys, os, math, random, json, re
import numpy as np, cv2
cv2.setNumThreads(1)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots
from shots import OPEN, CEIL, EXPL, APP, NOKIT, KIT, PROT, END

WORK, MODE = sys.argv[1], sys.argv[2]; F0, F1 = int(sys.argv[3]), int(sys.argv[4])
T = shots.load_timeline(WORK); FPS = shots.FPS
VOMAX = [max(a, b) for a, b in zip(*T['vo'].values())] if isinstance(T['vo'], dict) else T['vo']
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
INK, WHITE, FLAME = (35, 31, 32), (255, 255, 255), (239, 65, 35)
AIR, HEAT, RAD = (120, 170, 215), (255, 150, 50), (255, 90, 40)
LS = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf' % ('Bold' if b else 'Regular'), s)
DD = lambda s: ImageFont.truetype(os.path.join(WORK, 'didot.ttf'), s)
LOGO = Image.open(os.path.join(ROOT, 'images', 'portfolio', 'bromic-logo-white.png')).convert('RGBA')
LOGO_DARK = Image.open(os.path.join(ROOT, 'images', 'portfolio', 'bromic-logo.png')).convert('RGBA')
APP_IMG = Image.open(os.path.join(ROOT, 'images', 'library', 'w-bromic-heating-app-blog-image.webp')).convert('RGB')
APP_IMG = APP_IMG.crop((0, 0, 600, 578))                # Bromic's own app image; the green band along its foot is cropped off
B, TOP = 0.0127, 0.2032
STUDIO_WHITE = (255, 255, 255)
def E(u): return shots.ease(u)
def clamp(u): return min(1.0, max(0.0, u))
def vo_t(b, frac):
    """Beat-local time at a fraction of the beat's (longest) voice line: keeps type in step with the words in both versions."""
    return shots.LEAD[b] + VOMAX[b] * frac

# ------------------------------------------------------------------ base picture: CAD plates and frames, reduced only
R2 = os.path.join(WORK, 'r2'); _cache = {}
def img(name, rgba=False):
    if not name.endswith('.png'): name += '.png'
    k = name + ('#a' if rgba else '')
    if k not in _cache:
        im = Image.open(os.path.join(R2, name))
        _cache[k] = np.asarray(im.convert('RGBA' if rgba else 'RGB')).astype(np.float32)
    return _cache[k]
def aux(name):
    k = name + '_aux'
    if k not in _cache:
        a = cv2.imread(os.path.join(R2, name + '_aux.png'), cv2.IMREAD_UNCHANGED).astype(np.float32) / 65535.0
        _cache[k] = {'x': a[..., 2] * 5 - 2.5, 'y': a[..., 1] * 6 - 2.5, 'cat': a[..., 0]}
    return _cache[k]
FANB = json.load(open(os.path.join(R2, 'fan_borders.json'))) if os.path.exists(os.path.join(R2, 'fan_borders.json')) else []
WARM, COOL = np.array([255, 112, 52], np.float32), np.array([96, 168, 236], np.float32)

def cavity_tint(t):
    """(warmth field over world x) for the cavity: NOKIT builds heat; KIT starts warm and cools from the inlet end with the air."""
    b, u = shots.beat_at(T, t); bt = t - T['start'][b]
    if b == NOKIT: w = E(clamp((u - 0.25) / 0.6)); return lambda x: np.zeros_like(x) + w, 1.0
    if b == KIT:
        xf = -0.95 + 1.95 * E(clamp((bt - 1.0) / 5.0))              # the cooling front moves inlet -> outlet with the air
        return (lambda x: np.clip((x - xf) / 0.18 + 0.5, 0, 1)), 1.0
    return None, 0.0

def tint_plate(a, name, t):
    """Tint the cavity surfaces (joists, deck) from the aux map: warm where hot, cool blue where the air has cooled it."""
    f, k = cavity_tint(t)
    if f is None: return a
    m = aux(name); cav = (np.abs(m['cat'] - 1.0) < 0.05).astype(np.float32)
    cav = cv2.GaussianBlur(cav, (0, 0), 1.2)
    w = f(m['x'])[..., None]; b = shots.beat_at(T, t)[0]
    col = WARM * w + COOL * (1 - w)
    strength = (0.50 * w + 0.42 * (1 - w)) if b == KIT else 0.50 * w
    if os.environ.get('LOOK', '5') == '5': strength = strength * (0.0 if b == KIT else 0.25)      # subtle: the haze and wisps carry it
    al = (cav[..., None] * strength)
    lum = a.mean(axis=2, keepdims=True) / 255
    return a * (1 - al) + (col * (0.55 + 0.6 * lum)) * al

ZO = [None]
def plate_frame(name, t, a=None):
    a = img(name) if a is None else a
    z = ZO[0] or shots.zoom2d(T, t); H, W = a.shape[:2]; w, h = W / z, H / z
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return im.resize((1920, 1080), Image.LANCZOS, box=((W - w) / 2, (H - h) / 2, (W + w) / 2, (H + h) / 2))

def on_white(rgba):
    """Studio white (#FFF) behind the transparent exploded-view render, with a soft contact shadow so grey metal reads on white."""
    al = rgba[..., 3:4] / 255.0; H, W = al.shape[:2]
    sh = cv2.GaussianBlur(al[..., 0], (0, 0), W / 220.0); sh = np.roll(sh, int(H * 0.018), axis=0)[..., None]
    bg = np.ones_like(rgba[..., :3]) * np.array(STUDIO_WHITE, np.float32)
    if os.environ.get('LOOK', '5') == '5':             # studio ground shadows under each part: a tight contact shadow and a soft wide one
        s1 = np.roll(cv2.GaussianBlur(al[..., 0], (0, 0), W / 700.0), int(H * 0.012), axis=0)
        s2 = np.roll(cv2.GaussianBlur(al[..., 0], (0, 0), W / 90.0), int(H * 0.035), axis=0)
        bg = bg * (1 - (0.20 * s1 + 0.16 * s2))[..., None]
    else: bg = bg * (1 - 0.22 * sh)
    return rgba[..., :3] * al + bg * (1 - al)

def heater_on(t):
    """0 -> 1: the heater switches on as the first line lands (OPEN); always on elsewhere."""
    b, u = shots.beat_at(T, t); bt = t - T['start'][b]
    if b != OPEN: return 1.0
    if os.environ.get('LOOK', '5') == '5': return clamp((bt - (shots.LEAD[OPEN] + 0.25)) / 1.5)   # on the approved mix's switch click
    return E(clamp((bt - (shots.LEAD[OPEN] + 0.25)) / 1.6))

def lin(a): return (a / 255.0) ** 2.2
def srgb(a): return np.clip(a, 0, 1) ** (1 / 2.2) * 255.0

def base(f):
    t = f / FPS; b, u = shots.beat_at(T, t)
    if b == OPEN:                                       # OFF plate -> ON plate, blended in (approximately) linear light: the glow fades up
        k = heater_on(t)
        if LOOK5:
            bt = t - T['start'][OPEN]
            if bt < PH_XF0: return photo_frame(bt)
            cad = plate_frame('P0OFF', t, glow_ramp(img('P0OFF'), img('P0ON'), k))
            if bt >= PH_END: return cad
            x = E(clamp((bt - PH_XF0) / (PH_END - PH_XF0)))
            return Image.blend(photo_frame(bt), cad, x) if x > 0 else photo_frame(bt)
        if k <= 0: return plate_frame('P0OFF', t)
        if k >= 1: return plate_frame('P0ON', t)
        return plate_frame('P0OFF', t, srgb(lin(img('P0OFF')) * (1 - k) + lin(img('P0ON')) * k))
    if b == END: return plate_frame('P7', t)
    if b == PROT: return plate_frame('P6', t)
    if b == CEIL:                                       # the section plane sweeps: the cut plate where the uncut surface lies in front of it
        A, Bp = img('P1A'), img('P1B'); y = aux('P1A')['y']; yc = shots.ycut(T, t)
        m = cv2.GaussianBlur((y < yc).astype(np.float32), (0, 0), 0.8)[..., None]
        return plate_frame('P1A', t, A * (1 - m) + Bp * m)
    if b == EXPL:
        k = shots.explode_index(T, t)
        if k is not None:                               # explode / reassemble: native 1920 x 1080 CAD frames on studio white
            return Image.fromarray(np.clip(on_white(img('X%03d' % k, True)), 0, 255).astype(np.uint8))
        return plate_frame('P2', t, on_white(img('P2', True)))
    if b == APP: return Image.new('RGB', (1920, 1080), (247, 246, 244))
    if b == NOKIT: return plate_frame('P4N', t, tint_plate(img('P4N'), 'P4N', t))
    a = img('P5K').copy()                               # KIT: the real impellers, spinning, pasted over the plate
    j = f - int(round(T['start'][KIT] * FPS)); key = shots.fan_key(max(0, j))
    for q, bd in enumerate(FANB):
        p = os.path.join(R2, 'F%d_%s.png' % (q, key))
        if not os.path.exists(p): continue
        reg = img('F%d_%s.png' % (q, key)); H, W = a.shape[:2]
        x0 = int(round(bd[0] * W)); y0 = int(round((1 - bd[3]) * H)); rh, rw = reg.shape[:2]
        fm = np.ones((rh, rw), np.float32); e = 6
        for i in range(e): v = (i + 1) / (e + 1); fm[i, :] = np.minimum(fm[i, :], v); fm[-1 - i, :] = np.minimum(fm[-1 - i, :], v); fm[:, i] = np.minimum(fm[:, i], v); fm[:, -1 - i] = np.minimum(fm[:, -1 - i], v)
        sub = a[y0:y0 + rh, x0:x0 + rw]; fm = fm[:sub.shape[0], :sub.shape[1], None]
        a[y0:y0 + rh, x0:x0 + rw] = sub * (1 - fm) + reg[:sub.shape[0], :sub.shape[1]] * fm
    return plate_frame('P5K', t, tint_plate(a, 'P5K', t))

# ------------------------------------------------------------------ particles (world space, deterministic)
rng = random.Random(7)
AIRP = [(-0.71, -0.42), (-0.71, -0.02), (-0.63, 0.08), (-0.52, 0.145), (0.0, 0.15), (0.52, 0.145), (0.63, 0.08), (0.71, -0.02), (0.71, -0.42)]
def polyline(path):
    seg = []; L = 0
    for (x0, z0), (x1, z1) in zip(path, path[1:]):
        l = math.hypot(x1 - x0, z1 - z0); seg.append((x0, z0, x1, z1, L, l)); L += l
    return seg, L
SEG, PL = polyline(AIRP)
def along(s):
    for x0, z0, x1, z1, a, l in SEG:
        if s <= a + l: u = (s - a) / l; return x0 + (x1 - x0) * u, z0 + (z1 - z0) * u
    return AIRP[-1]
AIR_PARTS = [(rng.uniform(0, 30), rng.uniform(0.005, 0.09), rng.uniform(-0.012, 0.012), rng.uniform(0.85, 1.15)) for _ in range(260)]
CONV_PARTS = [(rng.uniform(0, 1), rng.uniform(-0.58, 0.58), rng.uniform(0.01, 0.09), rng.uniform(0.6, 1.4)) for _ in range(320)]
RAYS = [(rng.uniform(-0.6, 0.6), rng.uniform(-0.05, 0.05), rng.uniform(0, 1)) for _ in range(46)]

def particles_nokit(t, u):
    """Heat behind the heater: rises from the heater's back, then pools and spreads under the deck. Builds up over the beat."""
    out = []
    for birth, x0, y, sp in CONV_PARTS:
        bt = 0.08 + birth * 0.85                      # births spread over the beat, so the pool keeps growing
        if u < bt: out.append(None); continue
        a = (u - bt) * T['dur'][shots.NOKIT] * sp               # seconds since birth
        rise = clamp(a / 1.4)
        z = 0.065 + (TOP - 0.085) * (1 - (1 - rise) ** 2)
        x = x0 + 0.03 * math.sin(a * 2.1 + x0 * 9) + (0.08 * (a - 1.4) * (1 if x0 > 0 else -1) if a > 1.4 else 0)
        x = max(-1.6, min(1.6, x))
        if a > 1.4: z = TOP - 0.02 - 0.012 * abs(math.sin(a * 1.7 + y * 40))
        out.append(((x, y, z), HEAT, 0.95 * clamp(a / 0.4), 3.2))
    return out

def particles_kit(t, u, spin_in=1.0):
    out = []
    tt = t
    for ph, y, dz, sp in AIR_PARTS:                   # room air: in at the terminal-box end, along behind the heater, out at the far end
        s = ((tt * 0.55 * sp + ph) % 3.6) * PL / 3.6
        x, z = along(s); z += dz
        warmth = clamp((x + 0.45) / 1.0) if -0.6 < x else 0.0
        c = tuple(int(AIR[i] + (HEAT[i] - AIR[i]) * 0.55 * warmth) for i in range(3))
        fade = clamp(s / 0.12) * clamp((PL - s) / 0.15)
        out.append(((x, y, z), c, 0.9 * fade * spin_in, 3.0))
    for birth, x0, y, sp in CONV_PARTS[:200]:         # convective heat off the heater's back, picked up by the air stream
        ph = (birth * 2.2 + tt * 0.5 * sp) % 2.2
        z = 0.065 + min(ph, 0.5) * 0.12
        x = x0 + max(0.0, ph - 0.35) * 0.55 * spin_in
        if x > 0.6: out.append(None); continue
        out.append(((x, y, z), HEAT, 0.8 * clamp(1 - ph / 2.2) * spin_in, 2.6))
    return out

def rays(t, strength):
    out = []
    for x, y, ph in RAYS:
        s = (t * 0.6 + ph) % 1.0
        z0 = -0.04 - s * 0.9; z1 = z0 - 0.18
        out.append(((x, y, z0), (x, y, z1), strength * (1 - s)))
    return out

def trail_dots(now, prev, t, crop=None, scale=1.0):
    dots, lines = [], []
    for a_, b_ in zip(now, prev):
        if a_ is None: continue
        p, c, a, r = a_; q = proj(t, p, crop=crop)
        if not q or a <= 0.01: continue
        dots.append(((q[0], q[1]), c, a, r * 1.9 * scale))
        if b_ is not None:
            q0 = proj(t, b_[0], crop=crop)
            if q0 and math.hypot(q[0] - q0[0], q[1] - q0[1]) < 140 * scale:
                lines.append(((q0[0], q0[1]), (q[0], q[1]), c, a * 0.55, max(2, int(r * 2.2 * scale))))
    return dots, lines

def ray_lines(t, strength, crop=None, scale=1.0):
    out = []
    for p0, p1, a in rays(t, strength):
        q0, q1 = proj(t, p0, crop=crop), proj(t, p1, crop=crop)
        if q0 and q1: out.append(((q0[0], q0[1]), (q1[0], q1[1]), RAD, a * 0.8, int(10 * scale)))
    return out

# ------------------------------------------------------------------ drawing helpers
def proj(t, p, W=1920, H=1080, crop=None):
    q = shots.project(T, t, p, W, H)
    if q is None: return None
    z = ZO[0] or shots.zoom2d(T, t)
    if z != 1.0: q = (W / 2 + (q[0] - W / 2) * z, H / 2 + (q[1] - H / 2) * z, q[2])
    if crop:                                          # (x0, y0, scale) maps 1920x1080 coordinates into the Reels panel
        return ((q[0] - crop[0]) * crop[2], (q[1] - crop[1]) * crop[2], q[2])
    return q

SS = 2
class D2:
    """ImageDraw on a canvas SS x larger: every coordinate, width and font scaled; reduce afterwards for anti-aliased lines and dots."""
    def __init__(self, im): self.d = ImageDraw.Draw(im)
    @staticmethod
    def _p(xy):
        if isinstance(xy, (list, tuple)) and xy and isinstance(xy[0], (list, tuple)): return [(x * SS, y * SS) for x, y in xy]
        return [v * SS for v in xy]
    def line(self, xy, fill=None, width=1, **k): self.d.line(self._p(xy), fill=fill, width=max(1, int(round(width * SS))), **k)
    def ellipse(self, xy, fill=None, outline=None, width=1): self.d.ellipse(self._p(xy), fill=fill, outline=outline, width=max(1, int(round(width * SS))))
    def rectangle(self, xy, fill=None, outline=None, width=1): self.d.rectangle(self._p(xy), fill=fill, outline=outline, width=max(1, int(round(width * SS))))
    def rounded_rectangle(self, xy, r, fill=None, outline=None, width=1): self.d.rounded_rectangle(self._p(xy), r * SS, fill=fill, outline=outline, width=max(1, int(round(width * SS))))
    def polygon(self, xy, fill=None): self.d.polygon(self._p(xy), fill=fill)
    def text(self, xy, s, font=None, fill=None, anchor=None): self.d.text((xy[0] * SS, xy[1] * SS), s, font=font.font_variant(size=font.size * SS), fill=fill, anchor=anchor)
    def textlength(self, s, font=None): return self.d.textlength(s, font=font.font_variant(size=font.size * SS)) / SS
def reduce(L, size):
    """Premultiplied reduce of an SS x RGBA layer."""
    return L.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
def new_layer(size): L = Image.new('RGBA', (size[0] * SS, size[1] * SS), (0, 0, 0, 0)); return L, D2(L)

def glow_layer(size, dots, lines, blur=6):
    L, d = new_layer(size)
    for (x, y), c, a, r in dots:
        d.ellipse((x - r, y - r, x + r, y + r), fill=(*c, int(255 * a)))
    for (x0, y0), (x1, y1), c, a, w in lines:
        d.line((x0, y0, x1, y1), fill=(*c, int(255 * a)), width=w)
    L = reduce(L, size)
    halo = L.filter(ImageFilter.GaussianBlur(blur))
    return halo, L

def add_light(im, layer, gain=1.0):
    a = np.asarray(im).astype(np.float32); l = np.asarray(layer).astype(np.float32)
    alpha = l[..., 3:4] / 255 * gain
    a = a + l[..., :3] * alpha * 0.9
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def over(im, layer):
    im = im.convert('RGBA'); im.alpha_composite(layer); return im.convert('RGB')

def fan_overlay(t, spin, crop=None, size=(1920, 1080)):
    """Spinning blades drawn in each fan's plane (fans are tilted; blades shown as a soft rotating star)."""
    L = Image.new('RGBA', size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for cx, n in ((-0.5885, (0.7071, 0, 0.7071)), (0.5885, (-0.7071, 0, 0.7071))):
        u1 = (0, 1, 0); u2 = (n[1] * u1[2] - n[2] * u1[1], n[2] * u1[0] - n[0] * u1[2], n[0] * u1[1] - n[1] * u1[0])
        c = (cx, 0.0, 0.12); R = 0.062
        for k in range(7):
            a0 = spin + k * 2 * math.pi / 7
            pts = []
            for s in np.linspace(0, 0.55, 8):
                rr = R * (0.25 + 0.75 * s / 0.55); ang = a0 + s * 1.3
                p = tuple(c[i] + rr * (math.cos(ang) * u1[i] + math.sin(ang) * u2[i]) for i in range(3))
                q = proj(t, p, crop=crop)
                if q: pts.append((q[0], q[1]))
            if len(pts) > 1: d.line(pts, fill=(240, 245, 250, 210), width=6)
    return L.filter(ImageFilter.GaussianBlur(1.6))

def text(d, xy, s, font, fill, anchor='la', alpha=1.0, spacing=0):
    if alpha <= 0: return
    c = (*fill[:3], int(255 * clamp(alpha)))
    if spacing:
        x, y = xy
        for ch in s: d.text((x, y), ch, font=font, fill=c, anchor=anchor); x += d.textlength(ch, font=font) + spacing
    else: d.text(xy, s, font=font, fill=c, anchor=anchor)

def callout(d, t, anchor3, label, side, a, crop=None, dark=False, fs=26):
    """Dot on the part, a leader line that draws itself, and the label."""
    q = proj(t, anchor3, crop=crop)
    if q is None or a <= 0: return
    x, y = q[0], q[1]; dx, dy = side
    gl = clamp(a * 1.6); tx, ty = x + dx * gl, y + dy * gl
    col = WHITE if dark else INK
    d.ellipse((x - 6, y - 6, x + 6, y + 6), fill=(*FLAME, int(255 * clamp(a * 3))))
    d.ellipse((x - 11, y - 11, x + 11, y + 11), outline=(*FLAME, int(140 * clamp(a * 3))), width=2)
    d.line((x, y, tx, ty), fill=(*col, int(230 * clamp(a * 2))), width=2)
    if gl >= 0.98:
        f = LS(fs, True); w = d.textlength(label, font=f); ax = tx + 10 if dx >= 0 else tx - 10 - w
        pad = 8; d.rounded_rectangle((ax - pad, ty - fs * 0.75, ax + w + pad, ty + fs * 0.75), 6, fill=(*((20, 20, 22) if dark else (255, 255, 255)), int(200 * clamp((a - 0.6) * 4))))
        text(d, (ax, ty), label, f, col, 'lm', clamp((a - 0.6) * 4))

def kicker(d, s, a, x=72, y=60, col=FLAME): text(d, (x, y), s.upper(), LS(20, True), col, alpha=a, spacing=3)

def title(d, s, t0, t, x=72, y=92, size=58, col=INK, dur=0.7):
    a = clamp((t - t0) / dur); yy = y + 24 * (1 - E(a))
    text(d, (x, yy), s, DD(size), col, alpha=a)

def legend(d, a, x, y, dark=False):
    if a <= 0: return
    col = WHITE if dark else INK
    d.rounded_rectangle((x - 16, y - 18, x + 330, y + 96), 10, fill=((20, 20, 22, int(170 * a)) if dark else (255, 255, 255, int(205 * a))))
    for i, (c, s) in enumerate(((AIR, 'Air flow'), (HEAT, 'Convective heat'), (RAD, 'Radiant heat'))):
        yy = y + 8 + i * 30; d.ellipse((x, yy - 7, x + 14, yy + 7), fill=(*c, int(255 * a))); text(d, (x + 26, yy), s, LS(21), col, 'lm', a)

def grade(im, night=False):
    a = np.asarray(im).astype(np.float32) / 255
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    a *= (1 - (0.22 if night else 0.10) * np.clip(r - 0.45, 0, 1) ** 1.5)[..., None]
    g = np.random.default_rng(int(1e6 * random.random())).normal(0, 0.003, (H, W, 1)); a += g
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

def cavity_air(t, size=(1920, 1080), crop=None, alpha=0.20):
    """A soft volumetric tint on the cavity air (section plane), coloured by the same warmth field as the surfaces."""
    f, k = cavity_tint(t)
    if f is None: return None
    b = shots.beat_at(T, t)[0]; yp = 0.03 if b == shots.NOKIT else -0.07
    L, d = new_layer(size); xs = np.linspace(-1.55, 1.55, 48)
    for x0, x1 in zip(xs, xs[1:]):
        w = float(f(np.array([(x0 + x1) / 2]))[0]); col = WARM * w + COOL * (1 - w)
        a = alpha * (w if b == shots.NOKIT else 1.0)
        q = [proj(t, p, crop=crop) for p in ((x0, yp, B + 0.004), (x1, yp, B + 0.004), (x1, yp, TOP - 0.004), (x0, yp, TOP - 0.004))]
        if all(q) and a > 0.005: d.polygon([(p[0], p[1]) for p in q], fill=(*[int(v) for v in col], int(255 * a)))
    return reduce(L, size).filter(ImageFilter.GaussianBlur(5))

def colour_key(d, a, x, y, dark=False):
    if a <= 0: return
    for i in range(60):
        u = i / 59; col = WARM * (1 - u) + COOL * u
        d.rectangle((x + i * 3.4, y, x + (i + 1) * 3.4 + 0.5, y + 12), fill=(*[int(v) for v in col], int(255 * a)))
    text(d, (x, y + 30), 'warm  ↔  cool', LS(19), WHITE if dark else INK, 'lm', a)


def grade_v(im, b):
    """Grade per beat: no vignette on the studio-white and app pages (clean white), a light one on the CAD rooms."""
    if b in (EXPL, APP):
        a = np.asarray(im).astype(np.float32) / 255
        a += np.random.default_rng(int(1e6 * random.random())).normal(0, 0.004, a.shape[:2] + (1,))
        return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    return grade(im, False)

def logo_bug(L, a, x, y, w=150, dark=True):
    """The Bromic logo, small and quiet, on every shot (the end card carries the full-size logo instead)."""
    if a <= 0: return
    lg = (LOGO_DARK if dark else LOGO).copy(); lg.thumbnail((w * SS, w * SS), Image.LANCZOS)
    al = lg.split()[3].point(lambda v: int(v * a)); lg.putalpha(al); L.alpha_composite(lg, (int(x * SS), int(y * SS)))

def big_logo(L, a, x, y, w=300, dark=True):
    if a <= 0: return
    lg = (LOGO_DARK if dark else LOGO).copy(); lg.thumbnail((w * SS, w * SS), Image.LANCZOS)
    al = lg.split()[3].point(lambda v: int(v * a)); lg.putalpha(al); L.alpha_composite(lg, (int(x * SS), int(y * SS)))

def app_page(L, d, bt, D, W=1920, H=1080, vertical=False):
    """APP beat: Bromic's own app image on a clean page, the line about a shut-off time, and the Affinity note (hub rule 4)."""
    a = clamp(bt / 0.6) * clamp((D - bt) / 0.5)
    if vertical:
        s = 900; x0, y0 = 90, 640
    else:
        s = 760; x0, y0 = 1060, 160
    z = 1.0 + 0.04 * E(clamp(bt / D))                     # a slow push in on the photograph (cropped inside its card, never enlarged past it)
    iw = int(s * SS)
    src = APP_IMG; cw, ch = src.size; w, h = cw / z, ch / z
    ph = src.resize((iw, int(iw * ch / cw)), Image.LANCZOS, box=((cw - w) / 2, (ch - h) / 2, (cw + w) / 2, (ch + h) / 2)).convert('RGBA')
    m = Image.new('L', ph.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, ph.size[0], ph.size[1]), 22 * SS, fill=int(255 * a)); ph.putalpha(m)
    M_ = 160; sh = Image.new('RGBA', (ph.size[0] + 2 * M_ * SS, ph.size[1] + 2 * M_ * SS), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((M_ * SS, (M_ + 14) * SS, M_ * SS + ph.size[0], (M_ + 14) * SS + ph.size[1]), 22 * SS, fill=(0, 0, 0, int((95 if LOOK5 else 60) * a)))
    sh = sh.filter(ImageFilter.GaussianBlur((34 if LOOK5 else 22) * SS))
    if LOOK5:                                          # a tighter contact shadow under the card: it sits on the page
        s2 = Image.new('RGBA', sh.size, (0, 0, 0, 0))
        ImageDraw.Draw(s2).rounded_rectangle(((M_ + 2) * SS, (M_ + 6) * SS, (M_ - 2) * SS + ph.size[0], (M_ + 6) * SS + ph.size[1]), 22 * SS, fill=(0, 0, 0, int(70 * a)))
        sh = Image.alpha_composite(sh, s2.filter(ImageFilter.GaussianBlur(6 * SS)))
    yy = y0 + 18 * (1 - E(a))
    L.alpha_composite(sh, (int((x0 - M_) * SS), int((yy - M_) * SS))); L.alpha_composite(ph, (int(x0 * SS), int(yy * SS)))
    if vertical:
        kicker(d, 'Affinity Smart-Heat Controls', clamp(bt / 0.5), 64, 150)
        text(d, (64, 250), 'Set A Shut-Off Time', DD(84), INK, alpha=clamp((bt - 0.3) / 0.6))
        text(d, (64, 350), 'In The Bromic App', DD(84), INK, alpha=clamp((bt - 0.5) / 0.6))
        text(d, (64, 470), 'Peace of mind on top of worry-free,', LS(36), INK, alpha=clamp((bt - 1.2) / 0.6))
        text(d, (64, 520), 'dual fan-ventilated recessing', LS(36), INK, alpha=clamp((bt - 1.2) / 0.6))
        text(d, (64, 1600), 'App control needs compatible Affinity Smart-Heat', LS(26), (110, 110, 110), alpha=clamp((bt - 1.6) / 0.6))
        text(d, (64, 1640), 'controls, sold separately.', LS(26), (110, 110, 110), alpha=clamp((bt - 1.6) / 0.6))
        return
    kicker(d, 'Affinity Smart-Heat Controls', clamp(bt / 0.6), 120, 300)
    t1 = min(vo_t(APP, 0.5) - 0.6, 2.2)
    title(d, 'Set A Shut-Off Time', t1, bt, x=120, y=340, size=72)
    title(d, 'In The Bromic App', t1 + 0.25, bt, x=120, y=428, size=72)
    a2 = clamp((bt - 0.5) / 0.6)
    text(d, (120, 580), 'Peace of mind on top of worry-free,', LS(34), INK, alpha=a2)
    text(d, (120, 626), 'dual fan-ventilated recessing.', LS(34), INK, alpha=a2)
    d.line((120, 700, 220, 700), fill=(*FLAME, int(255 * a2)), width=3)
    text(d, (120, 860), 'App control needs compatible Affinity Smart-Heat controls, sold separately.', LS(21), (110, 110, 110), alpha=clamp((bt - 1.4) / 0.6))

def end_card(L, d, bt, x=110, y=110, size=60, vertical=False, col=INK):
    a = clamp((bt - 0.6) / 0.8)
    if vertical:
        kicker(d, 'Tungsten Smart-Heat Electric Series II', a, 64, 110)
        lines = ['The Only 6 kW Recessed', 'Outdoor Heater With A', 'Dual Fan-Ventilated,', 'Low-Clearance Recess Kit']
        for i, s in enumerate(lines): text(d, (64, 180 + i * 78 + 20 * (1 - E(a))), s, DD(64), INK, alpha=clamp((bt - 0.6 - 0.3 * i) / 0.8))
        a2 = clamp((bt - vo_t(END, 0.55)) / 0.6)
        f = LS(30, True); s = 'PLAN IT IN AT BROMIC.COM'; w = d.textlength(s, font=f)
        if a2 > 0:
            d.rectangle((540 - w / 2 - 30, 1636, 540 + w / 2 + 30, 1700), outline=(*INK, int(255 * a2)), width=2); text(d, (540, 1668), s, f, INK, 'mm', a2)
            text(d, (540, 1748), 'Contact us for a complimentary design plan', LS(34), INK, 'mm', clamp((bt - vo_t(END, 0.72)) / 0.6))
        big_logo(L, clamp((bt - vo_t(END, 0.85)) / 0.8), 410, 1792, 260)
        return
    kicker(d, 'Tungsten Smart-Heat Electric Series II', a, x, y)
    lines = ['The Only 6 kW Recessed Outdoor Heater', 'With A Dual Fan-Ventilated,', 'Low-Clearance Recess Kit']
    for i, s in enumerate(lines): text(d, (x, y + 30 + i * (size + 14) + 20 * (1 - E(a))), s, DD(size), col, alpha=clamp((bt - 0.6 - 0.35 * i) / 0.8))
    a2 = clamp((bt - vo_t(END, 0.55)) / 0.6)
    if a2 > 0:
        f = LS(24, True); s = 'PLAN IT IN AT BROMIC.COM  ·  CONTACT US FOR A COMPLIMENTARY DESIGN PLAN'; w = d.textlength(s, font=f)
        yb = 896; dark = col != INK
        d.rectangle((x, yb, x + w + 56, yb + 56), fill=((18, 16, 16, int(120 * a2)) if dark else (255, 255, 255, int(150 * a2))), outline=(*col, int(255 * a2)), width=2)
        text(d, (x + 28, yb + 28), s, f, col, 'lm', a2)
    big_logo(L, clamp((bt - vo_t(END, 0.85)) / 0.8), 1540, 92, 280, dark=col == INK)


# ================================================================== v5 look (owner, 29 Nov 2026: "more realistic")
LOOK5 = os.environ.get('LOOK', '5') == '5'
PHOTO_ID = 'pr-c-black-recessed-pair-spotted-gum-dining-afternoon-system'   # owner-approved: two black Series II, recess kit, timber boards
PH_END, PH_XF0, SWITCH, RAMP = 2.1, 1.3, 1.45, 1.5   # the photo holds to PH_END, dissolving from PH_XF0; the heater comes on at SWITCH over RAMP s
_photo = []
def photo_frame(bt):
    """The real installation: the approved photo's scene (its system banner is not used), a slow push-in toward the left heater."""
    if not _photo:
        im = Image.open(os.path.join(ROOT, 'images', 'review', 'full', PHOTO_ID + '.jpg')).convert('RGB')
        _photo.append(im.crop((0, 0, im.size[0], 2160)))           # the scene above the banner, 16:9
    im = _photo[0]; W, H = im.size; z = 1.0 + 0.07 * E(clamp(bt / PH_END)); cx, cy = W * (0.5 - 0.16 * E(clamp(bt / PH_END))), H * (0.5 - 0.18 * E(clamp(bt / PH_END)))
    w, h = W / z, H / z; x0 = min(max(cx - w / 2, 0), W - w); y0 = min(max(cy - h / 2, 0), H - h)
    return im.resize((1920, 1080), Image.LANCZOS, box=(x0, y0, x0 + w, y0 + h))

def glow_ramp(off, on, k):
    """Switch-on in linear light: the glow comes up dark red and warms to the deep orange of the ON plate over the ramp (never white)."""
    if k <= 0: return off
    if k >= 1: return on
    a, b_ = lin(off), lin(on); d = np.maximum(b_ - a, 0)
    tint = np.array([1.0, 0.25 + 0.75 * k ** 1.5, 0.15 + 0.85 * k ** 1.5], np.float32)
    return srgb(a + d * (k ** 1.6) * tint)

HEATER_RECT = [(-0.70, -0.075, -0.03), (0.70, -0.075, -0.03), (0.70, 0.075, -0.03), (-0.70, 0.075, -0.03)]
def shimmer(im, t, strength):
    """Heat shimmer: a faint refraction wobble in the air just in front of the heater face (screen-space, soft-masked, time-varying)."""
    if strength <= 0.01: return im
    q = [proj(t, p) for p in HEATER_RECT]
    if not all(q): return im
    xs, ys = [p[0] for p in q], [p[1] for p in q]; pad = 60
    x0, x1 = int(max(0, min(xs) - pad)), int(min(1920, max(xs) + pad)); y0, y1 = int(max(0, min(ys) - pad)), int(min(1080, max(ys) + pad * 2))
    if x1 - x0 < 8 or y1 - y0 < 8: return im
    a = np.asarray(im).astype(np.float32); sub = a[y0:y1, x0:x1]; h, w = sub.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = np.sin(yy / 9.0 + t * 7.1) * np.sin(xx / 23.0 - t * 3.3) + 0.5 * np.sin(yy / 4.3 - t * 11.0 + xx / 31.0)
    dy = np.sin(xx / 11.0 + t * 6.3) * np.cos(yy / 17.0 + t * 2.7)
    m = np.zeros((h, w), np.float32); poly = np.array([[p[0] - x0, p[1] - y0] for p in q], np.int32)
    cv2.fillConvexPoly(m, poly, 1.0); m = cv2.GaussianBlur(m, (0, 0), 28) * strength
    out = cv2.remap(sub, xx + dx * 2.6 * m, yy + dy * 1.8 * m, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    a[y0:y1, x0:x1] = out; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def bloom(im, amt=0.22):
    """Soft bloom around the brightest, warmest pixels (the glowing elements): two blurred, warm-tinted layers added in linear light."""
    a = np.asarray(im).astype(np.float32) / 255; l = a.max(axis=2)
    m = np.clip((l - 0.80) / 0.2, 0, 1) * np.clip((a[..., 0] - a[..., 2]) * 3, 0, 1)
    if m.max() < 0.02: return im
    src = (a ** 2.2) * m[..., None]; small = cv2.resize(src, (480, 270), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(small, (0, 0), 3) * 0.6 + cv2.GaussianBlur(small, (0, 0), 12) * 0.4
    g = cv2.resize(g, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_LINEAR) * np.array([1.0, 0.62, 0.38], np.float32)
    out = (a ** 2.2 + g * amt * 4) ** (1 / 2.2)
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))

def scrim(im, c, a):
    """A soft dark wash centred at c (fractions of the frame) so white type reads on the ceiling."""
    if a <= 0: return im
    x = np.asarray(im).astype(np.float32); H, W = x.shape[:2]; yy, xx = np.ogrid[0:H, 0:W]
    r = np.sqrt(((xx / W - c[0]) / 0.42) ** 2 + ((yy / H - c[1]) / 0.40) ** 2)
    return Image.fromarray(np.clip(x * (1 - a * np.clip(1 - r, 0, 1) ** 1.5)[..., None], 0, 255).astype(np.uint8))

_lut = []
def filmic(im, vignette=0.10, grain=0.0035, white_clean=False, warm=True):
    """A gentle filmic curve (soft toe and shoulder), a slight vignette and very fine grain, dithered so whites never band."""
    if not _lut:
        x = np.linspace(0, 1, 256)
        y = np.clip(x + 0.045 * np.sin(2 * np.pi * x) * -1, 0, 1)        # S-curve: a touch deeper shadows, a touch brighter highs
        y = 0.012 + y * (0.988 - 0.012) + (x ** 6) * 0.012                # lifted toe, highlights kept at white
        _lut.append(np.clip(y, 0, 1).astype(np.float32))
    a = np.asarray(im).astype(np.float32) / 255
    if not white_clean: a = np.interp(a, np.linspace(0, 1, 256), _lut[0]).astype(np.float32)
    if warm: mid = 4 * a * (1 - a); a = a * (1 + mid * (np.array([1.022, 1.0, 0.968], np.float32) - 1))   # warm evening, midtones only
    H, W = a.shape[:2]
    if vignette:
        yy, xx = np.ogrid[0:H, 0:W]; r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
        a *= (1 - vignette * np.clip(r - 0.5, 0, 1) ** 1.6)[..., None]
    rg = np.random.default_rng(int(1e6 * random.random()))
    n = rg.normal(0, grain, (H, W, 1)).astype(np.float32)
    n = (n + cv2.GaussianBlur(n, (0, 0), 0.7)[..., None]) * 0.5      # very fine, slightly soft grain
    a += n + rg.uniform(-0.5, 0.5, (H, W, 1)).astype(np.float32) / 255                       # +1 LSB dither: no banding on white
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))

# ---- airflow as soft wisps (streamlines), not dots and rays
WISP_K = [(rng.uniform(0.005, 0.085), rng.uniform(-0.05, 0.10), rng.uniform(0, 6.28), rng.uniform(0.8, 1.2)) for _ in range(34)]
WISP_N = [(rng.uniform(-0.56, 0.56), rng.uniform(-0.02, 0.10), rng.uniform(0, 6.28), rng.uniform(0.7, 1.3), rng.uniform(0, 1)) for _ in range(30)]
AIRC, WARMC = np.array([128, 168, 205], float), np.array([236, 128, 72], float)
def _seg_lines(pts, cols, alphas, width, crop, t, scale):
    out = []; prev = None
    for p, c, a in zip(pts, cols, alphas):
        q = proj(t, p, crop=crop)
        if q and prev and a > 0.01: out.append(((prev[0], prev[1]), (q[0], q[1]), tuple(int(v) for v in c), a, max(2, int(width * scale))))
        prev = q
    return out
def wisps_kit(t, spin_in=1.0, crop=None, scale=1.0):
    """Room air drawn in at the inlet end, along behind the heater and out at the far end: each wisp a streamline with travelling
    brighter packets, cool where it enters and warmer as it picks up the heat behind the heater."""
    lines = []
    for dz, y, ph, sp in WISP_K:
        ss = np.linspace(0, PL, 90); pts, cols, al = [], [], []
        for s_ in ss:
            x, z = along(s_); z += dz * 0.9 + 0.005 * math.sin(8 * s_ + 2.1 * t + ph); y_ = y + 0.004 * math.sin(5 * s_ + ph)
            w = clamp((x + 0.45) / 1.0) if x > -0.6 else 0.0
            ph_ = (s_ / 0.42 - 0.55 * sp * t + ph / 6.283) % 1.0
            pk = ph_ ** 3                                   # a streak: bright head, long soft tail behind it
            a = (0.06 + 0.50 * pk) * clamp(s_ / 0.15) * clamp((PL - s_) / 0.2) * spin_in
            pts.append((x, y_, z)); cols.append(AIRC); al.append(a * 0.85)          # one soft cool tone
        lines += _seg_lines(pts, cols, al, 2, crop, t, scale)
    return lines
def wisps_nokit(t, u, crop=None, scale=1.0):
    """Heat behind the heater with nowhere to go: warm wisps rise off the heater's back, turn under the deck and spread, building up."""
    lines = []
    for x0, y, ph, sp, birth in WISP_N:
        b0 = 0.06 + 0.6 * birth
        if u < b0: continue
        grow = clamp((u - b0) * T['dur'][shots.NOKIT] * sp / 2.2)
        side = 1 if x0 > 0 else -1; pts, cols, al = [], [], []
        for k in range(70):
            v = k / 69 * grow
            if v < 0.45:
                r = v / 0.45; x = x0 + 0.02 * math.sin(r * 5 + ph + t); z = 0.065 + (TOP - 0.09) * (1 - (1 - r) ** 2)
            else:
                r = (v - 0.45) / 0.55; x = x0 + side * 0.55 * r + 0.02 * math.sin(r * 7 + ph + 1.3 * t); z = TOP - 0.022 - 0.01 * math.sin(r * 9 + ph + t)
            pk = (0.5 + 0.5 * math.sin(2 * math.pi * (v / 0.3 - 0.4 * t) + ph)) ** 2
            pts.append((max(-1.5, min(1.5, x)), y, z)); cols.append(WARMC); al.append((0.10 + 0.5 * pk) * clamp(v / 0.08) * 0.75)
        lines += _seg_lines(pts, cols, al, 2, crop, t, scale)
    return lines
def radiant(t, strength, size=(1920, 1080), crop=None):
    """Radiant heat as a soft warm wash falling from the heater face toward the seats (no rays)."""
    L, d = new_layer(size)
    for i in range(14):
        k0, k1 = i / 14, (i + 1) / 14; z0, z1 = -0.03 - 0.95 * k0, -0.03 - 0.95 * k1; w0, w1 = 0.66 + 0.5 * k0, 0.66 + 0.5 * k1
        q = [proj(t, p, crop=crop) for p in ((-w0, 0.0, z0), (w0, 0.0, z0), (w1, 0.0, z1), (-w1, 0.0, z1))]
        a = strength * 0.10 * (1 - k0) ** 2.0 * (0.92 + 0.08 * math.sin(t * 3 + i))
        if all(q): d.polygon([(p[0], p[1]) for p in q], fill=(255, 120, 50, int(255 * a)))
    return reduce(L, size).filter(ImageFilter.GaussianBlur(18))
_hz = {}
def haze(t, u, size=(1920, 1080), crop=None):
    """Volumetric warm haze in the cavity: soft, slowly turning noise, densest against the deck and the joists at the top of the
    cavity, building over the beat (NOKIT)."""
    W, H = size
    if 'n' not in _hz:
        r = np.random.default_rng(11); _hz['n'] = [cv2.GaussianBlur(r.random((H // 8, W // 4)).astype(np.float32), (0, 0), s_) for s_ in (6, 2.5)]
    q = [proj(t, p, W, H, crop) for p in ((-1.6, 0.03, B), (1.6, 0.03, B), (1.6, 0.03, TOP), (-1.6, 0.03, TOP))]
    if not all(q): return Image.new('RGBA', size, (0, 0, 0, 0))
    m = np.zeros((H, W), np.float32); cv2.fillConvexPoly(m, np.array([[p[0], p[1]] for p in q], np.int32), 1.0)
    yb, yt = (q[0][1] + q[1][1]) / 2, (q[2][1] + q[3][1]) / 2; yy = np.arange(H, dtype=np.float32)[:, None]
    g = np.clip((yb - yy) / max(1, yb - yt), 0, 1) ** 1.6                       # densest at the top of the cavity
    sh = int(t * 6) % _hz['n'][0].shape[1]
    n = 0.65 * np.roll(_hz['n'][0], sh, 1) + 0.35 * np.roll(_hz['n'][1], -2 * sh, 1)
    n = cv2.resize(n, (W, H)); n = (n - n.min()) / (n.max() - n.min() + 1e-6)
    a = m * (0.10 + 0.90 * g) * (0.6 + 0.4 * n) * 0.30 * E(clamp((u - 0.15) / 0.6))
    a = cv2.GaussianBlur(a, (0, 0), 3)
    out = np.zeros((H, W, 4), np.uint8); out[..., 0], out[..., 1], out[..., 2] = 255, 132, 60; out[..., 3] = np.clip(a * 255, 0, 255)
    return Image.fromarray(out, 'RGBA')

def legend5(d, a, x, y, dark=False):
    a *= 0.7
    if a <= 0: return
    x, y = x + 90, y + 40
    col = (90, 90, 90)
    d.rounded_rectangle((x - 12, y - 14, x + 220, y + 70), 8, fill=(255, 255, 255, int(120 * a)))
    for i, (c, s_) in enumerate(((tuple(int(v) for v in AIRC), 'Air flow'), (tuple(int(v) for v in WARMC), 'Convective heat'), ((255, 120, 50), 'Radiant heat'))):
        yy = y + 4 + i * 22; pts = [(x + j * 1.6, yy + 2 * math.sin(j / 2.2)) for j in range(9)]
        d.line(pts, fill=(*c, int(220 * a)), width=3); text(d, (x + 20, yy), s_, LS(16), col, 'lm', a)
    return
    col = WHITE if dark else INK
    d.rounded_rectangle((x - 16, y - 18, x + 330, y + 96), 10, fill=((20, 20, 22, int(170 * a)) if dark else (255, 255, 255, int(205 * a))))
    for i, (c, s_) in enumerate(((tuple(int(v) for v in AIRC), 'Air flow'), (tuple(int(v) for v in WARMC), 'Convective heat'), ((255, 120, 50), 'Radiant heat'))):
        yy = y + 8 + i * 30; pts = [(x + j * 2, yy + 3 * math.sin(j / 2.2)) for j in range(9)]
        d.line(pts, fill=(*c, int(255 * a)), width=4); text(d, (x + 26, yy), s_, LS(21), col, 'lm', a)

# ------------------------------------------------------------------ one 16:9 frame
def frame_h(f):
    t = f / FPS; b, u = shots.beat_at(T, t); bt = t - T['start'][b]; D = T['dur'][b]
    im = base(f)
    ca = None if LOOK5 else cavity_air(t)
    if ca is not None: im = over(im, ca)
    dots, lines = [], []
    rl = []
    if LOOK5 and b in (NOKIT, KIT):
        if b == NOKIT: im = over(im, haze(t, u))
        wl = wisps_nokit(t, u) if b == NOKIT else wisps_kit(t, clamp(bt / shots.SPINUP))
        halo, core = glow_layer((1920, 1080), [], wl, 2.5)
        im = over(im, halo); im = over(im, core)
    elif b == NOKIT:
        dots, lines = trail_dots(particles_nokit(t, u), particles_nokit(t - 0.12, u - 0.12 / D), t)
        rl = ray_lines(t, 0.6)
    elif b == KIT:
        spin_in = clamp(bt / shots.SPINUP)
        dots, lines = trail_dots(particles_kit(t, u, spin_in), particles_kit(t - 0.12, u, clamp((bt - 0.12) / shots.SPINUP)), t)
        rl = ray_lines(t, 0.65)
    if rl:
        rh, _ = glow_layer((1920, 1080), [], rl, 10); im = add_light(im, rh, 2.6)
    if dots or lines:
        halo, core = glow_layer((1920, 1080), dots, lines, 9)
        im = add_light(im, halo, 2.2); im = over(im, core)
    if LOOK5 and b in (OPEN, END):                    # white type on the timber ceiling: a soft scrim where the words sit
        im = scrim(im, (0.78, 0.74) if b == OPEN else (0.22, 0.24), 0.55 * (clamp((t - T['start'][OPEN] - PH_END + 0.4) / 0.6) if b == OPEN else clamp((bt - 0.3) / 0.8)))
    L, d = new_layer((1920, 1080))
    if b == OPEN:                                     # three lines land with the voice; the heater switches on with the first
        for i, (w, fr) in enumerate((('2, 3, 4 and 6 kW.', 0.0), ('7.5 In.', 0.47), ('Worry-Free Recessing.', 0.74))):
            t0 = vo_t(OPEN, fr) - 0.15; t0 = max(t0, PH_END - 0.1 + 0.35 * i) if LOOK5 else t0; a = clamp((bt - t0) / 0.5)
            text(d, (1010 + 40 * (1 - E(a)), 730 + i * 90), w, DD(74), WHITE if LOOK5 else INK, 'ls', a * clamp((D - bt) / 0.6))
        kicker(d, 'Tungsten Smart-Heat Electric Series II', clamp((bt - (PH_END - 0.3 if LOOK5 else 0.2)) / 0.6) * clamp((D - bt) / 0.6), 1014, 620)
    if b == CEIL:
        kicker(d, 'The low-clearance recess kit', clamp(bt / 0.6))
        title(d, 'Recessed In A 7.5 In Cavity', 0.3, bt)
        cu = clamp((u - 0.08) / 0.5)
        if 0.02 < cu < 0.999:                         # the section plane sweeping toward the heater
            y = -2.3 + 2.3 * E(cu); pts = [proj(t, (x, y, B + 0.001)) for x in np.linspace(-2.2, 2.2, 12)]
            pts = [(q[0], q[1]) for q in pts if q]
            if len(pts) > 1: d.line(pts, fill=(*FLAME, 220), width=3)
        a = clamp((u - 0.62) / 0.2)
        if a > 0:                                     # self-drawing 7.5 in dimension
            p0, p1 = proj(t, (0.86, 0.0, B)), proj(t, (0.86, 0.0, B + (TOP - B) * E(a)))
            if p0 and p1:
                d.line((p0[0], p0[1], p1[0], p1[1]), fill=(*FLAME, 255), width=3)
                for q in (p0, p1): d.line((q[0] - 14, q[1], q[0] + 14, q[1]), fill=(*FLAME, 255), width=3)
                text(d, (p1[0] + 22, (p0[1] + p1[1]) / 2 - 16), '7.5 in cavity', LS(28, True), INK, 'lm', clamp((a - 0.5) * 2))
                text(d, (p1[0] + 22, (p0[1] + p1[1]) / 2 + 16), '190.5 mm', LS(22), INK, 'lm', clamp((a - 0.5) * 2))
    if b == EXPL:
        kicker(d, 'Inside the kit', clamp(bt / 0.6)); title(d, 'One Supplied Recess Box', 0.3, bt)
        e = shots.explode(T, t); X = shots.EXPLODE
        items = [((0.0, -0.12, 0.094), 'chassis', 'Recess box (supplied)', (-260, -70)),
                 ((0.5885, 0.0, 0.12), 'fan', 'Dual cooling fans', (150, -60)),
                 ((-0.5885, 0.0, 0.12), 'fan', '', (0, 0)),
                 ((0.25, 0.0, 0.053), 'barrier', 'Radiant barrier', (260, -30)),
                 ((0.70, -0.13, 0.02), 'trim', 'Trim', (170, 20)),
                 ((0.30, -0.075, -0.035), 'heater', 'Tungsten Series II (6 kW shown)', (210, 60)),
                 ((-0.836, -0.11, 0.094), 'term', 'Terminal box', (-170, -60)),
                 ((-0.779, -0.017, 0.073), 'cutout', 'Over-temperature cut-out', (70, 120))]
        for k, (p, c, lab, side) in enumerate(items):
            o = X[c]; pp = shots.heater_point(p, e) if c == 'heater' else (p[0] + o[0] * e, p[1] + o[1] * e, p[2] + o[2] * e)
            a = clamp((u - shots.EX_IN - 0.02 - 0.035 * k) / 0.06) * clamp((shots.EX_OUT - 0.01 - u) / 0.03)
            if lab: callout(d, t, pp, lab, side, a)
            elif a > 0:
                q = proj(t, pp)
                if q: d.ellipse((q[0] - 6, q[1] - 6, q[0] + 6, q[1] + 6), fill=(*FLAME, int(255 * clamp(a * 3))))
    if b == APP: app_page(L, d, bt, D)
    if b == NOKIT:
        kicker(d, 'Without a ventilated kit', clamp(bt / 0.6)); title(d, 'Heat Behind The Heater Has Nowhere To Go', 0.3, bt, size=52)
        a = clamp((u - 0.55) / 0.08)
        if a > 0:
            x, y = 1340, 150; s = 1 + 0.25 * (1 - E(a))
            d.rounded_rectangle((x - 20 * s, y - 34, x + 420, y + 42), 12, fill=(255, 255, 255, int(235 * a)))
            r = 22 * s; d.ellipse((x - r + 18, y - r, x + r + 18, y + r), outline=(*FLAME, int(255 * a)), width=5)
            d.line((x + 18 - r * 0.7, y + r * 0.7, x + 18 + r * 0.7, y - r * 0.7), fill=(*FLAME, int(255 * a)), width=5)
            text(d, (x + 56, y - 10), 'Not how to install', LS(28, True), FLAME, 'lm', a)
            text(d, (x + 56, y + 20), 'Always use the kit for your model', LS(20), INK, 'lm', a)
        (None if LOOK5 else legend(d, clamp((bt - 1.0) / 0.6), 1500, 930))
        if not LOOK5: colour_key(d, clamp((bt - 1.6) / 0.6), 1500, 862)
    if b == KIT:
        kicker(d, 'With the low-clearance recess kit', clamp(bt / 0.6)); title(d, 'Dual Fan-Ventilated. The Cavity Stays Cool.', 0.3, bt, size=52)
        s2, s3 = vo_t(KIT, 0.43), vo_t(KIT, 0.70)    # the radiant-barrier sentence, then "the cavity stays cool"
        callout(d, t, (-0.5885, -0.02, 0.12), 'Dual cooling fans', (-60, -150), clamp((bt - 1.0) / 1.2) * clamp((s2 - 0.2 - bt) / 0.5))
        a = clamp((bt - s2 + 0.3) / 1.0) * clamp((s3 + 0.4 - bt) / 0.5)
        callout(d, t, (0.0, -0.02, 0.053), 'Radiant barrier', (40, 150), a)
        if a > 0: text(d, (960, 200), 'The radiant barrier reduces heat build-up in the cavity', LS(30, True), INK if LOOK5 else (40, 100, 170), 'mm', a)
        a = clamp((bt - 1.6) / 1.0) * clamp((s2 - 0.3 - bt) / 0.5)
        if a > 0: text(d, (960, 200), 'The cavity cools as the air flows', LS(30, True), INK if LOOK5 else (40, 100, 170), 'mm', a)
        callout(d, t, (0.45, -0.02, -0.05), 'Radiant heat, down to the seats', (-300, 175), clamp((bt - s3 - 0.2) / 1.0) * clamp((D - bt) / 0.4))
        (None if LOOK5 else legend(d, clamp((bt - 1.0) / 0.6), 1500, 930))
        if not LOOK5: colour_key(d, clamp((bt - 1.6) / 0.6), 1500, 862)
    if b == PROT:
        kicker(d, 'Built-in protection', clamp(bt / 0.6)); title(d, 'Over-Temperature Cut-Out', 0.3, bt)
        text(d, (72, 168), 'In the terminal box', LS(26), INK, alpha=clamp((bt - 0.8) / 0.6))
        prot_inset(L, d, t, bt, D)
    if b == END: end_card(L, d, bt, col=WHITE if LOOK5 else INK)
    if b != END or bt < vo_t(END, 0.8): logo_bug(L, clamp(t / 0.8) * (clamp((vo_t(END, 0.8) + 0.6 - bt) / 0.6) if b == END else 1.0), 1730, 44, 150, dark=not (LOOK5 and b in (OPEN, END)))
    if LOOK5:
        if b in (OPEN, END):
            k = heater_on(t) if b == OPEN else 1.0
            if b != OPEN or t - T['start'][OPEN] >= PH_END: im = shimmer(im, t, k)
        tech = b in (CEIL, EXPL, NOKIT, KIT, PROT)
        if b in (OPEN, END) and not (b == OPEN and t - T['start'][OPEN] < PH_XF0): im = bloom(im, 0.22)
        im = filmic(im, 0.0 if tech or b == APP else 0.10, 0.0025 if tech or b == APP else 0.0038, white_clean=tech or b == APP, warm=not tech and b != APP)
        return over(im, reduce(L, (1920, 1080)))              # type and logo laid on after the grain: crisp
    im = over(im, reduce(L, (1920, 1080)))
    return grade_v(im, b)

def prot_inset(L, d, t, bt, D, cx=1600, cy=870, r=170, crop=None, scale=1.0):
    """The whole kit stays in frame (owner: no cropped kit shots); the cut-out is shown in a round inset from the detail plate P6D,
    reduced from its native render, with a leader to where it sits in the kit."""
    a = clamp((bt - 0.9) / 0.6)
    if a <= 0: return
    q = proj(t, (-0.779, -0.017, 0.073), crop=crop)
    det = img('P6D'); H, W = det.shape[:2]
    p = shots.project_cam(shots.cam_b('PROT_D'), (-0.779, -0.017, 0.073), W, H)
    R = int(r * scale); side = int(2 * R * 1.0 / 0.62)        # the inset shows the plate at 0.62 x: always a reduction
    x0 = int(min(max(p[0] - side / 2, 0), W - side)); y0 = int(min(max(p[1] - side / 2, 0), H - side))
    sub = Image.fromarray(np.clip(det[y0:y0 + side, x0:x0 + side], 0, 255).astype(np.uint8)).resize((2 * R * SS, 2 * R * SS), Image.LANCZOS).convert('RGBA')
    m = Image.new('L', sub.size, 0); ImageDraw.Draw(m).ellipse((0, 0, sub.size[0] - 1, sub.size[1] - 1), fill=int(255 * a)); sub.putalpha(m)
    ccx, ccy = cx, cy
    if q:
        d.line((q[0], q[1], ccx - R * 0.94, ccy - R * 0.34), fill=(*FLAME, int(230 * a)), width=3)
        d.ellipse((q[0] - 7, q[1] - 7, q[0] + 7, q[1] + 7), fill=(*FLAME, int(255 * a)))
    L.alpha_composite(sub, (int((ccx - R) * SS), int((ccy - R) * SS)))
    d.ellipse((ccx - R, ccy - R, ccx + R, ccy + R), outline=(*FLAME, int(255 * a)), width=4)
    # where the cut-out sits inside the inset
    ix = ccx - R + (p[0] - x0) / side * 2 * R; iy = ccy - R + (p[1] - y0) / side * 2 * R
    d.ellipse((ix - 16, iy - 16, ix + 16, iy + 16), outline=(*FLAME, int(255 * clamp((bt - 1.5) / 0.4))), width=3)
    f = LS(int(24 * max(1, scale)), True); s = 'Over-temperature cut-out'; w = d.textlength(s, font=f)
    a2 = clamp((bt - 1.5) / 0.5)
    xr = ccx - R - 28
    d.rounded_rectangle((xr - w - 12, ccy + 40, xr + 12, ccy + 80), 8, fill=(255, 255, 255, int(215 * a2)))
    text(d, (xr, ccy + 60), s, f, INK, 'rm', a2)

# ------------------------------------------------------------------ Reels (9:16): KIT, then the hero end, big type
def reels_timeline():
    return [(T['start'][KIT], T['dur'][KIT]), (T['start'][END], T['dur'][END])]
def frame_v(f):
    segs = reels_timeline(); t = f / FPS; acc = 0
    for s0, dd in segs:
        if t < acc + dd: src_t = s0 + (t - acc); break
        acc += dd
    else: src_t = segs[-1][0] + segs[-1][1] - 1 / FPS
    sf = int(round(src_t * FPS)); b, u = shots.beat_at(T, src_t); bt = src_t - T['start'][b]
    full = base(sf)
    if b == KIT:                                      # the WHOLE kit (owner: no cropped kit shots): the full 16:9 picture, reduced to 1080 wide
        crop = (0, 0, 1080 / 1920); PW, PH = 1080, 608
        panel = full.resize((PW, PH), Image.LANCZOS)
        spin_in = clamp(bt / shots.SPINUP)
        if LOOK5:
            panel = add_light(panel, radiant(src_t, 1.0, (PW, PH), crop), 1.0)
            halo, core = glow_layer((PW, PH), [], wisps_kit(src_t, spin_in, crop, 0.75), 5)
            panel = add_light(panel, halo, 1.6); panel = over(panel, core.filter(ImageFilter.GaussianBlur(1.0)))
        else:
            dots, lines = trail_dots(particles_kit(src_t, u, spin_in), particles_kit(src_t - 0.12, u, clamp((bt - 0.12) / shots.SPINUP)), src_t, crop, 0.75)
            rh, _ = glow_layer((PW, PH), [], ray_lines(src_t, 0.65, crop, 0.75), 7); panel = add_light(panel, rh, 1.6)
            halo, core = glow_layer((PW, PH), dots, lines, 6); panel = add_light(panel, halo, 2.2); panel = over(panel, core)
        ca = cavity_air(src_t, (PW, PH), crop)
        if ca is not None: panel = over(panel, ca)
        canvas = Image.new('RGB', (1080, 1920), (244, 243, 241)); canvas.paste(panel, (0, 640))
    else:                                             # the hero end: a 1080 x 1080 square from the middle of the 16:9 frame
        panel = full.crop((420, 0, 1500, 1080))
        canvas = Image.new('RGB', (1080, 1920), (244, 243, 241)); canvas.paste(panel, (0, 520))
    L, d = new_layer((1080, 1920))
    if b == KIT:
        kicker(d, 'Tungsten Series II · recess kit', clamp(bt / 0.5), 64, 120)
        a = clamp((bt - 0.2) / 0.6)
        text(d, (64, 210 + 20 * (1 - E(a))), 'Worry-Free Recessing', DD(78), INK, alpha=a)
        text(d, (64, 300 + 20 * (1 - E(a))), 'Dual Fan-Ventilated', DD(78), INK, alpha=clamp((bt - 0.5) / 0.6))
        s2, s3 = vo_t(KIT, 0.43), vo_t(KIT, 0.70)
        for k, (s, t0, t1) in enumerate((('Air in, along behind the heater, out', 1.2, s2 - 0.1), ('Less heat build-up in the cavity', s2, s3 - 0.1),
                                         ('Radiant heat goes down to the seats', s3, T['dur'][KIT] - 0.2))):
            a = clamp((bt - t0) / 0.5) * clamp((t1 - bt) / 0.4)
            text(d, (540, 1640), s, LS(46, True), INK, 'mm', a)
        colour_key(d, clamp((bt - 1.6) / 0.6), 438, 1740)
    else:
        end_card(L, d, bt, vertical=True)
    if b != END or bt < vo_t(END, 0.8):
        logo_bug(L, clamp(t / 0.8) * (clamp((vo_t(END, 0.8) + 0.6 - bt) / 0.6) if b == END else 1.0), 870, 40, 160, dark=True)
    canvas = over(canvas, reduce(L, (1080, 1920)))
    if LOOK5: return filmic(bloom(canvas, 0.18), 0.06, 0.0034) if b == END else filmic(canvas, 0.0, 0.0025, white_clean=True, warm=False)
    return grade(canvas, False)

# ------------------------------------------------------------------ 6 s seamless loop: steady KIT frames, particles and fans cycling
def frame_loop(f):
    P = 6.0; n4 = int(round(T['dur'][KIT] * FPS)); s4 = int(round(T['start'][KIT] * FPS))
    src = s4 + n4 - 180 + f; src_t = src / FPS; ZO[0] = 1.04
    im = base(src)
    ca = cavity_air(src_t)
    if ca is not None: im = over(im, ca)
    if LOOK5:                                          # wisps are periodic in t with period 1/0.55 s per packet: blend the seam as before
        im = add_light(im, radiant(src_t, 1.0), 1.0)
        def wl(tt): return glow_layer((1920, 1080), [], wisps_kit(tt), 7)
        t = f / FPS; w = clamp((t - (P - 1.0)) / 1.0); h1, c1 = wl(t)
        if w > 0: h0, c0 = wl(t - P); h1 = Image.blend(h1, h0, w); c1 = Image.blend(c1, c0, w)
        im = add_light(im, h1, 1.6); im = over(im, c1.filter(ImageFilter.GaussianBlur(1.2)))
        L, d = new_layer((1920, 1080)); logo_bug(L, 1.0, 1730, 44, 150, dark=True); im = over(im, reduce(L, (1920, 1080)))
        return filmic(im)
    def layer(tt):
        dots, lines = trail_dots(particles_kit(tt, 0.5, 1.0), particles_kit(tt - 0.12, 0.5, 1.0), src_t)
        rays_ = []
        for p0, p1, a in rays(tt, 0.65):
            q0, q1 = proj(src_t, p0), proj(src_t, p1)
            if q0 and q1: rays_.append(((q0[0], q0[1]), (q1[0], q1[1]), RAD, a * 0.8, 10))
        h, core = glow_layer((1920, 1080), dots, lines, 9)
        rh, _ = glow_layer((1920, 1080), [], rays_, 10)
        return Image.alpha_composite(h, rh), core
    t = f / FPS; w = clamp((t - (P - 1.0)) / 1.0)
    h1, c1 = layer(t)
    if w > 0:
        h0, c0 = layer(t - P); h1 = Image.blend(h1, h0, w); c1 = Image.blend(c1, c0, w)
    im = add_light(im, h1, 2.2); im = over(im, c1)
    L, d = new_layer((1920, 1080)); logo_bug(L, 1.0, 1730, 44, 150, dark=True); im = over(im, reduce(L, (1920, 1080)))
    return grade(im)

def frame_h_cut(f):
    """The 16:9 film after the v4.2 cut (no protection beat): output frame -> source frame."""
    c = T.get('cut')
    if c and f >= int(round(c[0] * FPS)): f += int(round(c[1] * FPS))
    return frame_h(f)
fn = {'h': frame_h_cut, 'v': frame_v, 'loop': frame_loop}[MODE]
if os.environ.get('PIPE'):
    out = sys.stdout.buffer
    for f in range(F0, F1): out.write(fn(f).convert('RGB').tobytes())
    out.flush()
else:
    od = os.environ.get('OUTDIR') or {'h': 'qh', 'v': 'qv', 'loop': 'ql'}[MODE]; os.makedirs(os.path.join(WORK, od), exist_ok=True)
    for f in range(F0, F1):
        p = os.path.join(WORK, od, '%05d.png' % f)
        if not os.path.exists(p): fn(f).save(p, compress_level=1)
