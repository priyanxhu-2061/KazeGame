// Game rules only: no drawing and no browser features, so they can be tested in Node.
export const W = 960;
export const H = 540;
export const SEA = 480; // height of the cloud sea; touching it ends the flight

const TOP = 84; // keeps Kaze's hair on screen
export const LIVES = 3;
const LETTER_POINTS = 10;
const SAFE_TIME = 1.6; // seconds Kaze cannot be hit again after a storm
const PUSH = 1500;
const DRAG = 3.2;
const SINK = 260;

export function createGame(rng = Math.random) {
  return {
    rng,
    phase: 'ready',
    time: 0,
    speed: 220,
    distance: 0,
    lives: LIVES,
    safe: 0,
    letters: [],
    storms: [],
    nextLetters: 1,
    nextStorm: 3,
    delivered: 0,
    events: [], // what happened in the last step: 'letter', 'hit' or 'over'
    plane: { x: 220, y: 230, vx: 0, vy: 0 },
  };
}

export function start(g) {
  Object.assign(g, createGame(g.rng), { phase: 'playing' });
}

export function score(g) {
  return Math.floor(g.distance / 50) + g.delivered * LETTER_POINTS;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function movePlane(g, input, dt) {
  const p = g.plane;
  p.vx += (clamp(input.x, -1, 1) * PUSH - p.vx * DRAG) * dt;
  p.vy += (clamp(input.y, -1, 1) * PUSH + SINK - p.vy * DRAG) * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  if (p.x < 60 || p.x > W - 60) p.vx = 0;
  if (p.y < TOP) p.vy = Math.max(0, p.vy);
  p.x = clamp(p.x, 60, W - 60);
  p.y = Math.max(TOP, p.y);
}

// Letters arrive in gentle waves of three to six.
function addLetters(g) {
  const count = 3 + Math.floor(g.rng() * 4);
  const y = 110 + g.rng() * 260;
  const bend = (g.rng() - .5) * 90;
  for (let i = 0; i < count; i++) {
    g.letters.push({ x: W + 40 + i * 58, y: y + Math.sin(i / (count - 1) * Math.PI) * bend });
  }
}

// Storms start still. After 25 seconds they also drift up and down.
function addStorm(g) {
  const y = 90 + g.rng() * 310;
  g.storms.push({ x: W + 80, y, base: y, sway: g.time > 25 ? 20 + g.rng() * 45 : 0, age: 0, r: 40 });
}

function spawn(g, dt) {
  g.nextLetters -= dt;
  g.nextStorm -= dt;
  if (g.nextLetters <= 0) { addLetters(g); g.nextLetters = 2.6 + g.rng() * 1.4; }
  if (g.nextStorm <= 0) { addStorm(g); g.nextStorm = Math.max(.85, 2.4 - g.time * .025) + g.rng() * .5; }
}

const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;

function moveThings(g, dt) {
  const dx = g.speed * dt;
  for (const l of g.letters) l.x -= dx;
  for (const s of g.storms) {
    s.x -= dx;
    s.age += dt;
    s.y = s.base + Math.sin(s.age * 1.8) * s.sway;
  }
  g.storms = g.storms.filter(s => s.x > -90);
  g.letters = g.letters.filter(l => {
    if (!near(l, g.plane, 48)) return l.x > -40;
    g.delivered++;
    g.events.push('letter');
    return false;
  });
}

function checkStorms(g, dt) {
  g.safe = Math.max(0, g.safe - dt);
  if (g.safe || !g.storms.some(s => near(s, g.plane, s.r + 22))) return;
  g.lives--;
  g.safe = SAFE_TIME;
  g.events.push('hit');
}

export function step(g, input, dt) {
  g.events = [];
  if (g.phase !== 'playing') return;
  g.time += dt;
  g.speed = Math.min(440, 220 + g.time * 3.5);
  g.distance += g.speed * dt;
  movePlane(g, input, dt);
  spawn(g, dt);
  moveThings(g, dt);
  checkStorms(g, dt);
  if (g.plane.y >= SEA || g.lives <= 0) {
    g.phase = 'over';
    g.events.push('over');
  }
}
