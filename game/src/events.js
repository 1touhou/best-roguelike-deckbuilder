// Unknown rooms: short choices with real trade-offs. Each choice returns a
// result line and mutates the run through the helpers main.js passes in.

export const EVENTS = [
  {
    id: 'flooded-shrine',
    title: 'The Flooded Shrine',
    art: 'wraith', hue: 180,
    body: 'A shrine to the First Librarian stands knee-deep in black water. ' +
      'Coins from a century of wishes glint under the surface, and something ' +
      'down there is still counting them.',
    choices: [
      { label: 'Wade in and gather the coins', detail: 'Gain 75 gold. Lose 6 HP to the cold.',
        apply: (run, h) => { h.gainGold(75); h.loseHp(6); return 'The water bites, but your pockets sing.'; } },
      { label: 'Leave an offering of your own', detail: 'Lose 40 gold. Heal 18 HP.',
        apply: (run, h) => { h.loseGold(40); h.heal(18); return 'Warmth spreads from the shrine like lamplight.'; } },
      { label: 'Bow and move on', detail: 'Nothing happens.',
        apply: () => 'Some debts are not worth collecting.' },
    ],
  },
  {
    id: 'talking-index',
    title: 'The Talking Index',
    art: 'fiend', hue: 350,
    body: 'A catalogue drawer slides open by itself. "One card," it whispers, ' +
      '"filed under your name. I can improve it. I can also remove it. ' +
      'Choose, little librarian."',
    choices: [
      { label: 'Let it improve a card', detail: 'Upgrade a random card in your deck.',
        apply: (run, h) => h.upgradeRandom() },
      { label: 'Let it remove a card', detail: 'Remove a random card from your deck.',
        apply: (run, h) => h.removeRandom() },
      { label: 'Close the drawer', detail: 'Nothing happens.',
        apply: () => 'The drawer sighs and slides shut.' },
    ],
  },
  {
    id: 'drowned-feast',
    title: 'The Drowned Feast',
    art: 'tome', hue: 35,
    body: 'A reading-room table is set for twelve, plates still full beneath ' +
      'the water. The food looks… preserved. The chairs are all pushed in, ' +
      'waiting.',
    choices: [
      { label: 'Eat', detail: 'Heal 22 HP. Add a Soggy Page to your deck.',
        apply: (run, h) => { h.heal(22); h.addCard('soggy-page'); return 'It tastes of salt and old birthdays.'; } },
      { label: 'Search the sideboard', detail: 'Gain a random potion and 30 gold.',
        apply: (run, h) => { h.gainPotion(); h.gainGold(30); return 'A sealed flask and a forgotten purse.'; } },
      { label: 'Leave the table set', detail: 'Nothing happens.',
        apply: () => 'Twelve chairs watch you go.' },
    ],
  },
  {
    id: 'mirror-of-margins',
    title: 'The Mirror of Margins',
    art: 'scribe', hue: 200,
    body: 'Your reflection is reading a book you have never written. It looks ' +
      'up, annoyed. "You are late," it says. "Trade?"',
    choices: [
      { label: 'Trade blood for knowledge', detail: 'Lose 8 max HP. Gain a random rare card.',
        apply: (run, h) => { h.loseMaxHp(8); return h.gainRareCard(); } },
      { label: 'Trade gold for vigor', detail: 'Lose 60 gold. Gain 8 max HP.',
        apply: (run, h) => { h.loseGold(60); h.gainMaxHp(8); return 'Your reflection pockets the coins and smiles your smile.'; } },
      { label: 'Walk away from yourself', detail: 'Nothing happens.',
        apply: () => 'Behind you, a page turns.' },
    ],
  },
  {
    id: 'sinking-stacks',
    title: 'The Sinking Stacks',
    art: 'golem', hue: 25,
    body: 'A whole aisle is going down slow, shelves groaning. There is time ' +
      'to save one thing before the water takes the rest.',
    choices: [
      { label: 'Save the strongbox', detail: 'Gain 90 gold. Lose 4 HP.',
        apply: (run, h) => { h.gainGold(90); h.loseHp(4); return 'Heavy. Worth it. Probably.'; } },
      { label: 'Save the rare folio', detail: 'Gain a random card reward choice.',
        apply: (run, h) => h.cardRewardChoice() },
      { label: 'Save yourself', detail: 'Heal 10 HP.',
        apply: (run, h) => { h.heal(10); return 'You rest on the stairs and listen to the shelves settle.'; } },
    ],
  },
];

export function rollEvent(rng) {
  return rng.pick(EVENTS);
}
