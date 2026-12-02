"""YouTube demand check for a script's topic (stdlib only).

Reads YOUTUBE_API_KEY from the environment (a GitHub Actions secret, never
printed). For a script it searches short videos on the same topic and reports
how often such videos get real views. Cost: 100 + ~1 quota units per script
(free quota is 10,000/day, so ~90 checks a day).

It answers "does this TOPIC have an audience, and is it crowded by small
copies?". It cannot say whether OUR script will hold viewers: only
YouTube Studio's viewed-vs-swiped-away can. Verdict is a hint, not a ban.
Cost: 100 units per query, up to 3 queries per script (~30 checks/day).
Optional script line `# TOPIC: airplane window` adds a hand-picked broad query.
Usage: python3 yt_check.py content/scripts/x/w12.txt [--query "words" ...]
"""
import json, os, re, statistics, sys, urllib.parse, urllib.request

API = "https://www.googleapis.com/youtube/v3/"
STOP = set("the a an and of to in on is are it he she they his her at for with was be that this you we our your why how what do does did not no never always every one have has had because nobody nothing from into than then when who which there their them would could about only just".split())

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

def queries_from(text, limit=3):
    """Several BROAD queries (2-3 words each) instead of one narrow one.
    1) first-sentence keywords (3), 2) the most frequent content words of
    the whole script (3), 3) an optional '# TOPIC: words' line in the script."""
    out = []
    m = re.search(r"^#\s*TOPIC:\s*(.+)$", text, re.M | re.I)
    if m:
        out.append(m.group(1).strip())
    body = re.sub(r"^#.*$", " ", re.sub(r"\[[^\]]*\]", " ", text), flags=re.M)
    first = re.split(r"(?<=[.!?])\s+", body.strip())[0]
    out.append(" ".join([w for w in re.findall(r"[A-Za-z']+", first.lower()) if w not in STOP][:3]))
    freq = {}
    for w in re.findall(r"[a-z']{4,}", body.lower()):
        if w not in STOP:
            freq[w] = freq.get(w, 0) + 1
    out.append(" ".join(sorted(freq, key=lambda w: (-freq[w], w))[:3]))
    seen, res = set(), []
    for q in out:
        if q and q not in seen:
            seen.add(q); res.append(q)
    return res[:limit]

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

def run(queries):
    """Search each query, merge unique videos, fetch stats once."""
    ids = []
    for q in ([queries] if isinstance(queries, str) else queries):
        for i in search(q):
            if i not in ids:
                ids.append(i)
    v = get("videos", part="statistics,contentDetails,snippet", id=",".join(ids[:50])) if ids else {"items": []}
    return [(int(i["statistics"].get("viewCount", 0)), dur_s(i["contentDetails"]["duration"]), i["snippet"]["title"], i["snippet"]["channelTitle"]) for i in v["items"]]

def search(query):
    s = get("search", part="snippet", q=query, type="video", videoDuration="short",
            order="viewCount", maxResults=25, relevanceLanguage="en")
    return [i["id"]["videoId"] for i in s.get("items", [])]

if __name__ == "__main__":
    args = sys.argv[1:]
    q = []
    while "--query" in args:
        i = args.index("--query"); q.append(args[i + 1]); del args[i:i + 2]
    out = []
    for p in args:
        q2 = q or queries_from(open(p, encoding="utf-8").read())
        rows = run(q2)
        verdict, info = judge([(v, s) for v, s, *_ in rows])
        out.append(f"## {p}\nQueries: {" | ".join("`"+x+"`" for x in q2)}\n**{verdict}** - {info}\n")
        for v, s, t, c in sorted(rows, reverse=True)[:8]:
            out.append(f"- {v:,} views, {s}s - {t[:60]} ({c})")
        out.append("")
    print("\n".join(out))
