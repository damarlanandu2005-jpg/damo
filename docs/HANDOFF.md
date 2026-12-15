# DAMO handoff: where the repo stands (2026-12-15)

For a new chat: read `CLAUDE.md`, then this file, then `PINNED/blueprint/*`, then `docs/LIBRARY_PROOF.md`. Repo: `damarlanandu2005-jpg/damo`, PUBLIC (do not commit voice recordings, third-party sound/video, or big files).
Flow charts: `docs/handoff/flow_production.png` (how a video is made) and `docs/handoff/flow_library.png` (life of a library asset). Mermaid versions are at the end.

## 1. What this project is
Faceless YouTube Shorts (9:16) for two channels, **Mani** (Mani cast) and **stickman**. Same 2D character style (round white heads, thick outlines), same 3D world style, mostly Indian settings, Telugu voice and meme sounds. The owner records the voice (ElevenLabs). Everything else is code, free tools only.

## 2. Owner's standing rules (do not break)
- Original content only; reference videos show a look, never copy. No paid services or sign-ups without asking.
- No whoosh sounds on cuts. Mouths move only in in-story dialogue. Never reveal the twist in title/thumbnail.
- Do not touch already-uploaded videos (w01, w09, w11, old s1-s3, t1-t5).
- Never commit the Ricks Clips skill files, voice recordings, third-party sound/video. Text and small previews (< 1 MB) in git; big files go to private Kaggle datasets. Never commit a big file and delete it later.
- At the start of each video the owner says "Mani" or "stickman"; if not said, ask.
- Commits end with the two trailer lines (Co-Authored-By: Claude ... and Claude-Session: <the session url you are given>).
- Style of talking: short plain English, answer first (owner is on mobile), say honestly what was and was not checked. Do not merge to `main` or expand scope without the owner's approval; the owner has so far approved each merge explicitly.
- Machine: cloud session, 2 CPU cores, no GPU. Do not run long jobs on the owner's computer.

## 3. What was done, in order
1. **Consolidation** (branch `consolidate`, merged): one repo instead of many branches. Added from `nandutalks` (all 3D film folders, `assets3d/`, blueprint, render workflows), from `w26-sleepwalker` (`src/w26`, `src/live3d`, w26 workflows) and from `claude/weaver3d` (`weaver3d/`). Backup of every branch plus 102 old render videos in the private Kaggle dataset `damo-archive-2026-12` (do NOT delete it). Removed `epic3d/`, generated files, frames and scratch files (all in the backup). Details: `docs/CONSOLIDATION.md`.
2. **Engine step 1** (merged): old 3D folders draw the original stickman again; the 5-person "Nandu" cast was removed; 14 stickman videos re-rendered at 3 moments each and compared. `haircut/legacy_char/` keeps a private copy of the old cast.
3. **Pinned blueprint** (merged): `PINNED/blueprint/00..05` (how we work, look, checks, library, storage, engines map), `channels/<mani|stickman>/channel.json`, `videos/MANIFEST.csv`.
4. **Shared tools** (merged: `shared-tools` d5ce89b, `render-fixes` 3a460b9): `tools/render3d/` (one strict renderer driven by `projects/<name>.json`, assemble, Kaggle handoff), `tools/qc/` (qc_gate, flicker_check), `tools/captions/`, `tools/audit/duplicates.py`, `.github/workflows/render-project.yml` (ONE render workflow, split in parts). Proved on `weaver3d`: full 60 s film rendered on GitHub (20 parts), 1445 frames, PSNR vs old published video mean 39.0 dB; two rain-streak flicker false alarms added to `weaver3d/flicker_seen.txt`. Docs: `tools/README.md`, `docs/SHARED_TOOLS_AUDIT.md`, `docs/SHARED_TOOLS_TESTS.md`.
5. **Kaggle GPU spike** (branch `kaggle-spike`, NOT merged, doc `docs/KAGGLE_GPU_SPIKE.md` there): Chrome never uses Kaggle's GPU (software GL in both); GitHub 7.0 s/frame, Kaggle GPU 8.8, Kaggle CPU 9.5; 48/48 frames identical. **Decision: render on GitHub (split render); Kaggle is storage only.**
6. **Asset library proof** (merged: `library-proof` 80050fe, `library-approvals` ea8f7b4 = current `main`): see section 5. Three assets registered by reference and approved by the owner: `tea_stall` (object), `weaver_bird` (animal), `mani_person` (character).
7. **Animals attempt** (branch `library-animals` 92baa93, NOT merged): see section 6.

