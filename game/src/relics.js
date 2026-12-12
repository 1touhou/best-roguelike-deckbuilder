// Relics: run-long passive treasures, and potions: one-shot flasks.
// Hooks are named so the combat engine can fire them at the right moment.

export const RELICS = {
  'brass-bookmark': { name: 'Brass Bookmark', icon: 'bookmark', hue: 45,
    text: 'At the start of each combat, gain 6 Block.', hook: 'combatStartBlock', n: 6 },
  'tide-compass': { name: 'Tide Compass', icon: 'compass', hue: 200,
    text: 'Draw 1 extra card on the first turn of each combat.', hook: 'firstTurnDraw', n: 1 },
  'salt-crusted-key': { name: 'Salt-Crusted Key', icon: 'key', hue: 170,
    text: 'Gain 25% more gold from combat.', hook: 'goldBonus', n: 0.25 },
  'ember-lens': { name: 'Ember Lens', icon: 'flame', hue: 20,
    text: 'Your Burn deals +2 damage each tick.', hook: 'burnBonus', n: 2 },
  'venom-quill': { name: 'Venom Quill', icon: 'quill', hue: 130,
    text: 'Whenever you apply Poison, apply 1 more.', hook: 'poisonBonus', n: 1 },
  'iron-spine': { name: 'Iron Spine', icon: 'book', hue: 220,
    text: 'Gain 2 Thorns at the start of each combat.', hook: 'combatStartThorns', n: 2 },
  'drowned-coin': { name: 'Drowned Coin', icon: 'coin', hue: 50,
    text: 'Gain 100 gold now. Shops cost 10% less.', hook: 'shopDiscount', n: 0.1, onGainGold: 100 },
  'heart-of-vellum': { name: 'Heart of Vellum', icon: 'heart', hue: 340,
    text: 'Raise max HP by 12 and heal 12.', hook: 'maxHp', n: 12 },
  'storm-lantern': { name: 'Storm Lantern', icon: 'lantern', hue: 55,
    text: 'Gain 1 Energy on the first turn of each combat.', hook: 'firstTurnEnergy', n: 1 },
  'margin-knife': { name: 'Margin Knife', icon: 'knife', hue: 0,
    text: 'Your first Attack each combat deals 8 extra damage.', hook: 'firstAttackBonus', n: 8 },
  'echoing-bell': { name: 'Echoing Bell', icon: 'bell', hue: 280,
    text: 'Every 3rd card you play each turn, draw 1 card.', hook: 'thirdCardDraw', n: 1 },
  'pilgrims-flask': { name: "Pilgrim's Flask", icon: 'flask', hue: 150,
    text: 'Heal 4 HP after each combat.', hook: 'healAfterCombat', n: 4 },
};

export const POTIONS = {
  'fire-flask': { name: 'Fire Flask', icon: 'flame', hue: 25, target: 'enemy',
    text: 'Deal 20 damage to an enemy.', fx: [{ k: 'dmg', n: 20 }] },
  'ward-tonic': { name: 'Ward Tonic', icon: 'shield', hue: 190, target: 'self',
    text: 'Gain 12 Block.', fx: [{ k: 'block', n: 12 }] },
  'swift-ink': { name: 'Swift Ink', icon: 'quill', hue: 265, target: 'self',
    text: 'Draw 3 cards.', fx: [{ k: 'draw', n: 3 }] },
  'venom-vial': { name: 'Venom Vial', icon: 'flask', hue: 130, target: 'enemy',
    text: 'Apply 10 Poison to an enemy.', fx: [{ k: 'poison', n: 10 }] },
  'surge-draught': { name: 'Surge Draught', icon: 'wave', hue: 205, target: 'self',
    text: 'Gain 2 Energy.', fx: [{ k: 'energy', n: 2 }] },
  'mending-salve': { name: 'Mending Salve', icon: 'heart', hue: 340, target: 'self',
    text: 'Heal 15 HP.', fx: [{ k: 'heal', n: 15 }] },
};

export function rollRelic(rng, owned) {
  const options = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return options.length ? rng.pick(options) : null;
}

export function rollPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}

export function relicValue(run, hook) {
  let total = 0;
  for (const id of run.relics) {
    const r = RELICS[id];
    if (r && r.hook === hook) total += r.n;
  }
  return total;
}
