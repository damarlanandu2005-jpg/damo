// Both character rigs must expose the same 44 action names so one scene works for either channel. Run: node characters/stickman/parity_test.mjs
import {readFileSync} from 'node:fs'; import {STICK_RIG} from './rig.js';
const mani = readFileSync(new URL('../mani/rig.js', import.meta.url), 'utf8'), names = Object.keys(STICK_RIG.X);
const MANI = 'idle walk run wave talk namaste point cheer clap jumpshock scared angry cry laugh think shrug facepalm hips folded beg shy dance thumbsup sit sleep bow drink phone scroll read money offer aarti carry umbrella oldwalk throwball back pickup give hold holdboth crouch bendover'.split(' ');
let bad = 0; const t = (n, ok) => { console.log(ok ? 'PASS' : 'FAIL', n); if (!ok) bad++; };
t('stickman has exactly the 44 shared action names', names.length === 44 && MANI.every((n) => names.includes(n)));
t('every one of the 44 names is also an action of the Mani rig source', MANI.every((n) => new RegExp('\\b' + n + '\\b').test(mani)));
t('every action produces a finite pose at t = 0, 0.4, 1.3', names.every((n) => [0, 0.4, 1.3].every((tm) => { const p = STICK_RIG.pose(n, tm); return Number.isFinite(p.hip[1]) && p.hA.every(Number.isFinite) && p.fA.every(Number.isFinite); })));
t('unknown action throws', (() => { try { STICK_RIG.pose('moonwalk', 0); return false; } catch { return true; } })());
process.exit(bad ? 1 : 0);
