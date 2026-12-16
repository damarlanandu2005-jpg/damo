#!/usr/bin/env node
// Delivery bundle for the private Kaggle dataset (blueprint 04_storage.md: finished videos and voice recordings go to private Kaggle, never to git).
//   node tools/delivery/bundle.mjs make <id> <run_dir> [--recipient delivery/recipient.pem] [--out <dir>]   collect, hash, encrypt (does NOT upload, does NOT push)
//   node tools/delivery/bundle.mjs open <bundle_dir> <private_key.pem> <out_dir>                            decrypt and verify every sha256 (runs inside the GitHub workflow)
//   node tools/delivery/bundle.mjs verify <bundle_dir>                                                      check the encrypted bundle is complete (sizes, names), no key needed
// Files: final.mp4, one m4a per language, mix_report.json, run.json, deliveries/<id>.json, and films/<id>/voice*.mp3 when present. The manifest lists name, bytes and sha256 of every PLAIN file.
// Without delivery/recipient.pem (an owner input: the owner makes the key pair and keeps the private key as the GitHub secret DELIVERY_PRIVATE_KEY) the bundle is refused.
import {readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, copyFileSync, mkdtempSync, rmSync} from 'node:fs'; import {createHash} from 'node:crypto'; import {join, resolve, dirname, basename} from 'node:path'; import {fileURLToPath} from 'node:url'; import {tmpdir} from 'node:os';
import {newKey, wrapKey, unwrapKey, encryptFile, decryptFile} from './crypto.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
export function collect(id, runDir, root = ROOT) {
  const rd = join(root, runDir), F = [['final.mp4', join(rd, 'final.mp4')]];
  for (const f of existsSync(rd) ? readdirSync(rd) : []) if (/^final\.mp4\..+\.m4a$/.test(f)) F.push([f, join(rd, f)]);
  F.push(['mix_report.json', join(rd, 'mix_report.json')], ['run.json', join(rd, 'run.json')], ['delivery.json', join(root, 'deliveries', id + '.json')]);
  const fd = join(root, 'films', id); for (const f of existsSync(fd) ? readdirSync(fd) : []) if (/^voice.*\.(mp3|wav|m4a)$/.test(f)) F.push([f, join(fd, f)]);
  if (!existsSync(F[0][1])) throw new Error(`no final.mp4 in ${runDir}`); return F.filter(([, p]) => existsSync(p));
}
export function make(id, runDir, {recipient = 'delivery/recipient.pem', out, root = ROOT} = {}) {
  const pub = join(root, recipient); if (!existsSync(pub)) throw new Error(`owner input missing: ${recipient} (the owner's RSA public key; see docs/DELIVERY.md for the two commands that make the key pair)`);
  const files = collect(id, runDir, root), outDir = out ? resolve(root, out) : join(root, runDir, 'kaggle_bundle'); mkdirSync(outDir, {recursive: true});
  const key = newKey(), manifest = {schema: 1, id, run: basename(runDir), created: new Date().toISOString(), cipher: 'aes-256-cbc pbkdf2 100000; key wrapped RSA-OAEP-SHA256', files: []};
  for (const [name, p] of files) { encryptFile(key, p, join(outDir, name + '.enc')); manifest.files.push({name, bytes: statSync(p).size, sha256: sha(p), enc_bytes: statSync(join(outDir, name + '.enc')).size}); }
  wrapKey(key, pub, join(outDir, 'key.enc')); writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n'); return {outDir, manifest};
}
export function verify(dir) { const m = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')), E = []; if (!existsSync(join(dir, 'key.enc'))) E.push('key.enc missing'); for (const f of m.files) { const p = join(dir, f.name + '.enc'); if (!existsSync(p)) E.push(`${f.name}.enc missing`); else if (statSync(p).size !== f.enc_bytes) E.push(`${f.name}.enc has the wrong size`); } if (!m.files.some((f) => f.name === 'final.mp4')) E.push('manifest has no final.mp4'); return E; }
export function open(dir, priv, out) {
  const m = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')), key = unwrapKey(join(dir, 'key.enc'), priv); mkdirSync(out, {recursive: true});
  for (const f of m.files) { decryptFile(key, join(dir, f.name + '.enc'), join(out, f.name)); if (sha(join(out, f.name)) !== f.sha256) throw new Error(`${f.name}: sha256 differs after decryption`); }
  return m;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, a, b, c] = process.argv.slice(2), arg = (f) => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : undefined; };
  try {
    if (cmd === 'make') { const r = make(a, b, {recipient: arg('--recipient'), out: arg('--out')}); console.log(`bundle ready: ${r.outDir} (${r.manifest.files.length} files, encrypted; nothing uploaded)`); }
    else if (cmd === 'open') { const m = open(a, b, c); console.log(`opened ${m.files.length} files, all sha256 match`); }
    else if (cmd === 'verify') { const E = verify(a); E.forEach((e) => console.log('ERROR ' + e)); console.log(E.length ? 'bundle incomplete' : 'bundle complete'); process.exit(E.length ? 1 : 0); }
    else { console.error('usage: bundle.mjs make <id> <run_dir> | open <dir> <key.pem> <out> | verify <dir>'); process.exit(2); }
  } catch (e) { console.error('ERROR ' + e.message); process.exit(1); }
}
