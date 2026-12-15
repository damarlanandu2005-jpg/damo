// node tools/orchestrate/run_test.mjs : the orchestrator rules on fake stages in a temp folder
import {mkdtempSync, writeFileSync, rmSync, readFileSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {join} from 'node:path';
import {runPipeline} from './run.mjs'; let bad = 0; const ok = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) bad++; }; const q = () => {};
const root = mkdtempSync(join(tmpdir(), 'orc-'));
try {
  let r = runPipeline({project: 't', stages: [{id: 'a', cmd: 'true'}, {id: 'b', cmd: 'true'}]}, {root, log: q}); ok('all stages pass', r.status === 'passed' && r.stages.length === 2);
  r = runPipeline({project: 't', stages: [{id: 'a', cmd: 'true'}, {id: 'b', cmd: 'false'}, {id: 'c', cmd: 'true'}]}, {root, log: q}); ok('a failing stage stops the run and c never runs', r.status === 'failed' && r.stages.length === 2 && /b failed/.test(r.blocker));
  r = runPipeline({project: 't', stages: [{id: 'flaky', cmd: 'test -f flag.txt', retry: {max: 1, repair: 'touch flag.txt'}}]}, {root, log: q}); ok('retry with repair fixes the stage', r.status === 'passed' && r.stages[0].attempts.length === 3);
  r = runPipeline({project: 't', stages: [{id: 'hopeless', cmd: 'false', retry: {max: 2, repair: 'true'}}]}, {root, log: q}); ok('gives up after the retry limit', r.status === 'failed' && r.stages[0].attempts.filter((x) => x.cmd).length === 3);
  r = runPipeline({project: 't', stages: [{id: 'voice', cmd: 'true', needs: ['voice.mp3'], blocker: 'owner records the voice'}]}, {root, log: q}); ok('missing input is a blocker, not a failure', r.status === 'blocked' && /voice.mp3/.test(r.blocker));
  writeFileSync(join(root, 'voice.mp3'), 'x'); r = runPipeline({project: 't', stages: [{id: 'a', cmd: 'true'}, {id: 'voice', cmd: 'true', needs: ['voice.mp3']}]}, {root, log: q, from: 'voice'}); ok('--from continues at a stage once the input exists', r.status === 'passed' && r.stages.length === 1);
  ok('evidence file written', JSON.parse(readFileSync(join(root, 'runs/t', r.run_id, 'run.json'), 'utf8')).status === 'passed');
  r = runPipeline({project: 't', stages: [{id: 'p', cmd: 'echo {project}-{run_dir} | grep -q "^t-runs/t/"'}]}, {root, log: q}); ok('{project} and {run_dir} are filled in', r.status === 'passed');
  { let msg = ''; try { runPipeline({project: 't', stages: [{id: 'plan', cmd: 'node validate_plan.mjs x.json --lenient'}]}, {root, log: q}); } catch (e) { msg = e.message; } ok('a pipeline that uses --lenient is refused', msg.includes('--lenient')); }
  { const r2 = runPipeline({project: 't', draft: true, stages: [{id: 'plan', cmd: 'true # --lenient'}]}, {root, log: q}); ok('a draft pipeline may use --lenient', r2.status === 'passed'); }
} finally { rmSync(root, {recursive: true, force: true}); }
console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
