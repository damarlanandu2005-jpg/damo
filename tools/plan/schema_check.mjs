// Minimal JSON-Schema (draft-07 subset) checker for docs/shot_plan.schema.json: type, enum, required, properties, additionalProperties:false, items, minItems, maxItems, minimum.
export function check(schema, data, path = '$') {
  const E = [], ty = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);
  if (schema.enum && !schema.enum.includes(data)) E.push(`${path}: must be one of ${JSON.stringify(schema.enum)}, got ${JSON.stringify(data)}`);
  if (schema.type) { const t = ty(data); if (!(t === schema.type || (schema.type === 'number' && t === 'number'))) { E.push(`${path}: expected ${schema.type}, got ${t}`); return E; } }
  if (typeof data === 'number' && schema.minimum !== undefined && data < schema.minimum) E.push(`${path}: ${data} is below ${schema.minimum}`);
  if (Array.isArray(data)) {
    if (schema.minItems !== undefined && data.length < schema.minItems) E.push(`${path}: needs at least ${schema.minItems} items`); if (schema.maxItems !== undefined && data.length > schema.maxItems) E.push(`${path}: at most ${schema.maxItems} items`);
    if (schema.items) data.forEach((x, i) => E.push(...check(schema.items, x, `${path}[${i}]`)));
  } else if (data && typeof data === 'object') {
    for (const k of schema.required ?? []) if (!(k in data)) E.push(`${path}: missing "${k}"`);
    const props = schema.properties ?? {};
    for (const [k, v] of Object.entries(data)) { if (props[k]) E.push(...check(props[k], v, `${path}.${k}`)); else if (schema.additionalProperties === false) E.push(`${path}: unknown key "${k}"`); }
  }
  return E;
}
