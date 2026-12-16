> **Status note (2026-12-16).** This file is background reading from the first 3D videos. Where it disagrees with `PINNED/blueprint/` or `docs/PRODUCTION.md`, those win. Superseded here: "the earlier rule-heavy pipelines and gates ... do not rebuild them" (the library, checks and orchestrator now exist); "do not use Gemini" stays true (no credits); "ask the owner before pushing" is replaced by: work on branch `pipeline`, never merge to `main` without the owner's yes. The current production path is `tools/produce/produce.mjs`; the requirement-by-requirement status is `compliance/COMPLIANCE.md`.

> NOTE (2026-12-12): the 5-person Nandu cast and the `nandutalks` folder were removed. The 3D folders draw the original stickman again; the Mani cast is the 18-person rig in `characters/mani/`. The merged blueprint is `PINNED/blueprint/`. This file is kept as background reading.

# 3D story videos: how we work and why

**Branch `nandutalks`: the Nandu cast (mani, pushpa, amma, nanna, vijay) replaces the stickman in every 3D folder. See assets3d/nandu/README.md.**

For a new chat: this explains the thinking behind the videos. **It is a guide, not a rulebook.**
Understand what each choice is for, then use judgment. If a new story needs something different, do it and say why.
Numbers here are values that worked once. Change them freely. The earlier rule-heavy pipelines and gates did not
give the look the owner wanted, so do not rebuild them. The 2D pipeline in `src/` and `docs/` is separate.

## The owner's firm wishes (these are not suggestions)
- Original stories, characters and art. Reference videos show a *look* only; never copy them. Never commit third-party files.
- No paid services or sign-ups without asking. Do not use Gemini (no credits).
- Do not use the owner's computer. Work in the cloud session.
- The owner records the voice. Sound effects are made by code. No voice recordings in git (the repo is public).
- No whoosh sounds on cuts. Mouths move only when a character is being quoted. Title and thumbnail never show the twist.
- Talk in plain, simple words with concrete examples. When asked to only discuss, build nothing.
- Say honestly what was checked, what was not, and what is still weak.
- Do not touch already-uploaded videos.

## How to pick (read the story first)
Pick what serves the story, say why in one line, keep it short. The tea stall, grass and flood videos are
examples, not templates. If unsure about a big choice (new look, new service), ask the owner one short question.

**Fixed (this is our style):** the Mani and Pushpa style: 2D cartoon people drawn in code, inside a code-built 3D world.
Big head, glossy eyes, small nose and ears, pink cheeks, jointed arms and legs, real hands, painted clothes. Everything
below is a choice.

**Place detail**
- Plain: mood or action matters most.
- Lived-in: add what a real one would have even if the script does not name it (tea stall: biscuit jars, mithai boxes,
  radio, groceries).
- Packed: the place itself is the story.

**Camera:** calm, travelling, or fast and close.

**Light and colour:** pick from time of day and mood (warm lamp against cool rain; bright sun with deep shade; dim fire
and long shadows). Sunny-day numbers below do not fit a rainy night.

**Checking depth**
- Main character, or the thing the story is about: all three rounds, always.
- Minor props: one check in the scene.
- Important videos: also check expressions, actions and physics, and watch the moving frames.

**Render**
- Cloud session: stills and short tests.
- GitHub: full videos (the repo is public, so it is free). Ask the owner before pushing.

## The look we are after
**2D cartoon people (the Mani and Pushpa style) living inside a code-built 3D toon world**, 9:16, bright and rich.
- Character: big rounded head, large glossy eyes, small nose, round ears, pink cheeks (very light on boys and men, a bit
  more on girls and women), jointed arms and legs, hands with fingers, small shoes, painted clothes with pattern, shade
  and shine, big clear expressions. Thick dark outline. Drawn from simple shapes in code, never pasted picture pieces.
