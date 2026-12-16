"""Engine A (2D Python) driven by a SHOT PLAN: the common interface (docs/SHOT_PLAN.md) is read at run time, no code is generated.
Environment: PLAN_FILE (films/<id>/plan.json), PRODUCTION_FILE (productions/<id>.json, for cast_2d: plan actor name -> engine A character spec).
Use it like any story module:  STORY=story_plan PLAN_FILE=... PRODUCTION_FILE=... python3 align_el.py voice.mp3 DIR ; python3 engine.py story_plan DIR out.mp4
What it maps (see plan2d_map.json): scene.environment -> scenes6 function, scene.mode -> time of day, actor pos -> pixels, actor actions -> (expression, arms), `move` -> engine A walker,
camera from/to -> engine A zoom/centre, shot start -> (voice line, word). `talk` lines: the actor's mouth moves only over its quoted-dialogue line.
Engine A times shots by line and word, so every shot needs a voice entry; the compat check (tools/engines/compat.mjs) refuses plans that do not fit."""
import os, json, math
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..")
import tcommon
from tkit5 import *
import scenes6 as S6
from rig import SPECS

PLAN = json.load(open(os.environ["PLAN_FILE"]))
PROD = json.load(open(os.environ["PRODUCTION_FILE"])) if os.environ.get("PRODUCTION_FILE") else {}
STORY = json.load(open(os.path.join(ROOT, PLAN["story"])))
MAP = json.load(open(os.path.join(HERE, "plan2d_map.json")))
LINES = [(l["id"], l["en"], "n", 0.0) for l in STORY["lines"]]
RESPELL = {}; GAP = 0.32; RED = set(); DISPLAY = {}; CARDS = {}; SKIP = set()
MUSIC = dict(bpm=66, wind=-70, gain=-27, semi=0)
caption = (lambda c, T, tl, fonts: None) if STORY.get("bilingual") else tcommon.make_caption(y=0.89)   # bilingual films burn no captions (CLAUDE.md)
F = MAP["frame"]


def _proj(pos, look_x):
    """world (x across, y up, z depth, metres) -> (x px, y px, height px)"""
    return F["px_per_m"] * (pos[0] - look_x) + 360, F["floor_y"] - 25 * max(0.0, pos[2]), F["base_h"] - 40 * max(0.0, pos[2])


def _cam(shot):
    c = shot["camera"]; d = lambda p: math.dist(p["pos"], p["look"])
    z = lambda p: max(0.9, min(1.5, 9.0 / max(1.0, d(p))))
    return K(z(c["from"]), z(c["to"]), 360 + F["px_per_m"] * c["from"]["look"][0], 360 + F["px_per_m"] * c["to"]["look"][0], 780, 790)


def sfx(tl, B, shots):
    return []   # plan sound cues are mixed by tools/audio/mix_plan.py (shared mixer), not by engine A's mix_gen


def make_shots(tl, B):
    scene_of = {sid: sc for sc in PLAN["scenes"] for sid in sc["shots"]}
    for sh in PLAN["shots"]:
        sc = scene_of[sh["id"]]; place = getattr(S6, MAP["places"][sc["environment"]]); scene = S(place, sc.get("mode", "day"))
        v = sh["voice"][0]; look_x = sh["camera"]["from"]["look"][0]; actors = []; extras = []   # still actors go in `actors`, walkers are draw functions in `extras`
        for a in sh["actors"]:
            spec = PROD["cast_2d"][a["as"]]; x, y, h = _proj(a["pos"], look_x)
            names = [x_["name"] for x_ in a["actions"]]; main = names[0]
            expr, arms = MAP["actions"][main]
            talk = None
            if "talk" in names:   # mouth moves only over this actor's quoted-dialogue line
                dl = [q for q in sh["voice"] if q["speaker"] == a["as"] and q.get("dialogue")]
                if dl: L = B.L[dl[0]["line"]]; talk = (L["start"], L["end"])
            if "move" in a:
                x1, _, _ = _proj(a["move"]["to"], look_x); extras.append(E.walker(spec, x, x1, y, h, expr, arms, 3, speed=2.6 if main == "run" else 2.0, end=0.9))
            else:
                actors.append(act(spec, x, h, expr, arms, 3, y=y, talk=talk))
        B.add(v["line"], int(v.get("word", 0)), scene, _cam(sh), actors, extras=extras)
