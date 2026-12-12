// The denizens of the flooded stacks. Each enemy telegraphs its intent — the
// icon above its head — and follows a move pattern the player can learn.

export const ENEMIES = {
  'ink-mite': {
    name: 'Ink Mite', hp: [14, 18], art: 'mite', hue: 265, scale: 0.8,
    moves: [
      { kind: 'attack', dmg: 5, weight: 3, label: 'Nibble' },
      { kind: 'attack', dmg: 3, hits: 2, weight: 2, label: 'Scritch' },
    ],
  },
  'soggy-tome': {
    name: 'Soggy Tome', hp: [24, 30], art: 'tome', hue: 35, scale: 1,
    moves: [
      { kind: 'attack', dmg: 8, weight: 3, label: 'Slam Shut' },
      { kind: 'buff', strength: 2, weight: 1, label: 'Swell' },
      { kind: 'debuff', status: 'weak', n: 1, weight: 2, label: 'Milfoil Stink' },
    ],
  },
  'candle-wisp': {
    name: 'Candle Wisp', hp: [18, 23], art: 'wisp', hue: 30, scale: 0.9,
    moves: [
      { kind: 'attack', dmg: 6, burn: 2, weight: 3, label: 'Guttering Flame' },
      { kind: 'attack', dmg: 10, weight: 2, label: 'Flare' },
    ],
  },
  'margin-rat': {
    name: 'Margin Rat', hp: [20, 26], art: 'rat', hue: 90, scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 7, weight: 3, label: 'Gnaw' },
      { kind: 'attack', dmg: 4, hits: 3, weight: 2, label: 'Frenzy' },
      { kind: 'debuff', status: 'frail', n: 1, weight: 1, label: 'Chew the Binding' },
    ],
  },
  'drowned-scribe': {
    name: 'Drowned Scribe', hp: [34, 42], art: 'scribe', hue: 200, scale: 1.1,
    moves: [
      { kind: 'attack', dmg: 11, weight: 3, label: 'Final Sentence' },
      { kind: 'debuff', status: 'vuln', n: 2, weight: 2, label: 'Red Ink' },
      { kind: 'curse', card: 'dread', weight: 1, label: 'Whisper Dread' },
    ],
  },
  'shelf-golem': {
    name: 'Shelf Golem', hp: [52, 62], art: 'golem', hue: 25, scale: 1.25,
    moves: [
      { kind: 'attack', dmg: 13, weight: 3, label: 'Topple' },
      { kind: 'defend', block: 12, weight: 2, label: 'Brace the Stacks' },
      { kind: 'attack', dmg: 7, hits: 2, weight: 2, label: 'Avalanche of Books' },
    ],
  },
  'salt-wraith': {
    name: 'Salt Wraith', hp: [38, 46], art: 'wraith', hue: 180, scale: 1.1,
    moves: [
      { kind: 'attack', dmg: 9, weight: 3, label: 'Brine Touch' },
      { kind: 'debuff', status: 'weak', n: 2, weight: 2, label: 'Withering Glare' },
      { kind: 'buff', strength: 3, weight: 1, label: 'Crystallise' },
    ],
  },
  'bell-jelly': {
    name: 'Bell Jelly', hp: [30, 38], art: 'jelly', hue: 315, scale: 1.05,
    moves: [
      { kind: 'attack', dmg: 6, poison: 3, weight: 3, label: 'Sting' },
      { kind: 'attack', dmg: 12, weight: 2, label: 'Toll' },
      { kind: 'curse', card: 'soggy-page', weight: 1, label: 'Soak the Pages' },
    ],
  },
  // Elites
  'catalogue-fiend': {
    name: 'Catalogue Fiend', hp: [78, 88], art: 'fiend', hue: 350, scale: 1.35, elite: true,
    moves: [
      { kind: 'attack', dmg: 14, weight: 3, label: 'Misfiled' },
      { kind: 'attack', dmg: 6, hits: 3, weight: 2, label: 'Index of Pain' },
      { kind: 'buff', strength: 2, weight: 1, label: 'Cross-Reference' },
      { kind: 'debuff', status: 'frail', n: 2, weight: 1, label: 'Torn Card' },
    ],
  },
  'the-binder': {
    name: 'The Binder', hp: [92, 104], art: 'binder', hue: 280, scale: 1.4, elite: true,
    moves: [
      { kind: 'attack', dmg: 16, weight: 3, label: 'Press' },
      { kind: 'defend', block: 16, strength: 1, weight: 2, label: 'Rebind' },
      { kind: 'curse', card: 'dread', weight: 1, label: 'Seal in Leather' },
    ],
  },
  // Boss
  'keeper-of-the-deep': {
    name: 'Keeper of the Deep Index', hp: [190, 190], art: 'keeper', hue: 230, scale: 1.42, boss: true,
    moves: [
      { kind: 'attack', dmg: 15, weight: 3, label: 'Undertow of Names' },
      { kind: 'attack', dmg: 7, hits: 3, weight: 2, label: 'A Thousand Cuts' },
      { kind: 'debuff', status: 'vuln', n: 2, weight: 1, label: 'Struck from the Record' },
      { kind: 'buff', strength: 2, weight: 1, label: 'The Water Rises' },
      { kind: 'curse', card: 'dread', weight: 1, label: 'Read Aloud' },
    ],
  },
};

