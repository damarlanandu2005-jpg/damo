# Consolidation (Dec 2026)
Branch `consolidate` = files only added, no engine changed.
- Base: `main` (2D pipeline `src/`, `content/`, `docs/`, `characters/mani`).
- From `nandutalks`: `assets3d/` and every 3D video folder, `BLUEPRINT_3D.md`, render workflows, `puppet2d/`, `haircut/`, `nandutalks/` (637 files).
- From `w26-sleepwalker`: `src/w26`, `src/live3d`, w26 workflows, w26 script/review/notes (the voice mp3 was left out: public repo).
- From `claude/weaver3d`: `weaver3d/` (self-contained, older character code) + its workflow.
- Tracker: main + scale3d row + w26 row.
Backup of every branch and 102 old render videos: private Kaggle dataset `damo-archive-2026-12` (git bundle `damo_all_branches.bundle`).
Storage rule: text and small previews in git; anything over about 1 MB goes to Kaggle. Never commit a big file and delete it later (history keeps it).
Not yet done: marking unused files, merging blueprints, shared copies of audio.py / stick.js / render.mjs, sample re-render test of each engine.
