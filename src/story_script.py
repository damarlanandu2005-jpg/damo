"""Story: the 'cavalry vs. fleet' legend, Den Helder, January 1795. Voice-first script with delivery tags.
Sources: Wikipedia 'Capture of the Dutch fleet at Den Helder' and Smithsonian Magazine (see docs/05_texel_script.md).
Each line: id, text, tag (see TAGS), pre-gap seconds."""

TAGS = {  # speed multiplier, pitch (semitones), gain (dB), treble EQ (dB)
    "hook": (1.04, +0.5, 0.0, +2.0),
    "dramatic": (0.88, -1.0, 0.0, 0.0),
    "calm": (0.95, -0.5, 0.0, 0.0),
    "normal": (1.0, 0.0, 0.0, 0.0),
    "tense": (1.02, 0.0, 0.0, +1.0),
    "fast": (1.10, +0.5, +1.0, +2.0),
    "quiet": (0.92, -1.0, -4.0, -1.0),
    "low": (0.90, -1.5, -2.0, -2.0),
    "curious": (1.0, +1.0, 0.0, +1.0),
    "flat": (0.95, -1.0, -1.0, 0.0),
}

LINES = [
    ("L01", "In January seventeen ninety five, cavalry captured a fleet of warships.", "hook", 0.0),
    ("L02", "Not at sea. On ice.", "dramatic", 0.16),
    ("L03", "That winter was brutally cold.", "calm", 0.10),
    ("L04", "Even the sea froze solid.", "low", 0.10),
    ("L05", "The French army had just marched into Amsterdam.", "tense", 0.12),
    ("L06", "A new Dutch government, friendly to France, had taken over.", "normal", 0.10),
    ("L07", "And the Dutch fleet, fourteen warships with about eight hundred and fifty guns, was frozen in place at Den Helder.", "normal", 0.10),
    ("L08", "The French general sent hussars across the ice.", "fast", 0.12),
    ("L09", "Each rider carried a soldier behind him.", "normal", 0.08),
    ("L10", "The story says they wrapped the horses' hooves in cloth, to muffle every step.", "quiet", 0.12),
    ("L11", "Slowly, in the dark, they crept toward the ships.", "quiet", 0.08),
    ("L12", "The Dutch captain saw French campfires on the shore.", "tense", 0.12),
    ("L13", "He prepared to spike his guns and sink his ships.", "fast", 0.08),
    ("L14", "Then the riders reached his deck.", "dramatic", 0.30),
    ("L15", "Not one shot was fired.", "low", 0.34),
    ("L16", "No battle. No blood.", "low", 0.12),
    ("L17", "Both sides simply agreed to wait for orders.", "flat", 0.12),
    ("L18", "And the new government had already told its fleets not to resist.", "normal", 0.10),
    ("L19", "Days later, the crews swore an oath to follow French orders.", "normal", 0.12),
    ("L20", "The ships kept their Dutch flag.", "calm", 0.08),
    ("L21", "So was it really a cavalry charge?", "curious", 0.32),
    ("L22", "Maybe not.", "low", 0.24),
    ("L23", "The famous version comes mostly from French accounts written decades later.", "normal", 0.12),
    ("L24", "And some historians say the hussars only crossed to negotiate.", "normal", 0.10),
    ("L25", "Either way, the navy never fired a shot.", "flat", 0.30),
]

# spoken-form -> alignment-dictionary spelling (alignment only; TTS reads the real text)
RESPELL = {"hussars": "hazards", "helder": "helder"}