## 4. How production works now
Follow `docs/handoff/flow_production.png`.
- **Engines** (`PINNED/blueprint/05_engines_map.md`): A = 2D Python (`src/`, skia, w01-w25 uploaded); B = per-video 3D folders (three.js in headless Chrome, `<folder>/main.js`, split render on GitHub); C = live 3D (`src/live3d`, `src/w26`, characters as painted billboard cards with the Mani rig). Method C is for new videos. Reference quality folders: `weaver3d`, `station3d`, `grassbus3d`, `haircut`. `traffic3d` needs more work.
- **Rendering**: `render-project.yml` (inputs: project, limit, parts, kaggle). Chrome is pinned, SwiftShader (software GL). Configs exist for `weaver3d` and `bus3d` only (`projects/*.json`, every key required, no defaults). Other folders still use their old per-folder workflows. `workflow_dispatch` buttons only work for workflows on the default branch; use `gh workflow run render-project.yml --ref <branch> -f ...`.
- **Storage**: code/cards/small previews on GitHub `main`; videos, voice, big textures, backups in private Kaggle datasets (`damo-render-<project>` per film; secrets `KAGGLE_USERNAME` and `KAGGLE_KEY` exist only as GitHub repo secrets; never read or paste them). Upload as flat files `<run_id>__<file>` (Kaggle zips sub-folders). Test datasets `damo-storage-test` and `damo-render-weaver3d` can be deleted by the owner.
- **Checks on every full render**: furniture check, flicker check (`tools/qc/flicker_check.py film.mp4 --seen <folder>/flicker_seen.txt` must end PASS), `tools/qc/qc_gate.py out.mp4` (9:16, -14 LUFS, silence, black/frozen frames), watch the moving film. Review gate (Gemini, if the key works): score >= 8 and no HIGH issue, max 3 rounds; verify every note yourself.
- **2D pipeline** (engine A) steps are in `CLAUDE.md` and `docs/12_workflow.md` (script gate, script review, align_el.py, mix_gen.py, engine.py, qc_gate.py, tracker).

