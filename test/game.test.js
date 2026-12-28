import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, start, step, score, W } from '../src/game.js';

const none = { x: 0, y: 0 };
function fly(g, input, seconds) {
  for (let i = 0; i < seconds * 60; i++) step(g, typeof input === 'function' ? input(g) : input, 1 / 60);
}
const hover = g => ({ x: 0, y: g.plane.y > 230 ? -1 : 0 });
const calm = g => { g.nextStorm = g.nextLetters = Infinity; };

test('nothing moves before take-off', () => {
  const g = createGame();
  fly(g, none, 1);
  assert.equal(g.distance, 0);
  assert.equal(g.phase, 'ready');
});

test('the plane sinks into the clouds without steering', () => {
  const g = createGame();
  start(g);
  fly(g, none, 10);
  assert.equal(g.phase, 'over');
});

test('steering keeps the plane up and the score rises', () => {
  const g = createGame();
  start(g);
  calm(g);
  fly(g, hover, 10);
  assert.equal(g.phase, 'playing');
  assert.ok(score(g) > 20);
});

test('the plane stays on screen', () => {
  const g = createGame();
  start(g);
  fly(g, { x: 1, y: -1 }, 5);
  assert.ok(g.plane.x <= W - 60 && g.plane.y >= 84);
});

test('a new flight starts from zero', () => {
  const g = createGame();
  start(g);
  fly(g, none, 10);
  start(g);
  assert.equal(g.phase, 'playing');
  assert.equal(score(g), 0);
});

test('collecting a letter adds ten points', () => {
  const g = createGame();
  start(g);
  calm(g);
  g.letters.push({ x: g.plane.x, y: g.plane.y });
  step(g, none, 1 / 60);
  assert.deepEqual(g.events, ['letter']);
  assert.equal(score(g), 10);
  assert.equal(g.letters.length, 0);
});

const stormOn = g => g.storms.push({ x: g.plane.x, y: g.plane.y, base: g.plane.y, sway: 0, age: 0, r: 40 });

test('a storm costs one plane, then Kaze is briefly safe', () => {
  const g = createGame();
  start(g);
  calm(g);
  stormOn(g);
  step(g, none, 1 / 60);
  step(g, none, 1 / 60);
  assert.equal(g.lives, 2);
});

test('losing the last plane ends the flight once', () => {
  const g = createGame();
  start(g);
  calm(g);
  g.lives = 1;
  stormOn(g);
  step(g, none, 1 / 60);
  assert.equal(g.phase, 'over');
  assert.deepEqual(g.events, ['hit', 'over']);
  step(g, none, 1 / 60);
  assert.deepEqual(g.events, []);
});

test('the game speeds up to a limit', () => {
  const g = createGame(() => .5);
  start(g);
  calm(g);
  fly(g, hover, 20);
  assert.ok(g.speed > 280);
  fly(g, hover, 100);
  assert.equal(g.speed, 440);
});

test('there is always a way past the storms', () => {
  // A simple pilot that looks ahead must survive a minute on most random flights.
  let seed = 1;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let survived = 0;
  for (let run = 0; run < 20; run++) {
    const g = createGame(rng);
    start(g);
    fly(g, () => {
      const ahead = g.storms.filter(s => s.x > g.plane.x - 80 && s.x < g.plane.x + 330);
      let best = 230, bestGap = -1;
      for (let y = 70; y <= 420; y += 25) {
        const gap = Math.min(150, ...ahead.map(s => Math.abs(s.y - y))) - Math.abs(y - g.plane.y) * .15;
        if (gap > bestGap) { bestGap = gap; best = y; }
      }
      return { x: 0, y: g.plane.y > best ? -1 : g.plane.y < best - 25 ? .6 : 0 };
    }, 60);
    if (g.phase === 'playing') survived++;
  }
  assert.ok(survived >= 15, `survived ${survived} of 20`);
});
