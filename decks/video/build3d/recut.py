"""Cut a stretch out of a finished film without re-rendering (v4.2, owner 29 Nov 2026: no "manual reset" line or text in the film).
The protection beat (VO line 7 and its "manual reset" captions) is removed: the picture is cut frame-accurately at C0 (source C0 ->
C0 + CUT); the audio is spliced with an equal-power crossfade inside the voice-free gap either side. CUT is exactly 3 bars of the
music (96 BPM, 2.5 s bars), so the beat grid runs on unbroken across the splice.
  python3 recut.py IN.mp4 OUT.mp4 [C0=62.3] [CUT=7.5] [XF0=62.05] [XF1=62.5]"""
import sys, subprocess, numpy as np, wave, os, tempfile
src, dst = sys.argv[1], sys.argv[2]; a = [float(x) for x in sys.argv[3:]] + [None] * 4
C0, CUT, XF0, XF1 = a[0] or 62.3, a[1] or 7.5, a[2] or 62.05, a[3] or 62.5
SR, FPS = 48000, 30
au = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout, np.int16).reshape(-1, 2).astype(np.float64) / 32768
n_out = len(au) - int(round(CUT * SR)); out = np.zeros((n_out, 2))
i0, i1 = int(XF0 * SR), int(XF1 * SR); k = int(CUT * SR)
out[:i0] = au[:i0]; out[i1:] = au[i1 + k:i1 + k + n_out - i1]
u = np.linspace(0, 1, i1 - i0)[:, None]
out[i0:i1] = au[i0:i1] * np.cos(u * np.pi / 2) + au[i0 + k:i1 + k] * np.sin(u * np.pi / 2)
tmp = tempfile.mkdtemp(); wav = os.path.join(tmp, 'a.wav')
with wave.open(wav, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
f0, f1 = int(round(C0 * FPS)), int(round((C0 + CUT) * FPS))
X264 = '-c:v libx264 -preset slow -profile:v high -tune film -crf 16 -maxrate 8500k -bufsize 17000k -pix_fmt yuv420p -threads 4 -x264-params keyint=60:min-keyint=30'.split()
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-i', wav, '-filter_complex',
                "[0:v]select='not(between(n,%d,%d))',setpts=N/%d/TB[v]" % (f0, f1 - 1, FPS), '-map', '[v]', '-map', '1:a', *X264,
                '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', dst], check=True)
print(dst, 'cut %.2f-%.2f s' % (C0, C0 + CUT))
