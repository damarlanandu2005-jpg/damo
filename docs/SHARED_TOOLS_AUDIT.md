# Shared tools: source audit (branch `shared-tools`, base `main` fa558d7)

Inspected the real files, not the docs. Table made by `python3 tools/audit/duplicates.py` (tracked files only; same group letter = byte-identical).
Not present on `main` (so not audited, not migrated): `ellie3d`, `captions.py` outside weaver3d, any `sheet_b.js`, the expression and motion tools of the elephant work. They live on `claude/ellie3d` and stay a later phase.

## Verdicts

| file | copies / distinct | what it is | differences | verdict | risk |
|---|---|---|---|---|---|
| `render.mjs` | 19 / 6 | frame renderer of the per-video three.js folders | see below | **A and B families covered** by `tools/render3d/render.mjs` (+ `projects/<name>.json`); C by config only (untested); D, E, F left alone | low (A, B), high (D, E, F) |
| `audio.py` | 17 / 17 | each film's own synthesised sound bed, timings and sounds hard-coded to that film | all 17 differ (65 to 148 lines, different sounds, durations, imports; `weaver3d` mixes under a voice, `src/w26` has music bed + ducking + loudnorm) | **not migrated.** No shared version would be equal to any of them. Common helper code (`put`, `band`, `noise`, `tone`) is repeated at the top of several files; a shared helper module is a later, separate job | medium |
| `stick.js` | 17 / 8 | the stickman drawing (`drawStickman`), faces, poses | `weaver3d` (296 lines) has extra faces and a different cap brim; `bus3d` vs `scale3d` differ by 2 lines; `assets3d`/`vehicles3d` versions add a body-width option `sp.w` and hand reach scaling; `story3d` 195 lines is older | **not migrated.** Character work is a later phase; copies are not interchangeable | medium |
| `kit.js` | 2 / 1 | three.js helpers (`mat`, `box`, `cyl`, ...) | `assets3d/kit.js` = `weaver3d/kit.js` | identical; consumers are `assets3d/*.js` and `weaver3d`. Nothing to do now | low |
| `person.js` | 2 / 1 | person builder for the 3D world | `assets3d/person.js` = `weaver3d/person.js` | identical; nothing to do now | low |
| `captions.py` | 1 | word-by-word `.ass` captions (Telugu font, 94 px, 60.2 s end, hard-coded) | only `weaver3d` has it | **shared copy** `tools/captions/captions_ass.py`: same code with the hard-coded values as flags; defaults equal the original; output byte-identical on a test words file | low |
| `survey.py` | 5 / 2 | contact sheet of `test/*.jpg` | `biryani3d`, `bus3d`, `dopamine3d`, `lightning3d` identical (22 lines); `weaver3d` is a different 11-line version | not migrated (low value) | low |
| `flicker_check.py` | 1 (`assets3d/`) | flicker detector for a finished mp4 | n/a | **copied** to `tools/qc/flicker_check.py`, byte-identical | low |
| `qc_gate.py` | 1 (`src/`) | upload gate: 9:16, loudness, silence, black/frozen frames | n/a | **copied** to `tools/qc/qc_gate.py`, byte-identical | low |
| `align_el.py` | 1 (`src/`) | 2D engine word alignment (pocketsphinx), bound to `STORY` module and `story_script.LINES` | n/a | not migrated: needs the 2D story module; `weaver3d/align_words.py` is a different method (espeak + DTW) | medium |

## The six `render.mjs` versions

| group | projects | what is different from group A |
|---|---|---|
| A (26 lines) | bird3d, f1_3d, flood3d, grassbus3d, haircut, story3d, traffic3d, weaver3d | reference. Frames to `out/wf`, `frames <t,..> [scale]` for stills, `<part> <parts>` for parts |
| B (28 lines) | bus3d, dopamine3d, lightning3d, photo3d, rent3d, scale3d, train3d | bundles with `--loader:.woff2=dataurl`; env `THUMB` and `VIEW` set page globals; frames go to `out/fr` |
| C (27 lines) | biryani3d | as B but only `VIEW`; frames go to `out/bf` |
| D (29 lines) | station3d | different command line (`build`, `times`, `view`, `views`, `near`, `clear`, `part I N fps`), bundles `film.js` with `--alias:three`, size from env `W` |
| E (17 lines) | vehicles3d | renders camera views from a `views.json`, resumes after browser crashes; `page.html` must be built first |
| F (21 lines) | puppet2d | 2D canvas puppet, pipes frames straight into ffmpeg, embeds fonts |

Dependencies of A, B, C: `playwright`, `esbuild`, `three` from the folder's own `package.json` (versions differ per folder, e.g. `weaver3d` three 0.187), Google Chrome with SwiftShader, `ffmpeg` for joining. Inputs: the folder's `main.js` must set `window.frame(t)`, `window.TOTAL`, `window.FPS`, `window.done`. Outputs: `NNNN.jpg` frames and `out/part<i>.json`.

## Tables (generated)

### render.mjs: 20 copies, 7 distinct

