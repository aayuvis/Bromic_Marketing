"""Approval stills for the v5 look (owner, 29 Nov 2026: "show me images for the video first for approval before going in deep").
One full-size 1920 x 1080 frame per key look, composed exactly as the film will be (compose_hq.py, LOOK=5), plus the v4 frame at the
same moment for comparison.   python approval.py WORK OUTDIR [V4_FILM.mp4]"""
import sys, os, subprocess
WORK, OUT = sys.argv[1], sys.argv[2]; V4 = sys.argv[3] if len(sys.argv) > 3 else None
sys.argv = [sys.argv[0], WORK, 'h', '0', '0']
import compose_hq as C
S = C.T['start']
SHOTS = [('01-photo-bookend', S[0] + 0.6, 'The real installation (approved image), slow push-in toward the left heater'),
         ('02-cad-ceiling-heater-off', S[0] + 2.25, 'Dissolved into the matching CAD ceiling: timber boards, heater off'),
         ('03-heater-glowing', S[0] + 5.6, 'Heater on: deep orange elements under quartz glass, soft bloom, faint shimmer'),
         ('04-recessed-in-timber-ceiling', S[1] + 0.92 * C.T['dur'][1], 'The kit in the 7.5 in cavity: timber boards, joists, plywood deck, brushed steel box'),
         ('05-exploded-on-white', S[2] + 0.66 * C.T['dur'][2], 'Exploded view on studio white: brushed stainless box, powder-coated trim and heater'),
         ('06-app-beat', S[3] + 4.0, 'Shut-off time in the Bromic app (Bromic\'s own app image)'),
         ('07-airflow-without-kit', S[4] + 0.78 * C.T['dur'][4], 'Without a ventilated kit: warm wisps rise and pool under the deck'),
         ('08-airflow-with-kit', S[5] + 8.0, 'With the kit: soft streamlines in at one end, behind the heater, out at the other, cool to warm'),
         ('09-end-card', S[7] + 13.0, 'Hero end at dusk with the end card and logo')]
os.makedirs(OUT, exist_ok=True); os.makedirs(os.path.join(OUT, 'before-v4'), exist_ok=True)
ONLY = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
for name, t, note in SHOTS:
    if ONLY and name[:2] not in ONLY: continue
    f = int(round(t * C.FPS)); C.frame_h(f).save(os.path.join(OUT, name + '.jpg'), quality=95, subsampling=0)
    if V4: subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', '%.3f' % (f / C.FPS), '-i', V4, '-frames:v', '1', '-q:v', '2', os.path.join(OUT, 'before-v4', name + '.jpg')])
    print('%s  t=%.2f s  %s' % (name, f / C.FPS, note), flush=True)
