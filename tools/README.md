# tools/: shared production tools

Only what is implemented and tested is listed. Original files are all still where they were; nothing was deleted, renamed or edited.
Details of every duplicate: `docs/SHARED_TOOLS_AUDIT.md`. Test evidence: `docs/SHARED_TOOLS_TESTS.md`.

```
tools/
  render3d/
    config.mjs          strict loader of projects/<name>.json (missing, extra or wrong-typed key = stop, no defaults)
    render.mjs          shared renderer: plan | frames | part     (replaces the per-folder render.mjs for families A, B, C)
    assemble.py         joins the parts into the silent video, checks it, writes run.json (commands, checks, failures)
    kaggle_handoff.sh   uploads a finished result to the private Kaggle dataset damo-render-<project> and proves the download is identical
  qc/
    qc_gate.py          copy of src/qc_gate.py (byte-identical): 9:16, loudness, silence, black/frozen frames
    flicker_check.py    copy of assets3d/flicker_check.py (byte-identical): one-frame flicker detector
  captions/
    captions_ass.py     word-by-word .ass captions; flags replace the values hard-coded in weaver3d/captions.py
  audit/
    duplicates.py       lists every copy of a file name with hash and line count
  kaggle_backup_workflow.yml.example, meme_*_w26.py   (earlier, unchanged)
projects/<name>.json    one config per film (weaver3d, bus3d so far)
.github/workflows/render-project.yml   the one render workflow
.github/trigger/render-project.json    test trigger used on a branch (see below)
```

## Project config (`projects/<name>.json`): every key is required

| key | meaning |
|---|---|
| project, folder, entry | name = file name; folder with the film; scene entry (`main.js`) |
| engine | text note of how it renders |
| esbuild_flags | flags before `--define`/`--outfile`, in the original order (`--bundle --format=iife`, plus `--loader:.woff2=dataurl` for fonts) |
| scale_define | name of the esbuild define for the test scale (`SCALE`) |
| env_hooks | `THUMB` and/or `VIEW` environment hooks the film supports (as in family B) |
| width, height, fps | output size and frame rate. The renderer stops if the page's own `window.FPS` differs |
| frame_dir_test, frame_dir_full, frame_digits | where frames go (`test`, `out/wf` or `out/fr`) and file name digits |
| parts | split-render parts for a full film |
| chrome_version, chrome_args | pinned Chrome for GitHub, browser flags (SwiftShader) |
| video | name, codec, preset, crf, maxrate, bufsize, pix_fmt for the join (use `null` for "not set") |
| audio | must be `null`: sound stays in the film's own `audio.py`; the shared renderer never mixes audio |
| flicker_check | run `tools/qc/flicker_check.py` on a full-film result |
| verified | list of tests this config passed (kept honest by hand) |

## How to use

New film in the three.js folder style: copy `projects/weaver3d.json`, change the values, and run

```
cd <folder> && npm ci
node tools/render3d/render.mjs <project> frames 0,2.5,30 0.5      # stills -> <folder>/test/NNNN.jpg
node tools/render3d/render.mjs <project> part 0 20                 # part 0 of 20 -> <folder>/out/...
python3 tools/render3d/assemble.py <project> <folder>/out result   # join + checks (add --limit N --parts P for a slice)
```

On GitHub: Actions > render-project > Run workflow (project name; optional `limit` = first N frames only; `parts`; `kaggle` = also hand the result to Kaggle).
GitHub offers the Run workflow button only for a workflow on the default branch. While this work is on the branch `shared-tools`, a push that edits `.github/trigger/render-project.json` starts the same workflow with the values from that file.

## Status

| thing | state |
|---|---|
| render.mjs family A (weaver3d) and B (bus3d) | verified byte-identical to the original renderer (see tests) |
| other family A/B folders, biryani3d (C) | same code path, but no config written and not tested: each needs its own `projects/<name>.json` and one test |
| station3d, vehicles3d, puppet2d | not covered (different command line); keep their own render.mjs |
| audio.py | not migrated (17 different files) |
| stick.js, kit.js, person.js | not migrated (character and asset phase) |
| align / word timing | not migrated (2D `src/align_el.py` is tied to the story module; `weaver3d/align_words.py` is a different method) |
| sheet, expression, motion tools | not on `main`; later phase |
| per-project `render-*.yml` and `render.mjs` | untouched; the 18 old workflows are still tied to branches that no longer exist |
