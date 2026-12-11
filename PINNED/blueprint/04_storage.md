# Storage  [PINNED]
| What | Where |
|---|---|
| Code, blueprints, library objects and cards, scripts, small previews (< 1 MB each) | GitHub `main` |
| Finished videos, voice recordings, big textures, old renders, backups | private Kaggle datasets (moved by GitHub workflow with secrets KAGGLE_USERNAME and KAGGLE_KEY) |
| Working files | the cloud session (kept up to about 30 days, not a home) |
Google Drive is not used (connector uploads stop at about 7 MB). GitHub Releases cannot be made from a Claude session.
- Backup made 2026-12-12: private dataset `damo-archive-2026-12` holds `damo_all_branches.bundle` (every branch) and the 102 old render files.
- Render results go to a Kaggle dataset or a temporary result branch, never into code branches. The repo was 1.4 GB because of videos in history: do not repeat that.
- Workflow `.github/workflows/backup-to-kaggle.yml` (on branch kaggle-test) is the model for moving files to Kaggle and verifying the download.
