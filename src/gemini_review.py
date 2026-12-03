"""Ask Gemini to review a rendered Short and write a timestamped review.
python src/gemini_review.py <video.mp4> <out.md>   (env GEMINI_API_KEY; never print the key)"""
import os, sys, time
from google import genai
video, out = sys.argv[1:3]
client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
PROMPT = """You are a strict reviewer of a vertical 2D cartoon YouTube Short (flat vector characters, no burned captions). Watch the whole video and listen to it.
Find concrete problems. Cover: (1) motion: characters sliding, jumping, overlapping, stiff or missing animation; (2) the picture at that moment does not show what the voice says; (3) composition: clipped text or props, characters hidden behind others, empty or boring frames, black edges, duplicate objects; (4) story clarity for a first-time viewer; (5) audio: music too loud, odd sound effects, voice cut off.
Answer ONLY with JSON: {"score": <1-10 integer, polish and clarity>, "issues": [{"time": "m:ss", "severity": "high|medium|low", "problem": "...", "fix": "one line"}], "works_well": ["..."]}.
severity high = a real bug or something that confuses the viewer (duplicate object, clipped text, wrong picture, missing prop, broken motion). Be specific and honest, no general praise. If unsure about something, leave it out or mark it low."""
f = client.files.upload(file=video)
while f.state.name == "PROCESSING":
    time.sleep(3); f = client.files.get(name=f.name)
if f.state.name != "ACTIVE":
    sys.exit("upload failed: " + f.state.name)
names = []
try:
    names = [m.name.split("/")[-1] for m in client.models.list() if "generateContent" in (m.supported_actions or [])]
except Exception as e:
    print("list models failed:", getattr(e, "code", ""), str(e)[:200])
pref = [n for n in names if "flash" in n and "lite" not in n and "preview" not in n and "image" not in n and "tts" not in n and "live" not in n]
pref.sort(reverse=True)
cands = pref[:4] + [n for n in ("gemini-2.5-flash", "gemini-2.0-flash") if n not in pref[:4]]
print("trying models:", cands)
text, model = None, None
for attempt in range(4):
    for model in cands:
        try:
            r = client.models.generate_content(model=model, contents=[f, PROMPT], config={"response_mime_type": "application/json"}); text = r.text; break
        except Exception as e:
            print("model", model, "failed:", getattr(e, "code", ""), str(e)[:300]); text = None
    if text:
        break
    time.sleep(30)
if not text:
    sys.exit("no model answered")
import json
THRESHOLD = int(os.environ.get("REVIEW_PASS", "8"))
try:
    j = json.loads(text); score = int(j.get("score", 0)); issues = j.get("issues", [])
except Exception:
    j, score, issues = None, 0, []
high = [i for i in issues if str(i.get("severity", "")).lower() == "high"]
verdict = "PASS" if (j is not None and score >= THRESHOLD and not high) else "FAIL"
lines = ["# Gemini review of %s" % os.path.basename(video), "", "SCORE: %s/10 | HIGH ISSUES: %d | VERDICT: %s (pass = score >= %d and no high issue) | model: %s" % (score, len(high), verdict, THRESHOLD, model), ""]
for i in sorted(issues, key=lambda x: {"high": 0, "medium": 1, "low": 2}.get(str(x.get("severity", "")).lower(), 3)):
    lines.append("- [%s] %s: %s -> fix: %s" % (str(i.get("severity", "?")).upper(), i.get("time", "?"), i.get("problem", ""), i.get("fix", "")))
if j and j.get("works_well"):
    lines += ["", "Works well: " + "; ".join(map(str, j["works_well"]))]
if j is None:
    lines += ["", "RAW (unparsed):", text]
open(out, "w").write("\n".join(lines) + "\n")
print(lines[2])
