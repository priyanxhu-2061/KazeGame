import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, start, step } from '../src/game.js';
import { towards } from '../src/steer.js';
import { load, save } from '../src/store.js';

test('dragging brings the plane to the target and holds it there', () => {
  const g = createGame();
  start(g);
  g.nextStorm = g.nextLetters = Infinity;
  const target = { x: 500, y: 350 };
  for (let i = 0; i < 180; i++) step(g, towards(g.plane, target), 1 / 60);
  assert.ok(Math.hypot(g.plane.x - target.x, g.plane.y - target.y) < 12);
});

test('values are saved and loaded', () => {
  const data = {};
  const storage = () => ({ getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; } });
  assert.equal(load(storage, 'best', 0), 0);
  save(storage, 'best', 42);
  assert.equal(load(storage, 'best', 0), 42);
});

test('blocked or damaged storage falls back quietly', () => {
  const blocked = () => { throw new Error('blocked'); };
  save(blocked, 'best', 1);
  assert.equal(load(blocked, 'best', 0), 0);
  assert.equal(load(() => ({ getItem: () => '{oops' }), 'best', 0), 0);
  assert.equal(load(() => ({ getItem: () => '"text"' }), 'best', 0), 0);
});
