# Our 3 tests vs the references: what separates 70 % from 100 %

Tests: `ollie_mailman_full`, `clock_king_full`, `copper_gulch_railway` (1080x1920, 30 fps, ~3-3.7 Mbps, **no audio stream**).

## Where the tests already match (measured)
| Metric | References | Tests |
|---|---|---|
| Cuts per minute | 37-47 (r8: 78) | 36-48 |
| Median shot length | 1.15-1.50 s | 1.23-1.90 s |
| Caption changes / s | 1.4-2.8 | 2.3-2.4 (Ollie 0.56, see below) |
| Words / s (OCR) | 2.85 (r4, r7) | 3.1 (clock) |
| Edge density | 0.052-0.098 | 0.044-0.080 |
| Resolution | 720x1280 | 1080x1920 (higher, not a gap) |

Cut rhythm, caption cadence and script length are already at reference level. Work here has little left to gain.

## Gaps, ordered by how much they cost
1. **No audio at all (3 of 3 tests).** References carry continuous voice at about -15 LUFS over a music bed with no silent gaps. A silent video reads as unfinished regardless of picture quality. It also means captions cannot be locked to a real voice.
2. **Characters hold one pose per shot.** In 7-frame strips (0.22-0.25 s apart) from references, characters blink, change eyebrows and mouth shape, drop sweat, move arms and sway within a single shot. In the same kind of strip from `clock_king` and `ollie`, body, face and arms are identical across the shot and only the camera creeps. *My motion-energy script could not capture this (tests scored as high as references because of camera/layer slides), so this finding rests on visual inspection of the strips, not a number.*
3. **Character build.** Tests use thin tube bodies with stick legs, a smaller head, and little costume layering; `clock_king` outlines are noticeably thinner than the references. References have bodies with volume, layered costume parts, soft shading and a gloss highlight. `ollie` is closest to the references here.
4. **Backgrounds are clean but flat.** Tests: repeated brick tile, perspective-grid floor, flat fills, plain gradient skies; `copper_gulch` has the lowest edge density (0.044) and several shots that are just rails and empty desert. References: patterned surfaces, atmospheric gradient plus lit light sources, story-specific props in every setting. Only a modest numeric difference (0.063 average for tests vs 0.075), so this one is mostly visible, not measured.
5. **Framing is too uniform.** `clock_king` is nearly all centered full-body shots. References alternate extreme close-ups, cropped characters and wide shots with small figures. `ollie` varies the most.
6. **Caption defects.** `clock_king` shows a stray white dot before "town" and captions that collide with a character's head or sit on busy coins ("gold"), hurting legibility. `ollie` builds up whole lines (words accumulate) while references show one word at a time (r2-r7) or short chunks (r1, r8), so the screen text there is heavier than the voice rhythm. Captions are also not synced to a voice yet.
7. **Scripts: originality and facts (needs your attention).**
   - `clock_king` follows the same beats as reference r7: a ruler wants "the tallest tower", a humble builder asks for one silver coin on a doubling/escalating rule, the ruler is ruined. Because your rule is original content only, I recommend not publishing it as is.
   - `ollie` (illiterate mailman memorizes handwriting) and `copper_gulch` (rail expansion, "+46 cm") and "King Edric 1432" look fictional. I have not verified any of them. If any is presented as true, it needs a source or a "based on a legend / fictional" label.

## What it means
Pacing and layout are fine. To go from ~70 % to ~100 %: add a real voice and sound bed (largest), animate faces and limbs inside shots, give characters volume and shading, and make backgrounds deeper with lighting and props. That ordering is my judgment; the first two are the largest visible differences.

## Not done yet
Steps 3 (pipeline) and 4 (story ideas) are not started. Nothing has been built or tested.
