#!/usr/bin/env bash
# Split build of w26.  build.sh plates I N | video I N | join
set -euo pipefail
cd "$(dirname "$0")"
ROOT=../..
case "$1" in
  plates)
    (cd js && node shots.js)
    ids=$(python3 -c "import json,sys;p=[x['id'] for x in json.load(open('plates.json'))];print(','.join(p[int(sys.argv[1])::int(sys.argv[2])]))" "$2" "$3")
    python3 blender/render.py plates.json plates --only "$ids" ;;
  video)
    dur=$(python3 -c "import json;print(json.load(open('timeline.json'))['duration']+0.25)")
    read -r a b < <(python3 -c "import sys,math;d=float(sys.argv[1]);i=int(sys.argv[2]);n=int(sys.argv[3]);f=math.ceil(d*30);print((f*i//n)/30,(f*(i+1)//n)/30)" "$dur" "$2" "$3")
    mkdir -p out && node js/render.js --plates plates --range "$a" "$b" "out/part$2.mp4" ;;
  join)
    for f in out/part*.mp4; do echo "file '$(basename "$f")'"; done | sort -V > out/list.txt
    python3 audio.py "$ROOT/stories_audio/w26_voice_te.mp3" out/audio.wav
    ffmpeg -y -loglevel error -f concat -safe 0 -i out/list.txt -i out/audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/w26_sleepwalker.mp4 ;;
esac
