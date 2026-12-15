// Build the browser glue that makes assets available as window.LIB.get(id, version). Retrieval rules are enforced here (frozen + manifest + source drift),
// except that the validator may load a DRAFT version (allowDraft) because it has to validate before freezing.
import {writeFileSync, mkdirSync} from 'node:fs';
import {join, relative, dirname} from 'node:path';
import {build} from 'esbuild';
import {ROOT, find, isFrozen, retrieve, readJson, sourceDrift} from './lib.mjs';
export const WORK = join(ROOT, 'tools/library/.work');
export async function makeGlue(specs, {allowDraft = false, previewUnapproved = false, entry, outfile, extra = {}} = {}) {
  mkdirSync(WORK, {recursive: true});
  const items = specs.map(({id, version}) => {
    const e = find(id, version);
    if (isFrozen(e.dir)) { const r = retrieve(id, {version: e.version, previewUnapproved}); return {id, version: e.version, card: r.card, adapter: r.adapter, frozen: true}; }
    if (!allowDraft) throw new Error(`${id} v${e.version} is a draft; retrieval needs a frozen version`);
    const card = readJson(join(e.dir, 'card.json')), drift = sourceDrift(card); if (drift.length) throw new Error(`${id}: source drift ${drift.join('; ')}`);
    return {id, version: e.version, card, adapter: join(e.dir, card.adapter), frozen: false};
  });
  const imp = items.map((x, i) => `import * as a${i} from ${JSON.stringify(relative(WORK, x.adapter))};`).join('\n');
  const reg = items.map((x, i) => `${JSON.stringify(x.id + '@' + x.version)}: {card: ${JSON.stringify(x.card)}, create: a${i}.create, frozen: ${x.frozen}}`).join(',\n  ');
  writeFileSync(join(WORK, 'glue.js'), `${imp}\nconst REG = {\n  ${reg}\n};\nwindow.LIB = {get(id, version) { const e = REG[id + '@' + version]; if (!e) throw new Error('not retrieved: ' + id + '@' + version); return e; }, ids: Object.keys(REG)};\n`);
  await build({entryPoints: [entry], bundle: true, format: 'iife', outfile, loader: {'.woff2': 'dataurl'}, alias: {three: join(ROOT, 'tools/library/node_modules/three'), '@fontsource': join(ROOT, 'tools/library/node_modules/@fontsource')}, logLevel: 'error', define: extra});
  return items;
}
