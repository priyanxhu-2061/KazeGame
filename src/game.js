// Game rules only: no drawing and no browser features, so they can be tested in Node.
export const W = 960;
export const H = 540;
export const SEA = 480; // height of the cloud sea; touching it ends the flight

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
    plane: { x: 220, y: 230, vx: 0, vy: 0 },
  };
}

export function start(g) {
  Object.assign(g, createGame(g.rng), { phase: 'playing' });
}

export function score(g) {
  return Math.floor(g.distance / 50);
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function movePlane(g, input, dt) {
  const p = g.plane;
  p.vx += (clamp(input.x, -1, 1) * PUSH - p.vx * DRAG) * dt;
  p.vy += (clamp(input.y, -1, 1) * PUSH + SINK - p.vy * DRAG) * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  if (p.x < 60 || p.x > W - 60) p.vx = 0;
  if (p.y < 45) p.vy = Math.max(0, p.vy);
  p.x = clamp(p.x, 60, W - 60);
  p.y = Math.max(45, p.y);
}

export function step(g, input, dt) {
  if (g.phase !== 'playing') return;
  g.time += dt;
  g.distance += g.speed * dt;
  movePlane(g, input, dt);
  if (g.plane.y >= SEA) g.phase = 'over';
}
