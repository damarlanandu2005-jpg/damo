#!/bin/sh
# Joins rendered frames, adds captions + title (complex shaping for Telugu), channel logo/watermark, ambience, and sets -14 LUFS.
# Usage (from the repo root): sh films/nallamaddi/finish.sh <voice.wav|mp3> <out.mp4>
set -e
F=films/nallamaddi; V=$1; OUT=$2; W=/tmp/nm; mkdir -p $W
D=$(python3 -c "import json,math;print(math.ceil((json.load(open('$F/timing.json'))['duration']+.9)*24)/24)")
python3 $F/soundplan.py $D
python3 tools/audio/mix_plan.py --duration $D --voice $V --plan $F/plan.json --bpm 78 --music-db -22 --audio-only $W/mix.m4a --report $F/mix_report.json >/dev/null
ffmpeg -v error -y -i $W/mix.m4a -i $F/ambience.wav -filter_complex "[0:a][1:a]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.3:LRA=9" -ar 44100 $W/final.wav
ffmpeg -v error -y -framerate 24 -i $F/out/fr/%04d.jpg -vf "ass=$F/captions.ass:shaping=complex,scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 20 -maxrate 11M -bufsize 22M $W/cap.mp4
node tools/brand/brand.mjs apply mani $W/cap.mp4 $W/brand.mp4
ffmpeg -v error -y -i $W/brand.mp4 -i $W/final.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $OUT
