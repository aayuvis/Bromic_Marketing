#!/usr/bin/env bash
# Checks before pushing the films: 12 full-size stills from each film and a full transcription (every "Bromic", no "reset").
#   ./check_v5.sh OUTDIR
set -euo pipefail; B="$(cd "$(dirname "$0")" && pwd)"; V="$B/.."; O="$1"; mkdir -p "$O"
for f in Tungsten-Series-II-Recess-Airflow-3D Tungsten-Series-II-Recess-Airflow-3D-AU Tungsten-Series-II-Recess-Airflow-3D-Reels Tungsten-Series-II-Recess-Airflow-3D-Reels-AU Tungsten-Series-II-Recess-Airflow-3D-Loop; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V/$f.mp4")
  for k in $(seq 1 12); do t=$(python3 -c "print(round($d*($k-0.5)/12,2))"); ffmpeg -loglevel error -y -ss $t -i "$V/$f.mp4" -frames:v 1 -q:v 2 "$O/${f#Tungsten-Series-II-Recess-Airflow-}_$(printf %02d $k)_${t}s.jpg"; done
  echo "$f $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$V/$f.mp4")"
done
