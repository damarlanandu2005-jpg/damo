"""Top-viewed Shorts research (stdlib only). Needs YOUTUBE_API_KEY (GitHub Actions secret).
Usage: python3 yt_top.py content/research/queries.txt > content/research/top_shorts.md
queries.txt: one query per line; optional 'query | lang | region' (lang e.g. te, region e.g. IN).
Cost: 100 quota units per query. Output: metadata only (title, channel, views, likes, length, link)."""
import json, os, sys, urllib.parse, urllib.request, datetime, re
API = "https://www.googleapis.com/youtube/v3/"
def get(path, **p):
    p["key"] = os.environ["YOUTUBE_API_KEY"]
    with urllib.request.urlopen(API + path + "?" + urllib.parse.urlencode(p), timeout=30) as r:
        return json.load(r)
def dur_s(iso):
    m = re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    h, mi, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0)
    return h * 3600 + mi * 60 + s
after = (datetime.datetime.utcnow() - datetime.timedelta(days=365)).strftime("%Y-%m-%dT00:00:00Z")
print("# Top-viewed Shorts research (last 12 months)\n")
for line in open(sys.argv[1], encoding="utf-8"):
    line = line.strip()
    if not line or line.startswith("#"): continue
    q, lang, reg = (line.split("|") + ["", ""])[:3]
    q, lang, reg = q.strip(), lang.strip(), reg.strip()
    args = dict(part="snippet", q=q + " #shorts", type="video", videoDuration="short", order="viewCount", maxResults=25, publishedAfter=after)
    if lang: args["relevanceLanguage"] = lang
    if reg: args["regionCode"] = reg
    try:
        ids = [i["id"]["videoId"] for i in get("search", **args).get("items", [])]
        vids = get("videos", part="snippet,statistics,contentDetails", id=",".join(ids)).get("items", []) if ids else []
    except Exception as e:
        print(f"## {q}\nERROR {e}\n"); continue
    rows = []
    for v in vids:
        d = dur_s(v["contentDetails"]["duration"])
        if d > 62: continue
        s = v["statistics"]
        rows.append((int(s.get("viewCount", 0)), int(s.get("likeCount", 0)), d, v["snippet"]["title"], v["snippet"]["channelTitle"], v["id"], v["snippet"]["publishedAt"][:10]))
    rows.sort(reverse=True)
    print(f"## {q} ({lang or 'any'}/{reg or 'any'})\n\n| views | likes | sec | title | channel | date | link |\n|---|---|---|---|---|---|---|")
    for vw, lk, d, t, ch, i, dt in rows[:12]:
        print(f"| {vw:,} | {lk:,} | {d} | {t.replace('|','/')[:80]} | {ch[:30]} | {dt} | https://youtu.be/{i} |")
    print()