## 5. The asset library (what exists and how it works)
Follow `docs/handoff/flow_library.png`. Docs: `docs/LIBRARY_PROOF.md`, `tools/library/README.md`.
- **By reference**: nothing is copied. `library/<category>/<id>/v1/` holds `adapter.js` (uniform interface `create(opts) -> {object, update(t,camera), setAction(name,t), actions, probe()}`), `card.json` (source path + sha256 + last commit, npm dependency list from an esbuild metafile, meta, movements, rules, validation, issues, repair_history, used_in, tags), `evidence/` (sheets), `MANIFEST.sha256` once frozen.
- **Three separate states**: *technically validated* (automatic numbers) -> *frozen* (immutable candidate, read-only files plus manifest; does NOT mean approved) -> *visually approved* (owner's decision, stored outside the frozen folder in `library/<cat>/<id>/approvals/vN.json`, bound to the manifest hash).
- **Production retrieval** (`retrieve(id,{version})` in `tools/library/lib.mjs`) needs: frozen, manifest identical, no source drift, technical pass, visual approval. `previewUnapproved:true` is an explicit preview-only override that waives only approval (used by the proof scene).
- **Versions are immutable**: `new-version` makes v2 as a draft (approval pending); v1 is never touched.
- **Commands** (run `cli.mjs` from the repo root, `validate.mjs` from `tools/library`): `node tools/library/cli.mjs register|freeze|new-version|index|verify|repair|note|approve|revoke|rehash`, `cd tools/library && node validate.mjs <id> <ver>`. `approve`/`revoke` argument order: `<id> <ver> "<note>" "<name>"`. `rehash` works on drafts only (on `library-animals`).
- **Checks** (validator): Alone / In scene / Moving, day/night/warm light, size, feet on floor, no floating parts, deterministic render, movement checks per asset (no shared gait), and the original `station3d` three-round checker is kept (byte-identical day sheet for the tea stall).
- **Tests** (`tools/library/run_proof.sh`): manifests; direct vs library loading is byte-identical (9/9 frames); version safety (v2, tamper, drift); approval gate; CLI approval. Results in `library/proof/`.
- **Not in the library yet**: effects, sounds, kits (kitchen), styles (poor/middle/rich), materials, other characters (17 Mani people, outfits, faces), stickman rig with the 44 Mani action names.
- **Known limits**: character cards are unlit (light presets only change the surroundings); the validator is technical only and cannot judge beauty; size ranges on cards were set from measurements; file read-only flags do not stop root, the manifest check is the real guard.

## 6. Animals: the open problem (branch `library-animals`, not merged)
- Drafts registered (technically passing, NOT frozen, NOT approved): `cow`, `dog`, `monkey`, `goat` (adapters over the old `assets3d/animals.js`), `cow_zebu` (`assets3d/zebu_cow.js`), `elephant` (`assets3d/elephant.js`), `monkey_macaque` (`assets3d/macaque.js`, rebuilt with the weaver bird's painted-texture method). Round sheets under each `evidence/rounds/`.
- The owner judged the flat-colour 3D animals "really bad" and the painted monkey "still weak". The weaver bird (painted textures on smooth spheres) is the quality reference.
- 2D alternative drawn quickly: `src/animals2d.py` + `src/animals2d_sheet.py` (monkey, elephant, cow in the outlined style). It matched the cartoon style much better.
- `docs/ANIMAL_3D_WORKFLOW.md` describes the animal workflow and its weaknesses, with six questions. The owner was sending it, with the sheets, to another AI for review. **Next step: wait for that review, turn it into a plan, show the owner before changing anything.**
- Known process weaknesses: the model cannot see reference photos (image search shows them only to the user), quality is judged from one contact sheet, no walk/run cycles exist (legs are static), 3D animals have no ink outline unlike the characters.
- Validator additions on that branch: `time`-kind movement checks (update is a pure function of t; declared static regions such as legs never move), a guard of at most 6 times per movement sheet, `rehash` command.

## 7. Open items and gotchas
- Old branches still exist on the remote (many `claude/*-result` render branches, `consolidate`, `engine-clean`, `w26-sleepwalker`, `kaggle-test`, `kaggle-spike`). Delete only with the owner's yes, after confirming the Kaggle backup.
- **w26 sleepwalker**: the tracker says final cut rendered, Gemini review 9/10 PASS; I do not know whether the owner uploaded it. Ask. Its engine (C) is untouched by the library work.
- Duplicates not yet unified: `audio.py` (16 copies), `stick.js` (16 copies in 7 versions); only `render.mjs` is covered by the shared renderer for weaver3d/bus3d. Old end cards still say "SUBSCRIBE to Nandutalks!"; end cards belong in `channels/<name>/channel.json`.
- Stickman has no named action list yet (the Mani rig has 44 actions; both channels must share action names).
- Gemini review needs a working API key and has hit quota (429) before.
- The workflows' first runs on a new branch need the file to exist on `main` before the dispatch button works.

## 8. Suggested next steps (owner decides)
1. Get the outside review of animals, then choose: painted 3D with outlines, or 2D cards for animals (like Mani), or both.
2. Freeze/approve or discard the animal drafts; merge `library-animals` only after that.
3. Build the first kitchen kit (10-15 objects, 3 styles) in the library and prove it with 3 different scenes.
4. Move more film folders to `projects/<name>.json` configs; delete the old per-folder workflows once each is proven.
5. Build the stickman rig with the 44 shared action names.

## Mermaid charts
```mermaid
flowchart TD
  A[Owner names the channel: Mani or stickman] --> B[Script EN + TE, line by line]
  B --> C[Owner records voice, sends mp3]
  C --> D[Shot and camera plan; list library reuse]
  D --> E1[Reuse approved library assets]
  D --> E2[New asset: 3 rounds Alone / In scene / Moving, owner approves, freeze]
  E1 --> F[Stills, rough preview, furniture + flicker checks]
  E2 --> F
  F --> G[ONE full render on GitHub: render-project, split parts]
  G --> H[Sound by code, -14 LUFS, qc_gate]
  H --> I[Review, send to owner, Kaggle, tracker]
```
```mermaid
flowchart TD
  S[Source code stays in place] --> R[register: card with hashes]
  R --> V[Draft v1: adapter + evidence]
  V --> T{Technical checks pass?}
  T -- no --> X[edit, rehash, validate again, max 3 rounds] --> V
  T -- yes --> Z[freeze: read-only + MANIFEST, NOT approved]
  Z --> O[Owner looks at sheets: approve]
  O --> P[Production retrieval: frozen + manifest + no drift + technical + approval]
  P --> N[Change needed: new-version v2, starts pending]
```
