import { createGame, start, step, score, LIVES, W, H } from './game.js';
import { draw } from './draw.js';

const $ = id => document.getElementById(id);
const canvas = $('view');
const c = canvas.getContext('2d');
const game = createGame();
const keys = new Set();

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

function takeOff() {
  keys.clear();
  start(game);
  $('panel').hidden = true;
  $('play').blur();
}

function land() {
  const n = game.delivered;
  $('title').textContent = game.lives ? 'Into the clouds' : 'Struck by a storm';
  $('message').textContent = `You scored ${score(game)} and collected ${n} ${n === 1 ? 'letter' : 'letters'}.`;
  $('play').textContent = 'Fly again';
  $('panel').hidden = false;
  $('play').focus();
}

addEventListener('keydown', e => {
  if (!KEYS[e.code]) return;
  keys.add(e.code);
  if (game.phase === 'playing') e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
addEventListener('resize', resize);
$('play').addEventListener('click', takeOff);

let last = performance.now();
function frame(now) {
  const dt = Math.min(.033, Math.max(0, (now - last) / 1000));
  last = now;
  step(game, steering(), dt);
  if (game.events.includes('over')) land();
  $('score').textContent = score(game);
  showLives();
  c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  draw(c, game);
  requestAnimationFrame(frame);
}
resize();
requestAnimationFrame(frame);
