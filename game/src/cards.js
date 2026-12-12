// The card pool of The Drowned Archive. Cards are data: a list of effects the
// combat engine interprets, so rewards, shops and upgrades all share one
// definition. Every card has an upgraded form (rest sites, events, relics).

// Effect kinds the engine understands:
//   dmg {n, hits}  block {n}  draw {n}  energy {n}  heal {n}  selfDmg {n}
//   poison/burn/vuln/weak {n} (on target)   strength/dexterity/thorns/regen {n} (on you)
//   dmgIfPoisoned {n}  doublePoison  blockPerEnemy {n}  dmgPerCardInHand {n}
//   addCard {id, where}  exhaustRandom {n}  energyNextTurn {n}  drawNextTurn {n}

function card(id, name, cost, type, rarity, icon, hue, target, text, fx, up) {
  return { id, name, cost, type, rarity, icon, hue, target, text, fx, up };
}

export const CARDS = {};
function def(c) { CARDS[c.id] = c; return c; }

// --- Starter deck -----------------------------------------------------------
def(card('ink-dart', 'Ink Dart', 1, 'attack', 'starter', 'quill', 265, 'enemy',
  'Deal 6 damage.', [{ k: 'dmg', n: 6 }],
  { text: 'Deal 9 damage.', fx: [{ k: 'dmg', n: 9 }] }));
def(card('salt-ward', 'Salt Ward', 1, 'skill', 'starter', 'shield', 190, 'self',
  'Gain 5 Block.', [{ k: 'block', n: 5 }],
  { text: 'Gain 8 Block.', fx: [{ k: 'block', n: 8 }] }));
def(card('undertow', 'Undertow', 2, 'attack', 'starter', 'wave', 205, 'enemy',
  'Deal 8 damage. Apply 2 Weak.', [{ k: 'dmg', n: 8 }, { k: 'weak', n: 2 }],
  { text: 'Deal 11 damage. Apply 3 Weak.', fx: [{ k: 'dmg', n: 11 }, { k: 'weak', n: 3 }] }));

// --- Common -----------------------------------------------------------------
def(card('paper-cut', 'Paper Cut', 0, 'attack', 'common', 'page', 45, 'enemy',
  'Deal 4 damage.', [{ k: 'dmg', n: 4 }],
  { text: 'Deal 7 damage.', fx: [{ k: 'dmg', n: 7 }] }));
def(card('blotting', 'Blotting Paper', 1, 'skill', 'common', 'page', 160, 'self',
  'Gain 7 Block.', [{ k: 'block', n: 7 }],
  { text: 'Gain 10 Block.', fx: [{ k: 'block', n: 10 }] }));
def(card('marginalia', 'Marginalia', 1, 'skill', 'common', 'quill', 280, 'self',
  'Draw 2 cards.', [{ k: 'draw', n: 2 }],
  { text: 'Draw 3 cards.', fx: [{ k: 'draw', n: 3 }] }));
def(card('brine-splash', 'Brine Splash', 1, 'attack', 'common', 'wave', 200, 'all',
  'Deal 5 damage to ALL enemies.', [{ k: 'dmg', n: 5 }],
  { text: 'Deal 8 damage to ALL enemies.', fx: [{ k: 'dmg', n: 8 }] }));
def(card('venom-ink', 'Venom Ink', 1, 'skill', 'common', 'flask', 130, 'enemy',
  'Apply 5 Poison.', [{ k: 'poison', n: 5 }],
  { text: 'Apply 8 Poison.', fx: [{ k: 'poison', n: 8 }] }));
def(card('candle-flare', 'Candle Flare', 1, 'attack', 'common', 'flame', 25, 'enemy',
  'Deal 5 damage. Apply 3 Burn.', [{ k: 'dmg', n: 5 }, { k: 'burn', n: 3 }],
  { text: 'Deal 8 damage. Apply 5 Burn.', fx: [{ k: 'dmg', n: 8 }, { k: 'burn', n: 5 }] }));
