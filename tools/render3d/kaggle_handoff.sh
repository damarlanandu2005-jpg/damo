#!/usr/bin/env bash
# Put a finished render into the private Kaggle dataset damo-render-<project> and prove it comes back unchanged.
#   KAGGLE_USERNAME and KAGGLE_KEY must be set (repo secrets).   tools/render3d/kaggle_handoff.sh <project> <result_dir> <run_id>
# Layout in the dataset: <run_id>/<files>. Older runs stay (the new version includes them again). Nothing here is committed to git.
set -euo pipefail
project=$1; res=$2; run=$3
slug="${KAGGLE_USERNAME}/damo-render-${project//_/-}"
rm -rf up down; mkdir -p up
if kaggle datasets download -d "$slug" -p up --unzip >/dev/null 2>&1; then existed=1; else existed=0; rm -rf up; mkdir -p up; fi
mkdir -p "up/$run"; cp -r "$res"/. "up/$run/"
printf '{"title": "damo render %s", "id": "%s", "licenses": [{"name": "CC0-1.0"}], "isPrivate": true}\n' "$project" "$slug" > up/dataset-metadata.json
if [ "$existed" = 1 ]; then kaggle datasets version -p up -m "run $run" --dir-mode zip; else kaggle datasets create -p up --dir-mode zip; fi
ok=0
for i in $(seq 1 20); do
  rm -rf down; mkdir down
  if kaggle datasets download -d "$slug" -p down --unzip >/dev/null 2>&1 && [ -d "down/$run" ]; then ok=1; break; fi
  echo "not ready yet, wait"; sleep 30
done
[ "$ok" = 1 ] || { echo "KAGGLE HANDOFF FAILED: run folder never appeared in $slug"; exit 1; }
( cd "$res" && find . -type f ) | while read -r f; do cmp "$res/$f" "down/$run/$f" || { echo "KAGGLE HANDOFF FAILED: $f differs"; exit 1; }; done
echo "KAGGLE HANDOFF VERIFIED: $slug/$run ($(find "$res" -type f | wc -l) files identical after download)"
