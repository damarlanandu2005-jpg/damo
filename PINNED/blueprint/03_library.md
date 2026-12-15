# The library  [PINNED structure, content grows]
Levels: **Object** (stove, steel glass, fridge, chair) -> **Kit** (a list of objects, no style) -> **Style** (poor / middle / rich / village / city: materials, wear, decoration, light) -> **Scene** (kit + style + light + characters + camera).
- One file per object, with settings instead of copies: `fridge({size, age, colour, dents})`, `chair({material, wear})`. A poor kitchen and a rich kitchen use the same stove with different settings.
- Each object carries its own rules, not the scene: material (steel shiny, cloth matte, glass clear), light reaction (fridge light, lamp glow), physics (falls with a clank, door hinge, cloth sway), sound name.
- Shared materials live in `library/materials/` (steel, wood, glass, plastic, cloth...). Do not redefine materials inside objects.
- Tags are for search only. The folder is the organiser: `library/objects/<name>/object.js, card.json, preview.png`.
- Card (`card.json`): name, settings, looks_checked, rules (material, light, physics, sound), checks (alone / in scene / moving, each with reviewer, date and evidence hashes; see 02_checks.md), used_in, tags.
- Start small: one kitchen kit, 10-15 objects, 3 styles, then 3 different scenes to prove the idea before growing. Do not build hundreds of objects at once.
- The library grows from videos: when a part is good and reusable, move it here with a card. Look here before building anything.
- Production use needs frozen + hash match + technical pass + approval (automatic and evidence-based, see 02_checks.md).
- Not built yet. Existing code to harvest first: `assets3d/*` (street, bus, hall, props, metro, train, animals, goods), `src/w26/v2/rooms.py` (rooms for the sleepwalker), `weaver3d/` (bird, nest, acting).
