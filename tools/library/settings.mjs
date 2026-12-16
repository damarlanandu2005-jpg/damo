// Asset settings (blueprint 03_library: "settings such as fridge({age, colour, dents})"). One asset file, many looks: a card declares what may be set, the plan sets it per use.
// card.settings = { name: {type: 'enum', values: [..], default} | {type: 'number', min, max, default} | {type: 'bool', default} }
// The schema lives in card.json, which is inside the frozen manifest: changing what may be set changes the hash and the approval stops counting (the 3 rounds run again).
// A plan asks:  assets: [{as, id, version, settings: {age: 0.5, colour: 'cream'}}]. Unknown names, wrong types, out-of-range or non-listed values are errors; an asset with no settings accepts none.
export const TYPES = ['enum', 'number', 'bool'];
export function checkSchema(schema) {   // problems in the card's own declaration
  const P = []; if (schema == null) return P; if (typeof schema !== 'object' || Array.isArray(schema)) return ['settings must be an object of name -> definition'];
  for (const [k, d] of Object.entries(schema)) {
    if (!/^[a-z][a-z0-9_]*$/.test(k)) P.push(`setting "${k}": name must be lowercase letters, digits, underscore`);
    if (!d || !TYPES.includes(d.type)) { P.push(`setting "${k}": type must be one of ${TYPES.join(', ')}`); continue; }
    if (d.type === 'enum') { if (!Array.isArray(d.values) || d.values.length < 2 || d.values.some((v) => typeof v !== 'string')) P.push(`setting "${k}": enum needs at least 2 string values`); else if (!d.values.includes(d.default)) P.push(`setting "${k}": default must be one of its values`); }
    if (d.type === 'number') { if (![d.min, d.max, d.default].every(Number.isFinite) || d.min >= d.max) P.push(`setting "${k}": number needs finite min < max and a default`); else if (d.default < d.min || d.default > d.max) P.push(`setting "${k}": default is outside min..max`); }
    if (d.type === 'bool' && typeof d.default !== 'boolean') P.push(`setting "${k}": bool needs a boolean default`);
  }
  return P;
}
export function resolve(schema, given = {}) {   // -> {values (defaults filled), errors}
  const s = schema ?? {}, E = [], values = {}, g = given ?? {};
  if (typeof g !== 'object' || Array.isArray(g)) return {values: {}, errors: ['settings must be an object']};
  for (const k of Object.keys(g)) if (!(k in s)) E.push(Object.keys(s).length ? `unsupported setting "${k}" (supported: ${Object.keys(s).join(', ')})` : `unsupported setting "${k}": this asset version declares no settings`);
  for (const [k, d] of Object.entries(s)) {
    const v = k in g ? g[k] : d.default; values[k] = v; if (!(k in g)) continue;
    if (d.type === 'enum' && !d.values.includes(v)) E.push(`setting "${k}": "${v}" is not one of ${d.values.join(', ')}`);
    if (d.type === 'number' && !(typeof v === 'number' && Number.isFinite(v) && v >= d.min && v <= d.max)) E.push(`setting "${k}": ${JSON.stringify(v)} is outside ${d.min}..${d.max}`);
    if (d.type === 'bool' && typeof v !== 'boolean') E.push(`setting "${k}": must be true or false`);
  }
  return {values, errors: E};
}
export function extremes(schema) {   // the settings sets a validation must build: all-defaults, all-min, all-max, and every enum value alone
  const s = schema ?? {}, out = [{label: 'defaults', opts: {}}]; if (!Object.keys(s).length) return out;
  const pick = (f) => Object.fromEntries(Object.entries(s).map(([k, d]) => [k, d.type === 'number' ? d[f] : d.type === 'bool' ? f === 'min' ? false : true : d.values[f === 'min' ? 0 : d.values.length - 1]]));
  out.push({label: 'all minimum', opts: pick('min')}, {label: 'all maximum', opts: pick('max')});
  for (const [k, d] of Object.entries(s)) if (d.type === 'enum') for (const v of d.values) out.push({label: `${k}=${v}`, opts: {[k]: v}});
  return out;
}
