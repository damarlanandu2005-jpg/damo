// Action and expression sheet for character set 2. window.frame(t) draws one 1080x1920 picture.
import {drawStick, CAST, ACTIONS, act, FACE, rest, INK} from './puppet.js';
const c = document.getElementById('c').getContext('2d'), PAGE = 3, PER = 6;
const names = Object.keys(ACTIONS), faces = Object.keys(FACE).filter((n) => n !== 'calm');
const who = ['suresh', 'auntyR', 'uncle', 'boy', 'girl', 'manC'];
const TE = {idle: 'నిలబడటం', walk: 'నడక', run: 'పరుగు', wave: 'హాయ్', point: 'చూపించడం', namaste: 'నమస్తే', clap: 'చప్పట్లు', laugh: 'నవ్వు', cry: 'ఏడుపు', angry: 'కోపం', shock: 'షాక్', scared: 'భయం', facepalm: 'ఖర్మ', think: 'ఆలోచన', shrug: 'నాకేం తెలుసు', thumbsup: 'సూపర్', victory: 'గెలుపు', dance: 'డ్యాన్స్', phone: 'ఫోన్', give: 'డబ్బు ఇవ్వడం', sit: 'కూర్చోవడం', sleep: 'నిద్ర', hold: 'బస్సులో'};
const pages = Math.ceil(names.length / PER), fpages = Math.ceil(faces.length / 9);
window.DURATION = pages * PAGE + fpages * 2.5;
function text(s, x, y, size, fill = '#fff') { c.font = `700 ${size}px BT2`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.22; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); }
function who_(key, x, y, ppu, pose) { c.save(); c.translate(x, y); c.scale(ppu, -ppu); c.lineJoin = c.lineCap = 'round'; c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 0, 0.32, 0.05, 0, 0, 7); c.fill(); drawStick(c, CAST[key], pose); c.restore(); }
window.frame = (t) => {
  const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#7a1430'); g.addColorStop(1, '#c0383c'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  if (t < pages * PAGE) { const p = Math.floor(t / PAGE); text('యాక్షన్లు', 540, 120, 110, '#ffe14a');
    names.slice(p * PER, p * PER + PER).forEach((n, i) => { const x = 280 + (i % 2) * 520, y = 640 + Math.floor(i / 2) * 565; who_(who[(p * PER + i) % who.length], x, y, 305, act(n, t)); text(TE[n] ?? n, x, y + 55, 52); }); }
  else { const u = t - pages * PAGE, p = Math.floor(u / 2.5); text('ఎక్స్‌ప్రెషన్లు', 540, 120, 110, '#ffe14a');
    faces.slice(p * 9, p * 9 + 9).forEach((n, i) => { const x = 190 + (i % 3) * 350, y = 640 + Math.floor(i / 3) * 540;
      c.save(); c.beginPath(); c.rect(x - 175, y - 410, 350, 440); c.clip(); who_(who[(p * 9 + i) % who.length], x, y + 150, 420, rest({face: FACE[n], hip: [0, 0.46 + Math.sin(u * 3 + i) * 0.006], hA: [0.27, 0.42], hB: [-0.27, 0.42]})); c.restore(); text(n, x, y + 65, 46); }); }
};