// Encounter tables by depth: early floors are gentle, deep floors are not.
export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['keeper-of-the-deep'];
  if (kind === 'elite') return [rng.pick(['catalogue-fiend', 'the-binder'])];
  const early = [['ink-mite', 'ink-mite'], ['soggy-tome'], ['candle-wisp', 'ink-mite'],
    ['margin-rat'], ['ink-mite', 'ink-mite', 'ink-mite']];
  const mid = [['soggy-tome', 'candle-wisp'], ['margin-rat', 'margin-rat'],
    ['drowned-scribe'], ['bell-jelly', 'ink-mite'], ['shelf-golem'],
    ['salt-wraith'], ['candle-wisp', 'candle-wisp']];
  const deep = [['drowned-scribe', 'margin-rat'], ['shelf-golem', 'ink-mite'],
    ['salt-wraith', 'bell-jelly'], ['drowned-scribe', 'candle-wisp'],
    ['shelf-golem', 'soggy-tome'], ['bell-jelly', 'bell-jelly']];
  const table = floor <= 3 ? early : floor <= 8 ? mid : deep;
  return rng.pick(table).slice();
}

export function spawnEnemy(rng, id, ascension) {
  const def = ENEMIES[id];
  const hpScale = 1 + ascension * 0.08;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * hpScale);
  return {
    id, def, name: def.name, hp, maxHp: hp, block: 0,
    statuses: {}, strength: 0, intent: null, lastMove: null, turn: 0,
  };
}

// Choose next intent, avoiding the same move three times in a row.
export function rollIntent(rng, enemy, ascension) {
  const moves = enemy.def.moves;
  let move = rng.weighted(moves.map((m) => [m, m.weight]));
  if (enemy.lastMove === move && enemy.repeat >= 2 && moves.length > 1) {
    move = moves.find((m) => m !== move);
  }
  enemy.repeat = enemy.lastMove === move ? (enemy.repeat || 0) + 1 : 0;
  enemy.lastMove = move;
  const dmgBonus = ascension >= 2 ? 1 : 0;
  enemy.intent = { ...move, dmg: move.dmg ? move.dmg + dmgBonus : move.dmg };
  return enemy.intent;
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  switch (m.kind) {
    case 'attack': {
      const per = Math.max(0, m.dmg + enemy.strength);
      return m.hits > 1 ? `${per}×${m.hits}` : `${per}`;
    }
    case 'defend': return 'Block';
    case 'buff': return 'Buff';
    case 'debuff': return 'Debuff';
    case 'curse': return 'Curse';
    default: return '?';
  }
}
