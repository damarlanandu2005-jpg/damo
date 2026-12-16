#!/usr/bin/env bash
# Put a finished render into the private Kaggle dataset damo-render-<project> and prove it comes back unchanged.
#   KAGGLE_USERNAME and KAGGLE_KEY must be set (repo secrets).   tools/render3d/kaggle_handoff.sh <project> <result_dir> <run_id>
# Layout in the dataset: flat files named <run_id>__<file> (Kaggle zips sub-folders, which broke the first try). Older runs stay (the new version includes them again). Nothing here is committed to git.
set -euo pipefail
project=$1; res=$2; run=$3
slug="${KAGGLE_USERNAME}/${KAGGLE_DATASET_PREFIX:-damo-render}-${project//_/-}"   # default prefix damo-render (render results); the delivery workflow sets damo-films
rm -rf up down; mkdir -p up
if kaggle datasets download -d "$slug" -p up --unzip >/dev/null 2>&1; then existed=1; else existed=0; rm -rf up; mkdir -p up; fi
for f in "$res"/*; do cp "$f" "up/${run}__$(basename "$f")"; done
printf '{"title": "damo render %s", "id": "%s", "licenses": [{"name": "CC0-1.0"}], "isPrivate": true}\n' "$project" "$slug" > up/dataset-metadata.json
if [ "$existed" = 1 ]; then kaggle datasets version -p up -m "run $run"; else kaggle datasets create -p up; fi
ok=0
for i in $(seq 1 20); do
  rm -rf down; mkdir down
  if kaggle datasets download -d "$slug" -p down --unzip >/dev/null 2>&1 && [ -f "down/${run}__run.json" ]; then ok=1; break; fi
  echo "not ready yet, wait"; sleep 30
done
[ "$ok" = 1 ] || { echo "KAGGLE HANDOFF FAILED: run folder never appeared in $slug"; exit 1; }
for f in "$res"/*; do b=$(basename "$f"); cmp "$f" "down/${run}__$b" || { echo "KAGGLE HANDOFF FAILED: $b differs"; exit 1; }; done
echo "KAGGLE HANDOFF VERIFIED: $slug ${run}__* ($(ls "$res" | wc -l) files identical after download)"
