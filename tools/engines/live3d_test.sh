#!/usr/bin/env bash
# Focused test: engine C (live 3D) runs headless here; its own furniture check runs, its shots/cameras are extracted into a shot plan and pass the plan validator. No video is rendered.
# needs: npm install in src/live3d (three, playwright), a Chrome (/usr/bin/google-chrome or $CHROME)
set -euo pipefail; cd "$(dirname "$0")/../.."
[ -d src/live3d/node_modules/three ] || PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --silent --prefix src/live3d
python3 src/live3d/record.py src/live3d/out/sets.json >/dev/null
node tools/engines/live3d_plan.mjs /tmp/live3d_test_plan.json --id w26_live >/dev/null
python3 - <<'PY'
import json
p = json.load(open('/tmp/live3d_test_plan.json')); p['format'] = 'long'
assert p['engine'] == 'live3d' and p['authoring'] == 'engine' and len(p['shots']) >= 10, 'plan looks wrong'
assert all(s['end'] > s['start'] for s in p['shots']) and all(len(s['camera']['from']['pos']) == 3 for s in p['shots'])
json.dump(p, open('/tmp/live3d_test_plan.json', 'w'))
print('PASS engine C describes itself: %d shots, %.1f s' % (len(p['shots']), p['shots'][-1]['end']))
PY
node tools/plan/validate_plan.mjs /tmp/live3d_test_plan.json --engine live3d | tail -1
(cd src/live3d && node shoot.mjs --check >/tmp/live3d_check.json) && python3 -c "import json; b=json.load(open('/tmp/live3d_check.json')); print('PASS engine C furniture check ran (%d known collisions in the existing film)' % len(b))"
