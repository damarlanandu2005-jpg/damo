# Style guide: what the 8 reference Shorts do (measured)

Source: 8 reference videos (r1-r8, alphabetical by filename), analysed with ffmpeg/OpenCV/OCR.
"Measured" = computed by script (see `analysis/`). "Observed" = judged by looking at frames.
Two limits to keep in mind: (1) transcripts were OCR'd from captions for r4, r7, r8 only; story
structure for r1-r3, r5, r6 comes from contact sheets and is lower confidence. (2) Music vs SFX
could not be separated automatically, so SFX claims are not measured.

## 1. Container and length
| Item | Value |
|---|---|
| Frame | 720x1280 (9:16), 30 fps, H.264 ~0.72-1.0 Mbps |
| Audio | AAC stereo 44.1 kHz, 128 kbps |
| Duration | 63-79 s for 7 of 8 (r1 73, r2 63, r3 75, r4 74, r5 72, r6 64, r7 79). r8 is an outlier at 42 s |
| Loudness | -14.0 to -16.4 LUFS integrated (mean about -15.1), loudness range 1.6-4.6 LU |

## 2. Editing rhythm (measured)
- Cuts: 44-62 per video, i.e. **37-47 cuts/min** (r8: 78/min).
- Shot length: median **1.15-1.50 s**, mean 1.26-1.60 s, longest shot 3.1-5.8 s. r8 median 0.47 s.
- Micro-shots of 0.1-0.3 s appear in r1, r2, r7, r8: quick flashes or montage bursts, used at turning points.
- Almost no frozen shots: 0-5 % of shots are static; everything has at least a slow push-in or drift.
- Rule of thumb: a new image every ~1.3 s, one cut roughly every 3-4 spoken words.

## 3. Captions
- Words/second: r4 and r7 both ~2.85 words/s (script of about 210-225 words for 72-79 s).
- r2-r7: **one word at a time**, lowercase or sentence case, bold sans-serif, white fill, dark outline, no box. r1 and r8: **2-3 word chunks in small ALL CAPS**, key word (a number, a danger word, "color") in red.
- Position: horizontal centre, vertical centre of the lower-middle band, about **62-76 % of frame height from the top**. Captions sit on top of characters and faces without avoiding them.
- First caption appears at t = 0.0 s. Last caption ends within ~0.15 s of the end of the video (r7: last word at 79.2 s of 79.3 s). No tail, no outro card.
- Caption changes per second (measured by pixel change): 1.4-2.8.

## 4. Audio
- Continuous voice-over, **no silence of 0.25 s or more at -45 dB in any reference**, meaning a music/ambience bed is always present.
- Syllable-peak rate 3.0-4.1 per second (fast, steady delivery, roughly 160-180 wpm).
- Bed (music) sits roughly 22-25 dB below voice peaks in the 300-3400 Hz band.
- r3 and r6 are band-limited near 4 kHz (voice source with limited bandwidth). Clean full-band audio is not required to match them.
- Not measured: individual SFX hits. Visually, impacts, timers, stamps and explosions coincide with flashes/shots, so assume an SFX layer exists and verify by ear later.

## 5. Look
Observed:
- **Characters**: round white head about one third to one half of body height, dark outline of constant thick weight, dot eyes with eyebrows, identity from a mustache, beard, hat or costume. Mitten-style white hands. Simple limbs but with **volume and costume layering** (belts, armour scales, sleeves, collars) and soft shading with a glossy highlight (helmet, head).
- **Cast**: 2-3 recurring characters per video plus smaller background copies of the same rig as crowds.
- **Expression**: eyebrows, 4-6 mouth shapes (flat, small "o", wide open, grin), blinks, sweat drops, eyes narrowing. Expression changes happen inside one shot, not only between shots.
- **Backgrounds**: patterned and textured (tile, carpet, stone, bricks), real light sources with glow (lamp, moon, window, fire), gradient skies matching time of day, props that tell the story (maps, bell, snow, parachutes). Palette is set per story: r1 institutional grey-blue with orange accent, r7 warm cream/terracotta with Ottoman blue, r3 cold winter blue-grey with olive, r8 night navy/teal with an orange explosion.
- **Measured**: edge density (Canny pixels / frame) 0.052-0.098, mean about 0.075. Mean HSV saturation 0.17-0.49, median about 0.34.
- **Camera / framing variety**: extreme close-ups where the face fills the frame, over-the-shoulder, characters cropped by the frame edge, wide establishing shots with small figures, then scale jumps between consecutive cuts.
- **Insert cards** (about 1 in 5-6 shots): calendar page, clipboard with tally marks, blueprint, scale, map, countdown "0:10 -> 0:01", sign with text. Plain colour, sunburst or dark backdrop, one object, centered.

## 6. Story structure (from r4, r7, r8 transcripts; others lower confidence)
1. **0-3 s hook**: the paradox or impossible fact is the first sentence. No intro, no greeting (r7: "He put one silver coin on the first step"; r4: a general with no arrows and 40,000 enemies outside).
2. **3-10 s stakes/context**: who, where, what is at risk. A time stamp or place appears as a card.
3. **~25-35 % turn**: the surprising rule, offer, or plan is revealed.
4. **35-80 %**: escalation in numbered or repeated beats, with counters or timers as insert cards.
5. **~80-92 %**: reversal or payoff.
6. **Last 5-8 s**: ironic or numeric punchline, delivered flat. The video ends on the last word, so it loops.
