"""Ask Gemini to review a Short script (English, optionally + Telugu after a line '=== TELUGU ===') BEFORE it is recorded.
python src/gemini_script_review.py <script.txt> <out.md>   (env GEMINI_API_KEY; never print the key)"""
import os, sys, json
from google import genai
src, out = sys.argv[1:3]
txt = open(src, encoding="utf-8").read()
client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
PROMPT = """You are a strict script editor and fact-checker for a 50-60 second YouTube Short (true story with a twist, flat 2D cartoon, one narrator voice read by ElevenLabs v3 text-to-speech, English video + Telugu audio track). The script follows; lines starting with # are notes (a SOURCE NOTE lists the sources). Each non-# line is one spoken line; the Telugu part (after '=== TELUGU ===') must match the English line by line.
Review for: (1) WORDS: grammar, awkward or unclear wording, words that are hard to say or that TTS may mispronounce (numbers, dates, names), lines that are too long to speak; (2) FACTS: anything that is wrong, disputed or overstated, using your knowledge of the history (say what is true instead); (3) HOOK and STORY: is line 1 a strange action in <=10 words, is the twist clear, does the ending loop to the opening, is anything confusing for a first-time viewer, any dull stretch; (4) TELUGU (if present): unnatural or literal wording, wrong word choice, mismatch with the English meaning, spoken-style problems, TTS risks.
Answer ONLY with JSON: {"score": <1-10>, "issues": [{"line": <1-based line number counting only non-# lines, or 0 for general>, "lang": "en|te", "severity": "high|medium|low", "problem": "...", "fix": "the exact replacement line or wording"}], "works_well": ["..."]}.
severity high = a factual error, a confusing or wrong sentence, or a mismatch between English and Telugu. Be specific, no general praise; if unsure, mark it low."""
names = []
try:
    names = [m.name.split("/")[-1] for m in client.models.list() if "generateContent" in (m.supported_actions or [])]
except Exception as e:
    print("list models failed:", getattr(e, "code", ""), str(e)[:200])
pref = [n for n in names if "flash" in n and "lite" not in n and "preview" not in n and "image" not in n and "tts" not in n and "live" not in n]
pref.sort(reverse=True)
cands = pref[:4] + [n for n in ("gemini-2.5-flash", "gemini-2.0-flash") if n not in pref[:4]]
text, model = None, None
import time
for attempt in range(4):
    for model in cands:
        try:
            r = client.models.generate_content(model=model, contents=[PROMPT, "SCRIPT FILE:\n" + txt], config={"response_mime_type": "application/json"}); text = r.text; break
        except Exception as e:
            print("model", model, "failed:", getattr(e, "code", ""), str(e)[:300]); text = None
    if text:
        break
    time.sleep(30)
if not text:
    sys.exit("no model answered")
THRESHOLD = int(os.environ.get("REVIEW_PASS", "8"))
try:
    j = json.loads(text); score = int(j.get("score", 0)); issues = j.get("issues", [])
except Exception:
    j, score, issues = None, 0, []
high = [i for i in issues if str(i.get("severity", "")).lower() == "high"]
verdict = "PASS" if (j is not None and score >= THRESHOLD and not high) else "FAIL"
lines = ["# Gemini script review of %s" % os.path.basename(src), "", "SCORE: %s/10 | HIGH ISSUES: %d | VERDICT: %s (pass = score >= %d and no high issue) | model: %s" % (score, len(high), verdict, THRESHOLD, model), ""]
for i in sorted(issues, key=lambda x: {"high": 0, "medium": 1, "low": 2}.get(str(x.get("severity", "")).lower(), 3)):
    lines.append("- [%s] line %s (%s): %s -> fix: %s" % (str(i.get("severity", "?")).upper(), i.get("line", "?"), i.get("lang", "?"), i.get("problem", ""), i.get("fix", "")))
if j and j.get("works_well"):
    lines += ["", "Works well: " + "; ".join(map(str, j["works_well"]))]
if j is None:
    lines += ["", "RAW (unparsed):", text]
open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(lines[2])
