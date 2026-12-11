# Nandu cast: the second character set (branch `nandutalks`)

Five people drawn in code (no picture cut-outs): **mani, pushpa, amma, nanna, vijay**.
Their looks follow the owner's own character sheets; boys have a light pink on the cheeks, women a bit more.

## How the old 3D stories use them
Every `*/stick.js` now sends `drawStick(c, sp, p)` to `stickman.js`, so the stories, cameras, sets, lights
and shadows are unchanged and these people play every part, wearing the story's colours and hats.
`whoFor` picks the face (women: pushpa or amma; moustache or grey hair: nanna; others: mani or vijay).
Add `who: 'amma'` to a CAST entry to force one. The old stickman drawing is still in each file, unused.

## Files
- `rig.js` joints, arms and legs that bend, `reach()` to touch a point, `anchors()` of another person
- `draw.js`, `profile.js`, `traced.js` bodies, faces (front, 3/4, side, back), hair
- `cast.js` people and outfits  - `actions.js` actions  - `fx.js` `lamp()` and `wet()` on a character card
- `stickman.js` the adapter for the stickman poses

## Pictures (stills only)
`nandutalks/p_views.js`, `p_faces.js`, `p_actions.js`, `p_stick.js` with
`node shot.mjs <page.js> test/<name>.png` (needs a `node_modules` with esbuild, playwright, three, fontsource).

## Known weak points
- `lamp()` and `wet()` exist but no story calls them yet; the stories' own scene light is as before.
- Crowds with one CAST entry (for example the guards) all get the same face.
- Sitting on the ground looks weaker than standing.
- Not a pixel match of the sheets: heads are close, arms, blouse and fabric shading differ more.
- No test video was made on this branch.
