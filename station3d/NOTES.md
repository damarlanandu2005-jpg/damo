# station3d: Hyderabad railway station (Kacheguda-inspired, our own design), 16:9 tour
Owner's rule for this project: **there are no minor props.** Every object, character, action and bit of physics
gets all three rounds (alone, in the world beside a stickman, moving) before the next one is started.
Render on GitHub (`render-station3d.yml` -> branch `claude/station3d-result`); no need to ask first.

## Done (three rounds)
- `assets3d/bench.js`: heritage cast-iron and teak bench. Seat top 0.31 m so the stickman's feet reach the floor.
- `assets3d/person.js`: stickman in the 3D world, view picked from the camera angle; sit-down action with planted feet.
The wall, pillar and yellow line in `main.js` are stand-ins for checking, not finished assets.

## Learned
- A seated card must be slid towards the lens (same screen size) or the seat edge slices the body; not from behind.
- Cast shadow comes from a second card facing the sun; it needs the same `map` and `alphaTest`.
## Open
- The drawn view changes in steps (front, three-quarter, side, back) as the camera goes round.
