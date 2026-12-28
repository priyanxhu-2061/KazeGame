import { W, H, SEA } from './game.js';

const INK = '#2b1238';
const TAU = Math.PI * 2;

function shape(c, fill, path, line = 2.5) {
  c.beginPath();
  path();
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); }
}

function sky(c) {
  const g = c.createLinearGradient(0, 0, 0, H);
  [[0, '#2b2468'], [.35, '#7a3f98'], [.62, '#ee6f7c'], [.85, '#ffb36b'], [1, '#ffe3a3']].forEach(s => g.addColorStop(...s));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffffffb0';
  for (let i = 0; i < 40; i++) {
    const x = Math.abs(Math.sin(i * 12.9) * 43758) % W, y = Math.abs(Math.sin(i * 78.2) * 12543) % 160;
    c.fillRect(x, y, 1 + i % 2, 1 + i % 2);
  }
  c.fillStyle = '#fff3cf';
  c.beginPath(); c.arc(690, 300, 125, 0, TAU); c.fill();
}

function puff(c, x, y, s, fill) {
  c.fillStyle = fill;
  c.beginPath();
  for (const [px, py, r] of [[0, 0, 1], [.95, .15, .75], [-.95, .18, .72], [.4, -.45, .7], [-.45, -.35, .65], [1.7, .35, .45], [-1.7, .35, .45]]) {
    c.moveTo(x + (px + r) * s, y + py * s);
    c.arc(x + px * s, y + py * s, r * s, 0, TAU);
  }
  c.fill();
}

// A row of clouds that repeats forever as the camera travels.
function row(c, travel, gap, y, s, fill) {
  const off = travel % gap;
  const first = Math.floor(travel / gap);
  for (let i = -1; i <= W / gap + 2; i++) puff(c, i * gap - off, y + 9 * Math.sin((first + i) * 2.4), s, fill);
}

function island(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, '#8a5a63', () => { c.moveTo(-70, 0); c.lineTo(70, 0); c.lineTo(34, 45); c.lineTo(8, 85); c.lineTo(-30, 48); }, 0);
  shape(c, '#6fae78', () => c.ellipse(0, 0, 74, 15, 0, 0, TAU), 0);
  c.fillStyle = '#5a3350'; c.fillRect(20, -34, 4, 32);
  shape(c, '#e8485a', () => { c.moveTo(10, -32); c.lineTo(10, -44); c.arc(22, -44, 12, Math.PI, 0); c.lineTo(34, -32); }, 0);
  c.restore();
}

function scarf(c, time) {
  for (const k of [0, 1]) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const s = i / 12;
      pts.push([-6 - s * (62 - k * 14), -23 + k * 5 + Math.sin(s * 6 - time * 9 + k) * 8 * s]);
    }
    shape(c, k ? '#f0601c' : '#ff7a2b', () => {
      pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y - 3 - i * .25));
      pts.reverse().forEach(([x, y], i) => c.lineTo(x, y + 3 + (12 - i) * .25));
    }, 2);
  }
}

