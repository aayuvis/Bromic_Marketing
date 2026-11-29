#!/usr/bin/env bash
# v5 build of the recess-kit film (owner, 29 Nov 2026: "Make film"): the v5 look (look5.py, LOOK=5) on the v4.2 cut timeline.
#   WORK=decks/video/build3d/work ./make_v5.sh
# The sound is the approved mix, unchanged: the v4.2 16:9 films (US, AU; already cut, corrected BROH-mik line) and the v4 Reels.
# Picture: compose_hq.py piped into lossless-ish segments, then subtitles burned per version, H.264 High CRF 16.
set -euo pipefail
B="$(cd "$(dirname "$0")" && pwd)"; OUT="$B/.."; : "${WORK:?set WORK}"; J=${JOBS:-3}; PY=${PY:-python3}
WORK="$(cd "$WORK" && pwd)"; cd "$WORK"
X264="-c:v libx264 -preset slow -profile:v high -tune film -crf 16 -maxrate 8500k -bufsize 17000k -pix_fmt yuv420p -threads 4 -x264-params keyint=60:min-keyint=30"
seg() {  # mode frames WxH -> master_<mode>.mkv
  local M=$1 N=$2 S=$3 K=$(( ($2 + J - 1) / J )) pids=()
  for ((i=0;i<J;i++)); do
    local a=$((i*K)) b=$(((i+1)*K<N?(i+1)*K:N))
    ( PIPE=1 LOOK=5 "$PY" "$B/compose_hq.py" "$WORK" "$M" $a $b | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s $S -r 30 -i - -c:v libx264 -preset fast -crf 10 -pix_fmt yuv420p -threads 1 seg_${M}_$i.mkv ) & pids+=($!)
  done
  for p in "${pids[@]}"; do wait "$p"; done
  : > seg_$M.txt; for ((i=0;i<J;i++)); do echo "file 'seg_${M}_$i.mkv'" >> seg_$M.txt; done
  ffmpeg -loglevel error -y -f concat -safe 0 -i seg_$M.txt -c copy master_$M.mkv && rm -f seg_${M}_*.mkv
}
NH=$(python3 -c "import json;T=json.load(open('timeline.json'));print(T.get('frames_out',T['frames']))")
NV=$(python3 -c "import json,sys;sys.path.insert(0,'$B');import shots;T=json.load(open('timeline.json'));print(int(round((T['dur'][shots.KIT]+T['dur'][shots.END])*30)))")
[ -f master_h.mkv ] || seg h "$NH" 1920x1080
[ -f master_v.mkv ] || seg v "$NV" 1080x1920
[ -f master_loop.mkv ] || seg loop 180 1920x1080
mkdir -p snd; for v in us au; do sfx=$([ $v = au ] && echo "-AU" || echo "")
  [ -f snd/h_$v.mp4 ] || cp "${AUD_H:-$WORK}/v42$sfx.mp4" snd/h_$v.mp4
  python3 "$B/subs.py" "$WORK" $v subs_$v.ass
  [ -n "${SKIP_H:-}" ] || ffmpeg -y -loglevel error -i master_h.mkv -i snd/h_$v.mp4 -map 0:v -map 1:a -vf "ass=subs_$v.ass" $X264 -c:a copy -shortest -movflags +faststart "$OUT/Tungsten-Series-II-Recess-Airflow-3D$sfx.mp4"
  ffmpeg -y -loglevel error -i master_v.mkv -i "snd/v_$v.mp4" -map 0:v -map 1:a $X264 -c:a copy -shortest -movflags +faststart "$OUT/Tungsten-Series-II-Recess-Airflow-3D-Reels$sfx.mp4"
done
ffmpeg -y -loglevel error -i master_loop.mkv $X264 -an -movflags +faststart "$OUT/Tungsten-Series-II-Recess-Airflow-3D-Loop.mp4"
[ -n "${SKIP_H:-}" ] && { ls -la "$OUT"/Tungsten-Series-II-Recess-Airflow-3D*; exit 0; }
TP=$(python3 -c "import json,sys;sys.path.insert(0,'$B');import shots;T=json.load(open('timeline.json'));print(round(T['start'][shots.KIT]+T['dur'][shots.KIT]*0.62,2))")
ffmpeg -y -loglevel error -ss $TP -i master_h.mkv -frames:v 1 -q:v 2 "$OUT/Tungsten-Series-II-Recess-Airflow-3D-poster.jpg"
ls -la "$OUT"/Tungsten-Series-II-Recess-Airflow-3D*