def(card('heavy-tome', 'Heavy Tome', 2, 'attack', 'common', 'book', 30, 'enemy',
  'Deal 14 damage.', [{ k: 'dmg', n: 14 }],
  { text: 'Deal 19 damage.', fx: [{ k: 'dmg', n: 19 }] }));
def(card('second-wind', 'Second Wind', 1, 'skill', 'common', 'wave', 175, 'self',
  'Gain 5 Block. Draw 1 card.', [{ k: 'block', n: 5 }, { k: 'draw', n: 1 }],
  { text: 'Gain 8 Block. Draw 1 card.', fx: [{ k: 'block', n: 8 }, { k: 'draw', n: 1 }] }));
def(card('expose', 'Expose the Margin', 1, 'skill', 'common', 'eye', 320, 'enemy',
  'Apply 2 Vulnerable.', [{ k: 'vuln', n: 2 }],
  { text: 'Apply 3 Vulnerable.', fx: [{ k: 'vuln', n: 3 }] }));
def(card('quick-study', 'Quick Study', 0, 'skill', 'common', 'book', 240, 'self',
  'Draw 1 card. Exhaust.', [{ k: 'draw', n: 1 }], { text: 'Draw 2 cards. Exhaust.', fx: [{ k: 'draw', n: 2 }] }))
  .exhaust = true;

// --- Uncommon ---------------------------------------------------------------
def(card('riptide', 'Riptide', 1, 'attack', 'uncommon', 'wave', 210, 'enemy',
  'Deal 4 damage twice.', [{ k: 'dmg', n: 4, hits: 2 }],
  { text: 'Deal 6 damage twice.', fx: [{ k: 'dmg', n: 6, hits: 2 }] }));
def(card('iron-binding', 'Iron Binding', 2, 'skill', 'uncommon', 'shield', 220, 'self',
  'Gain 13 Block.', [{ k: 'block', n: 13 }],
  { text: 'Gain 18 Block.', fx: [{ k: 'block', n: 18 }] }));
def(card('deep-breath', 'Deep Breath', 0, 'skill', 'uncommon', 'wave', 185, 'self',
  'Gain 1 Energy. Exhaust.', [{ k: 'energy', n: 1 }],
  { text: 'Gain 2 Energy. Exhaust.', fx: [{ k: 'energy', n: 2 }] })).exhaust = true;
def(card('siphon-script', 'Siphon Script', 1, 'attack', 'uncommon', 'flask', 300, 'enemy',
  'Deal 7 damage. Heal 3 HP.', [{ k: 'dmg', n: 7 }, { k: 'heal', n: 3 }],
  { text: 'Deal 10 damage. Heal 5 HP.', fx: [{ k: 'dmg', n: 10 }, { k: 'heal', n: 5 }] }));
def(card('thorn-margin', 'Thorn Margin', 1, 'power', 'uncommon', 'thorn', 110, 'self',
  'Gain 3 Thorns.', [{ k: 'thorns', n: 3 }],
  { text: 'Gain 5 Thorns.', fx: [{ k: 'thorns', n: 5 }] }));
def(card('steady-hand', 'Steady Hand', 1, 'power', 'uncommon', 'quill', 50, 'self',
  'Gain 1 Dexterity.', [{ k: 'dexterity', n: 1 }],
  { cost: 0, text: 'Gain 1 Dexterity.', fx: [{ k: 'dexterity', n: 1 }] }));
def(card('rising-ink', 'Rising Ink', 1, 'power', 'uncommon', 'flask', 140, 'self',
  'Gain 2 Strength.', [{ k: 'strength', n: 2 }],
  { text: 'Gain 3 Strength.', fx: [{ k: 'strength', n: 3 }] }));
def(card('floodgate', 'Floodgate', 2, 'skill', 'uncommon', 'shield', 195, 'self',
  'Gain 6 Block for each enemy.', [{ k: 'blockPerEnemy', n: 6 }],
  { text: 'Gain 9 Block for each enemy.', fx: [{ k: 'blockPerEnemy', n: 9 }] }));
