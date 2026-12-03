/** Symbolic return words for x(n) = (n * alpha) mod 1, starting at x(0) = 0. */
export function circleWords({alpha, a, b, count = 40, maxSteps = 1_000_000}) {
  if (!Number.isFinite(alpha) || alpha < 0 || alpha >= 1) {
    throw new RangeError('alpha must be in [0, 1)');
  }
  if (!(Number.isFinite(a) && Number.isFinite(b) && 0 <= a && a < b && b <= 1)) {
    throw new RangeError('interval must satisfy 0 <= a < b <= 1');
  }
  if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(maxSteps) ||
      maxSteps < 1 || maxSteps > 10_000_000) {
    throw new RangeError('count must be positive; maxSteps must be between 1 and 10000000');
  }

  const returns = [];
  let lastVisit = null;
  let word = [];
  let n = 0;
  for (; n < maxSteps; n++) {
    const x = (n * alpha) % 1;
    if (a <= x && x < b) {
      if (lastVisit !== null) {
        returns.push({start: lastVisit, end: n, time: n - lastVisit, word: word.join('')});
        if (returns.length === count) return {returns, steps: n + 1, complete: true};
      }
      lastVisit = n;
      word = [];
    } else if (lastVisit !== null) {
      word.push(x < a ? 'a' : 'B');
    }
  }
  return {returns, steps: n, complete: false};
}

export function histogram(values) {
  const counts = new Map();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return Object.fromEntries(counts);
}
