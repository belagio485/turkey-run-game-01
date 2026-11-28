// Deterministic pseudo-random helpers.
// The game seeds its own generator so a run's obstacle pattern is
// reproducible from the seed shown on the title screen, and so the
// screenshot states render the same scene every time.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function range(rng, min, max) {
  return min + rng() * (max - min);
}

export function intRange(rng, min, max) {
  return Math.floor(range(rng, min, max + 1));
}

export function pick(rng, items) {
  return items[Math.floor(rng() * items.length) % items.length];
}

export function seedFromDate() {
  const now = new Date();
  return (
    now.getFullYear() * 10000 +
    (now.getMonth() + 1) * 100 +
    now.getDate()
  );
}
