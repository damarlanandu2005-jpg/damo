"""Ask Gemini to review a rendered Short and write a timestamped review.
python src/gemini_review.py <video.mp4> <out.md>   (env GEMINI_API_KEY; never print the key)"""
import os, sys, time
from google import genai
video, out = sys.argv[1:3]
client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
PROMPT = """You are a strict reviewer of a vertical 2D cartoon YouTube Short (flat vector characters, no burned captions). Watch the whole video and listen to it.
Return a numbered list of concrete problems, each with a timestamp (m:ss) and what is wrong and a one-line fix idea. Cover:
1. Motion: characters sliding, jumping, overlapping, stiff or missing animation; objects that move wrongly.
2. Match with the voice: the picture at that moment does not show what the voice says.
3. Composition: clipped text or props, characters hidden behind others, empty or boring frames, black edges.
4. Story clarity: any moment a first-time viewer would not understand.
5. Audio: music too loud, sound effects out of place, voice cut off.
Then give: (a) the 3 worst problems, (b) 3 things that work well, (c) a 1-10 score for polish. Be specific and honest; do not praise generally. If unsure, say 'unsure'."""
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
for model in cands:
    try:
        r = client.models.generate_content(model=model, contents=[f, PROMPT]); text = r.text; break
    except Exception as e:
        print("model", model, "failed:", getattr(e, "code", ""), str(e)[:300]); text = None
if not text:
    sys.exit("no model answered")
open(out, "w").write("# Gemini review of %s\n\nModel: %s\n\n%s\n" % (os.path.basename(video), model, text))
print("wrote", out)
