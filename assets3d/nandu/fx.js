// Light and weather ON the character, painted over its own card after drawing (so only the person changes).
// Call with the card's context after drawMani; w and h are the card's size in pixels.
const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

// a lamp, fire, headlight or lightning: from = [-1..1 left to right, -1..1 top to bottom], strength 0..1
export function lamp(c, w, h, {color = '#ffb45a', from = [-1, -0.4], strength = 0.6} = {}) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  const x = w / 2 + from[0] * w * 0.45, y = h / 2 + from[1] * h * 0.45, g = c.createRadialGradient(x, y, w * 0.05, x, y, w * 0.8);
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).join(',');
  g.addColorStop(0, `rgba(${rgb},${0.55 * strength})`); g.addColorStop(0.5, `rgba(${rgb},${0.2 * strength})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const s = c.createLinearGradient(x, y, w - x, h - y); s.addColorStop(0.35, 'rgba(20,10,45,0)'); s.addColorStop(1, `rgba(20,10,45,${0.4 * strength})`);
  c.fillStyle = s; c.fillRect(0, 0, w, h);
  c.restore();
}

// rain on the person: darker cloth, a cool sheen, and beads that run down. amount 0..1, t in seconds
export function wet(c, w, h, amount, t) {
  if (amount <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  c.fillStyle = `rgba(25,45,95,${0.2 * amount})`; c.fillRect(0, 0, w, h);
  const r = w / 260;
  for (let i = 0; i < 90 * amount; i++) {
    const speed = 0.08 + hash(i, 3) * 0.22, x = w * (0.2 + hash(i, 1) * 0.6), y = h * (0.08 + ((hash(i, 2) + t * speed) % 1) * 0.84);
    c.fillStyle = 'rgba(205,230,255,.55)'; c.beginPath(); c.ellipse(x, y, r * 0.8, r * 1.9, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x - r * 0.2, y + r * 0.8, r * 0.45, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
