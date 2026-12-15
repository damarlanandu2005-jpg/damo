# Asset library: smallest proof

Three existing assets are registered **by reference** (no source file is copied or moved): `tea_stall` (assets3d/props.js), `weaver_bird` (weaver3d/bird.js), `mani_person` (characters/mani/rig.js).

- `library/<category>/<id>/v1/` : `adapter.js` (uniform `create(opts) -> {object, update, setAction, actions, probe}`), `card.json` (source paths + sha256 + last commit, dependencies, npm versions, meta, movements, validation, issues, repair_history), `evidence/`, `MANIFEST.sha256` (frozen).
- **Technical** validation (`validate.mjs`) and **visual** review are separate. Visual stays `pending_review, approved:false` until an approval is recorded (by the owner, or automatically by `tools/quality/auto_approve.mjs` once the three-round tracker passes); the notes on a card are observations, not approval.
- **Frozen is not approved.** Production retrieval also needs a visual approval record (`cli.mjs approve`); `previewUnapproved:true` is the explicit preview-only override. See docs/LIBRARY_PROOF.md.
- Frozen versions are read-only, manifest-checked at retrieval, and source-drift-checked. A change needs `cli.mjs new-version`.
- `run_proof.sh` replays: manifests, direct-vs-library equivalence (`library/proof/equivalence/`), v2/tamper/drift tests (`library/proof/immutability.json`).

Commands: `node cli.mjs register|freeze|new-version|index|verify|repair|note`, `node validate.mjs <id> <ver>`.
Limits: see docs/LIBRARY_PROOF.md.
