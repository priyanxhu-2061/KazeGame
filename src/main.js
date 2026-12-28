import { createGame, start, step, score, LIVES, W, H } from './game.js';
import { draw } from './draw.js';
import { play, wake, setMuted } from './sound.js';
import { towards } from './steer.js';
import { load, save } from './store.js';

const $ = id => document.getElementById(id);
const canvas = $('view');
const c = canvas.getContext('2d');
const game = createGame();
const keys = new Set();
const storage = () => window.localStorage;
let best = load(storage, 'best', 0);
let muted = load(storage, 'muted', false);
let paused = false;
let drag = null; // the finger or mouse button now steering

const KEYS = {
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

function resize() {
  const scale = Math.min(devicePixelRatio || 1, 2) * canvas.clientWidth / W;
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
}

function steering() {
  if (drag && !keys.size) return towards(game.plane, drag.target);
  const v = { x: 0, y: 0 };
  for (const k of keys) { v.x += KEYS[k][0]; v.y += KEYS[k][1]; }
  return v;
}

let shown = -1;
function showLives() {
  if (shown === game.lives) return;
  shown = game.lives;
  $('lives').innerHTML = Array.from({ length: LIVES }, (_, i) => `<i class="${i < shown ? '' : 'lost'}"></i>`).join('');
  $('lives').setAttribute('aria-label', `${shown} of ${LIVES} planes left`);
}

function showMuted() {
  $('mute').textContent = muted ? 'Sound off' : 'Sound on';
  setMuted(muted);
}

function setPaused(value) {
  if (game.phase !== 'playing' || paused === value) return;
  paused = value;
  keys.clear();
  drag = null;
  $('panel').hidden = !value;
  $('pause').hidden = value;
  if (!value) return $('play').blur();
  $('title').textContent = 'Paused';
  $('message').textContent = `Your score so far is ${score(game)}.`;
  $('play').textContent = 'Keep flying';
  $('play').focus();
}

function takeOff() {
  keys.clear();
  drag = null;
  wake();
  start(game);
  $('panel').hidden = true;
  $('pause').hidden = false;
  $('play').blur();
}

function land() {
  const n = game.delivered;
  $('title').textContent = game.lives ? 'Into the clouds' : 'Struck by a storm';
  const isBest = score(game) > best;
  if (isBest) { best = score(game); save(storage, 'best', best); }
  $('best').textContent = isBest ? 'That is your new best score!' : `Your best is ${best}.`;
  $('message').textContent = `You scored ${score(game)} and collected ${n} ${n === 1 ? 'letter' : 'letters'}.`;
  $('play').textContent = 'Fly again';
  $('pause').hidden = true;
  $('panel').hidden = false;
  $('play').focus();
}

addEventListener('keydown', e => {
  if (e.code === 'KeyP' || e.code === 'Escape') return setPaused(!paused);
  if (!KEYS[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
  keys.add(e.code);
  if (game.phase === 'playing') e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => setPaused(true));

// Touch: the plane follows how far the finger moves, so it never hides under it.
addEventListener('pointerdown', e => {
  if (game.phase !== 'playing' || paused || drag || e.target.closest('button')) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, target: { x: game.plane.x, y: game.plane.y } };
});
addEventListener('pointermove', e => {
  if (drag?.id !== e.pointerId) return;
  const scale = 1.3 * W / canvas.clientWidth;
  const t = drag.target;
  t.x = Math.max(60, Math.min(W - 60, t.x + (e.clientX - drag.x) * scale));
  t.y = Math.max(84, Math.min(430, t.y + (e.clientY - drag.y) * scale));
  drag.x = e.clientX;
  drag.y = e.clientY;
});
for (const name of ['pointerup', 'pointercancel']) {
  addEventListener(name, e => { if (drag?.id === e.pointerId) drag = null; });
}
addEventListener('resize', resize);
$('play').addEventListener('click', () => paused ? setPaused(false) : takeOff());
$('pause').addEventListener('click', () => setPaused(true));
$('mute').addEventListener('click', () => {
  muted = !muted;
  save(storage, 'muted', muted);
  showMuted();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(.033, Math.max(0, (now - last) / 1000));
  last = now;
  if (!paused) step(game, steering(), dt);
  if (!paused) game.events.forEach(play);
  if (game.events.includes('over')) land();
  $('score').textContent = score(game);
  showLives();
  c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  draw(c, game);
  requestAnimationFrame(frame);
}
resize();
showMuted();
if (best) $('best').textContent = `Your best is ${best}.`;
requestAnimationFrame(frame);
