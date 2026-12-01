// Seeded randomness for Neon Tide — staging screenshots and wave
// layouts replay exactly from one seed, so a shot is reproducible.
export function seededRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickInRange(rng, min, max) {
  return min + rng() * (max - min);
}

export function pickInt(rng, min, max) {
  return Math.floor(pickInRange(rng, min, max + 1));
}
