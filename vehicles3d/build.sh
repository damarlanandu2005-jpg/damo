(echo 'const MOT = (() => {'; grep -v '^import' motion.js | sed 's/^export const /const /; s/^export function /function /'; echo 'return {walk, run, idle, sit, talk, wave, eat, drink, carry, BODY}; })();') > motion_inline.js
cat world_head.js v2_a.js motion_inline.js v2_hero.js v2_b.js v2_c.js v2_d.js v2_e.js v2_f.js v2_h1.js v2_h2.js v2_h3.js v2_h4.js v2_h5.js v2_h6.js v2_h7.js v2_pool.js v2_tea_old.js v2_tea.js v2_tiffin.js v2_h8.js v2_h9.js v2_g.js > world.js
cat >> world.js <<'EOT'
SETS.express = makeExpress();

export const hemi = new THREE.HemisphereLight('#bcd0ee', '#5a5850', 1.1); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#fff0d8', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, {left: -26, right: 26, top: 18, bottom: -18, near: 1, far: 120}); scene.add(sun, sun.target);
EOT
