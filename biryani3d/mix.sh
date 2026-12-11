#!/bin/sh
# voice + bed -> out/bf_audio.wav, in separate stages (one big filter graph dropped the last seconds). usage: sh mix.sh voice.mp3
set -e; V=$1; D=${2:-98.6}
ffmpeg -v error -y -i "$V" -af "aresample=44100,apad=whole_dur=$D,loudnorm=I=-15:TP=-1.5:LRA=9" -f wav /tmp/mx1.wav
ffmpeg -v error -y -i /tmp/mx1.wav -i out/bf_bed.wav -filter_complex "[0:a]asplit=2[v][vsc];[1:a]volume=0.55[b0];[b0][vsc]sidechaincompress=threshold=0.04:ratio=3.5:attack=15:release=250[bd];[v][bd]amix=inputs=2:duration=first:normalize=0[m]" -map "[m]" -f wav /tmp/mx2.wav
ffmpeg -v error -y -i /tmp/mx2.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9,atrim=0:98.04,aformat=channel_layouts=stereo" -ar 44100 out/bf_audio.wav
