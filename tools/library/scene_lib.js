// Test scene, LIBRARY side: every asset comes from window.LIB (retrieved, frozen, manifest and source-drift checked). No asset source file is imported here.
import './.work/glue.js';
import {makeScene} from './scene_common.js';
import {fontReady} from '../../assets3d/fonts.js';
const get = (name) => window.LIB.get({tea: 'tea_stall', bird: 'weaver_bird', mani: 'mani_person'}[name], 1).create();
let S; fontReady.then(() => { S = makeScene(get); window.S = S; window.ready = true; });
window.actionNames = () => ({bird: window.LIB.get('weaver_bird', 1).create().actions, mani: window.LIB.get('mani_person', 1).create().actions});
