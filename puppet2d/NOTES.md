# puppet2d: character set 2 (2D puppet people)
Same skeleton and API as the stickman (`stick.js`): `drawStick`, `rest`, `face`, `FACE`, `CAST`. Flat 2D drawings with outlines and cel shading; inside 3D videos they stand on cards like the stickmen. Own cast and costumes; do not copy other channels' characters.
- `puppet.js`: the set. `FACE` = expressions, `ACTIONS` = moving poses, `act(name, t, overrides)` = a pose for drawStick.
- To use in a 3D video: change the `./stick.js` import to `../puppet2d/puppet.js` (drawDog and drawBee still come from stick.js).
- `node render.mjs` -> out/video.mp4, the action and expression sheet (`node render.mjs 1,5` for stills).
- `sh clip.sh` -> 20 s sample from the bus video (bus3d is not changed; a copy is made in out/bus). `sh bustest.sh frames 9,31` for stills.
