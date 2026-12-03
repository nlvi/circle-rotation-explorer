import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {circleWords, histogram} from '../circle_rotation.mjs';

const demo = {alpha: 0.4772255750516612, a: 0.021, b: 0.205, count: 500};
const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [cli, ...args], {encoding: 'utf8'});

test('half-open boundaries, exact rational orbit and empty word', () => {
  const result = circleWords({alpha: 0.125, a: 0.25, b: 0.5, count: 3});
  assert.deepEqual(result.returns, [
    {start: 2, end: 3, time: 1, word: ''},
    {start: 3, end: 10, time: 7, word: 'BBBBaa'},
    {start: 10, end: 11, time: 1, word: ''},
  ]);
});

test('initial prefix and unfinished suffix are not returned', () => {
  const result = circleWords({alpha: 0.25, a: 0.25, b: 0.5, count: 3, maxSteps: 9});
  assert.deepEqual(result, {
    returns: [{start: 1, end: 5, time: 4, word: 'BBa'}], steps: 9, complete: false,
  });
});

test('stationary orbit can have no hits or an empty word every step', () => {
  assert.equal(circleWords({alpha: 0, a: 0.2, b: 0.4, maxSteps: 4}).returns.length, 0);
  assert.deepEqual(circleWords({alpha: 0, a: 0, b: 0.4, count: 1}).returns,
    [{start: 0, end: 1, time: 1, word: ''}]);
});

test('rejects invalid intervals, angles and limits', () => {
  for (const bad of [{alpha: 1}, {alpha: NaN}, {a: 0.5}, {b: 2}, {count: 0}, {maxSteps: 1.5}]) {
    assert.throws(() => circleWords({...demo, ...bad}), RangeError);
  }
});

test('reproduces all 500 words against enclosing integer arithmetic', () => {
  // floor(sqrt(30)*10^30)-5*10^30, with a certified one-unit bracket.
  const scale = 10n ** 30n;
  const lower = 477225575051661134569697828008n;
  assert((lower + 5n * scale) ** 2n < 30n * scale ** 2n);
  assert((lower + 5n * scale + 1n) ** 2n > 30n * scale ** 2n);
  const a = 21n * scale / 1000n, b = 205n * scale / 1000n;
  let last = null, word = '';
  const exact = [];
  for (let n = 0; n < 2719; n++) {
    const x = (BigInt(n) * lower) % scale;
    assert(x + BigInt(n) < scale);
    assert(x >= a || x + BigInt(n) < a);
    assert(x >= b || x + BigInt(n) < b);
    if (x >= a && x < b) {
      if (last !== null) exact.push({start: last, end: n, time: n - last, word});
      last = n;
      word = '';
    } else if (last !== null) {
      word += x < a ? 'a' : 'B';
    }
  }
  const result = circleWords(demo);
  assert(result.complete);
  assert.equal(result.steps, 2719);
  assert.deepEqual(result.returns, exact);
  assert.deepEqual(histogram(result.returns.map(r => r.time)), {2: 377, 15: 70, 17: 53});
});

test('CLI is reproducible, rejects expressions, and reports partial runs', () => {
  const result = run('0.4772255750516612', '0.021', '0.205', '500');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).obtained, 500);
  assert.equal(run('Math.sqrt(30)-5', '0.021', '0.205').status, 2);
  const partial = run('0.25', '0.25', '0.5', '3', '9');
  assert.equal(partial.status, 1);
  assert.equal(JSON.parse(partial.stdout).complete, false);
});
