"""YouTube demand check for a script's topic (stdlib only).

Reads YOUTUBE_API_KEY from the environment (a GitHub Actions secret, never
printed). For a script it searches short videos on the same topic and reports
how often such videos get real views. Cost: 100 + ~1 quota units per script
(free quota is 10,000/day, so ~90 checks a day).

It answers "does this TOPIC have an audience, and is it crowded by small
copies?". It cannot say whether OUR script will hold viewers: only
YouTube Studio's viewed-vs-swiped-away can. Verdict is a hint, not a ban.
Usage: python3 yt_check.py content/scripts/x/w12.txt [--query "words"]
"""
import json, os, re, statistics, sys, urllib.parse, urllib.request

API = "https://www.googleapis.com/youtube/v3/"
STOP = set("the a an and of to in on is are it he she they his her at for with was be that this you we our your why how what do does did not no never always every one".split())

def get(path, **params):
    params["key"] = os.environ["YOUTUBE_API_KEY"]
    url = API + path + "?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(url, timeout=30) as r:
        return json.load(r)

def dur_s(iso):
    m = re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    h, mi, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0)
    return h * 3600 + mi * 60 + s

def query_from(text):
    text = re.sub(r"\[[^\]]*\]", " ", text)
    first = re.split(r"(?<=[.!?])\s+", text.strip())[0]
    words = [w for w in re.findall(r"[A-Za-z']+", first.lower()) if w not in STOP]
    return " ".join(words[:6])

def judge(rows):
    """rows: list of (views, seconds). Pure function, testable offline."""
    shorts = [v for v, s in rows if s <= 180]
    if len(shorts) < 5:
        return "UNKNOWN", f"only {len(shorts)} short videos found"
    med = statistics.median(shorts)
    big = sum(v >= 100_000 for v in shorts) / len(shorts)
    small = sum(v < 5_000 for v in shorts) / len(shorts)
    info = f"{len(shorts)} shorts, median {med:,.0f} views, {big:.0%} over 100K, {small:.0%} under 5K"
    if big >= 0.2 or med >= 50_000:
        return "GO", info + " - topic has an audience"
    if small >= 0.7:
        return "CROWDED", info + " - saturated by small videos; change the angle or format"
    return "MAYBE", info

def run(query):
    s = get("search", part="snippet", q=query, type="video", videoDuration="short",
            order="viewCount", maxResults=25, relevanceLanguage="en")
    ids = [i["id"]["videoId"] for i in s.get("items", [])]
    v = get("videos", part="statistics,contentDetails,snippet", id=",".join(ids)) if ids else {"items": []}
    rows = [(int(i["statistics"].get("viewCount", 0)), dur_s(i["contentDetails"]["duration"]), i["snippet"]["title"], i["snippet"]["channelTitle"]) for i in v["items"]]
    return rows

if __name__ == "__main__":
    args = sys.argv[1:]
    q = None
    if "--query" in args:
        i = args.index("--query"); q = args[i + 1]; del args[i:i + 2]
    out = []
    for p in args:
        q2 = q or query_from(open(p, encoding="utf-8").read())
        rows = run(q2)
        verdict, info = judge([(v, s) for v, s, *_ in rows])
        out.append(f"## {p}\nQuery: `{q2}`\n**{verdict}** - {info}\n")
        for v, s, t, c in sorted(rows, reverse=True)[:8]:
            out.append(f"- {v:,} views, {s}s - {t[:60]} ({c})")
        out.append("")
    print("\n".join(out))
