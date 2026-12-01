"""Shot list + SFX cues anchored to word indexes, so picture, captions and sound
all follow the actual voice timing (change the voice -> everything re-syncs)."""

# word index of the first word of each shot (see script_text.py)
SHOT_ANCHORS = [0, 4, 9, 11, 16, 22, 26, 28, 33, 38, 42, 48]
SHOT_NAMES = ["wide_storm", "keeper_lamproom", "keeper_eyes", "lamp_out", "harbor_panic", "captain_close",
              "keeper_refuses", "pirate_ship", "helmsman", "card_forty", "dawn_safe", "reef_wreck"]

# captions: words coloured red (lower-case, no punctuation)
RED_WORDS = {"insane", "panicked", "refused", "not", "forty"}

TAIL = 0.12  # video ends this long after the last word (refs end within ~0.15 s)


def build(words):
    """words: list of dict(word,start,end). Returns dict with shots, sfx, duration."""
    shots = []
    for i, a in enumerate(SHOT_ANCHORS):
        s = 0.0 if i == 0 else words[a]["start"]
        e = words[SHOT_ANCHORS[i + 1]]["start"] if i + 1 < len(SHOT_ANCHORS) else words[-1]["end"] + TAIL
        shots.append(dict(i=i, name=SHOT_NAMES[i], start=s, end=e))
    dur = shots[-1]["end"]
    W = lambda k: words[k]["start"]
    sfx = [
        ("thunder", 0.45, -3), ("rain", 0.0, -22), ("wave", 0.0, -26), ("wind", 0.0, -25),
        ("whoosh", shots[1]["start"] - 0.12, -14), ("whoosh", shots[3]["start"] - 0.12, -15),
        ("boom", shots[2]["start"], -12),
        ("clunk", W(15), -8), ("powerdown", W(15) + 0.02, -12),
        ("whoosh", shots[4]["start"] - 0.12, -14), ("boom", W(21), -10),
        ("whoosh", shots[5]["start"] - 0.12, -16),
        ("creak", W(27), -14), ("whoosh", shots[7]["start"] - 0.12, -14),
        ("thunder", shots[7]["start"] + 0.2, -11),
        ("whoosh", shots[8]["start"] - 0.12, -16),
        ("pop", shots[9]["start"], -9),
        ("bell", shots[10]["start"], -13), ("whoosh", shots[10]["start"] - 0.12, -15),
        ("whoosh", shots[11]["start"] - 0.12, -15),
        ("crash", W(52), -6),
    ]
    # counter ticks during the card (number counts 0 -> 40)
    c0, c1 = shots[9]["start"], shots[9]["end"]
    for k in range(10):
        sfx.append(("tick", c0 + 0.1 + k * (c1 - c0 - 0.25) / 10, -17))
    return dict(shots=shots, sfx=sfx, duration=dur, riser=(W(44), W(52)), hit=W(52),
                rain_until=shots[9]["start"])