function kaze(c, time) {
  scarf(c, time);
  shape(c, '#fff1d6', () => { c.moveTo(-15, 2); c.quadraticCurveTo(-15, -24, 0, -25); c.quadraticCurveTo(13, -23, 13, 2); });
  shape(c, '#ff7a2b', () => c.roundRect(-11, -29, 22, 8, 4), 2);
  c.save(); c.translate(1, -45);
  // Hair behind the face, swept back by the wind
  shape(c, '#0f98a0', () => {
    c.moveTo(12, -17); c.lineTo(4, -34); c.lineTo(-5, -23); c.lineTo(-20, -33); c.lineTo(-18, -18);
    c.lineTo(-37, -18); c.lineTo(-25, -5); c.lineTo(-38, 5); c.lineTo(-20, 8); c.lineTo(-24, 19); c.lineTo(-4, 14);
  });
  shape(c, '#ffd2ae', () => { c.moveTo(-15, -6); c.quadraticCurveTo(-16, 17, 4, 18); c.quadraticCurveTo(19, 14, 18, -6); c.quadraticCurveTo(2, -26, -15, -6); });
  for (const x of [2, 13]) {
    shape(c, '#fff', () => c.ellipse(x, 1, 3.6, 5.6, 0, 0, TAU), 1.4);
    shape(c, '#e5781b', () => c.ellipse(x + .9, 1.4, 2.3, 4, 0, 0, TAU), 0);
    shape(c, INK, () => c.ellipse(x + 1.1, 1.5, 1.1, 2.2, 0, 0, TAU), 0);
  }
  shape(c, '#8c1f3a', () => { c.moveTo(3, 9.5); c.lineTo(13, 8.5); c.quadraticCurveTo(9, 15, 3, 9.5); }, 1.2);
  shape(c, '#16b5b0', () => {
    c.moveTo(-17, 6); c.lineTo(-19, -10); c.quadraticCurveTo(-8, -26, 10, -21); c.quadraticCurveTo(20, -15, 20, -6);
    c.lineTo(14, -9); c.lineTo(11, -3); c.lineTo(5, -10); c.lineTo(0, -3); c.lineTo(-6, -9); c.lineTo(-10, -1);
  });
  c.restore();
}

function letter(c, l, time) {
  c.save();
  c.translate(l.x, l.y + Math.sin(time * 4 + l.x * .02) * 3);
  c.rotate(-.12);
  shape(c, '#fff6e0', () => c.roundRect(-17, -12, 34, 24, 3));
  c.beginPath(); c.moveTo(-16, -10); c.lineTo(0, 3); c.lineTo(16, -10);
  c.lineWidth = 2; c.stroke();
  shape(c, '#e8485a', () => c.arc(0, 3, 4.5, 0, TAU), 1.5);
  c.restore();
}

function storm(c, s) {
  const flash = Math.sin(s.age * 9 + s.base) > .2;
  shape(c, flash ? '#ffe14d' : '#ffb02e', () => {
    [[-6, 18], [12, 18], [4, 36], [14, 36], [-8, 66], [-1, 44], [-12, 44]].forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](s.x + x, s.y + y));
  });
  puff(c, s.x, s.y + 2, 31, INK);
  puff(c, s.x, s.y, 28, '#4a3a78');
  puff(c, s.x - 4, s.y - 8, 17, '#6a559c');
}

function plane(c, g) {
  // Before take-off Kaze waits in front of the sun, clear of the title.
  const p = g.phase === 'ready' ? { x: 690, y: 325, vy: 0 } : g.plane;
  c.save();
  if (g.safe && Math.sin(g.time * 40) > 0) c.globalAlpha = .35; // blink after a hit
  c.translate(p.x, p.y);
  c.rotate(Math.max(-.4, Math.min(.4, p.vy / 1100)));
  shape(c, '#d9a5b8', () => { c.moveTo(56, 0); c.lineTo(-46, 4); c.lineTo(-30, 24); });
  kaze(c, g.time);
  shape(c, '#ffffff', () => { c.moveTo(60, -1); c.lineTo(-54, -9); c.lineTo(-40, 9); });
  shape(c, '#ffe6d2', () => { c.moveTo(60, -1); c.lineTo(-40, 9); c.lineTo(-48, 17); }, 2);
  c.restore();
}

export function draw(c, g) {
  sky(c);
  const d = g.distance;
  row(c, d * .08, 330, 100, 17, '#c9739b');
  for (let i = 0; i < 2; i++) island(c, W + 120 - ((d * .2 + i * 620) % (W + 280)), 250 + i * 70, .6 + i * .2);
  row(c, d * .3, 250, SEA + 6, 58, '#f79fae');
  g.letters.forEach(l => letter(c, l, g.time));
  g.storms.forEach(s => storm(c, s));
  plane(c, g);
  row(c, d, 190, SEA + 50, 52, '#ffe3da');
}
