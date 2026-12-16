# Shared look: lighting, light ideas, metal and glass

One file, `library/styles/damo_look.json` (version 2; `damo_look.v1.json` is the frozen v1). Nothing else holds lighting or shine values.
Sections: `light`, `shadow`, `fog`, `camera` (base, identical to v1), `places` (light ideas: lamp, fire, tube_light, window_sun), `surfaces` (metal, glass), `bounds` (allowed ranges).

Where it is used
- `film3d/main.js` (shared film page): base light, one point light per scene from `scenes[].light_idea` (flicker is a pure function of time), and `applySurfaces()` on meshes an asset tagged metal or glass.
- `assets3d/painted/surfaces.js`: the only code that turns `tagSurface(mesh,'metal'|'glass')` into material values. Library validation (`validate_page.js`) calls the same function.
- `tools/plan/validate_plan.mjs` -> `tools/look/look.mjs`: the look is valid, every environment scene has one known `light_idea`, `light_at` is sane.
- `tools/produce/produce.mjs check` prints the look version and what it means for earlier records. The python2d and live3d engines keep their own look and do not read this file.

Three kinds of approval, kept apart
1. Asset approval (3 rounds, manifest hash): about the asset alone. Bound to the look only if its card says `look.uses` (today only `window_pane`, uses `surfaces`); `card.look.sha` records the section hashes it was validated against. If one changes, `review_needed` says REVIEW and `produce check` says needs_review.
2. Look validity: `checkLook` against `bounds` (deterministic, no AI) on every plan check and every look-using asset validation.
3. Scene compatibility: scene/shot/camera records are bound to the look sections the plan really uses (`lookDeps`): base light for scene and shot, lens and fog for camera, the chosen light ideas, the surfaces when an asset uses them. While the base equals v1 the subject hash is exactly the old one, so earlier records stay valid. A changed base makes all scene/shot records stale; a changed lens only camera records; a changed unused light idea nothing.

Changing the look: new version of the file, run `node tools/look/look_test.mjs`, then re-review only what `lookDeps` / `assetLookStale` reports.
