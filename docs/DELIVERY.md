# Delivery: final film to the private Kaggle dataset

Blueprint rule (04_storage.md): finished videos and voice recordings live in private Kaggle datasets, never in git. Claude sessions have no Kaggle secrets (they exist only as GitHub repo secrets), so the upload runs in a GitHub workflow.

## The path
1. Pipeline stages after `record` (only when the production has `"deliver_to_kaggle": true` or a `kaggle_upload` block):
   - `bundle`: `node tools/delivery/bundle.mjs make <id> <run_dir>` collects `final.mp4`, one `.m4a` per language, `mix_report.json`, `run.json`, `deliveries/<id>.json`, and the owner's voice files; writes a manifest (name, bytes, sha256) and encrypts everything for the owner's public key (`delivery/recipient.pem`). Nothing leaves the session.
   - `kaggle`: `node tools/delivery/upload.mjs <id> <run_dir>`. It is BLOCKED unless the production file holds the owner's approval: `"kaggle_upload": {"approved_by": "owner", "approved_on": "YYYY-MM-DD"}`. With approval it pushes only the encrypted files as a one-commit temporary branch `delivery/<id>-<run>`, starts `.github/workflows/kaggle-upload.yml`, waits, checks the branch is gone, and writes `kaggle_uploaded: true` into `deliveries/<id>.json`.
2. The workflow (needs `KAGGLE_USERNAME`, `KAGGLE_KEY`, `DELIVERY_PRIVATE_KEY` as repo secrets; requires the confirm word `UPLOAD`): verifies the bundle, decrypts it, checks every sha256, runs `tools/render3d/kaggle_handoff.sh` with prefix `damo-films` (dataset `damo-films-<channel>`, files `<run_id>__<file>`), downloads the dataset again and compares byte for byte, then deletes the temporary branch.

Why encrypted: the repo is public and a final film carries the owner's voice. On the temporary branch the files are unreadable without the private key.

## Owner inputs (one time)
```
openssl genrsa -out damo_delivery_private.pem 4096
openssl rsa -in damo_delivery_private.pem -pubout -out recipient.pem
```
- Put `recipient.pem` in `delivery/` (public, safe to commit).
- Paste the whole text of `damo_delivery_private.pem` into a new GitHub repo secret named `DELIVERY_PRIVATE_KEY`, then keep the file somewhere safe and off the repo.
- Make sure `KAGGLE_USERNAME` and `KAGGLE_KEY` secrets exist (they do for the backup workflow).
- Approve each upload by adding the `kaggle_upload` block above to that production.

## What is tested and what is not
Tested here (`bash tools/delivery/delivery_test.sh`): bundle, encryption, verify, decrypt with the right key, refusal for a wrong key, a tampered or incomplete bundle and a missing public key, upload refusal without approval, dry-run executes nothing, delivery record update, workflow file parses.
NOT run: the real push, the workflow and the Kaggle upload (no secrets here, no owner approval, no key pair yet). The workflow can only be dispatched from GitHub once `kaggle-upload.yml` is on the default branch, which needs the owner's approval to merge `pipeline`.
