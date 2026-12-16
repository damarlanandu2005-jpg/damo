// Environment rules for a shot plan (blueprint: environments, scene richness). Applies to scenes whose `environment` is a library kit that is in plan.assets.
//  compatibility: actors stand inside the room bounds and not inside furniture; the camera stays outside the cut-away walls (in front of the open side); details exist in the kit's catalog.
//  richness (ERROR for film3d plans): >= 3 catalog details switched on in the scene, >= 2 moving things in every shot (moving details + actors that move or act), 1-2 jokes in the scene.
// Exports checkEnvironments(plan, assets) -> {errors, warnings}; assets = map as-name -> {card}. The kit layout comes from the kit card (meta.layout).
export const inBox = (p, b, m = 0) => p[0] >= b.x[0] + m && p[0] <= b.x[1] - m && p[2] >= b.z[0] + m && p[2] <= b.z[1] - m;
export const inSolid = (p, s, m = 0.12) => p[0] > s.x[0] - m && p[0] < s.x[1] + m && p[2] > s.z[0] - m && p[2] < s.z[1] + m;
export function checkEnvironments(plan, assets) {
  const E = [], W = [], byId = {}; for (const a of plan.assets) byId[a.id] = assets[a.as];
  const strict = plan.authoring !== 'engine' && (plan.engine ?? 'film3d') === 'film3d';
  for (const sc of plan.scenes ?? []) {
    if (!sc.environment) continue; const kit = byId[sc.environment];
    if (!kit) continue;   // "environment not in plan.assets" is reported by the engine compat check
    const L = kit.card.meta?.layout; if (!L) continue;
    const cat = new Map(L.details.map((d) => [d.id, d]));
    const on = sc.details ?? []; for (const d of on) if (!cat.has(d)) E.push(`scene ${sc.id}: detail "${d}" is not in ${sc.environment} (has: ${[...cat.keys()].join(', ')})`);
    const known = on.filter((d) => cat.has(d)), movingOn = known.filter((d) => cat.get(d).moving).length, jokes = sc.jokes ?? [];
    if (known.length < 3) (strict ? E : W).push(`scene ${sc.id}: only ${known.length} environment details on (need 3 of ${[...cat.keys()].join(', ')}); the room would look empty`);
    if (jokes.length < 1) (strict ? E : W).push(`scene ${sc.id}: no background joke (scenes[].jokes needs 1-2)`); else if (jokes.length > 2) W.push(`scene ${sc.id}: ${jokes.length} jokes; 1-2 is the rule, more clutters the shot`);
    for (const id of sc.shots ?? []) {
      const sh = plan.shots.find((s) => s.id === id); if (!sh) continue; let moving = movingOn;
      for (const ac of sh.actors ?? []) {
        const asset = plan.assets.find((a) => a.as === ac.as), card = assets[ac.as]?.card; const person = card?.meta?.kind === 'character';
        if ((ac.move) || (ac.actions ?? []).some((x) => !['rest', 'idle', 'stand'].includes(x.name))) moving++;
        if (!person || asset?.id === sc.environment) continue;
        for (const [label, p] of [['pos', ac.pos], ...(ac.move ? [['move.to', ac.move.to]] : [])]) {
          if (!inBox(p, L.bounds, 0.25)) E.push(`shot ${id}: actor ${ac.as} ${label} [${p.map((v) => +v.toFixed(2))}] is outside the ${sc.environment} floor (x ${L.bounds.x}, z ${L.bounds.z})`);
          else for (const s of L.solids) if (inSolid(p, s)) { E.push(`shot ${id}: actor ${ac.as} ${label} is inside furniture ${s.id} (x ${s.x}, z ${s.z})`); break; }
        }
      }
      if (moving < 2) (strict ? E : W).push(`shot ${id}: only ${moving} moving thing(s); every shot needs 2 (moving details or acting/walking actors)`);
      const c = sh.camera; for (const [lab, cp] of [['from', c?.from?.pos], ['to', c?.to?.pos]]) if (cp && inBox([cp[0], 0, cp[2]], L.bounds, -0.05) && cp[2] < L.camera_front_z && cp[1] < 2.7) E.push(`shot ${id}: camera ${lab}.pos [${cp}] is inside the room walls; keep the camera in front (z >= ${L.camera_front_z}) or above`);
    }
  }
  return {errors: E, warnings: W};
}
