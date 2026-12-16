#!/usr/bin/env bash
# Focused tests of the audio tools (no film, no real voice): sound library, plan-driven mix with ducking and loudness, a second language track, banned/unknown cue refusal.
# The "voice" here is synthetic speech-shaped noise made by this script, only for the test. A 3 s plain black clip proves the mux; nothing is a film.
set -e; cd "$(dirname "$0")/../.."; W=$(mktemp -d); trap 'rm -rf $W' EXIT; fail=0
ok() { echo "PASS $1"; }; no() { echo "FAIL $1"; fail=1; }
python3 tools/audio/sounds.py verify >/dev/null && ok "all library sounds regenerate to their cards and pass the objective checks" || no "sound library"
python3 - "$W" <<'PY'
import numpy as np, soundfile as sf, sys, json
W = sys.argv[1]; SR = 44100; rng = np.random.default_rng(3)
def voice(spans, d=6.0):
    x = np.zeros(int(d * SR))
    for a, b in spans:
        n = int((b - a) * SR); t = np.arange(n) / SR; e = (0.5 + 0.5 * np.sin(2 * np.pi * 4 * t)) ** 0.7; x[int(a * SR):int(a * SR) + n] = (np.sin(2 * np.pi * 140 * t) + 0.5 * np.sin(2 * np.pi * 280 * t) + 0.2 * rng.standard_normal(n)) * e * 0.5
    return x
sf.write(W + '/v_te.wav', voice([(0.3, 2.0), (3.2, 5.0)]), SR); sf.write(W + '/v_en.wav', voice([(0.4, 2.2), (3.0, 4.8)]), SR)
json.dump({'shots': [{'id': 's1', 'start': 0, 'end': 3, 'sound': [{'name': 'boing', 'at': 1.0}, {'name': 'ding', 'at': 2.2, 'db': -6}]}, {'id': 's2', 'start': 3, 'end': 6, 'sound': [{'name': 'womp_womp', 'at': 1.2}]}]}, open(W + '/plan.json', 'w'))
for n, s in [('whoosh', 'whoosh'), ('unknown', 'kazoo')]: json.dump({'shots': [{'id': 's1', 'start': 0, 'end': 6, 'sound': [{'name': s, 'at': 1}]}]}, open(f'{W}/{n}.json', 'w'))
PY
python3 tools/audio/mix_plan.py --duration 6 --voice $W/v_te.wav --plan $W/plan.json --audio-only $W/a.m4a --report $W/r.json >/dev/null && python3 - "$W/r.json" <<'PY' && ok "audio-only mix: 3 cues placed, music ducked under the voice, loudness -14 +-1" || no "audio-only mix"
import json, sys; r = json.load(open(sys.argv[1])); t = r['tracks'][0]
assert r['cues_placed'] == 3 and r['cue_names'] == ['boing', 'ding', 'womp_womp'], r
assert t['music_gain_while_voice'] < 0.6 * t['music_gain_in_silence'], t
assert abs(t['final_lufs'] + 14) <= 1.0, t
PY
ffmpeg -y -v error -f lavfi -i color=c=black:s=64x112:d=6:r=10 -pix_fmt yuv420p $W/silent.mp4
python3 tools/audio/mix_plan.py --video $W/silent.mp4 --voice $W/v_te.wav --lang tel --alt-voice $W/v_en.wav --alt-lang eng --plan $W/plan.json --out $W/final.mp4 >/dev/null
n=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 $W/final.mp4 | wc -l); l=$(ffprobe -v error -select_streams a -show_entries stream_tags=language -of csv=p=0 $W/final.mp4 | tr '\n' ' ')
[ "$n" = 2 ] && [ "$l" = "tel eng " ] && [ -s $W/final.mp4.tel.m4a ] && [ -s $W/final.mp4.eng.m4a ] && ok "two audio tracks (tel + eng) muxed, plus one m4a per language" || no "second audio track ($n streams, langs: $l)"
python3 tools/audio/mix_plan.py --duration 6 --voice $W/v_te.wav --plan $W/whoosh.json --audio-only $W/x.m4a 2>/dev/null && no "whoosh cue must be refused" || ok "whoosh cue is refused"
python3 tools/audio/mix_plan.py --duration 6 --voice $W/v_te.wav --plan $W/unknown.json --audio-only $W/x.m4a 2>/dev/null && no "unknown sound must be refused" || ok "a sound that is not in library/sounds is refused"
python3 tools/audio/mix_plan.py --duration 4 --voice $W/v_te.wav --audio-only $W/x.m4a 2>/dev/null && no "voice longer than the film must be refused" || ok "a voice longer than the film is refused"
[ $fail = 0 ] && echo "all passed" || { echo FAILED; exit 1; }
