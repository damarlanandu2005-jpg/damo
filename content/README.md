# Content system (organised 2 Dec 2026)

One folder per content type ("format"). Every Short moves through the same stages and is tracked in `tracker.csv`.

```
content/
  README.md            this file
  tracker.csv          one row per Short: id, format, language, title, emotion, status, gate, views...
  formats/             one page per format: what it is, cast, look, title pattern, voice, proof from the study
  scripts/<format>/    the 25-35 s scripts (plain text with [pause] tags), named wNN_slug.txt
```

## Formats (from docs/10_channel_study.md)

| Format | Hook shape | Emotion | Proof in the study | Language |
|---|---|---|---|---|
| why_question | "Why does X have Y?" | curiosity | Engineer Explain 5.5M, 3.8M, 2.7M | EN first, Hindi/Telugu dub later |
| rule_world | "Everyone here / In our town ... one weird rule" | wonder | Qubik 9.7M, Arabic 1.5M | EN |
| twist_story | one-line impossible-sounding fact, then the twist | surprise | none big yet, our S1-S3 stories compressed | EN |
| family_story | mother / father / village, 2 recurring characters | warm sadness, nostalgia | funmoji2d 13M, 9.8M | Telugu (needs voice test) |
| comedy_cast | recurring round-head cast, everyday situation, no facts | laugh | Zakatoon floor 85K, median 600K; Casi Creativo 2.6M | EN, no dialogue needed |
| rule_horror | "If X happens, don't Y" (mild, no gore) | fear | Russian moose 536K | EN |

## Stages (status column)

1. idea  ->  2. script (passes `src/script_gate.py`)  ->  3. voice  ->  4. animation  ->  5. qc (`src/qc_gate.py`)  ->  6. uploaded  ->  7. measured (Studio numbers after 48 h and 7 days)

## Rules for every Short

- 25-35 s spoken, one idea, first sentence 10 words or fewer, the first word on screen at 0 s.
- Ends by echoing the opening so it loops.
- Original script, own drawings. No re-uploading or dubbing other people's videos.
- One recurring cast per format (not a new look each time).
- Post one format at a time for 3 Shorts, then compare viewed-vs-swiped-away.
