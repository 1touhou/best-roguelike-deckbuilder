// Seeded randomness: every run is reproducible from its seed string, so a
// player can share a seed and replay the exact same archive descent.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seedText) {
    this.state = hashSeed(String(seedText)) || 1;
    this.seedText = String(seedText);
  }
  // mulberry32 step: fast, good enough distribution for shuffles and loot.
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  chance(p) { return this.next() < p; }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Weighted pick over [value, weight] pairs.
  weighted(pairs) {
    let total = 0;
    for (const [, w] of pairs) total += w;
    let roll = this.next() * total;
    for (const [value, w] of pairs) {
      roll -= w;
      if (roll <= 0) return value;
    }
    return pairs[pairs.length - 1][0];
  }
  fork(label) { return new Rng(this.seedText + ':' + label + ':' + this.int(0, 1e9)); }
}

export function randomSeedText(rng) {
  const words = ['tide', 'ink', 'salt', 'gloom', 'vellum', 'abyss', 'lantern', 'silt',
    'margin', 'quill', 'drown', 'echo', 'brine', 'folio', 'undertow', 'candle'];
  const r = rng || new Rng(String(Date.now()));
  return r.pick(words) + '-' + r.pick(words) + '-' + r.int(10, 99);
}