| path | sha256 (12) | lines | group |
|---|---|---|---|
| bird3d/render.mjs | cc6ac782676f | 26 | A |
| biryani3d/render.mjs | 27ac3397e2f1 | 27 | B |
| bus3d/render.mjs | 1aa7d520d8d5 | 28 | C |
| dopamine3d/render.mjs | 1aa7d520d8d5 | 28 | C |
| f1_3d/render.mjs | cc6ac782676f | 26 | A |
| flood3d/render.mjs | cc6ac782676f | 26 | A |
| grassbus3d/render.mjs | cc6ac782676f | 26 | A |
| haircut/render.mjs | cc6ac782676f | 26 | A |
| lightning3d/render.mjs | 1aa7d520d8d5 | 28 | C |
| photo3d/render.mjs | 1aa7d520d8d5 | 28 | C |
| puppet2d/render.mjs | 9bbc2e6b24f1 | 21 | D |
| rent3d/render.mjs | 1aa7d520d8d5 | 28 | C |
| scale3d/render.mjs | 1aa7d520d8d5 | 28 | C |
| station3d/render.mjs | 189ea1604e94 | 29 | E |
| story3d/render.mjs | cc6ac782676f | 26 | A |
| tools/render3d/render.mjs | ee6707f3d6b7 | 51 | F |
| traffic3d/render.mjs | cc6ac782676f | 26 | A |
| train3d/render.mjs | 1aa7d520d8d5 | 28 | C |
| vehicles3d/render.mjs | cc390a2f40b0 | 17 | G |
| weaver3d/render.mjs | cc6ac782676f | 26 | A |

### audio.py: 17 copies, 17 distinct

| path | sha256 (12) | lines | group |
|---|---|---|---|
| analysis/audio.py | 4f0bddfbfc4e | 27 | A |
| bird3d/audio.py | 26a68dfaefd8 | 19 | B |
| biryani3d/audio.py | 4c385b7f5da1 | 65 | C |
| bus3d/audio.py | 1d26990052ab | 115 | D |
| dopamine3d/audio.py | a337bf7bd0af | 98 | E |
| f1_3d/audio.py | a23bbfda3d59 | 36 | F |
| flood3d/audio.py | 6785c1f2398e | 106 | G |
| grassbus3d/audio.py | 19c5d76df282 | 62 | H |
| haircut/audio.py | 0a3ca7ad05ec | 30 | I |
| lightning3d/audio.py | df51383650ad | 77 | J |
| photo3d/audio.py | c8513181f575 | 121 | K |
| rent3d/audio.py | b6bbf7359cb3 | 120 | L |
| scale3d/audio.py | 72d431e2ff60 | 121 | M |
| src/w26/audio.py | 95a1232b9078 | 148 | N |
| story3d/audio.py | 13a2e471e7f6 | 112 | O |
| train3d/audio.py | 9a2a0a9fe8a1 | 68 | P |
| weaver3d/audio.py | ee1ec0e522f4 | 84 | Q |

### stick.js: 17 copies, 8 distinct

| path | sha256 (12) | lines | group |
|---|---|---|---|
| assets3d/stick.js | b9a45e5ba27e | 266 | A |
| bird3d/stick.js | df80a3ffc265 | 231 | B |
| biryani3d/stick.js | 2005740b97fc | 242 | C |
| bus3d/stick.js | 2005740b97fc | 242 | C |
| dopamine3d/stick.js | 2005740b97fc | 242 | C |
| f1_3d/stick.js | df80a3ffc265 | 231 | B |
| flood3d/stick.js | 1f3b48cd0763 | 211 | D |
| grassbus3d/stick.js | 1f3b48cd0763 | 211 | D |
| lightning3d/stick.js | 2005740b97fc | 242 | C |
| photo3d/stick.js | 2005740b97fc | 242 | C |
| rent3d/stick.js | 2005740b97fc | 242 | C |
| scale3d/stick.js | e7842616b0eb | 242 | E |
| story3d/stick.js | 062ebacac5ff | 195 | F |
| traffic3d/stick.js | df80a3ffc265 | 231 | B |
| train3d/stick.js | 2005740b97fc | 242 | C |
| vehicles3d/stick.js | 0ccebaf2b33b | 265 | G |
| weaver3d/stick.js | 26b97742eba5 | 296 | H |

### kit.js: 2 copies, 1 distinct

| path | sha256 (12) | lines | group |
|---|---|---|---|
| assets3d/kit.js | a643d600ffa8 | 16 | A |
| weaver3d/kit.js | a643d600ffa8 | 16 | A |

### person.js: 2 copies, 1 distinct

| path | sha256 (12) | lines | group |
|---|---|---|---|
| assets3d/person.js | 95d4bc3a8f14 | 74 | A |
| weaver3d/person.js | 95d4bc3a8f14 | 74 | A |

### captions.py: 1 copies, 1 distinct

| path | sha256 (12) | lines | group |
|---|---|---|---|
| weaver3d/captions.py | 43f5f331ae59 | 33 | A |

### survey.py: 5 copies, 2 distinct

| path | sha256 (12) | lines | group |
|---|---|---|---|
| biryani3d/survey.py | 2960005f84c2 | 22 | A |
| bus3d/survey.py | 2960005f84c2 | 22 | A |
| dopamine3d/survey.py | 2960005f84c2 | 22 | A |
| lightning3d/survey.py | 2960005f84c2 | 22 | A |
| weaver3d/survey.py | 16a863e14812 | 11 | B |
