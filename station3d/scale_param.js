// Side-effect module, imported BEFORE film.js by entry_shared.js: sets the ?w=<width> that film.js reads, from the shared renderer's SCALE define (1 = 1080 px wide).
const s = typeof SCALE === 'undefined' ? 1 : SCALE;
if (s !== 1) { const u = new URL(location.href); u.searchParams.set('w', String(Math.round(1080 * s))); history.replaceState(null, '', u); }
