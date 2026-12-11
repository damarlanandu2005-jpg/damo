// Hair traced from the owner's sheet pictures, for the front view. mid = the point between the eyes on that sheet,
// k = sheet pixels per traced unit. Everything lands in head units (same units as rig.js).
const TAU = Math.PI * 2;
const place = (c, mx, my, k, f) => { c.save(); c.translate(16 - mx, -108 - my); c.scale(k, k); f(); c.restore(); };
const stroke = (c, col, lw, f) => { c.beginPath(); f(c); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
const K = 1.299;
export function traced({part, INK}) {
  const solid = (c, col, f, box, o = {}) => part(c, col, f, box, {lw: 10, ...o});
  const dot = (c, x, y, r, fill, lw = 0) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } };
  const oval = (c, col, x, y, rx, ry, lw = 10) => solid(c, col, (k) => k.ellipse(x, y, rx, ry, 0, 0, TAU), [x - rx, y - ry, rx * 2, ry * 2], {lw});
  const shine = (c, x, y, rx, ry, rot = -0.5, a = 0.4) => { c.save(); c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); c.restore(); };
  return {
    // Mani: the owner's sheet shape as ONE crown (no loose triangles, no gap or band under the spikes)
    spikes: {front(c, col, back = false) {
      c.save(); c.translate(-596, -837);
      solid(c, col, (k) => { k.moveTo(250, 700); k.bezierCurveTo(236, 640, 225, 580, 155, 540); k.lineTo(200, 282); k.lineTo(268, 398); k.lineTo(357, 142); k.lineTo(419, 314); k.lineTo(534, 75); k.lineTo(568, 282); k.lineTo(697, 46); k.lineTo(717, 305); k.lineTo(880, 92); k.lineTo(862, 360); k.lineTo(1022, 212); k.lineTo(972, 474); k.lineTo(1112, 400); k.lineTo(1075, 538); if (back) { k.bezierCurveTo(1000, 640, 985, 760, 972, 760); k.bezierCurveTo(985, 997, 800, 1127, 596, 1127); k.bezierCurveTo(396, 1127, 226, 997, 220, 760); k.closePath(); return; } k.quadraticCurveTo(1010, 545, 996, 600); k.quadraticCurveTo(1004, 670, 992, 740); k.bezierCurveTo(970, 620, 900, 540, 800, 535); k.quadraticCurveTo(700, 525, 620, 540); k.quadraticCurveTo(480, 520, 360, 565); k.bezierCurveTo(300, 600, 270, 660, 250, 700); }, [155, 46, 957, back ? 1130 : 700], {lw: 12});
      if (!back) solid(c, '#150d0c', (k) => { k.moveTo(232, 735); k.bezierCurveTo(230, 640, 250, 590, 300, 560); k.lineTo(455, 540); }, [230, 530, 270, 205], {lw: 12});
      for (const [a, b, d, e] of [[268, 398, 310, 471], [419, 314, 447, 394], [568, 282, 581, 365], [717, 305, 723, 389], [862, 360, 856, 444], [972, 474, 956, 557]]) stroke(c, INK, 11, (k) => { k.moveTo(a, b); k.lineTo(d, e); });
      for (const [x, y, dx, dy, ex, ey] of [[344, 195, 0, 90, 14, 180], [521, 128, -30, 95, -37, 205], [684, 100, -40, 90, -63, 214], [868, 145, -65, 80, -112, 188], [1010, 265, -80, 50, -132, 124]]) stroke(c, '#7a5232', 18, (k) => { k.moveTo(x, y); k.quadraticCurveTo(x + dx, y + dy, x + ex, y + ey); });
      c.restore();
    }},
    // Pushpa
    bun: {
      behind(c, col, skin) { place(c, 603, 689, K, () => solid(c, skin, (k) => { k.moveTo(175, 560); k.bezierCurveTo(180, 330, 330, 215, 465, 215); k.bezierCurveTo(610, 215, 750, 330, 755, 560); }, [175, 215, 580, 400])); },
      front(c, col) { place(c, 603, 689, K, () => {
        solid(c, col, (k) => { k.moveTo(160, 610); k.bezierCurveTo(175, 420, 290, 295, 430, 265); k.lineTo(476, 298); k.bezierCurveTo(360, 345, 230, 450, 173, 575); }, [160, 265, 316, 345]);
        solid(c, col, (k) => { k.moveTo(476, 298); k.lineTo(530, 266); k.bezierCurveTo(660, 300, 765, 440, 760, 640); k.bezierCurveTo(720, 480, 600, 360, 476, 298); }, [476, 265, 290, 375]);
        oval(c, col, 483, 165, 165, 128); shine(c, 415, 100, 32, 13);
        for (const [x, y] of [[347, 98], [393, 86], [440, 75], [487, 64], [532, 79], [578, 95], [623, 110]]) dot(c, x, y, 21, '#fff');
      }); },
    },
    // Amma
    silverbun: {
      behind(c, col, skin) { place(c, 655, 685, K, () => solid(c, skin, (k) => { k.moveTo(205, 560); k.bezierCurveTo(210, 350, 360, 275, 495, 275); k.bezierCurveTo(650, 275, 775, 380, 780, 560); }, [205, 275, 575, 340])); },
      front(c, col) { place(c, 655, 685, K, () => {
        solid(c, col, (k) => { k.moveTo(198, 618); k.bezierCurveTo(205, 450, 270, 360, 345, 320); k.lineTo(420, 320); k.bezierCurveTo(330, 390, 250, 470, 212, 575); }, [198, 320, 222, 298]);
        solid(c, col, (k) => { k.moveTo(600, 345); k.lineTo(670, 320); k.bezierCurveTo(770, 380, 812, 500, 800, 645); k.bezierCurveTo(765, 520, 690, 420, 600, 345); }, [600, 320, 212, 325]);
        oval(c, col, 517, 262, 289, 138, 8); shine(c, 385, 195, 55, 15);
        for (const x of [292, 398, 503, 608, 715]) stroke(c, '#e4e8ec', 9, (k) => { const y = 155 + (x - 292) * 0.05; k.moveTo(x, y); k.quadraticCurveTo(x + 55, y + 75, x + 10, y + 172); });
        oval(c, col, 523, 137, 135, 100); shine(c, 470, 80, 28, 11);
      }); },
    },
    // Nanna
    side: {front(c, col) { place(c, 640, 530, K, () => {
      solid(c, col, (k) => { k.moveTo(190, 400); k.bezierCurveTo(172, 310, 180, 190, 300, 100); k.bezierCurveTo(370, 48, 450, 35, 510, 35); k.bezierCurveTo(640, 35, 750, 90, 800, 165); k.bezierCurveTo(832, 220, 828, 350, 808, 420); k.quadraticCurveTo(800, 450, 786, 458); k.bezierCurveTo(748, 362, 680, 285, 560, 264); k.bezierCurveTo(440, 252, 375, 325, 346, 415); k.bezierCurveTo(332, 365, 300, 332, 268, 332); k.bezierCurveTo(228, 335, 208, 372, 190, 400); }, [180, 35, 650, 420]);
      stroke(c, '#170e10', 9, (k) => { k.moveTo(215, 225); k.bezierCurveTo(300, 172, 420, 135, 520, 128); k.bezierCurveTo(640, 125, 720, 165, 782, 232); });
      for (const [a, b, d, e, f, g] of [[265, 295, 330, 180, 468, 105], [362, 310, 450, 180, 603, 112], [480, 268, 580, 178, 715, 163], [575, 272, 650, 228, 770, 263]]) stroke(c, '#4c3626', 13, (k) => { k.moveTo(a, b); k.quadraticCurveTo(d, e, f, g); });
    }); },
      stache(c) { place(c, 640, 530, K, () => solid(c, '#2a1d17', (k) => { k.moveTo(325, 658); k.bezierCurveTo(360, 590, 430, 578, 482, 618); k.bezierCurveTo(535, 578, 605, 595, 634, 672); k.bezierCurveTo(590, 640, 540, 628, 482, 637); k.bezierCurveTo(420, 625, 370, 632, 325, 658); }, [325, 590, 310, 82], {lw: 8})); },
    },
    // Vijay
    curls: {front(c, col) { place(c, 578, 677, K, () => {
      solid(c, col, (k) => { k.moveTo(151, 530); k.bezierCurveTo(140, 300, 250, 170, 440, 160); k.bezierCurveTo(640, 165, 750, 300, 718, 452); k.bezierCurveTo(640, 372, 540, 330, 436, 311); k.bezierCurveTo(340, 372, 240, 450, 151, 530); }, [150, 160, 590, 370]);
      for (const [x, y] of [[159, 392], [186, 299], [241, 217], [319, 160], [414, 133], [513, 138], [604, 175], [676, 242], [724, 327], [741, 424]]) { oval(c, col, x, y, 99, 99, 8); shine(c, x - 38, y - 46, 22, 11); }
      oval(c, col, 461, 184, 231, 116, 8); shine(c, 367, 120, 48, 14);
    }); }},
  };
}
