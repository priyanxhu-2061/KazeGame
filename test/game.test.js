import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, start, step, score, W } from '../src/game.js';

const none = { x: 0, y: 0 };
function fly(g, input, seconds) {
  for (let i = 0; i < seconds * 60; i++) step(g, typeof input === 'function' ? input(g) : input, 1 / 60);
}
const hover = g => ({ x: 0, y: g.plane.y > 230 ? -1 : 0 });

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
  fly(g, hover, 10);
  assert.equal(g.phase, 'playing');
  assert.ok(score(g) > 20);
});

test('the plane stays on screen', () => {
  const g = createGame();
  start(g);
  fly(g, { x: 1, y: -1 }, 5);
  assert.ok(g.plane.x <= W - 60 && g.plane.y >= 45);
});

test('a new flight starts from zero', () => {
  const g = createGame();
  start(g);
  fly(g, none, 10);
  start(g);
  assert.equal(g.phase, 'playing');
  assert.equal(score(g), 0);
});
