// Engine adapters: how the central orchestrator drives each EXISTING engine. No engine is replaced or rewritten; an adapter only knows the engine's documented command line and the files it needs.
//   engine film3d   = shared film page film3d/ + library + the 20-part GitHub render (tools/orchestrate/gh_render.mjs)   [exercised end to end in the stone_road proof]
//   engine python2d = src/engine.py story modules (Engine A, 2D)                                                          [adapter generates the commands; NOT run in this phase]
//   engine live3d   = src/live3d/shoot.mjs + .github/workflows/w26-render.yml (Engine C)                                  [adapter generates the commands; NOT run in this phase]
// Each adapter: { status, check(prod) -> [problems], stages(prod) -> [{id, cmd, retry?, needs?, blocker}] }. Audio, QC and record stages are shared by every engine (see audioStages).
import {existsSync, readFileSync} from 'node:fs'; import {join, resolve, dirname} from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const have = (f, root = ROOT) => existsSync(join(root, f));

const sh = (t) => "'" + String(t).replace(/'/g, "'\\''") + "'", LANG3 = {te: 'tel', en: 'eng', hi: 'hin'};
// brand (logo, title pill, watermark, end card from channels/<channel>/channel.json; owner-input elements are skipped, never invented) -> shared mixer (voice + plan sound cues + music + ducking + -14 LUFS, optional 2nd language track)
export function mixCmd(p, voice) {
  const pic = p.channel ? '{run_dir}/render/branded.mp4' : '{run_dir}/render/silent.mp4', lang = p.lang ?? 'en';
  const brand = p.channel ? `node tools/brand/brand.mjs apply ${p.channel} {run_dir}/render/silent.mp4 ${pic} --lang ${lang}${p.title_heading ? ' --title ' + sh(p.title_heading) : ''} && ` : '';
  const alt = p.alt_voice ? ` --alt-voice ${p.alt_voice} --alt-lang ${p.alt_lang ?? LANG3[lang === 'te' ? 'en' : 'te']}` : '';
  return `${brand}python3 tools/audio/mix_plan.py --video ${pic} --voice ${voice} --lang ${LANG3[lang] ?? lang}${alt}${p.plan ? ' --plan ' + p.plan : ''} --captions {run_dir}/captions.ass --out {run_dir}/final.mp4 --report {run_dir}/mix_report.json${p.no_music ? ' --no-music' : ''}`;
}
export function audioStages(p) {   // voice -> words -> captions -> mix -> qc -> record (owner's recording is an expected input; a missing file is a BLOCKER, never faked)
  const d = `films/${p.id}`, te = p.lang === 'te', script = p.script_for_alignment ?? (te ? `${d}/script_te.txt` : `${d}/script_en.txt`), voice = p.voice ?? `${d}/voice.mp3`;
  return [
    {id: 'voice', cmd: `test -f ${voice}`, needs: [voice], blocker: "the owner records the voice (ElevenLabs) and puts the mp3 here; a synthetic stand-in is only for labelled test content"},
    {id: 'align', cmd: `python3 tools/audio/align_words.py --script ${script} --voice ${voice} --out {run_dir}/words.json && node tools/story/line_times.mjs ${p.story} {run_dir}/words.json --lang ${p.lang ?? 'en'} --plan ${p.plan} --out {run_dir}/line_times.json && python3 tools/captions/captions_ass.py --words {run_dir}/words.json --out {run_dir}/captions.ass${p.captions_end ? ' --end ' + p.captions_end : ''}`, blocker: 'the aligned words do not match the script, or a line is spoken outside its shot: fix the script/voice or retime the plan'},
    {id: 'textfit', cmd: 'python3 tools/quality/text_fit.py {run_dir}/captions.ass', blocker: 'a caption line is too wide for the frame, or the caption font (Noto Sans Telugu for Telugu) is not installed so the fit cannot be measured: fix the font or the line, do not skip'},
    {id: 'mix', cmd: mixCmd(p, voice), blocker: 'branding or the final mix failed (a voice longer than the film, a banned or unknown sound cue, or ffmpeg)'},
    {id: 'qc', cmd: 'python3 tools/qc/qc_gate.py {run_dir}/final.mp4'},
  ];
}
// Kaggle delivery (blueprint 04_storage): only when the production asks for it ("deliver_to_kaggle": true or a "kaggle_upload" approval). bundle = collect + hash + encrypt for the owner's public key; kaggle = push the encrypted
// bundle to a temporary branch and run the GitHub workflow that holds the Kaggle secrets. The kaggle stage is BLOCKED until the owner's approval is recorded in the production file; nothing here reads or needs a secret.
export const deliveryStages = (p) => (p.deliver_to_kaggle || p.kaggle_upload) ? [
  {id: 'bundle', cmd: `node tools/delivery/bundle.mjs make ${p.id} {run_dir}`, blocker: "the owner has not put their RSA public key in delivery/recipient.pem (docs/DELIVERY.md) or the run has no final.mp4"},
  {id: 'kaggle', cmd: `node tools/delivery/upload.mjs ${p.id} {run_dir}`, needs: [], blocker: "the owner has not approved this upload (productions/<id>.json kaggle_upload) or the bundle is incomplete"}] : [];
export const recordStage = (p) => ({id: 'record', cmd: `node tools/orchestrate/record.mjs ${p.id} {run_dir} && node tools/produce/deliver.mjs ${p.id} {run_dir}`});

const film3d = {
  status: 'integrated: used end to end in the stone_road proof (strict gates, 20-part GitHub render, audio, qc, record)',
  check: (p) => [!p.plan && 'film3d needs "plan"', p.plan && !have(p.plan) && `plan file ${p.plan} is missing`, !p.render_project && 'film3d needs "render_project" (projects/<name>.json)', p.render_project && !have(`projects/${p.render_project}.json`) && `projects/${p.render_project}.json is missing`].filter(Boolean),
  stages(p) {
    const glueArgs = (p.plan_assets ?? []).map((a) => `${a.id}@${a.version}`).join(' '), glue = `films/${p.id}/library_glue.js`;
    return [
      {id: 'story', cmd: `node tools/story/compile_story.mjs ${p.story}${p.script_gate === false ? '' : ' --gate'}`, blocker: 'fix the story file or the script gate FAIL lines'},
      {id: 'plan', cmd: `node tools/plan/placement_fix.mjs ${p.plan} --apply --log {run_dir}/placement_fix.json && node tools/plan/validate_plan.mjs ${p.plan} && node tools/quality/geometry_gate.mjs ${p.plan}`, blocker: 'fix the shot plan or finish the 3-round checks of its assets/scene/shots/camera'},
      {id: 'assets', cmd: (p.plan_assets ?? []).map((a) => `node tools/checks/tracker.mjs gate asset ${a.id} && node tools/quality/auto_approve.mjs ${a.id} ${a.version}`).join(' && ') || 'true', blocker: 'an asset has no complete fresh 3-round record or approval: node tools/checks/review_bundle.mjs prepare <id>'},
      {id: 'glue', cmd: `node tools/library/project_glue.mjs --check ${glue} ${glueArgs}`, retry: {max: 1, repair: `node tools/library/project_glue.mjs ${glue} ${glueArgs}`}, blocker: 'an asset is not approved for production'},
      {id: 'preview', cmd: `rm -rf film3d/test && CHROME=\${CHROME:-/usr/bin/google-chrome} node tools/render3d/render.mjs ${p.render_project} frames ${p.preview_times ?? '1,4,7,10,13,16,19,22'} 1 && node tools/quality/frame_gate.mjs ${p.plan} film3d/test --json > film3d/test/frame_gate.json; rc=$?; node tools/quality/geometry_gate.mjs --classify film3d/test/frame_gate.json; test $rc -eq 0`, blocker: 'look at film3d/test/*.jpg and fix the plan or the asset'},
      {id: 'render', cmd: `node tools/orchestrate/gh_render.mjs ${p.render_project} ${p.branch ?? 'pipeline'} {run_dir}/render`, blocker: 'GitHub render failed or the film check flagged a defect (failed parts are retried once; the flicker check runs on full renders)'},
      ...audioStages(p), recordStage(p), ...deliveryStages(p)];
  },
};
const python2d = {
  status: 'executed: the generic plan-driven story module src/story_plan.py ran inside engine A (single still, unit test tools/engines/engine2d_test.sh); no video rendered in this phase',
  check: (p) => [!p.plan && 'python2d needs "plan" (schema 2, engine python2d)', p.plan && !have(p.plan) && `plan file ${p.plan} is missing`, !p.cast_2d && 'python2d needs "cast_2d" (plan actor name -> engine A character spec)', !have('src/story_plan.py') && 'src/story_plan.py is missing'].filter(Boolean),
  stages(p) {
    const AS = audioStages(p), [vo, al, mx, qc] = ['voice', 'align', 'mix', 'qc'].map((i) => AS.find((x) => x.id === i)), tf = AS.find((x) => x.id === 'textfit'), env = `PLAN_FILE=${p.plan} PRODUCTION_FILE=productions/${p.id}.json`, wd = '{run_dir}/a', times = p.preview_times ?? '1,3,6', voice = p.voice ?? `films/${p.id}/voice.mp3`;
    return [
      {id: 'story', cmd: `node tools/story/compile_story.mjs ${p.story}${p.script_gate === false ? '' : ' --gate'}`, blocker: 'fix the story file or the script gate FAIL lines'},
      {id: 'plan', cmd: `node tools/plan/validate_plan.mjs ${p.plan} --engine python2d --production productions/${p.id}.json`, blocker: 'the plan asks for something engine A cannot do (action, place, character) or is invalid'},
      vo, al,
      {id: 'timeline', cmd: `node tools/engines/timeline_2d.mjs ${p.story} {run_dir}/words.json ${wd} --lang ${p.lang ?? 'en'} && python3 tools/audio/envelope.py ${voice} ${wd}/env30.json`, blocker: 'the aligned words do not match the story'},
      {id: 'preview', cmd: `cd src && for t in $(echo ${times} | tr ',' ' '); do ${env} python3 engine.py ${p.story_module ?? 'story_plan'} ../${wd} --still $t ../${wd}/still_$t.png || exit 1; done && cd .. && python3 tools/quality/still_gate.py ${wd} --min-count 1`, blocker: 'engine A failed on a still: read the traceback'},
      {id: 'render', cmd: `mkdir -p {run_dir}/render && cd src && ${env} python3 engine.py ${p.story_module ?? 'story_plan'} ../${wd} ../{run_dir}/render/silent.mp4`, retry: {max: 1}, blocker: 'engine A render failed (engine A renders on this machine: 2 cores, slow; the 20-part GitHub split is not available for it)'},
      tf, mx, qc, recordStage(p), ...deliveryStages(p)];
  },
};
const live3d = {
  status: 'executed (partly): shoot.mjs --check, --describe and the plan extraction ran inside engine C here; inputs generator unit-tested; the 20-part w26-live render is dispatched by gh_workflow.mjs but was NOT run (no full renders this phase). A NEW live-3D story still needs its scenes written in src/live3d/film.js by hand (engine-owned).',
  check: (p) => [!have('src/live3d/shoot.mjs') && 'src/live3d/shoot.mjs is missing', !have('.github/workflows/w26-live.yml') && 'the 20-part workflow w26-live.yml is missing'].filter(Boolean),
  stages(p) {
    const AS = audioStages(p), [vo, al, mx, qc] = ['voice', 'align', 'mix', 'qc'].map((i) => AS.find((x) => x.id === i)), tf = AS.find((x) => x.id === 'textfit'), inp = 'src/live3d', voice = p.voice ?? `films/${p.id}/voice.mp3`;
    return [
      {id: 'story', cmd: `node tools/story/compile_story.mjs ${p.story}${p.script_gate === false ? '' : ' --gate'}`, blocker: 'fix the story file or the script gate FAIL lines'},
      vo, al,
      {id: 'inputs', cmd: `python3 tools/audio/envelope.py ${voice} {run_dir}/env30.json && node tools/engines/live3d_inputs.mjs ${p.story} {run_dir}/words.json {run_dir}/env30.json ${inp} --lang ${p.lang ?? 'te'}`, blocker: 'the aligned words do not match the story'},
      {id: 'sets', cmd: `python3 ${inp}/record.py ${inp}/out/sets.json`},
      {id: 'check3d', cmd: `cd ${inp} && node shoot.mjs --check | node -e "const b=JSON.parse(require('fs').readFileSync(0,'utf8'));if(b.length){console.log('furniture collisions:',JSON.stringify(b.slice(0,5)));process.exit(1)}console.log('no one stands inside furniture')"`, blocker: 'someone stands inside a piece of furniture (listed: time, room, who, position): fix the scene in film.js'},
      {id: 'plan', cmd: `node tools/engines/live3d_plan.mjs {run_dir}/plan.json --id ${p.id} && node tools/plan/validate_plan.mjs {run_dir}/plan.json --engine live3d`, blocker: "the film's own shots/cameras break a plan rule (shot length, camera, safe frame)"},
      {id: 'preview', cmd: `cd ${inp} && node shoot.mjs --still ${p.preview_times ?? '2,6,10'} ../../{run_dir}/stills && cd ../.. && python3 tools/quality/still_gate.py {run_dir}/stills`, blocker: 'look at the stills'},
      {id: 'render', cmd: `node tools/orchestrate/gh_workflow.mjs w26-live ${p.branch ?? 'pipeline'} {run_dir}/render --branch w26-live-output --file w26_live.mp4`, retry: {max: 1}, blocker: 'the 20-part w26-live workflow failed (failed jobs are retried once inside the tool)'},
      tf, mx, qc, recordStage(p), ...deliveryStages(p)];
  },
};
const video3d = {
  status: 'integrated for the shared render path: per-video Three.js folders render through the same 20-part render-project workflow (gh_render.mjs, regression-proven earlier on weaver3d); their shots and cameras live in each video\'s own main.js. Not re-run this phase.',
  check: (p) => [!p.render_project && 'video3d needs "render_project" (projects/<name>.json of the per-video folder)', p.render_project && !have(`projects/${p.render_project}.json`) && `projects/${p.render_project}.json is missing`].filter(Boolean),
  stages(p) {
    return [
      {id: 'story', cmd: `node tools/story/compile_story.mjs ${p.story}${p.script_gate === false ? '' : ' --gate'}`, blocker: 'fix the story file or the script gate FAIL lines'},
      ...(p.plan ? [{id: 'plan', cmd: `node tools/plan/validate_plan.mjs ${p.plan} --engine video3d`, blocker: "the recorded plan of the video's shots breaks a rule"}] : []),
      {id: 'assets', cmd: `node tools/assets3d/approvals.mjs check ${p.render_project} --strict`, blocker: 'new or changed assets: the owner looks at them (three-view sheet, in the scene, moving), then node tools/assets3d/approvals.mjs approve <project> <file> --by <owner> --note <text>; approved unchanged assets are never shown again'},
      {id: 'render', cmd: `node tools/orchestrate/gh_render.mjs ${p.render_project} ${p.branch ?? 'pipeline'} {run_dir}/render`, blocker: 'GitHub render failed or the film check flagged a defect'},
      ...audioStages(p), recordStage(p), ...deliveryStages(p)];
  },
};
export const ENGINES = {film3d, python2d, live3d, video3d};
