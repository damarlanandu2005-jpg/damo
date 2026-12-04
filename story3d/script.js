// "Honey in the Keyhole". Each line has its length in seconds: change `d` when the voice arrives and everything retimes.
export const LINES = [
  {d: 5.6, text: 'The whole town laughed when he poured honey through the keyhole of the bank\'s strongbox.'},
  {d: 5.0, text: 'The banker laughed till he cried. "Hey genius, is the money hungry?"', who: 'banker'},
  {d: 2.8, text: 'He just said, "Don\'t open it."', who: 'hero'},
  {d: 4.4, text: 'The Crow gang was coming at midnight, and everyone had a better plan.'},
  {d: 3.4, text: 'The banker bought a lock as big as a pig.'},
  {d: 3.2, text: 'The sheriff put ten guards at the door.'},
  {d: 3.2, text: 'The rich man bought the meanest dog in the county.'},
  {d: 3.0, text: 'The cleaner went home to sleep.'},
  {d: 8.2, text: 'At midnight, the gang blew the lock off. The guards were snoring. The dog sold everyone out for one sausage.'},
  {d: 4.6, text: 'The gang grabbed the box and pumped away down the railway.'},
  {d: 4.6, text: 'By morning, the banker had him by the collar. "Your honey did nothing!"', who: 'banker'},
  {d: 3.0, text: 'He checked his watch. "Wait."', who: 'hero'},
  {d: 2.6, text: 'Then they heard screaming.'},
  {d: 6.2, text: 'The whole gang ran into town, locked themselves in jail, and begged, "Don\'t let them in!"', who: 'gang'},
  {d: 5.0, text: 'That box never had any gold. He had filled it with bees.'},
  {d: 4.4, text: 'The honey kept them busy and quiet... until it ran out.'},
  {d: 2.4, text: '"Then where\'s our gold?"', who: 'banker'},
  {d: 7.0, text: 'He tapped the old honey barrel by the door. The one the gang had walked past. Twice.'},
];
let at = 0;
export const WORDS = [];
LINES.forEach((l, i) => {
  l.start = at; at += l.d;
  const words = l.text.split(' '), pause = (w) => /[.?!]"?$/.test(w) ? 4.5 : /,$/.test(w) ? 2.5 : 0;
  const total = words.reduce((s, w) => s + w.length + 2 + pause(w), 0), speak = l.d - 0.35;
  let t = l.start + 0.12, quoted = false;
  words.forEach((w) => { if (w.startsWith('"')) quoted = true; const slot = (w.length + 2 + pause(w)) / total * speak, say = (w.length + 2) / total * speak;
    WORDS.push({line: i, text: w, start: t, end: t + say, until: t + slot, quoted, who: l.who}); t += slot; if (/"$/.test(w)) quoted = false; });
});
export const DURATION = at;
export const L = (i, u = 0) => LINES[i - 1].start + u;            // line numbers start at 1
const bare = (w) => w.toLowerCase().replace(/[^a-z']/g, '');
export const wordAt = (line, match) => (WORDS.find((w) => w.line === line - 1 && bare(w.text) === match) ?? WORDS.find((w) => w.line === line - 1 && bare(w.text).includes(match))).start;
