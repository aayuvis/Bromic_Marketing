"""Replace ONE voice line in a finished film without touching anything else (v4.1, 29 Nov 2026: the US line 4 take said "Braumik").
The v4 working files were lost, so the film's own mix is the source: the music is rebuilt by music.py (deterministic), aligned to the
film to the sample by cross-correlation, and its gain measured in the gaps where no one speaks. Inside the line's window the mix is
rebuilt as music (ducked as audio_hq.py ducks it) + the new take at the old voice's level; outside it the film's own audio is kept,
crossfaded in the silences either side. The picture is copied, not re-encoded.
  python3 splice_vo.py FILM.mp4 OUT.wav T_LINE OLD_LEN NEW_TAKE.wav TOTAL END_AT [T_NEXT]"""
import sys, os, subprocess, wave, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import music
SR = 48000
film, out, tl, Lold, take, total, end_at = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:4]), float(sys.argv[4]), sys.argv[5], float(sys.argv[6]), float(sys.argv[7])
tl = float(sys.argv[3])
O = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', film, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout, np.int16).reshape(-1, 2).astype(float) / 32768
m = music.compose(total + 0.5, end_at)
def seg(a, t0, t1): return a[int(t0 * SR):int(t1 * SR)]
# 1 align: the lag (samples) that best matches the rebuilt music to the film in voice-free stretches
gaps = [(0.2, 1.15), (tl - 1.0, tl - 0.15)]
best = None
for lag in range(-2400, 2401, 4):
    s = sum(np.dot(seg(O, a, b)[:, 0], np.roll(m[:, 0], lag)[int(a * SR):int(b * SR)]) for a, b in gaps)
    if best is None or s > best[0]: best = (s, lag)
lag0 = best[1]
for lag in range(lag0 - 4, lag0 + 5):
    s = sum(np.dot(seg(O, a, b)[:, 0], np.roll(m[:, 0], lag)[int(a * SR):int(b * SR)]) for a, b in gaps)
    if s > best[0]: best = (s, lag)
lag = best[1]; m = np.roll(m, lag, axis=0); print('music lag', lag, 'samples')
# 2 gain in each gap (a constant gain everywhere proves the loudness pass was linear)
for a, b in gaps:
    x, y = seg(m, a, b).ravel(), seg(O, a, b).ravel(); k = np.dot(x, y) / np.dot(x, x)
    print('gap %.2f-%.2f gain %.4f residual %.1f dB' % (a, b, k, 20 * np.log10(np.std(y - k * x) / np.std(y))))
x, y = seg(m, *gaps[-1]).ravel(), seg(O, *gaps[-1]).ravel(); kg = np.dot(x, y) / np.dot(x, x)
# 3 the old voice's level in the window: the film minus its music (ducked about 7 dB while she speaks)
def db(v): return 10 ** (v / 20)
ow = seg(O, tl, tl + Lold).mean(1) - kg * db(-7) * seg(m, tl, tl + Lold).mean(1)
def vrms(v):
    fr = int(0.03 * SR); e = np.array([np.sqrt(np.mean(v[i:i + fr] ** 2)) for i in range(0, len(v) - fr, fr)]); return np.sqrt(np.mean(e[e > 0.25 * e.max()] ** 2))
w = wave.open(take); assert w.getframerate() == SR
nv = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
nv *= vrms(ow) / vrms(nv) * db(float(os.environ.get('VGAIN', '0'))); print('new take %.2f s (old %.2f s), voice rms %.4f' % (len(nv) / SR, Lold, vrms(ow)))
# 4 rebuild the window: music ducked under the new take (audio_hq.py's ducking), crossfaded into the film's own audio
n = len(O); voice = np.zeros(n); s = int(tl * SR); voice[s:s + len(nv)] = nv[:n - s]
k = int(0.30 * SR); c = np.cumsum(np.pad((np.abs(voice) > 0.02 * np.abs(nv).max() / 0.85).astype(float), (k // 2, k - k // 2)))
act = np.clip((c[k:] - c[:-k])[:n] / k * 3, 0, 1)
k2 = int(0.35 * SR); cs = np.cumsum(np.pad(act, (k2 // 2, k2 - k2 // 2))); act = (cs[k2:] - cs[:-k2])[:n] / k2
mm = np.zeros_like(O); mm[:min(n, len(m))] = m[:n]
new = kg * mm * (1 - (1 - db(-7)) * act)[:, None] + voice[:, None]
def limit(x, ceil=db(-1.6)):
    """Smooth peak limiter: 2 ms look-ahead max envelope, 60 ms release; leaves anything under the ceiling untouched."""
    env = np.abs(x).max(1); h = int(0.002 * SR)
    from numpy.lib.stride_tricks import sliding_window_view as sw
    env = np.pad(sw(np.pad(env, (h, h), mode='edge'), 2 * h + 1).max(1), (0, 0))[:len(x)]
    g = np.minimum(1, ceil / np.maximum(env, 1e-9)); r = np.exp(-1 / (0.06 * SR)); out = g.copy()
    for i in range(1, len(g)): out[i] = min(g[i], 1 - (1 - out[i - 1]) * r)
    return x * out[:, None]
t = np.arange(n) / SR; a0, a1 = tl - 0.45, tl + max(Lold, len(nv) / SR) + 0.35
if len(sys.argv) > 8: a1 = min(a1, float(sys.argv[8]) - 0.25)
xf = 0.15; wgt = np.clip((t - (a0 - xf)) / xf, 0, 1) * np.clip(((a1 + xf) - t) / xf, 0, 1)
i0, i1 = int((a0 - 0.5) * SR), int((a1 + 0.5) * SR); new[i0:i1] = limit(new[i0:i1])
mix = O * (1 - wgt[:, None]) + new * wgt[:, None]
print('window %.2f-%.2f s; peak %.3f' % (a0, a1, np.abs(mix).max()))
with wave.open(out, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
