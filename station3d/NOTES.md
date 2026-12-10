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

## City update (bus station, metro, platforms 4 and 5)
- Layout along z: road 19, forecourt, building 0..-10, platform 1, tracks A B, platforms 2·3, track C, track D (other express, +x), platforms 4·5, track E (empty), track F (goods), wall -55.4.
- East: metro viaduct along z at x=54 (`assets3d/metro.js`), bus station x 62..110 (`assets3d/bus.js`), goods train (`assets3d/goods.js`).
- Links: footbridge x=27 -> skywalk z=-8 -> metro concourse (y 6.09) -> skywalk z=9.4 -> stairs into the bus station.
- Film time = story time + `T0` (12 s opening fly-over). `world.update` takes film time; `life.js` and `sound.py` use story time.
- The film is the narrated vertical (9:16) one: 108.5 s at 30 fps = 3255 frames; the workflow checks that count, so change both together. The camera keys in path.js follow captions.json (made by voice_align.py from the narration; the voice file itself is never committed, it is mixed over the film locally). `node render.mjs clear 0.2 1.0` lists places where the camera comes near geometry or people.
