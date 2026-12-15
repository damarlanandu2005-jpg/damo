# Shared tools: tests and failure records (branch `shared-tools`)

Machine: 2 cores, no GPU, Chrome with SwiftShader, node 22, ffmpeg 6.1 (local). GitHub runs use ubuntu-latest and the pinned Chrome 158.0.8127.88.

## Passed

| # | test | command | result |
|---|---|---|---|
| 1 | weaver3d: shared renderer = original, 8 stills | `cd weaver3d && node render.mjs frames 0,0.5,1,1.5,2,2.5,30,50 0.5` then `node tools/render3d/render.mjs weaver3d frames <same> 0.5`; `cmp` each jpg | 8 of 8 byte-identical, same file names |
| 2 | bus3d (family B): 4 stills + THUMB still | same pattern, `frames 0,1,5,45.4 0.5`, and `THUMB=1 ... frames 3 0.5` | 5 of 5 byte-identical |
| 3 | weaver3d slice, part mode | `node tools/render3d/render.mjs weaver3d part {0..3} 4 --limit 72` | 72 frames `0000`..`0071` |
| 4 | slice frames vs original at full size | original `node render.mjs frames 0,1,1.5,2.958333 1`, `cmp` with slice frames 0, 24, 36, 71 | 4 of 4 byte-identical |
| 5 | join + checks | `python3 tools/render3d/assemble.py weaver3d weaver3d/out /tmp/res_w --limit 72 --parts 4` | all PASS: 1080x1920, 24 fps, 72 frames = 3.000 s |
| 6 | config strictness | removed `fps`; `fps` 0; extra key; wrong entry file; unknown project; config fps 30 vs page 24 | each stops with a clear message (exit 2; the fps mismatch exits 3) |
| 7 | flicker check (copy) | `python3 tools/qc/flicker_check.py silent.mp4` | 72 frames, 0 flagged, PASS |
| 8 | QC gate (copy) | `python3 tools/qc/qc_gate.py with_audio.mp4` (slice plus silent audio) | runs; correctly FAILS loudness and silence on silent audio, passes 9:16, fps, pix fmt, black and frozen frames |
| 9 | captions | original `weaver3d/captions.py` vs `tools/captions/captions_ass.py` on a 60-word Telugu test file | `cmp`: identical (26 lines, 60 word steps) |
| 10 | GitHub workflow (run 49473120974, branch `shared-tools`) | push editing `.github/trigger/render-project.json`: weaver3d, limit 72, parts 4, kaggle true | plan, 4 render jobs, assemble all passed; Kaggle upload, download and `cmp`: "KAGGLE HANDOFF VERIFIED, 2 files identical" |
| 11 | GitHub slice vs your published weaver3d video | frames 0-71 of the workflow's `silent.mp4` vs `claude/weaver3d-result:silent.mp4` | same picture (viewed frame 60: difference only on edge pixels). Not bit-identical: mean difference 0.9 to 1.7 of 255, no pixel off by more than 40, PSNR 36.8 dB. Both are lossy mp4s; the old film was rendered from older code, so this is not proof of a codec-only difference |
| 12 | other engines still work on this branch | `src/live3d`: `python3 record.py out/sets.json && node shoot.mjs --still 31,60 DIR`; 2D: `python3 engine.py story_w25 <fake timeline dir> --still 12 out.png` | live3d 2 stills written; 2D still 139281 bytes, the same size as before the work |
| 13 | no existing file changed | `git diff --name-status origin/main...shared-tools` | only `A` (added) lines |

## Failures found and how they were handled

1. **Pixel-format check failed on GitHub** (run 49470445118).
   - File and function: `tools/render3d/assemble.py`, the `pixel format` check.
   - Expected `yuv420p`; actual `yuvj420p` (ffmpeg on GitHub tags JPEG input as full range).
   - Evidence: `ffprobe` of the original published `claude/weaver3d-result:silent.mp4` also says `yuvj420p`, 1445 frames, `pc` range. Locally ffmpeg 6.1 gives `yuv420p`. So the render is not different; my check was too strict.
   - Repair: the check accepts the configured format or its `yuvj` alias and prints both.
2. **Kaggle verify failed** (run 49470991534).
   - File: `tools/render3d/kaggle_handoff.sh`.
   - Error output: `KAGGLE HANDOFF FAILED: run folder never appeared`. The upload log showed `49470991534.zip`: with `--dir-mode zip` Kaggle stores a sub-folder as a zip, so the check for a folder could never succeed.
   - Repair: flat files named `<run_id>__<file>`, no sub-folders. Run 49473120974 passed.

## Not tested (open)

- Full-length render of a film through the shared workflow (only a 3 s slice, so `flicker_check` was not run in the workflow; locally it passed on the slice).
- Other folders of family A, B and biryani3d: no config yet.
- Audio sync: the shared renderer does not touch audio (`audio` must be `null`). The frame count (1445 at 24 fps = 60.2 s) matches the `DUR = 60.2` used by `weaver3d/audio.py`, and the unchanged `audio.py` still does the mixing.
- Kaggle dataset `damo-render-weaver3d` now holds the test slices (private). Delete it if you don't want them.