def(card('catalyst-page', 'Catalyst Page', 1, 'skill', 'uncommon', 'flask', 125, 'enemy',
  'Double the enemy\'s Poison. Exhaust.', [{ k: 'doublePoison' }],
  { cost: 0, text: 'Double the enemy\'s Poison. Exhaust.', fx: [{ k: 'doublePoison' }] })).exhaust = true;
def(card('lantern-oil', 'Lantern Oil', 1, 'skill', 'uncommon', 'flame', 35, 'all',
  'Apply 4 Burn to ALL enemies.', [{ k: 'burn', n: 4 }],
  { text: 'Apply 6 Burn to ALL enemies.', fx: [{ k: 'burn', n: 6 }] }));
def(card('glimpse-below', 'Glimpse Below', 1, 'skill', 'uncommon', 'eye', 255, 'self',
  'Draw 2 cards. Next turn, draw 1 extra card.', [{ k: 'draw', n: 2 }, { k: 'drawNextTurn', n: 1 }],
  { text: 'Draw 3 cards. Next turn, draw 1 extra card.', fx: [{ k: 'draw', n: 3 }, { k: 'drawNextTurn', n: 1 }] }));
def(card('blood-ink', 'Blood Ink', 0, 'skill', 'uncommon', 'flask', 350, 'self',
  'Lose 3 HP. Gain 2 Energy. Exhaust.', [{ k: 'selfDmg', n: 3 }, { k: 'energy', n: 2 }],
  { text: 'Lose 2 HP. Gain 2 Energy. Exhaust.', fx: [{ k: 'selfDmg', n: 2 }, { k: 'energy', n: 2 }] })).exhaust = true;

// --- Rare -------------------------------------------------------------------
def(card('drowning-word', 'The Drowning Word', 3, 'attack', 'rare', 'wave', 215, 'all',
  'Deal 16 damage to ALL enemies. Apply 2 Vulnerable to ALL.',
  [{ k: 'dmg', n: 16 }, { k: 'vuln', n: 2 }],
  { text: 'Deal 21 damage to ALL enemies. Apply 3 Vulnerable to ALL.',
    fx: [{ k: 'dmg', n: 21 }, { k: 'vuln', n: 3 }] }));
def(card('archivists-rage', "Archivist's Rage", 2, 'power', 'rare', 'flame', 10, 'self',
  'Gain 3 Strength. Gain 1 Dexterity.', [{ k: 'strength', n: 3 }, { k: 'dexterity', n: 1 }],
  { cost: 1, text: 'Gain 3 Strength. Gain 1 Dexterity.', fx: [{ k: 'strength', n: 3 }, { k: 'dexterity', n: 1 }] }));
def(card('final-chapter', 'Final Chapter', 2, 'attack', 'rare', 'book', 275, 'enemy',
  'Deal 10 damage. If the enemy is Poisoned, deal 14 more.',
  [{ k: 'dmg', n: 10 }, { k: 'dmgIfPoisoned', n: 14 }],
  { text: 'Deal 13 damage. If the enemy is Poisoned, deal 18 more.',
    fx: [{ k: 'dmg', n: 13 }, { k: 'dmgIfPoisoned', n: 18 }] }));
def(card('tidal-memory', 'Tidal Memory', 2, 'skill', 'rare', 'eye', 230, 'self',
  'Draw 4 cards. Gain 1 Energy.', [{ k: 'draw', n: 4 }, { k: 'energy', n: 1 }],
  { cost: 1, text: 'Draw 4 cards. Gain 1 Energy.', fx: [{ k: 'draw', n: 4 }, { k: 'energy', n: 1 }] }));
