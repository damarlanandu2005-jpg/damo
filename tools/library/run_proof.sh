#!/usr/bin/env bash
# Independent replay of the library proof. Outputs go only to library/ (evidence, proof) and tools/library/.work (ignored).
# Does not register, freeze or modify anything: it validates drafts' evidence again in a scratch copy is NOT done; it only re-checks what is frozen.
set -euo pipefail
cd "$(dirname "$0")"
npm ci --silent
node cli.mjs verify                 # manifests of all frozen versions
node equivalence.mjs                # direct loading vs library retrieval (frames, scene graph, actions)
node immutability.mjs               # v2 / tamper / drift tests in a temp copy
node approval_test.mjs              # visual-approval gate tests in a temp copy
node cli_approval_test.mjs          # approve/revoke through the real CLI (argument order, validation) in a temp copy
echo "ALL PROOF CHECKS PASSED"
