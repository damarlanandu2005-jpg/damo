// Engine adapters: how the central orchestrator drives each EXISTING engine. No engine is replaced or rewritten; an adapter only knows the engine's documented command line and the files it needs.
//   engine film3d   = shared film page film3d/ + library + the 20-part GitHub render (tools/orchestrate/gh_render.mjs)   [exercised end to end in the stone_road proof]
//   engine python2d = src/engine.py story modules (Engine A, 2D)                                                          [adapter generates the commands; NOT run in this phase]
//   engine live3d   = src/live3d/shoot.mjs + .github/workflows/w26-render.yml (Engine C)                                  [adapter generates the commands; NOT run in this phase]
// Each adapter: { status, check(prod) -> [problems], stages(prod) -> [{id, cmd, retry?, needs?, blocker}] }. Audio, QC and record stages are shared by every engine (see audioStages).
import {existsSync, readFileSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const have = (f, root = ROOT) => existsSync(join(root, f));

export function audioStages(p) {   // voice -> words -> captions -> mix -> qc -> record (owner's recording is an expected input; a missing file is a BLOCKER, never faked)
  const d = `films/${p.id}`, te = p.lang === 'te', script = p.script_for_alignment ?? (te ? `${d}/script_te.txt` : `${d}/script_en.txt`), voice = p.voice ?? `${d}/voice.mp3`;
  return [
    {id: 'voice', cmd: `test -f ${voice}`, needs: [voice], blocker: "the owner records the voice (ElevenLabs) and puts the mp3 here; a synthetic stand-in is only for labelled test content"},
    {id: 'align', cmd: `python3 tools/audio/align_words.py --script ${script} --voice ${voice} --out {run_dir}/words.json && node tools/story/line_times.mjs ${p.story} {run_dir}/words.json --lang ${p.lang ?? 'en'} --plan ${p.plan} --out {run_dir}/line_times.json && python3 tools/captions/captions_ass.py --words {run_dir}/words.json --out {run_dir}/captions.ass${p.captions_end ? ' --end ' + p.captions_end : ''}`, blocker: 'the aligned words do not match the script, or a line is spoken outside its shot: fix the script/voice or retime the plan'},
    {id: 'mix', cmd: `python3 tools/audio/final_mix.py {run_dir}/render/silent.mp4 ${voice} {run_dir}/final.mp4 --captions {run_dir}/captions.ass`},
    {id: 'qc', cmd: 'python3 tools/qc/qc_gate.py {run_dir}/final.mp4'},
  ];
}
export const recordStage = (p) => ({id: 'record', cmd: `node tools/orchestrate/record.mjs ${p.id} {run_dir} && node tools/produce/deliver.mjs ${p.id} {run_dir}`});

const film3d = {
  status: 'integrated: used end to end in the stone_road proof (strict gates, 20-part GitHub render, audio, qc, record)',
  check: (p) => [!p.plan && 'film3d needs "plan"', p.plan && !have(p.plan) && `plan file ${p.plan} is missing`, !p.render_project && 'film3d needs "render_project" (projects/<name>.json)', p.render_project && !have(`projects/${p.render_project}.json`) && `projects/${p.render_project}.json is missing`].filter(Boolean),
  stages(p) {
    const glueArgs = (p.plan_assets ?? []).map((a) => `${a.id}@${a.version}`).join(' '), glue = `films/${p.id}/library_glue.js`;
    return [
      {id: 'story', cmd: `node tools/story/compile_story.mjs ${p.story} --gate`, blocker: 'fix the story file or the script gate FAIL lines'},
      {id: 'plan', cmd: `node tools/plan/validate_plan.mjs ${p.plan}`, blocker: 'fix the shot plan or finish the 3-round checks of its assets/scene/shots/camera'},
      {id: 'assets', cmd: (p.plan_assets ?? []).map((a) => `node tools/checks/tracker.mjs gate asset ${a.id} && node tools/quality/auto_approve.mjs ${a.id} ${a.version}`).join(' && ') || 'true', blocker: 'an asset has no complete fresh 3-round record or approval: node tools/checks/review_bundle.mjs prepare <id>'},
      {id: 'glue', cmd: `node tools/library/project_glue.mjs --check ${glue} ${glueArgs}`, retry: {max: 1, repair: `node tools/library/project_glue.mjs ${glue} ${glueArgs}`}, blocker: 'an asset is not approved for production'},
      {id: 'preview', cmd: `rm -rf film3d/test && CHROME=\${CHROME:-/usr/bin/google-chrome} node tools/render3d/render.mjs ${p.render_project} frames ${p.preview_times ?? '1,4,7,10,13,16,19,22'} 1 && node tools/quality/frame_gate.mjs ${p.plan} film3d/test`, blocker: 'look at film3d/test/*.jpg and fix the plan or the asset'},
      {id: 'render', cmd: `node tools/orchestrate/gh_render.mjs ${p.render_project} ${p.branch ?? 'pipeline'} {run_dir}/render`, blocker: 'GitHub render failed or the film check flagged a defect (failed parts are retried once; the flicker check runs on full renders)'},
      ...audioStages(p), recordStage(p)];
  },
};
const python2d = {
  status: 'adapter only: generates the documented src/ commands; not run in this phase',
  check: (p) => [!p.story_module && 'python2d needs "story_module" (src/story_wNN.py, the engine A story module name)', p.story_module && !have(`src/${p.story_module}.py`) && `src/${p.story_module}.py is missing`].filter(Boolean),
  stages(p) {
    const m = p.story_module, voice = p.voice ?? `films/${p.id}/voice.mp3`, wd = '{run_dir}/a';
    return [
      {id: 'story', cmd: `node tools/story/compile_story.mjs ${p.story} --gate`},
      {id: 'voice', cmd: `test -f ${voice}`, needs: [voice], blocker: 'the owner records the voice in ElevenLabs'},
      {id: 'align', cmd: `mkdir -p ${wd} && cd src && STORY=${m} python3 align_el.py ../${voice} ../${wd}`, blocker: 'align_el.py failed: check the script lines against the recording'},
      ...(p.bilingual ? [{id: 'bilingual', cmd: `cd src && python3 te_split.py ../${wd} && python3 bilingual_fit.py ../${wd}`}] : []),
      {id: 'mix', cmd: `cd src && python3 mix_gen.py ${m} ../${wd}`},
      {id: 'render', cmd: `cd src && python3 engine.py ${m} ../${wd} ../{run_dir}/final.mp4`, retry: {max: 1}, blocker: 'engine A render failed'},
      {id: 'qc', cmd: 'python3 src/qc_gate.py {run_dir}/final.mp4'}, recordStage(p)];
  },
};
const live3d = {
  status: 'adapter only: generates the documented shoot.mjs / workflow commands; not run in this phase',
  check: (p) => [!have('src/live3d/shoot.mjs') && 'src/live3d/shoot.mjs is missing'].filter(Boolean),
  stages(p) {
    return [
      {id: 'story', cmd: `node tools/story/compile_story.mjs ${p.story} --gate`},
      {id: 'check3d', cmd: 'cd src/live3d && node shoot.mjs --check', blocker: 'live 3D self-check failed'},
      {id: 'stills', cmd: `cd src/live3d && node shoot.mjs --still ${p.preview_times ?? '2,6,10'} ../../{run_dir}/stills`, blocker: 'look at the stills'},
      {id: 'render', cmd: 'test -f {run_dir}/render/silent.mp4', needs: ['{run_dir}/render/silent.mp4'], blocker: 'live 3D renders on GitHub: dispatch .github/workflows/w26-render.yml (20 plate jobs + 20 animate jobs + join, output branch w26-output), then put the joined silent video at {run_dir}/render/silent.mp4 and continue with --from render'},
      ...audioStages(p), recordStage(p)];
  },
};
export const ENGINES = {film3d, python2d, live3d};