def(card('aegis-of-salt', 'Aegis of Salt', 2, 'power', 'rare', 'shield', 170, 'self',
  'Gain 2 Regen and 4 Thorns.', [{ k: 'regen', n: 2 }, { k: 'thorns', n: 4 }],
  { text: 'Gain 3 Regen and 6 Thorns.', fx: [{ k: 'regen', n: 3 }, { k: 'thorns', n: 6 }] }));
def(card('storm-of-pages', 'Storm of Pages', 2, 'attack', 'rare', 'page', 290, 'enemy',
  'Deal 3 damage for each card in your hand.', [{ k: 'dmgPerCardInHand', n: 3 }],
  { text: 'Deal 4 damage for each card in your hand.', fx: [{ k: 'dmgPerCardInHand', n: 4 }] }));
def(card('inkwell-heart', 'Inkwell Heart', 1, 'power', 'rare', 'flask', 315, 'self',
  'At the start of your turn, gain 1 Energy. (Powers stack.)', [{ k: 'energyPerTurn', n: 1 }],
  { cost: 0, text: 'At the start of your turn, gain 1 Energy. (Powers stack.)', fx: [{ k: 'energyPerTurn', n: 1 }] }));
def(card('borrowed-time', 'Borrowed Time', 0, 'skill', 'rare', 'hourglass', 45, 'self',
  'Next turn, gain 2 Energy and draw 2 extra cards. Exhaust.',
  [{ k: 'energyNextTurn', n: 2 }, { k: 'drawNextTurn', n: 2 }],
  { text: 'Next turn, gain 3 Energy and draw 2 extra cards. Exhaust.',
    fx: [{ k: 'energyNextTurn', n: 3 }, { k: 'drawNextTurn', n: 2 }] })).exhaust = true;

// --- Status / curse-like cards enemies shuffle in ----------------------------
def(card('soggy-page', 'Soggy Page', 1, 'skill', 'status', 'page', 200, 'self',
  'Unplayable. (Clogs your hand.)', [], { text: 'Unplayable.', fx: [] })).unplayable = true;
def(card('dread', 'Dread', 1, 'skill', 'status', 'eye', 260, 'self',
  'Unplayable. At end of turn, lose 2 HP.', [], { text: 'Unplayable.', fx: [] })).unplayable = true;

export const STARTER_DECK = [
  'ink-dart', 'ink-dart', 'ink-dart', 'ink-dart', 'ink-dart',
  'salt-ward', 'salt-ward', 'salt-ward', 'salt-ward', 'undertow',
];

export function rewardPool() {
  return Object.values(CARDS).filter((c) => ['common', 'uncommon', 'rare'].includes(c.rarity));
}

// Roll a card-reward choice: rarity odds shift deeper into the archive.
export function rollCardChoices(rng, floor, count = 3) {
  const rareP = 0.03 + floor * 0.006;
  const uncommonP = 0.34;
  const pool = rewardPool();
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const roll = rng.next();
    const rarity = roll < rareP ? 'rare' : roll < rareP + uncommonP ? 'uncommon' : 'common';
    const options = pool.filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (options.length) chosen.push(rng.pick(options).id);
  }
  return chosen;
}

export function shopPrice(cardDef, rng) {
  const base = { common: 48, uncommon: 78, rare: 150 }[cardDef.rarity] || 60;
  return Math.round(base * (0.9 + rng.next() * 0.25));
}

// A deck entry is {id, up} so upgrades survive shuffles and saves.
export function makeEntry(id, up = false) { return { id, up }; }
export function entryDef(entry) { return CARDS[entry.id]; }
export function entryCost(entry) {
  const d = CARDS[entry.id];
  return entry.up && d.up.cost !== undefined ? d.up.cost : d.cost;
}
export function entryText(entry) {
  const d = CARDS[entry.id];
  return entry.up ? d.up.text : d.text;
}
export function entryFx(entry) {
  const d = CARDS[entry.id];
  return entry.up ? d.up.fx : d.fx;
}
export function entryName(entry) {
  const d = CARDS[entry.id];
  return d.name + (entry.up ? '+' : '');
}
