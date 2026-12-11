# Mani cast: the characters for all upcoming videos

Source: the owner's own artifact "Mani and Pushpa: characters and test films"
(https://claude.ai/artifact/XQiWnzQd2WgCtbcdgziT11). `rig.js` is its `live.js` without the page buttons.

18 people, 24 costumes, 16 faces, 44 actions. Pictures: `sheets/` (cast, costumes, views, faces, actions).

## Use (Node + @napi-rs/canvas, or a browser)
    require('./rig.js'); const R = globalThis.RIG;
    ctx.save(); ctx.translate(x, floorY); ctx.scale(s, s);     // a person is about 2000 units tall
    R.paint(ctx, R.person('rangarao', 'night'), R.pose('walk', t), t);
    ctx.restore();

- Names: `Object.keys(R.cast)`, `Object.keys(R.outfits)`, `Object.keys(R.X)` (actions), `R.faces`.
- `R.person(name)` gives the usual costume; pass a costume name to change it.
- `R.draw(ctx, name, pose, x, y, s, t)` ignores costume changes; use `R.paint` as above.

## Casting
Match the role: rangarao = house owner, satish = office boss, sharma = neighbour priest, raju = tea master.
mani, pushpa, amma, nanna, vijay are one family and friends; do not use them as strangers.

## New costume or person
Reuse an existing costume first. If none fits the script, add one in the same style, then re-run `node sheet.js`:

    R.outfits.nurse = R.outfit({label:'Nurse', top:'kurta', c1:'#9fd8e8', leg:'#ffffff'});
    R.cast.sita = R.character({en:'Sita', role:'neighbour', skin:'#cd8a6d', hair:'bun', wear:'nurse'});

Put additions in their own file next to this one (for example `extra.js`), required after `rig.js`.
Copy the fields from an existing costume or person in `rig.js`. Check the picture before using it.
