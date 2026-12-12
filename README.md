# The Drowned Archive

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/1touhou/best-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/1touhou/best-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder in the browser. You are the last librarian of a flooded
archive, descending thirteen floors of drowned stacks with a lantern and a deck
of spell-pages. Read every enemy's intent, spend your 3 energy wisely, draft
new cards after each fight, and choose your road down — elites guarding relics,
rest sites, a drowned merchant, unknown rooms — until you face the Keeper of
the Deep Index.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No build step, no network requests: every script, style and sound is
in the folder.

- **Combat:** click a card to play it; targeted cards then ask for an enemy.
  Keys `1`–`9` select cards, `Space`/`Enter` ends the turn, `Esc` cancels,
  `D` views your deck. Draw and discard piles (with counts) flank your hand;
  the brass orb is your energy.
- **Statuses:** Poison and Burn tick down, Vulnerable takes +50% damage, Weak
  deals −25%, plus Strength, Dexterity, Thorns, Regen and Frail.
- **The run:** a branching map of battles, elites, events, shops, rest sites
  and treasure, ending at the boss. Draft from 32 cards (attack / skill /
  power, three rarities, every card upgradeable), collect 12 relics and
  potions, remove dead cards at the shop, and heal or upgrade at rest sites.
- **Seeds & ascension:** every run is reproducible from its seed string. Win to
  unlock ascensions that make the archive meaner.

## Layout

- `game/index.html`, `game/style.css` — page and presentation
- `game/src/cards.js` — the 32-card pool as data (effects, rarities, upgrades)
- `game/src/enemies.js` — 11 enemy types with telegraphed intent patterns
- `game/src/combat.js` — turn engine: energy, piles, statuses, enemy phase
- `game/src/map.js` — branching 13-floor descent map generator
- `game/src/relics.js`, `game/src/events.js` — relics, potions, unknown rooms
- `game/src/art.js` — all art as inline SVG (creatures, icons, backdrop)
- `game/src/audio.js` — synthesized WebAudio effects and ambient pad
- `game/src/ui.js`, `game/src/main.js` — rendering helpers and the run state machine
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`

Run the entry program locally with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. All names, art, sounds and text are original.