- Cast: mani, pushpa, amma, nanna, vijay (the owner's character sheets). A story gives them its own clothes and hats.
  Do not change a face or hair style without the owner asking.
- World: near, middle and far layers, so there is real depth. Small characters inside rich places.
- Light: one clear light idea per place (sun, tube light, fire, candle). It lights the objects; characters keep their
  own brightness plus a little tint of the place. Soft shadow under feet. Shine on metal, glass, paint.
- Colour: warm light against cooler shade; each place or time of day gets its own mood. Watch for a scene turning
  into one colour (the brewery went all brown-orange).
- Camera: always gently moving; travels fast to the next place instead of a hard cut. Soft white fade only for time jumps.
- Story: strong hook in the first line, length decided by the script.

## One way that has worked (an example, not a recipe)
1. **Script first**, short plain lines, one idea per line. For true stories, check facts on the web.
   Give English and Telugu line for line (line N matches line N) so one picture can carry both.
2. **Voice**: owner sends an mp3. `flood3d/align.py` finds the time of every word (needs numpy, scipy, soundfile,
   pocketsphinx, ffmpeg): `PYTHONPATH=. STORY=story_beer TEMPO=1.08 python3 align.py voice.mp3 aud`
   `story_beer.py` is the example: numbers written as spoken words. TEMPO makes the voice a bit faster.
   The pause lengths (CAP) inside align.py are set for the beer script; redo them for a new one.
   If there is no voice yet, build with guessed timings and retime later.
3. **Picture plan**: a new meaningful picture every 2-3 s, tied to the words (see `S(n)` and `wordAt` in `flood3d/script.js`).
4. **Build in code** with three.js. Everything is a pure function of time, so any frame can be rendered alone.
5. **Check** (next section), then render, add sound, send the mp4.

## Three rounds of checking (every important character, object and world)
1. **Alone**, on its own sheet, from several angles. Does it read as what it is? (`grass` sheets used `window.ONLY`, `window.VIEW`.)
2. **In the world**, beside another character, near and far. Size, light, shadow, depth, anything blocking or cut off.
3. **Moving**, consecutive frames. Jumps, clipping, things moving the wrong way.

Look at the pictures yourself and be suspicious: "does a stranger know what this is?" Real catches: seed heads like
bananas, an open door that was a black hole, door leaves folding inward, a wheel under the door, a flood wave that
looked like a curtain and then like milk. Checking only inside finished scenes misses these.
For very important work a fresh pair of eyes helps (ask the owner before starting extra agents).

Even for a stills-only test, do round 1 and round 2 (movement can wait). Say which rounds were done before being asked.
When looking at a character, also check: do props or clothes cover the face or chin; is it clear which hand holds
what; does anything cross the body in a confusing way?

**Viewing one thing alone:** there is no ready-made tool for any object yet. `story3d/sheet.mjs` shows characters and
faces; `grassbus3d/main.js` shows how to isolate an object with `window.ONLY` and `window.VIEW`. When `assets3d/` is
started, a simple "show this one object from several angles" preview would be worth making.

**Held things and moving cameras:** anything drawn on the character's flat card (glass, kettle) is not really in the
world. If it should rest on a counter or table, make it a 3D object there, or it floats when seen from the side.
After the last change, look at every camera angle again, not only the ones you edited.

## Flicker check (every rendered film, no skipping)
This one is a fixed step, not a suggestion. A station film was sent as done while its platform floor flashed dark in
some frames: stills every 2 s and a whole-frame jump test both missed it.
1. After every full render: `python3 assets3d/flicker_check.py film.mp4 --seen <project>/flicker_seen.txt` and show the
   printed result. It must end in PASS before the video is called done or sent as final.
2. For each flag, open `flicker.jpg` (before, flagged, after) and look. A real glitch: fix and render again. Only a thing
   really passing the lens goes in `flicker_seen.txt`, with the reason. Clear old entries when the camera path changes.
3. Check the film from the machine that rendered it (GitHub's renderer glitched where the cloud session did not).
4. The tool catches patches about 0.7% of the frame or more, lasting one frame (sometimes two). Still watch the moving
   film at full size for faint, small or slow shimmer.
The film check does not see fine shimmer (window edges, floor trim, thin bars, shadow edges). Also, every time:
- `node scan.mjs` (see station3d/coplanar.js): faces lying on each other. The world pulls them apart at load; the scan
  must print `pairs 0`.
- Draw larger than the output and shrink (station3d uses 1.5x), and move the shadow box only by whole shadow pixels.
- Look at a few consecutive full-size frames at every doorway, floor and train window.

To avoid the cause: never leave two surfaces a few mm apart (keep 15 mm or more), cut big floor planes into small
pieces, and do not set the camera near plane lower than needed.

## Code map (copy the nearest one as a starting point)
| Folder | Video | Good example of |
|---|---|---|
| `story3d/` | Honey in the Keyhole | a town, first full story |
| `flood3d/` | The Wave That Wasn't Water (1814) | period costumes, many rooms, liquid, per-place lighting (`main.js` near line 100), voice timing |
| `grassbus3d/` | 11 s grass and bus test | dense wind grass, a detailed vehicle, sunny daylight, sound without voice |

**Characters:** all in `assets3d/nandu/` (`README.md` there lists the files). Each folder's `stick.js` keeps the old
poses and costume table and hands the drawing to `assets3d/nandu/stickman.js`, so the Mani style plays every part.
`stick.js` = the story's cast table and poses, `world.js` / `main.js` = places, acting, camera, `render.mjs` = frames,
`audio.py` = sound. `audio.py` and some scripts contain `/home/claude/...` paths from the old session: fix them first.

**Building up our own library:** assets should get richer with each video, not stay buried in one scene file.
When a character part, prop or effect is good and likely to be useful again, move it into `assets3d/` and add it to
one preview sheet, so the owner can see what exists. Look there before building something new. Reuse is a start,
not a limit: improve a piece when the new story needs more. (The folder is created with the first such piece.)
Test pieces that did not pass the checks stay out of it. Commit and push work the owner wants to keep.

## Settings that worked
- Frame 1080x1920, 24 fps. three.js, headless Chrome through Playwright, esbuild.
- Renderer: antialias, NeutralToneMapping, exposure 1.08-1.12. MeshStandardMaterial for objects, rounded boxes.
- Light: HemisphereLight about 1.25 (sky colour / ground bounce) + one warm DirectionalLight about 3, shadow map 2048,
  bias -0.0004, normalBias 0.025-0.03. Light fog for depth. Sky painted on a canvas with clouds, also used as reflection.
- Characters: drawn each frame on a canvas onto a flat card 2.4x2.4 units (feet 0.12 above the bottom edge), unlit
  material so they stay bright, tinted per place, turned towards the camera, blob shadow plus a cut-out cast shadow.
- Sunny day example: sky from `#d6ecfa` at the horizon to `#205cbe` above; sun `#ffe8bc`; fog `#c4ddf2` 0.006.
- Grass: instanced blades in clumps (about 26,000 near per side, simpler blades farther away), root `#1c3f0e`,
  middle `#6fae2c`, tip `#d6ee6a`. Wind in the vertex shader: big gust waves + smaller waves + flutter, blade bends
  as an arc so it keeps its length, light sheen when bent, extra push from the passing bus.
- Bus: teal `#1f8f96`, cream `#f6ead0`, red `#c8372c`, shiny chrome. Detail sells it: wheel arches, hub nuts, rivets,
  wipers, grille, luggage, passengers, driver; it rocks when it brakes, wheels turn with the distance, dust and smoke.

## Rain, night, signs and the Shorts screen (starting points)
- Rain: thinner and fainter near the face. Ripples and splashes soft and varied; bright identical rings look like stickers.
- Night or evening: the character keeps its brightness but takes some of the place's tint, so it does not look pasted
  on. A firm shadow under the feet helps.
- Telugu signs need a Telugu font in the render (the second tea stall test used Baloo Tammudu 2). The GitHub render
  machine must get the same font; check a rendered sign letter by letter.
- The Shorts app covers parts of the screen: roughly the bottom fifth, a strip on the right and a little at the top.
  Keep faces and important words clear of them (rough figures; check on a phone).

## Render, sound, deliver
- Quick stills: `npm ci` once, then `node render.mjs frames 1.5,8.8 0.35` (output in `test/`).
- Full render: the workflows run only on branch `claude/story3d`. On `nandutalks`, change the branch in the workflow
  before a full render (ask the owner first). The workflow `.github/workflows/render-<name>.yml` renders in 20 parts
  and puts `silent.mp4` on branch `claude/<name>-result`. For a new video copy a folder and a workflow and change the names.
  Took 3-15 minutes. The repo is public, so Actions minutes are free.
- Sound: synthesized with numpy, placed on the same times as the picture. With a voice, the effects duck under it.
  Final loudness about -14 LUFS, true peak about -1.5 dB.
  Voice mix (ffmpeg): voice `loudnorm=I=-15:TP=-1.5:LRA=9`; effects `volume=0.55` into
  `sidechaincompress=threshold=0.04:ratio=3.5:attack=15:release=250`; `amix=normalize=0`; `loudnorm=I=-14`.
- Mux: libx264 crf 21-23, aac 192k, faststart. Send the file with a short honest note.
- Then give YouTube title, description, tags and pinned comment if asked.

## Lessons and open weak points
- Reflections, rain and glow support the scene. If they pull the eye away from the character, turn them down.
- Soft things (steam, smoke, liquid) need volume and movement; thin flat lines read as squiggles.
- A place should continue into its surroundings. A raised slab with nothing joining it looks like a toy model.
- Build the thing the story is about first and spend the most care there.
- Check that new geometry really appears (an instance limit once silently hid the wave's foam).
- Simple parts stand out next to detailed ones: trees, hills, flames and thin liquid spurts still need work.
- People often stand too still. Give everyone something small to do.
- Stills cannot judge motion feel or sound. Ask the owner to watch and name the seconds that look wrong.
- Shorts right strip: biryani3d slides the picture per frame (lens shift in `main.js` frame()) so the two talking characters sit at ~43% of the width. Check a 1-per-second survey sheet with safe-area boxes (`biryani3d/survey.py`) before rendering; it caught uncles cut off at the edge.
- A plane faces +z: a sign seen from the other side is invisible (the EXIT sign was missing). Check long Telugu text fits its texture (the name board lost its first and last letters).
- Bilingual (English picture + Telugu audio) is planned for the flood video but not yet done in 3D.

## When this file is out of date
After a video, add what was learned in a line or two. Keep it short; remove advice that stopped being true.
