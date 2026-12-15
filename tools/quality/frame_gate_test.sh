#!/bin/bash
# bash tools/quality/frame_gate_test.sh : the gate must PASS the good frames and FAIL each deliberately broken one.
# renders its own good frames first (pipe_demo, six frames)
set -e; cd "$(dirname "$0")/../.."; rm -rf film3d/test; CHROME=${CHROME:-/usr/bin/google-chrome} node tools/render3d/render.mjs pipe_demo frames 0.5,1.5,2.5,3.5,4.5,5.5 1 >/dev/null 2>&1; G="node tools/quality/frame_gate.mjs films/pipe_demo/plan.json"; B=$(mktemp -d); bad=0
chk() { if eval "$2" >/dev/null 2>&1; then r=0; else r=1; fi; if [ "$r" = "$3" ]; then echo "PASS $1"; else echo "FAIL $1"; bad=1; fi; }
chk "good frames pass" "$G film3d/test" 0
cp film3d/test/*.jpg $B/; convert $B/0012.jpg -fill '#c9b48a' -draw 'rectangle 0,0,1080,1920' $B/0012.jpg
chk "one flat colour frame fails" "$G $B" 1
cp film3d/test/*.jpg $B/; convert $B/0060.jpg -modulate 260 $B/0060.jpg
chk "blown-out frame fails" "$G $B" 1
cp film3d/test/*.jpg $B/; convert $B/0084.jpg -modulate 12 $B/0084.jpg
chk "too-dark frame fails" "$G $B" 1
cp film3d/test/*.jpg $B/; convert $B/0108.jpg -fill '#c9b48a' -draw 'rectangle 0,500,1080,1500' $B/0108.jpg
chk "frame with actors painted out fails" "$G $B" 1
rm -rf $B; [ $bad = 0 ] && echo "all passed" || { echo "FAILED"; exit 1; }
