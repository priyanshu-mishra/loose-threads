import assert from 'node:assert/strict';
import { binomial, noLoss, swingAt, tails } from './math.ts';

const pct = (x) => Math.round(x * 1000) / 10;
const sum = (a) => a.reduce((x, y) => x + y, 0);
// BCBS January 1996, Tables 1 and 2.
const good = binomial(250, 0.01, 10);
assert.deepEqual(good.slice(0, 6).map(pct), [8.1, 20.5, 25.7, 21.5, 13.4, 6.7]);
assert.equal(Math.round(sum(good.slice(0, 5)) * 10000), 8922);
assert.equal(Math.round(sum(good) * 10000), 9999);
assert.equal(pct(sum(binomial(250, 0.03, 4))), 12.8);
assert.equal(pct(noLoss(0.01, 36)), 69.6);
assert.equal(tails.normal.es975.toFixed(3), '2.338');
assert.equal(tails.t4.es975.toFixed(3), '3.994');
assert.equal(swingAt(200).ratio, 2);
assert.equal(swingAt(300).ratio, 1);

import { SPAN, gap, progress } from './rsi.ts';

assert.equal(progress(0, 3), 0);
assert.equal(gap(3, 1), 3);
assert.equal(gap(0, 5), 0);
assert.equal(progress(SPAN, 1.0000001).toFixed(3), '24.000');
// The essay’s footnote: a 2 month lag with progress 10 times faster is near 20 months of old progress.
assert.equal(Math.round(gap(2, Math.sqrt(10))), 18);
assert.equal(Math.round(gap(3, 2)), 11);
console.log('rsi: ok');

import { afterAll, beats, cents, FIFTH, oneOf } from './more.ts';

assert.equal((12 * FIFTH - 8400).toFixed(2), '23.46');
assert.equal(cents(5 / 4).toFixed(2), '386.31');
assert.equal(Math.round(beats(400)), 10); // “about ten beats a second”
assert.ok(beats(386) < 1);
assert.equal(Math.round(afterAll(0.95, 4) * 100), 81);
assert.equal(Math.round(afterAll(0.85, 4) * 100), 52);
assert.equal(Math.round(oneOf(0.005, 200) * 100), 63);
console.log('more: ok');
