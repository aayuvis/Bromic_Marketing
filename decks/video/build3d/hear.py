"""Listen-check for the brand word: transcribe a clip with a local Whisper model (word timestamps), then measure the first vowel of
the word after "the" (line 4: "the Bromic app") or before "dot com" (line 8) with LPC formants. "BROH-mik" has a mid back first
vowel (F1 about 450-650 Hz for these voices); the error "BRAH-mik" has an open one (F1 about 750-950 Hz).
  asr/bin/python hear.py clip.wav [...]     (24 or 48 kHz mono/stereo wav)"""
import sys, re, wave, numpy as np
from faster_whisper import WhisperModel
M = WhisperModel('small.en', device='cpu', compute_type='int8')
def load(p):
    w = wave.open(p); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
    return a, sr
def formants(x, sr):
    x = np.interp(np.arange(0, len(x), sr / 10000), np.arange(len(x)), x); sr = 10000      # resample to 10 kHz
    x = np.append(x[0], x[1:] - 0.63 * x[:-1]) * np.hamming(len(x)); p = 12
    r = np.correlate(x, x, 'full')[len(x) - 1:len(x) + p]
    a = np.linalg.solve(np.array([[r[abs(i - j)] for j in range(p)] for i in range(p)]), r[1:p + 1])
    roots = [z for z in np.roots(np.concatenate(([1], -a))) if z.imag > 0]
    f = sorted((np.angle(z) * sr / (2 * np.pi), -sr / np.pi * np.log(abs(z))) for z in roots)
    return [round(fr) for fr, bw in f if fr > 250 and bw < 400][:3]
for p in sys.argv[1:]:
    a, sr = load(p)
    segs, _ = M.transcribe(a.astype(np.float32) if sr == 16000 else np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32), word_timestamps=True, language='en', beam_size=5)
    words = [w for s in segs for w in s.words]; text = ''.join(w.word for w in words).strip()
    i = None
    for k, w in enumerate(words):
        nx = words[k + 1].word.strip().lower() if k + 1 < len(words) else ''
        if k and (words[k - 1].word.strip().lower() == 'the' and nx.startswith('app')) or re.search(r'(dot|\.com)', nx + w.word.lower()) and k and words[k - 1].word.strip().lower() == 'at': i = k; break
    res = ''
    if i is not None:
        w = words[i]; s0, s1 = int(w.start * sr), int(w.end * sr); seg = a[s0:s1]
        fr = int(0.025 * sr); hop = int(0.005 * sr); e = np.array([np.sqrt(np.mean(seg[j:j + fr] ** 2)) for j in range(0, len(seg) - fr, hop)])
        if len(e):
            v = np.where(e > 0.35 * e.max())[0]; j0 = v[0]; j1 = v[0] + max(4, int(0.45 * (v[-1] - v[0])))  # first ~45% of the voiced part
            F = [formants(seg[j * hop:j * hop + fr], sr) for j in range(j0, j1)]
            F1 = np.median([f[0] for f in F if f]); F2 = np.median([f[1] for f in F if len(f) > 1])
            res = 'word "%s" F1 %d F2 %d -> %s' % (w.word.strip(), F1, F2, 'OH' if F1 < 680 else 'AH?')
    print('%-28s %s | %s' % (p.split('/')[-1], res, text))
