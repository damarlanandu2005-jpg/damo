#!/bin/sh
# A 20 s sample from the bus video with the puppet cast (picture + the bus sound bed, no voice).  sh clip.sh
set -e
cd "$(dirname "$0")"
LIST=$(python3 -c "print(','.join(f'{n/24:.4f}' for a,b in ((7.0,19.0),(45.5,51.5),(64.2,66.6)) for n in range(round(a*24),round(b*24))))")
rm -rf out/bus/test; sh bustest.sh frames "$LIST" 0.6667
cp ../bus3d/audio.py out/bus/; (cd out/bus && python3 audio.py >/dev/null)
rm -rf out/seq; mkdir -p out/seq; i=0; for f in out/bus/test/*.jpg; do cp "$f" "out/seq/$(printf %04d $i).jpg"; i=$((i+1)); done
ffmpeg -v error -y -framerate 24 -i out/seq/%04d.jpg -ss 7.0 -t 12 -i out/bus/out/bed.wav -ss 45.5 -t 6 -i out/bus/out/bed.wav -ss 64.2 -t 2.4 -i out/bus/out/bed.wav \
  -filter_complex "[1][2][3]concat=n=3:v=0:a=1,loudnorm=I=-16:TP=-1.5[a]" -map 0:v -map "[a]" -c:v libx264 -crf 21 -pix_fmt yuv420p -c:a aac -b:a 160k -ar 44100 -movflags +faststart -shortest "out/Puppet bus test.mp4"
