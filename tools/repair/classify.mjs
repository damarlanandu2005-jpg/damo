// Repair workflow: classify a failed stage, keep the exact issue and evidence, and say what to do next.
//   classify(stageId, outputText) -> {class, hint, action}      class = asset | scene | camera | animation | audio | renderer | script | owner_input | unknown
//   recordFailure({project, runId, stage, attempts, output, root}) -> appends an open entry to repairs/<project>.json
//   resolveOpen({project, runId, root}) -> marks open entries resolved by a later passing run
// Entries are small text (issue lines, evidence paths) so they can be committed. Stops at the retry limit: the entry stays "open" and the run reports it.
import {readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const RULES = [   // first match wins; matched on the stage id and on the failing output text
  {when: (s, t) => /needs |blocked/.test(t) && /voice|mp3/.test(s + t), cls: 'owner_input', hint: "the owner's recording is missing", action: 'ask the owner for the voice mp3; never fake a production voice'},
  {when: (s, t) => /Telugu|script gate|FAIL.*(hook|words|length)/i.test(t) && s === 'story', cls: 'script', hint: 'script gate or story file problem', action: 'fix the line named in the output in the story file, recompile'},
  {when: (s, t) => /asset .* (is not|has no).*(record|approved|retrievable)|no complete|STALE|not approved|drift/i.test(t), cls: 'asset', hint: 'an asset has no complete fresh 3-round record or approval', action: 'run review_bundle prepare/ingest for the named asset; if the asset itself is wrong make a NEW version (library new-version), never edit an approved one'},
  {when: (s, t) => /camera (below|moves|needs)|camera moves|too fast|too close|does not move/i.test(t), cls: 'camera', hint: 'camera path rejected by the plan validator', action: 'change shot.camera in the plan; camera records for the plan become stale and must be re-run'},
  {when: (s, t) => /skate|feet|outside the shot|action .* not|come within|overlap|talk.*dialogue|not in plan\.assets/i.test(t), cls: 'animation', hint: 'actor movement or action rejected', action: 'fix actor move/actions in the plan (speed vs measured gait, dialogue-only talk)'},
  {when: (s, t) => /belongs to no scene|duplicate shot|starts at|total|schema|unknown key|safe frame|transition|fade/i.test(t) && /plan/.test(s), cls: 'scene', hint: 'scene or shot structure rejected', action: 'fix scenes/shots/transitions in the plan'},
  {when: (s) => ['align', 'mix', 'qc', 'voice'].includes(s), cls: 'audio', hint: 'audio, alignment, loudness or A/V sync failed', action: 'check the recording against the script (line count/word count), then the mix settings; qc output names the exact measure'},
  {when: (s) => ['render', 'preview', 'glue'].includes(s), cls: 'renderer', hint: 'preview/render stage failed', action: 'look at film3d/test frames or the GitHub job log; failed render parts are retried once automatically'},
];
export function classify(stageId, text = '') { for (const r of RULES) if (r.when(stageId, text)) return {class: r.cls, hint: r.hint, action: r.action}; return {class: 'unknown', hint: 'no rule matched', action: 'read the output below and decide; add a rule to tools/repair/classify.mjs if it recurs'}; }
const file = (project, root) => join(root, 'repairs', project + '.json');
const load = (project, root) => (existsSync(file(project, root)) ? JSON.parse(readFileSync(file(project, root), 'utf8')) : {project, entries: []});
export function recordFailure({project, runId, stage, attempts, output, evidence = [], root = ROOT}) {
  const c = classify(stage, output), d = load(project, root), lines = output.split('\n').filter((l) => /ERROR|FAIL|error|Error|blocked|needs/.test(l)).slice(0, 12), assetIds = [...new Set([...output.matchAll(/\b([a-z]+_[a-z]+(?:_[a-z]+)?)\b(?=[^\n]*(?:record|approv|retrievable))/g)].map((m) => m[1]))];
  const e = {id: `${runId}:${stage}`, run: runId, stage, class: c.class, issue: lines.length ? lines : output.split('\n').slice(-6), hint: c.hint, next_action: c.action, attempts, evidence: [`runs/${project}/${runId}/run.json`, ...evidence], new_asset_version_needed: c.class === 'asset' ? assetIds : [], status: 'open', opened: new Date().toISOString()};
  d.entries = d.entries.filter((x) => x.id !== e.id).concat(e); mkdirSync(join(root, 'repairs'), {recursive: true}); writeFileSync(file(project, root), JSON.stringify(d, null, 1) + '\n'); return e;
}
export function resolveOpen({project, runId, root = ROOT}) { const d = load(project, root); let n = 0; for (const e of d.entries) if (e.status === 'open' && e.run !== runId) { e.status = 'resolved'; e.resolved_by_run = runId; e.resolved = new Date().toISOString(); n++; } if (n) writeFileSync(file(project, root), JSON.stringify(d, null, 1) + '\n'); return n; }
export const openEntries = (project, root = ROOT) => load(project, root).entries.filter((e) => e.status === 'open');
