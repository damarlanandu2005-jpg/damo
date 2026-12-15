import json
try:
    r = json.load(open('out/result.json'))
    print(json.dumps({k: r.get(k) for k in ('env', 'probe', 'steps')}, indent=1))
    print(json.dumps({k: {x: y for x, y in v.items() if x != 'tail'} for k, v in r['runs'].items()}, indent=1))
except Exception as e:
    print('no result.json', e)
