# station3d: Hyderabad railway station (Kacheguda-inspired, our own design), 16:9 film, 86 s
Owner's rule for this project: **there are no minor props.** Every object, character, action and bit of physics is primary.
Render on GitHub (`render-station3d.yml` -> branch `claude/station3d-result`, file `station.mp4`); no need to ask first.

## Files
- `world.js` the whole station (forecourt, building and booking hall, two platforms, three tracks, trains, city).
- `life.js` the moving story: auto drop-off, passengers off and on the express, tea sellers, porter, pigeons, wavers, kite children, plane.
- `path.js` camera keys. `film.js` + `optimize.js` render (still meshes are joined). `sound.py` all sound from numbers, no recordings.
- `check.js`/`check.mjs`/`objects.js` three-view check sheets for single objects.
- `node render.mjs times 3 40 ...` stills, `views`, `near` (people too close to the lens), `part I N` frames.

## Learned
- A seated stickman card must be slid towards the lens or the seat edge slices the body; not from behind.
- Under a platform roof the camera must stay below the beams; climb out past the roof's end, not through it.
- Look at stills every 2 s of the whole film: most faults (roof filling the frame) only show there.
## Open
- The drawn view of a person changes in steps (front, three-quarter, side, back) as the camera goes round.
- Walkers do not avoid each other and can pass through one another in a crowd.
- Floors: never leave two surfaces a few mm apart, and cut big ground planes into small pieces. GitHub's software renderer showed the
  concrete under the platform tiles as flat dark patches in some frames, though the same frames drew cleanly here. Near plane 0.35.
