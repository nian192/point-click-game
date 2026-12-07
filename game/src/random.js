// A small seeded generator (mulberry32) so the stars, fireflies and flowers sit in
// the same places for a given seed, and every screenshot of one seed matches.
export function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number between `low` (inclusive) and `high` (exclusive) from `random`. */
export function randomRange(random, low, high) {
  return low + random() * (high - low);
}

/** An integer between `low` and `high`, inclusive, from `random`. */
export function randomInt(random, low, high) {
  return Math.floor(randomRange(random, low, high + 1));
}
