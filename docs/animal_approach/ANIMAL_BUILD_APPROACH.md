# Animal build approach (Ellie style): how it is built, and how far it is

Written 2026-12-15. This file saves the METHOD only. The animals made with it are NOT saved here: they have not passed the 3-round check (see the status table).

## 0. Status: what is done and what is not

**Animals made with the method (kept outside the repo, not library assets):** elephant (from the owner's Ellie `createEllie()` code, rendered by this engine; plus two earlier builds of my own), monkey "Mango" and cow "Bella" (round 1 each).
None of them is registered, frozen or approved. They have not had the 3-round check (Alone / In scene / Moving) from `PINNED/blueprint/02_checks.md`.

**What was checked:** contact sheets of views and actions, close-up blink frames, 6-8 frames pulled from each demo video.
**What was NOT checked:** the animal next to a Mani character, day / night / warm light, furniture and flicker checks, the full video played at full size, walk and run cycle sheets frame by frame, any comparison with reference photos.

### How far the engine is built

| # | Part of the engine | State |
|---|---|---|
| 1 | Helper kit: toon material, ink outline, tapered tube, glossy eye with blink | Built. It is my re-implementation; the owner's real notebook `kit.js` was never seen |
| 2 | Pose system: one `setPose(t, action, opts)`, reset then apply, pure function of t | Built, proven on 3 animals |
| 3 | Gaits: two-legged and four-legged (lateral sequence) | Built, sine based. The cow run is a bound, not a real gallop |
| 4 | Bare stage: lights, soft shadow, orbit camera | Built |
| 5 | Batch renderer: jobs file -> stills, contact sheets, video | Built, runs on software GL (2 CPU cores, no GPU) |
| 6 | Library adapter (`create -> {object, update, setAction, actions, probe}`) | NOT built |
| 7 | Validator support (walk cycles vs "legs never move", outline, facing axis) | NOT built |
| 8 | Evidence sheets in the library format (12 cells, 3 lights) | NOT built |
| 9 | 3-round check on each animal | NOT done |
| 10 | Reference comparison (photos next to the render) | NOT built |
| 11 | Easing between actions (today the video cuts between actions) | NOT built |
| 12 | Use inside a film (`projects/<name>.json`, live3d engine) | NOT built |
| 13 | More animals (dog, goat, birds) | none yet |

Rough position: the construction and animation part is a working prototype (the first half of the path). Joining the library, the checks and the owner's approval have not started.

### Mismatches with the repo to settle before joining the library
- **Facing axis:** repo animals face **+x** ("nose to +x"); this method faces **+z** (as Ellie's code does). One of them must change, or the adapter must rotate.
- **Kit API:** repo `assets3d/kit.js` has `mat/add/cyl/ball/group/canvasTex/rr` and no toon or outline code. This method uses `toonMat/outlinedMesh/buildTaperedTube/createGlossyEye`. They would live side by side or be merged by the owner's decision.
- **Look:** repo reference animal (weaver bird) = painted textures on smooth spheres, no outline. This method = flat toon colour + thick ink outline, which matches the 2D characters' thick outlines (the style gap named in `ANIMAL_3D_WORKFLOW.md`). Which look to follow is the owner's call.
- **Validator:** movement kinds are `time`, `pose`, `canvas`; declared static regions (legs) must never move. A walking animal needs a gait kind.
- **Reference photos:** the builder cannot see them; the owner would have to put 2-3 images in the repo for a side-by-side script.

### Files saved with this doc
`engine/kit.js` (helpers), `engine/stage.js` (bare stage; edit one import), `engine/shoot.mjs` (batch renderer). No animal files.

---

# The method in detail

Animals built this way: Ellie (your code), Mango the monkey, Bella the cow, and my first elephant.
Everything is Three.js (r187) primitives, rendered in headless Chrome, no world, no assets, no downloads.

---------------------------------------------------------------------------
## 1. The idea in one paragraph

An animal is a `THREE.Group` tree made only of simple shapes (spheres, capsules, lathes, extrusions, tubes).
Every shape gets a dark "ink" outline (inverted hull) and a toon material (3 flat shading steps).
All movement comes from ONE function, `setPose(t, action, opts)`, which first RESETS every joint and
then APPLIES the action. Nothing is keyframed or baked, so any frame can be rendered from any time `t`.

---------------------------------------------------------------------------
## 2. Files

| File | Job |
|---|---|
| `kit.js` | Helpers: toonMat, outlinedMesh, buildTaperedTube, createGlossyEye, canvasTex, blush, blink, math |
| `<animal>.js` | one `createX()` per animal (examples from the work: Ellie, monkey, cow; not saved) - builds the model, returns `{root, head, setPose}` |
| `stage.js` | Bare stage: plain background, lights, soft floor shadow, camera. Exposes `window.view(...)` |
| `shoot.mjs` | Node script: bundles with esbuild, opens headless Chrome, renders every job to `out/<name>.jpg` |
| `jobs_*.json` | List of shots: camera angle, distance, size, and the pose to render |

Dependencies: `three`, `esbuild`, `playwright-core`, plus system `google-chrome`, `ffmpeg`, `imagemagick`.

---------------------------------------------------------------------------
## 3. Conventions (never break these)

- 1 unit = 1 metre-ish. The animal faces **+z**. Feet stand on **y = 0**. Left of the animal is +x.
- Every animal exports `{ root, head, setPose }`.
- `setPose(t, action, opts)`
  - `t` = time in seconds (drives idle sway, walk cycle, blink)
  - `action` = 'idle' | 'walk' | 'run' | ... (a string)
  - `opts` = `{ mouthOpen, lookX, lookY, headYawOffset, headPitchOffset, phase, noBlink }`
  - `phase` = 0..1 progress of a one-shot action (jump, moo, graze)

---------------------------------------------------------------------------
## 4. kit.js - what each helper does

### toonMat(color, {map, emissiveLift})
`MeshToonMaterial` with a 4-pixel gradient ramp (values 120, 190, 255, 255) and NearestFilter, giving hard
cartoon shading steps. `emissiveLift` adds a little self-light (0.1 to 0.2) so shadows never go muddy.
With a texture, the texture is also used as the emissive map.

### outlinedMesh(geometry, material, thickness, {castShadow})
Returns a Group = the visible mesh + an **inverted hull**:
1. clone the geometry, delete its uv and normal attributes
2. `mergeVertices` (welds seams so there are no cracks at hard edges, important for ExtrudeGeometry ears)
3. recompute smooth normals, push every vertex outward along its normal by `thickness`
4. render that copy with a dark `BackSide` material
Typical thickness: body 0.024-0.026, legs 0.02, small parts 0.01-0.016.
Because it is world-space, scaled geometry gives a thicker/thinner line - scale the geometry
BEFORE passing it in (`geo.scale(...)`), not the mesh.

### buildTaperedTube(curve, tubularSegs, radialSegs, radiusFn(u), capped)
A tube along a `CatmullRomCurve3` with radius `radiusFn(u)` (u = 0..1). Used for tusks, horns, tails,
brows, smiles, banana. Uses Frenet frames and three.js's own winding (`-cos` on the normal), end caps
are fans whose winding is checked against the tangent.

### createGlossyEye({radius, irisColor, irisRing, outline, side, lidColor, lidInk})
Returns `{mount, setState({blink, widen, lookX, lookY})}`.
- white eyeball sphere (outlined)
- iris = a **spherical cap lying on the eyeball surface** (not a flat disc - a flat disc pokes through the
  eyelid when blinking). A canvas texture paints ring, brown gradient, pupil and two glints.
- eyelid = a hemisphere shell (radius x 1.06) that rotates about x: open angle about -0.78, closed angle
  about pi/2 + 0.12. `widen` lifts the lid further, `blink` lerps open -> closed.
- `lookX/lookY` rotate the iris pivot only.
- `lidColor` = skin colour so the closed lid matches the face. `lidInk:false` removes the lid outline
  (needed on cream faces, otherwise a ring shows around the eye).

### Other helpers
- `canvasTex(w,h,draw)` - draw a texture with Canvas2D (trunk rings, ear veins, iris).
- `normalizePlanarUVs(geo)` - planar UVs from x/y so a texture maps flat on an extruded ear.
- `createPinkBlushMat(rgb, alpha)` - radial-gradient transparent plane for cheek blush.
- `deterministicBlink(t, offset, period)` - blink value 0..1 purely from time (a 0.16 s sine pulse).
- `lerp, clamp, smoothstep`.
- `inkSolidMat` - flat dark material for brows, smile lines.

---------------------------------------------------------------------------
## 5. Building an animal, step by step

### Step 1 - Pick proportions first (cute = big head, big eyes, short limbs)
Rough numbers I used:

| | Height | Body | Head radius | Legs |
|---|---|---|---|---|
| Elephant (Ellie) | ~3.1 | sphere 1.0 x (1.02, .94, 1.16) | 1.0 | lathe 1.5 long |
| Monkey | ~2.6 | sphere .6, pear shape | .6 | thigh .40 + shin .40 |
| Cow | ~2.1 | ellipsoid (.66, .62, 1.0) | .5 | upper .42 + lower .38 |

### Step 2 - Joint hierarchy (this is what makes it animatable)
Build parts as nested groups; each group's origin is the **joint**, the mesh hangs below/in front of it.

```
root
 +- leg (hip group, at body attach point)
 |   +- thigh mesh (capsule translated down by half its length)
 |   +- knee group (at y = -upperLength)
 |       +- shin mesh
 |       +- foot group (at y = -lowerLength) -> hoof / sole / toes
 +- body group (bobs separately from legs, so feet stay planted)
     +- torso, belly patch, spots, udder
     +- tailBase -> chain of 7-9 small groups, each child of the previous
     +- neck group -> head group -> eyes, ears, horns, mouth, brows
     +- shoulders/arms (monkey) -> elbow -> hand
```

Limb meshes: `CapsuleGeometry(r, len-2r)` then `geometry.translate(0, -len/2, 0)` so the pivot is at the top.

### Step 3 - Body shape
Sphere with non-uniform scale (`geo.scale(x,y,z)`), outlined. Add a cream belly patch as a second
flattened sphere that sticks out of the front (no outline).

### Step 4 - Painted patches (cow spots, face masks)
`patch(parent, ellipsoidRadii, direction, size, flatness)`:
- find the point on the ellipsoid surface in `direction`: `p = dir * 1 / sqrt((dx/a)^2 + (dy/b)^2 + (dz/c)^2)`
- surface normal = `(px/a^2, py/b^2, pz/c^2)` normalised
- put a sphere scaled flat in its local z (0.3), rotate its +z to the normal, sink it a little
  so it bulges only a few millimetres. Looks like paint, casts no outline.

### Step 5 - Head and face (the most important part)
1. skull sphere (outlined)
2. muzzle: separate pink/cream ellipsoid in front (outlined) - gives a real nose profile
3. nostrils: tiny dark ellipsoids placed just INSIDE the muzzle surface (if placed outside they float in side view)
4. eyes: `createGlossyEye`, radius ~0.14-0.25, mounted half-sunk into the head, rotated outward by about 0.3-0.5 rad
5. brows: thin tapered tube arcs, move/rotate for happy/worried
6. blush: transparent plane on each cheek, angled outward
7. mouth: a smile tube (closed) and an open-mouth group (dark ellipsoid + tongue). setPose toggles them by `mouthOpen`
8. features that sit ON the head (horns, ears, tuft) are children of the head group so they follow every head move

### Step 6 - Ears
- Elephant (Ellie): `ExtrudeGeometry` from a Bezier fan shape, bevelled, with a smaller extruded pink inner shape placed on top; ear hinge angle = `rotation.y`.
- Monkey: flattened sphere outer + smaller pink sphere inner.
- Cow: ellipsoid sticking sideways, drooping with `rotation.z`, flicks by changing the angle.

### Step 7 - Trunk (Ellie)
Procedural tube rebuilt EVERY frame from 7 control points (sway, raise, curl) with a rotation-minimising
frame so it never twists; radius tapers 0.32 -> 0.115; separate outline mesh whose vertices are the same
points offset along normals. Ring bands are drawn into a canvas texture.

### Step 8 - Tail
A chain of capsule segments, each a child of the previous. Rotating each by a small, increasing angle gives
a natural curl; swing = `rotation.z` growing toward the tip.

---------------------------------------------------------------------------
## 6. The pose system

```js
function setPose(t, action='idle', o={}) {
  // 1. RESET everything to the neutral pose (positions, rotations, scale, visibility)
  // 2. define default parameters (tailSwing, earA, widen, brow, mouth, blink)
  // 3. if/else on action -> overwrite joints and parameters
  // 4. apply the shared parameters (ears, tail, mouth, eyes, brows)
}
```

Why reset-then-apply: poses are pure functions of (t, action, phase). You can render frame 137 without
running frames 0-136, and actions never leak into each other.

### Rotation sign cheat sheet (limbs hang down -y from their pivot)
- `rotation.x = +a` swings the limb BACKWARD, `-a` swings it FORWARD
- `rotation.z = +a` on a +x (left) limb swings it OUTWARD; use `side * a` for both sides
- knee/elbow bend: shin rotates `+x` (folds backward), forearm rotates `-x` (folds forward)
- head/neck `rotation.x = +a` = NOD DOWN, `-a` = look up

### Common parameter set
`tailSwing, tailLift, tailCurl, earA, earFlick, widen (eyes), brow ('neutral'|'happy'|'worried'), mouth, blink`

### One-shot actions use `phase`
A bump envelope such as `k = smoothstep(0,.2,p) * (1 - smoothstep(.85,1,p))` goes 0 -> 1 -> 0, so moo,
graze, look-back and jump start and end in the idle pose.

---------------------------------------------------------------------------
## 7. Gaits

### Biped (monkey, upright)
```
w = t*speed;  s = sin(w);  c = cos(w)
leftLeg.hip.x  = -s*amp      rightLeg.hip.x = +s*amp
leftLeg.knee.x = max(0, c)*bend      rightLeg.knee.x = max(0, -c)*bend
arms swing opposite to the legs, body bobs |cos(w)|, small yaw/roll
```

### Quadruped (cow, elephant) - lateral sequence, NOT a human walk
Each leg has a phase offset: **hind-left 0, front-left .25, hind-right .5, front-right .75**.
```
phi  = w + phase*2*PI
hip.x   = -sin(phi) * amp
knee.x  = max(0, cos(phi)) * bend     // leg folds while it swings forward
foot.x  = -knee.x * 0.45
body bobs at 2x the stride rate, rolls slightly, head nods
```
Run = bound: front pair together, hind pair about 0.3 cycle later, bigger amplitude, body pitches, tail up.

---------------------------------------------------------------------------
## 8. Rendering pipeline

1. `esbuild stage.js --bundle --format=iife` -> `bundle.js`
2. Playwright launches `/usr/bin/google-chrome` with
   `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --allow-file-access-from-files --no-sandbox`
   (software WebGL, no GPU needed)
3. `window.view(az, el, dist, fov, pose, w, h, target)` positions the camera on a sphere around the target
   (az 0 = in front, 1.57 = animal's left side), calls `setPose`, renders, returns a JPEG data URL
4. `shoot.mjs jobs.json` loops over jobs and writes `out/<name>.jpg`
5. Sheets: ImageMagick `montage`. Video: render frames `f0000.jpg...` at 24 fps then
   `ffmpeg -framerate 24 -i f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 18`
6. The video is an action script: list of (seconds, action) and per frame `t`, `phase = k/frames`, orbiting camera.

Stage details: `HemisphereLight` + one warm `DirectionalLight` with shadow (`bias -0.0006, normalBias 0.04`
removes shadow banding on toon materials) + a `ShadowMaterial` floor that shows only the shadow.

---------------------------------------------------------------------------
## 9. Quality-check routine (what I actually do each round)

1. Render views: front, 3/4, side, back, top, close-up face.
2. Render every action on one contact sheet.
3. Render blink frames close up (4 frames across a blink).
4. Render 8 walk-cycle and 8 run-cycle frames and check feet and leg order.
5. Pull 6-8 frames from the final video.
6. Compare against the reference render (your Ellie video) for: skin colour, outline thickness, eye size, trunk/ear shapes.

### Bugs I hit and the fixes
| Symptom | Cause | Fix |
|---|---|---|
| Outline has cracks / gaps on ears | Extrude geometry has split normals | Weld vertices before computing hull normals |
| Iris ring visible through closed lid | Flat iris disc poked through the lid shell | Iris as spherical cap on the eyeball |
| Ring around eyes on cream face | Lid outline drawn on the face | `lidInk:false` |
| Nostrils/smile float in side view | Placed outside the muzzle surface | Put them just inside the surface |
| Striped shading on body | Shadow acne on toon material | `shadow.normalBias = 0.04` |
| Tusks like bowling pins | Straight cylinders | Tapered tube along a curve, or 4 frusta each bent more |
| Trunk covers eye/mouth | Raised trunk too close to face | Lift root higher, curl tip away |
| Giraffe neck, stilt legs (cow) | Proportions copied from real animal | Cute proportions: short legs, thick neck |
| Hand beside ear not at mouth (eat) | Arm swung straight forward | Add shoulder `rotation.z` toward the centre line |
| Object cropped in orbit video | Target too far back | Target z toward the middle of the animal incl. trunk, larger distance |
| `Cannot assign to const` | `const {…} = o` then reassigning lookX | Use `let` |

---------------------------------------------------------------------------
## 10. Recipe: add a NEW animal in about 12 steps

1. Choose body ellipsoid radii + leg length so that `hipY - upper - lower` = about 0.05.
2. Copy `cow.js` (quadruped) or `monkey.js` (biped) as the template.
3. Change colour materials (`toonMat`).
4. Build legs with `buildLeg`, set attach points.
5. Build body + patches.
6. Build head: skull, muzzle/snout, eyes, ears, special features (horns, trunk, beak, mane).
7. Build tail chain.
8. Check 6 views, fix proportions.
9. Write actions: start with idle + walk, then 2-3 signature actions.
10. Contact sheet of all actions, fix joint signs.
11. Cycle sheets (walk, run).
12. Video script, render, check frames, deliver.

---------------------------------------------------------------------------
## 11. Known limits (and what round 2 / 3 would fix)

- Limbs are capsules - knees and shoulders look blocky; fix = tapered limbs with a bulge at the joint.
- Skin texture is flat colour (only Ellie's trunk and ears have canvas textures); fix = fine dimple / fur texture.
- Lighting is my own bare stage, not your forest lighting.
- Gaits are procedural sine cycles - no ease in/out between actions (the video cuts between actions).
- My `kit.js` is a re-implementation; swapping in your real `kit.js` is the biggest single quality gain.
- Run cycle is a bound, not a true gallop.
