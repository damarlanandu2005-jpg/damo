# scale3d: the weighing machine that always says 60 (1:50, Telugu, Nandu Talks)
- Story in script.te.txt (line N = voice line N). Timing in script.js, taken from the pauses in the owner's recording
  (src/te_split.py got lines 13-21 wrong; they were fixed by counting syllables between pauses). No speech-to-text here, so nobody has checked it by ear.
- Render: push to claude/story3d (render-scale3d.yml); result on branch claude/scale3d-result (silent.mp4). If only the
  assemble step fails because apt cannot find ffmpeg, rerun the failed job.
- Sound: python3 audio.py -> out/bed.wav. Mix (voice not in git):
  ffmpeg -i voice.mp3 -i out/bed.wav -filter_complex "[0:a]aresample=44100,adelay=300:all=1,apad=pad_dur=4,loudnorm=I=-15:TP=-1.5:LRA=9,aresample=44100,asplit=2[v][k];[1:a]volume=0.55[b];[b][k]sidechaincompress=threshold=0.04:ratio=3.5:attack=15:release=250[bd];[v][bd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5,aresample=44100,atrim=0:110.42" mix.wav
  then mux with -af volume=1.3dB,alimiter=limit=0.84:level=false, libx264 crf 22, aac 192k, faststart.
- Checks passed: node scan.mjs -> pairs 0; flicker_check.py with flicker_seen.txt -> PASS (the six flagged spots are whip pans).
- Thumbnail: THUMB=1 node render.mjs frames <t> 1
