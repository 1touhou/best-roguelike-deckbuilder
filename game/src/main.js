// The Drowned Archive — a roguelike deckbuilder. You are the last librarian,
// descending thirteen flooded floors to face the Keeper of the Deep Index.
// Build a deck from spell-pages, read enemy intents, spend energy wisely,
// and choose your road down: elites for relics, rest sites, shops, unknowns.

import { Rng, randomSeedText } from './rng.js';
import { CARDS, STARTER_DECK, makeEntry, rollCardChoices, shopPrice, entryName } from './cards.js';
import { rollEncounter } from './enemies.js';
import { RELICS, POTIONS, rollRelic, rollPotion, relicValue } from './relics.js';
import { generateMap, reachableNodes, NODE_TYPES, FLOORS } from './map.js';
import {
  startCombat, playCard, canPlay, endPlayerTurn, drainEvents, applyEffects, checkCombatEnd,
} from './combat.js';
import { rollEvent } from './events.js';
import { backdropSvg, creatureArt, heroArt, icon } from './art.js';
import { cardHtml, statusChips, intentHtml, hpLine, topbarHtml, spawnFloater, elementCenter, esc } from './ui.js';
import { sfx, ensureAudio, setMuted, isMuted, startAmbient } from './audio.js';

const screenEl = document.getElementById('screen');
const topbarEl = document.getElementById('topbar');
const overlayEl = document.getElementById('overlay');
const floatersEl = document.getElementById('floaters');
const tooltipEl = document.getElementById('tooltip');
document.getElementById('backdrop').innerHTML = backdropSvg();

let run = null;
let rng = null;
let screen = 'title';
let combat = null;
let selectedCard = null;   // hand index awaiting a target
let armedPotion = null;    // potion slot awaiting a target
let combatLog = [];
let pendingReward = null;
let shopStock = null;
let currentEvent = null;
let picker = null;         // {mode: 'upgrade'|'remove', after: fn}
let ascensionChoice = 0;
let unlockedAscension = 0;
try { unlockedAscension = Number(localStorage.getItem('drowned-archive-ascension') || 0); } catch { /* private mode */ }

// ---------------------------------------------------------------- run setup
function newRun(seedText, ascension) {
  rng = new Rng(seedText);
  run = {
    seed: seedText,
    ascension,
    hp: 72, maxHp: 72,
    gold: 99,
    deck: STARTER_DECK.map((id) => makeEntry(id)),
    relics: [],
    potions: [],
    floor: 0,
    map: generateMap(rng.fork('map')),
    currentNode: null,
    visited: new Set(),
    stats: { kills: 0, elites: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0 },
    startedAt: Date.now(),
  };
  if (ascension >= 1) run.hp = Math.round(run.maxHp * 0.9);
  combat = null;
  screen = 'map';
  render();
}

function gainRelic(id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  const r = RELICS[id];
  if (r.onGainGold) { run.gold += r.onGainGold; run.stats.goldEarned += r.onGainGold; }
  if (r.hook === 'maxHp') { run.maxHp += r.n; run.hp += r.n; }
  sfx.relic();
}

function gainPotion(id) {
  if (run.potions.length >= 3) return false;
  run.potions.push(id || rollPotion(rng));
  return true;
}

// ------------------------------------------------------------------- render
function render() {
  topbarEl.innerHTML = topbarHtml(run, screen);
  bindTopbar();
  if (screen === 'title') renderTitle();
  else if (screen === 'map') renderMap(false);
  else if (screen === 'combat') renderCombat();
  else if (screen === 'reward') renderReward();
  else if (screen === 'shop') renderShop();
  else if (screen === 'rest') renderRest();
  else if (screen === 'event') renderEvent();
  else if (screen === 'treasure') renderTreasure();
  else if (screen === 'end') renderEnd();
}

function bindTopbar() {
  topbarEl.querySelector('[data-action="mute"]')?.addEventListener('click', () => {
    ensureAudio(); setMuted(!isMuted()); sfx.click();
  });
  topbarEl.querySelector('[data-action="deck"]')?.addEventListener('click', () => showDeck());
  topbarEl.querySelector('[data-action="map-view"]')?.addEventListener('click', () => showMapOverlay());
  topbarEl.querySelectorAll('[data-potion]').forEach((el) => {
    el.addEventListener('click', () => usePotion(Number(el.dataset.potion)));
  });
}

// -------------------------------------------------------------------- title
function renderTitle() {
  const seed = randomSeedText();
  screenEl.innerHTML = `<div class="center-screen">
    <div>
      <h1 class="game-title">The Drowned Archive</h1>
      <p class="subtitle">Thirteen flooded floors. One lantern. A deck of spell-pages
      against everything the water has read. Descend, and face the Keeper of the Deep Index.</p>
    </div>
    <div class="seed-row">
      <label for="seed-input">Run seed</label>
      <input id="seed-input" value="${esc(seed)}" maxlength="40">
      <button class="btn" id="reroll-seed">Reroll</button>
    </div>
    <div class="ascension-row">
      <span>Ascension</span>
      <button class="btn" id="asc-down" ${ascensionChoice <= 0 ? 'disabled' : ''}>−</button>
      <b id="asc-value">${ascensionChoice}</b>
      <button class="btn" id="asc-up" ${ascensionChoice >= unlockedAscension ? 'disabled' : ''}>+</button>
      <span style="color:#bcd8e2;font-size:14px">${unlockedAscension > 0
        ? `unlocked up to ${unlockedAscension} — harder archive, greater glory`
        : 'win a run to unlock harder ascensions'}</span>
    </div>
    <button class="btn primary" id="start-run" style="font-size:23px;padding:15px 46px">Begin the Descent</button>
    <div class="howto">
      <div class="tip"><b>Read the intents</b>Every enemy telegraphs its next move above its head.
        Block the big hits, race the buffers, ignore the rest.</div>
      <div class="tip"><b>Spend energy, build a deck</b>3 energy a turn, 5 cards a hand.
        Win fights to draft from ${Object.keys(CARDS).length} spell-pages — poison, burn, thorns, powers.</div>
      <div class="tip"><b>Choose your road</b>Elites guard relics. Rest sites heal or upgrade.
        Shops sell cards and remove dead weight. Unknown rooms gamble.</div>
      <div class="tip"><b>Keyboard &amp; mouse</b><kbd>1</kbd>–<kbd>9</kbd> select a card, click an enemy to strike,
        <kbd>Space</kbd> ends the turn, <kbd>D</kbd> views your deck.</div>
    </div>
  </div>`;
  document.getElementById('reroll-seed').addEventListener('click', () => {
    document.getElementById('seed-input').value = randomSeedText();
    sfx.click();
  });
  document.getElementById('asc-down').addEventListener('click', () => { ascensionChoice--; render(); });
  document.getElementById('asc-up').addEventListener('click', () => { ascensionChoice++; render(); });
  document.getElementById('start-run').addEventListener('click', () => {
    ensureAudio(); startAmbient(); sfx.relic();
    const seedText = document.getElementById('seed-input').value.trim() || randomSeedText();
    newRun(seedText, ascensionChoice);
  });
}

// ---------------------------------------------------------------------- map
function mapBoardHtml(interactive) {
  const { nodes } = run.map;
  const reachable = interactive ? reachableNodes(run.map, run.currentNode) : [];
  let edges = '';
  for (const node of Object.values(nodes)) {
    for (const nextId of node.next) {
      const next = nodes[nextId];
      const onPath = run.visited.has(node.id) && (run.visited.has(nextId) || reachable.includes(nextId));
      edges += `<line x1="${node.x * 100}%" y1="${6 + (1 - node.y) * 90}%" x2="${next.x * 100}%" y2="${6 + (1 - next.y) * 90}%"
        stroke="${onPath ? '#e8c468' : 'rgba(150,200,220,0.34)'}" stroke-width="${onPath ? 3.5 : 2}"
        stroke-dasharray="${onPath ? '0' : '5 6'}"/>`;
    }
  }
  let nodesHtml = '';
  for (const node of Object.values(nodes)) {
    const type = NODE_TYPES[node.type];
    const classes = ['map-node'];
    if (node.type === 'boss') classes.push('boss-node');
    if (run.visited.has(node.id)) classes.push('visited');
    if (run.currentNode === node.id) classes.push('current');
    if (reachable.includes(node.id)) classes.push('reachable');
    const size = node.type === 'boss' ? 34 : 23;
    nodesHtml += `<div class="${classes.join(' ')}" style="--hue:${type.hue};left:${node.x * 100}%;top:${6 + (1 - node.y) * 90}%"
      ${reachable.includes(node.id) ? `data-node="${node.id}"` : ''}
      data-tip="<b>${type.name}</b><br>${nodeTip(node.type)}">
      ${icon(type.icon, size)}${node.type === 'boss' ? `<span class="node-label">${type.name}</span>` : ''}</div>`;
  }
  return `<div class="map-board"><svg class="edges">${edges}</svg>${nodesHtml}</div>`;
}

function nodeTip(type) {
  return {
    battle: 'A fight. Win gold and draft a card.',
    elite: 'A hard fight. Win a relic.',
    event: 'An unknown room. Something will happen.',
    shop: 'Buy cards, relics and potions. Remove a card.',
    rest: 'Heal, or upgrade a card.',
    treasure: 'A relic and gold, unguarded. Probably.',
    boss: 'The Keeper of the Deep Index. End the run — or be ended.',
  }[type] || '';
}

function renderMap() {
  const legend = Object.values(NODE_TYPES).map((t) =>
    `<span style="color:hsl(${t.hue} 75% 78%)">${icon(t.icon, 17)} ${t.name}</span>`).join('');
  screenEl.innerHTML = `<div class="map-wrap">
    <div class="map-title">The Descent — Floor ${run.floor + 1} of ${FLOORS + 1}</div>
    <div class="map-sub">${run.currentNode ? 'Choose your next room. The water is rising.' : 'Choose where to enter the flooded stacks.'}</div>
    ${mapBoardHtml(true)}
    <div class="map-legend">${legend}</div>
  </div>`;
  screenEl.querySelectorAll('[data-node]').forEach((el) => {
    el.addEventListener('click', () => enterNode(el.dataset.node));
  });
}

function showMapOverlay() {
  overlayEl.innerHTML = `<div class="modal-backdrop">
    <h2 class="screen-title">The Descent</h2>
    ${mapBoardHtml(false)}
    <button class="btn primary" id="close-overlay">Close</button>
  </div>`;
  document.getElementById('close-overlay').addEventListener('click', closeOverlay);
}

function closeOverlay() { overlayEl.innerHTML = ''; picker = null; }

function enterNode(nodeId) {
  ensureAudio(); startAmbient();
  const node = run.map.nodes[nodeId];
  run.currentNode = nodeId;
  run.visited.add(nodeId);
  run.floor = node.row;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const kind = node.type;
    combat = startCombat(run, rng.fork('combat-' + nodeId), rollEncounter(rng, node.row, kind), kind);
    combatLog = [`${kind === 'boss' ? 'The Keeper rises from the index.' : kind === 'elite' ? 'An elite guards this room!' : 'Something stirs between the shelves…'}`];
    selectedCard = null; armedPotion = null;
    screen = 'combat';
    render();
    replayEvents();
  } else if (node.type === 'shop') {
    shopStock = makeShopStock();
    screen = 'shop'; render();
  } else if (node.type === 'rest') {
    screen = 'rest'; render();
  } else if (node.type === 'event') {
    currentEvent = { def: rollEvent(rng), result: null };
    screen = 'event'; render();
  } else if (node.type === 'treasure') {
    pendingReward = { relic: rollRelic(rng, run.relics), gold: rng.int(35, 65), taken: false };
    screen = 'treasure'; render();
  }
}

function backToMap() {
  combat = null; pendingReward = null; shopStock = null; currentEvent = null;
  screen = 'map';
  render();
}

// ------------------------------------------------------------------- combat
function playerStatuses() {
  const p = combat.player;
  return {
    strength: p.strength, dexterity: p.dexterity, thorns: p.thorns, regen: p.regen,
    energyPerTurn: p.energyPerTurn, weak: p.weak, vuln: p.vuln, frail: p.frail,
    poisonPlayer: p.poisonPlayer || 0, burnPlayer: p.burnPlayer || 0,
  };
}

function renderCombat() {
  const p = combat.player;
  const targeting = selectedCard !== null || armedPotion !== null;
  const enemies = combat.enemies.map((enemy, i) => `
    <div class="combatant enemy ${enemy.dead ? 'dead' : ''} ${targeting && !enemy.dead ? 'targetable' : ''}"
         data-enemy="${i}" style="--scale:${enemy.def.scale}">
      ${enemy.dead ? '' : intentHtml(enemy)}
      ${creatureArt(enemy.def.art, enemy.def.hue)}
      <div class="nameplate">
        <div class="cname">${esc(enemy.name)}</div>
        ${hpLine(enemy.hp, enemy.maxHp, enemy.block)}
        <div class="status-row">${statusChips({ ...enemy.statuses, strength: enemy.strength })}</div>
      </div>
    </div>`).join('');
  const handCount = combat.hand.length;
  const hand = combat.hand.map((entry, i) => {
    const def = CARDS[entry.id];
    const mid = (handCount - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    const classes = [
      canPlay(run, combat, i) ? '' : (def.unplayable ? '' : 'too-expensive'),
      selectedCard === i ? 'selected raised' : '',
    ].join(' ');
    return cardHtml(entry, classes,
      `data-hand="${i}" style="--hue:${def.hue};transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}"`);
  }).join('');
  const log = combatLog.slice(0, 6).map((line) => `<div>${esc(line)}</div>`).join('');
  screenEl.innerHTML = `<div id="combat">
    <div class="turn-banner">Turn ${combat.turn} · ${combat.kind === 'boss' ? 'The Keeper of the Deep Index' : combat.kind === 'elite' ? 'Elite Battle' : 'Battle'}</div>
    <div class="combat-log">${log}</div>
    <div class="battlefield">
      <div class="hero-side">
        <div class="combatant" data-hero="1">
          ${heroArt()}
          <div class="nameplate">
            <div class="cname">The Librarian</div>
            ${hpLine(run.hp, run.maxHp, p.block)}
            <div class="status-row">${statusChips(playerStatuses())}</div>
          </div>
        </div>
      </div>
      <div class="enemy-side">${enemies}</div>
    </div>
    ${targeting ? `<div class="target-hint">${armedPotion !== null ? 'Choose an enemy for the potion' : 'Choose an enemy'} — <kbd>Esc</kbd> to cancel</div>` : ''}
    <div class="hand-zone">
      <div class="energy-orb"><span class="energy-num">${combat.energy}/${combat.maxEnergy + p.energyPerTurn}</span><span class="energy-word">Energy</span></div>
      <div class="pile draw-pile" data-pile="draw" data-tip="<b>Draw pile</b><br>${combat.drawPile.length} cards. Click to view (shuffled order hidden).">
        <div class="pile-stack">${icon('book', 34)}<span class="pile-count">${combat.drawPile.length}</span></div>
        <div class="pile-label">Draw</div>
      </div>
      <div class="hand">${hand}</div>
      <div class="pile discard-pile" data-pile="discard" data-tip="<b>Discard pile</b><br>${combat.discardPile.length} cards. Reshuffled into your draw pile when it runs out.">
        <div class="pile-stack">${icon('page', 34)}<span class="pile-count">${combat.discardPile.length}</span></div>
        <div class="pile-label">Discard</div>
      </div>
      <button class="btn primary end-turn" id="end-turn" ${combat.over ? 'disabled' : ''}>End Turn</button>
    </div>
  </div>`;
  screenEl.querySelectorAll('[data-hand]').forEach((el) => {
    el.addEventListener('click', () => clickHandCard(Number(el.dataset.hand)));
  });
  screenEl.querySelectorAll('[data-enemy]').forEach((el) => {
    el.addEventListener('click', () => clickEnemy(Number(el.dataset.enemy)));
  });
  screenEl.querySelector('#end-turn')?.addEventListener('click', doEndTurn);
  screenEl.querySelectorAll('[data-pile]').forEach((el) => {
    el.addEventListener('click', () => {
      const pile = el.dataset.pile === 'draw' ? combat.drawPile : combat.discardPile;
      showCardList(el.dataset.pile === 'draw' ? 'Draw Pile' : 'Discard Pile', pile);
    });
  });
}

function clickHandCard(i) {
  if (!combat || combat.over) return;
  ensureAudio();
  const entry = combat.hand[i];
  if (!entry) return;
  const def = CARDS[entry.id];
  if (!canPlay(run, combat, i)) { sfx.denied(); return; }
  if (def.target === 'enemy' && combat.enemies.filter((e) => !e.dead).length > 1) {
    selectedCard = selectedCard === i ? null : i;
    armedPotion = null;
    sfx.click();
    render();
    return;
  }
  const target = combat.enemies.find((e) => !e.dead);
  doPlayCard(i, target);
}

function clickEnemy(i) {
  const enemy = combat.enemies[i];
  if (!enemy || enemy.dead) return;
  if (armedPotion !== null) {
    const slot = armedPotion;
    armedPotion = null;
    throwPotion(slot, enemy);
    return;
  }
  if (selectedCard !== null) {
    const handIndex = selectedCard;
    selectedCard = null;
    doPlayCard(handIndex, enemy);
  }
}

function doPlayCard(handIndex, target) {
  const entry = combat.hand[handIndex];
  if (playCard(run, combat, handIndex, target)) {
    run.stats.cardsPlayed++;
    logLine(`Played ${entryName(entry)}.`);
  }
  render();
  replayEvents();
  afterCombatAction();
}

function doEndTurn() {
  if (!combat || combat.over) return;
  ensureAudio();
  selectedCard = null; armedPotion = null;
  endPlayerTurn(run, combat);
  logLine(`— Turn ${combat.turn} —`);
  render();
  replayEvents();
  afterCombatAction();
}

function afterCombatAction() {
  if (!combat || !combat.over) return;
  if (!combat.won) {
    sfx.defeat();
    setTimeout(() => { screen = 'end'; render(); }, 900);
    return;
  }
  run.stats.kills += combat.enemies.length;
  if (combat.kind === 'elite') run.stats.elites++;
  const heal = relicValue(run, 'healAfterCombat');
  if (heal > 0) run.hp = Math.min(run.maxHp, run.hp + heal);
  sfx.victory();
  if (combat.kind === 'boss') {
    setTimeout(() => { screen = 'end'; render(); }, 1100);
    return;
  }
  const goldBase = combat.kind === 'elite' ? rng.int(38, 55) : rng.int(14, 26);
  const gold = Math.round(goldBase * (1 + relicValue(run, 'goldBonus')));
  pendingReward = {
    gold,
    potion: rng.chance(0.38) ? rollPotion(rng) : null,
    relic: combat.kind === 'elite' ? rollRelic(rng, run.relics) : null,
    cards: rollCardChoices(rng, run.floor),
    cardTaken: false,
  };
  setTimeout(() => { screen = 'reward'; render(); }, 850);
}

function logLine(text) {
  combatLog.unshift(text);
  combatLog = combatLog.slice(0, 8);
}

// Replay engine events as floating numbers, shakes and sounds.
function replayEvents() {
  if (!combat) return;
  const events = drainEvents(combat);
  let delay = 0;
  for (const ev of events) {
    const at = delay;
    delay += ev.type === 'damage' ? 90 : 30;
    setTimeout(() => {
      if (ev.type === 'sound') { sfx[ev.name]?.(); return; }
      const anchor = ev.who === 'player'
        ? screenEl.querySelector('[data-hero]')
        : (() => {
            const idx = combat.enemies.indexOf(ev.who);
            return idx >= 0 ? screenEl.querySelector(`[data-enemy="${idx}"]`) : null;
          })();
      if (!anchor) return;
      const { x, y } = elementCenter(anchor);
      if (ev.type === 'damage') {
        anchor.classList.remove('hit'); void anchor.offsetWidth; anchor.classList.add('hit');
        if (ev.n > 0) {
          spawnFloater(floatersEl, x, y, `-${ev.n}`,
            ev.kind === 'poison' ? 'poison' : ev.kind === 'burn' ? 'burn' : ev.n >= 14 ? 'dmg-big' : 'dmg');
          if (ev.who !== 'player') run.stats.damageDealt += ev.n;
        } else if (ev.blocked > 0) {
          spawnFloater(floatersEl, x, y, 'Blocked', 'block');
        }
        if (ev.n >= 14) sfx.heavyHit();
      } else if (ev.type === 'heal') {
        spawnFloater(floatersEl, x, y, `+${ev.n} HP`, 'heal');
      } else if (ev.type === 'block' && ev.n > 0) {
        spawnFloater(floatersEl, x, y, `+${ev.n} Block`, 'block');
      } else if (ev.type === 'status') {
        spawnFloater(floatersEl, x, y - 30, `+${ev.n} ${ev.status}`, 'status');
      } else if (ev.type === 'enemyAct') {
        anchor.classList.add('acting');
        setTimeout(() => anchor.classList.remove('acting'), 500);
        logLine(`${ev.who.name}: ${ev.move.label}.`);
        const logEl = screenEl.querySelector('.combat-log');
        if (logEl) logEl.innerHTML = combatLog.slice(0, 6).map((l) => `<div>${esc(l)}</div>`).join('');
      } else if (ev.type === 'curse') {
        logLine(`A ${CARDS[ev.card]?.name || 'curse'} was shuffled into your discard pile.`);
      }
    }, at);
  }
}

// ------------------------------------------------------------------ potions
function usePotion(slot) {
  if (!run || screen !== 'combat' || !combat || combat.over) {
    if (screen !== 'combat') sfx.denied();
    return;
  }
  ensureAudio();
  const id = run.potions[slot];
  if (!id) return;
  const potion = POTIONS[id];
  if (potion.target === 'enemy' && combat.enemies.filter((e) => !e.dead).length > 1) {
    armedPotion = armedPotion === slot ? null : slot;
    selectedCard = null;
    render();
    return;
  }
  throwPotion(slot, combat.enemies.find((e) => !e.dead));
}

function throwPotion(slot, target) {
  const id = run.potions[slot];
  if (!id) return;
  run.potions.splice(slot, 1);
  const potion = POTIONS[id];
  sfx.potion();
  logLine(`Used ${potion.name}.`);
  applyEffects(run, combat, potion.fx, { target: potion.target, type: 'skill' }, target);
  checkCombatEnd(run, combat);
  render();
  replayEvents();
  afterCombatAction();
}

// ------------------------------------------------------------------- reward
function renderReward() {
  const r = pendingReward;
  const cards = r.cardTaken ? '' : r.cards.map((id, i) =>
    cardHtml(makeEntry(id), '', `data-reward-card="${i}"`)).join('');
  screenEl.innerHTML = `<div class="center-screen">
    <h2 class="screen-title">Victory — Spoils of the Stacks</h2>
    <div class="reward-line">${icon('coin', 24)} <b>${r.gold} gold</b>
      ${r.potion ? `&nbsp;·&nbsp; ${icon(POTIONS[r.potion].icon, 22)} ${esc(POTIONS[r.potion].name)}${run.potions.length >= 3 ? ' (potion belt full)' : ''}` : ''}
      ${r.relic ? `&nbsp;·&nbsp; ${icon(RELICS[r.relic].icon, 22)} <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ''}
    </div>
    ${r.cardTaken ? '<p class="subtitle">Card added to your deck.</p>'
      : '<p class="subtitle">Draft one spell-page into your deck, or skip to keep it lean.</p>'}
    <div class="choice-row">${cards}</div>
    <div style="display:flex;gap:14px">
      ${r.cardTaken ? '' : '<button class="btn" id="skip-card">Skip card</button>'}
      <button class="btn primary" id="take-rewards" style="font-size:19px;padding:12px 34px">Take Spoils &amp; Descend</button>
    </div>
  </div>`;
  screenEl.querySelectorAll('[data-reward-card]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = r.cards[Number(el.dataset.rewardCard)];
      run.deck.push(makeEntry(id));
      r.cardTaken = true;
      sfx.playCard();
      render();
    });
  });
  document.getElementById('skip-card')?.addEventListener('click', () => { r.cardTaken = true; render(); });
  document.getElementById('take-rewards').addEventListener('click', () => {
    run.gold += r.gold;
    run.stats.goldEarned += r.gold;
    if (r.potion) gainPotion(r.potion);
    if (r.relic) gainRelic(r.relic);
    sfx.gold();
    backToMap();
  });
}

// --------------------------------------------------------------------- shop
function makeShopStock() {
  const discount = 1 - relicValue(run, 'shopDiscount');
  const cardIds = rollCardChoices(rng, run.floor + 2, 3);
  // One guaranteed uncommon-or-better slot makes shops exciting.
  return {
    cards: cardIds.map((id) => ({ id, price: Math.round(shopPrice(CARDS[id], rng) * discount), sold: false })),
    relic: (() => { const id = rollRelic(rng, run.relics); return id ? { id, price: Math.round(rng.int(140, 185) * discount), sold: false } : null; })(),
    potion: { id: rollPotion(rng), price: Math.round(rng.int(42, 58) * discount), sold: false },
    removePrice: Math.round(75 * discount),
    removed: false,
  };
}

function priceTag(price) {
  return `<span class="price-tag ${run.gold < price ? 'cant' : ''}">${icon('coin', 17)} ${price}</span>`;
}

function renderShop() {
  const s = shopStock;
  const cardItems = s.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(makeEntry(item.id), '', `data-shop-card="${i}"`)}
      ${item.sold ? '<span class="price-tag">Sold</span>' : priceTag(item.price)}
    </div>`).join('');
  const relicItem = s.relic ? `
    <div class="shop-item ${s.relic.sold ? 'sold' : ''}">
      <div class="shop-ware" style="--hue:${RELICS[s.relic.id].hue}" data-shop-relic="1">
        <div style="color:hsl(${RELICS[s.relic.id].hue} 85% 80%)">${icon(RELICS[s.relic.id].icon, 62)}</div>
        <div class="ware-name">${esc(RELICS[s.relic.id].name)}</div>
        <div class="card-type">relic</div>
        <div class="ware-text">${esc(RELICS[s.relic.id].text)}</div>
      </div>
      ${s.relic.sold ? '<span class="price-tag">Sold</span>' : priceTag(s.relic.price)}
    </div>` : '';
  const potionItem = `
    <div class="shop-item ${s.potion.sold ? 'sold' : ''}">
      <div class="shop-ware" style="--hue:${POTIONS[s.potion.id].hue}" data-shop-potion="1">
        <div style="color:hsl(${POTIONS[s.potion.id].hue} 85% 80%)">${icon(POTIONS[s.potion.id].icon, 62)}</div>
        <div class="ware-name">${esc(POTIONS[s.potion.id].name)}</div>
        <div class="card-type">potion</div>
        <div class="ware-text">${esc(POTIONS[s.potion.id].text)}</div>
      </div>
      ${s.potion.sold ? '<span class="price-tag">Sold</span>' : priceTag(s.potion.price)}
    </div>`;
  screenEl.innerHTML = `<div class="center-screen" style="justify-content:flex-start;padding-top:26px;overflow-y:auto">
    <h2 class="screen-title">The Drowned Merchant</h2>
    <p class="subtitle">"Everything must go," bubbles the merchant. "The water insists."
      You carry <b style="color:#ffd35c">${run.gold} gold</b>.</p>
    <div class="shop-grid">${cardItems}${relicItem}${potionItem}</div>
    <div style="display:flex;gap:14px;align-items:center">
      <button class="btn" id="shop-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>
        ${icon('knife', 17)} Remove a card — ${s.removePrice} gold</button>
      <button class="btn primary" id="leave-shop" style="font-size:18px;padding:11px 30px">Leave Shop</button>
    </div>
  </div>`;
  screenEl.querySelectorAll('[data-shop-card]').forEach((el) => {
    el.addEventListener('click', () => {
      const item = s.cards[Number(el.dataset.shopCard)];
      if (item.sold || run.gold < item.price) { sfx.denied(); return; }
      run.gold -= item.price; item.sold = true;
      run.deck.push(makeEntry(item.id));
      sfx.gold(); render();
    });
  });
  screenEl.querySelector('[data-shop-relic]')?.addEventListener('click', () => {
    if (s.relic.sold || run.gold < s.relic.price) { sfx.denied(); return; }
    run.gold -= s.relic.price; s.relic.sold = true;
    gainRelic(s.relic.id); render();
  });
  screenEl.querySelector('[data-shop-potion]')?.addEventListener('click', () => {
    if (s.potion.sold || run.gold < s.potion.price || run.potions.length >= 3) { sfx.denied(); return; }
    run.gold -= s.potion.price; s.potion.sold = true;
    gainPotion(s.potion.id); sfx.potion(); render();
  });
  document.getElementById('shop-remove')?.addEventListener('click', () => {
    openPicker('remove', () => {
      run.gold -= s.removePrice;
      s.removed = true;
      render();
    });
  });
  document.getElementById('leave-shop').addEventListener('click', () => { sfx.click(); backToMap(); });
}

// --------------------------------------------------------------------- rest
function renderRest() {
  const healAmount = Math.round(run.maxHp * 0.3);
  screenEl.innerHTML = `<div class="center-screen">
    <div style="color:#ffb37a">${icon('campfire', 84)}</div>
    <h2 class="screen-title">A Dry Landing</h2>
    <p class="subtitle">Above the waterline, a reading nook the flood never reached.
      Rest, or sharpen a page by lantern-light.</p>
    <div class="rest-options">
      <button class="rest-option" id="rest-heal">
        ${icon('heart', 44)}<h3>Rest</h3>
        <p>Heal ${healAmount} HP (30% of max).<br>Currently ${run.hp} / ${run.maxHp}.</p>
      </button>
      <button class="rest-option" id="rest-upgrade">
        ${icon('quill', 44)}<h3>Annotate</h3>
        <p>Upgrade a card in your deck — stronger numbers, sometimes cheaper.</p>
      </button>
    </div>
  </div>`;
  document.getElementById('rest-heal').addEventListener('click', () => {
    run.hp = Math.min(run.maxHp, run.hp + healAmount);
    sfx.heal();
    backToMap();
  });
  document.getElementById('rest-upgrade').addEventListener('click', () => {
    openPicker('upgrade', () => backToMap());
  });
}

// -------------------------------------------------------------------- event
function eventHelpers() {
  return {
    gainGold: (n) => { run.gold += n; run.stats.goldEarned += n; sfx.gold(); },
    loseGold: (n) => { run.gold = Math.max(0, run.gold - n); },
    heal: (n) => { run.hp = Math.min(run.maxHp, run.hp + n); sfx.heal(); },
    loseHp: (n) => { run.hp = Math.max(1, run.hp - n); sfx.hurt(); },
    gainMaxHp: (n) => { run.maxHp += n; run.hp += n; },
    loseMaxHp: (n) => { run.maxHp = Math.max(10, run.maxHp - n); run.hp = Math.min(run.hp, run.maxHp); },
    addCard: (id) => { run.deck.push(makeEntry(id)); },
    gainPotion: () => { gainPotion(); sfx.potion(); },
    upgradeRandom: () => {
      const options = run.deck.filter((e) => !e.up && CARDS[e.id].rarity !== 'status');
      if (!options.length) return 'Every page is already annotated. The drawer approves.';
      const entry = rng.pick(options);
      entry.up = true;
      sfx.relic();
      return `Your ${CARDS[entry.id].name} is now ${entryName(entry)}.`;
    },
    removeRandom: () => {
      if (run.deck.length <= 5) return 'The drawer refuses: your deck is thin enough.';
      const idx = rng.int(0, run.deck.length - 1);
      const [gone] = run.deck.splice(idx, 1);
      return `Your ${entryName(gone)} is filed away forever.`;
    },
    gainRareCard: () => {
      const rares = Object.values(CARDS).filter((c) => c.rarity === 'rare');
      const card = rng.pick(rares);
      run.deck.push(makeEntry(card.id));
      sfx.relic();
      return `You gain ${card.name}. Your reflection keeps the change.`;
    },
    cardRewardChoice: () => {
      const ids = rollCardChoices(rng, run.floor + 3);
      run.deck.push(makeEntry(ids[0]));
      return `You save ${CARDS[ids[0]].name} from the water.`;
    },
  };
}

function renderEvent() {
  const { def, result } = currentEvent;
  screenEl.innerHTML = `<div class="center-screen">
    <svg class="event-art" viewBox="0 0 200 200" aria-hidden="true">${''}</svg>
    <h2 class="screen-title">${esc(def.title)}</h2>
    <p class="event-body">${esc(result || def.body)}</p>
    ${result
      ? '<button class="btn primary" id="event-leave" style="font-size:18px;padding:12px 34px">Descend On</button>'
      : `<div class="event-choices">${def.choices.map((c, i) => `
          <button class="event-choice" data-choice="${i}">${esc(c.label)}
            <span class="detail">${esc(c.detail)}</span></button>`).join('')}
        </div>`}
  </div>`;
  const artHost = screenEl.querySelector('.event-art');
  artHost.outerHTML = `<div class="event-art">${creatureArt(def.art, def.hue)}</div>`;
  screenEl.querySelectorAll('[data-choice]').forEach((el) => {
    el.addEventListener('click', () => {
      const choice = def.choices[Number(el.dataset.choice)];
      currentEvent.result = choice.apply(run, eventHelpers());
      render();
    });
  });
  document.getElementById('event-leave')?.addEventListener('click', () => backToMap());
}

// ----------------------------------------------------------------- treasure
function renderTreasure() {
  const r = pendingReward;
  screenEl.innerHTML = `<div class="center-screen">
    <div style="color:#ffd35c">${icon('chest', 92)}</div>
    <h2 class="screen-title">A Waterlogged Strongbox</h2>
    <p class="subtitle">The lock gives up without a fight. Inside:
      <b style="color:#ffd35c">${r.gold} gold</b>
      ${r.relic ? `and the <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : 'and nothing else. The archive is cruel.'}</p>
    <button class="btn primary" id="take-treasure" style="font-size:19px;padding:13px 38px">Take It All</button>
  </div>`;
  document.getElementById('take-treasure').addEventListener('click', () => {
    run.gold += r.gold;
    run.stats.goldEarned += r.gold;
    if (r.relic) gainRelic(r.relic);
    sfx.gold();
    backToMap();
  });
}

// ---------------------------------------------------------------------- end
function renderEnd() {
  const won = combat && combat.won && combat.kind === 'boss';
  if (won && run.ascension >= unlockedAscension) {
    unlockedAscension = Math.min(10, run.ascension + 1);
    try { localStorage.setItem('drowned-archive-ascension', String(unlockedAscension)); } catch { /* ignore */ }
  }
  const minutes = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  const score = run.floor * 100 + run.stats.kills * 25 + run.stats.elites * 150 +
    run.deck.length * 5 + (won ? 1000 + run.hp * 10 : 0) + run.ascension * 200;
  screenEl.innerHTML = `<div class="center-screen">
    <div class="big-result ${won ? 'win' : 'lose'}">${won ? 'The Index Is Yours' : 'The Water Keeps You'}</div>
    <p class="subtitle">${won
      ? 'The Keeper bows, dripping, and hands you the Deep Index. Somewhere above, a dry page turns itself.'
      : `On floor ${run.floor + 1}, the archive closes over another librarian. Your marginalia remain.`}</p>
    <div class="panel"><table class="summary-table">
      <tr><td>Seed</td><td>${esc(run.seed)}</td></tr>
      <tr><td>Ascension</td><td>${run.ascension}</td></tr>
      <tr><td>Floor reached</td><td>${run.floor + 1} / ${FLOORS + 1}</td></tr>
      <tr><td>Enemies defeated</td><td>${run.stats.kills} (${run.stats.elites} elites)</td></tr>
      <tr><td>Cards played</td><td>${run.stats.cardsPlayed}</td></tr>
      <tr><td>Damage dealt</td><td>${run.stats.damageDealt}</td></tr>
      <tr><td>Deck size</td><td>${run.deck.length} cards</td></tr>
      <tr><td>Relics</td><td>${run.relics.length}</td></tr>
      <tr><td>Time</td><td>${minutes} min</td></tr>
      <tr><td>Score</td><td>${score}</td></tr>
    </table></div>
    <div style="display:flex;gap:14px">
      <button class="btn primary" id="again" style="font-size:19px;padding:13px 36px">New Descent</button>
      <button class="btn" id="to-title">Title Screen</button>
    </div>
  </div>`;
  document.getElementById('again').addEventListener('click', () => {
    newRun(randomSeedText(), ascensionChoice);
  });
  document.getElementById('to-title').addEventListener('click', () => {
    run = null; combat = null; screen = 'title'; render();
  });
  if (won) sfx.victory();
}

// ------------------------------------------------------------- deck & picker
function showCardList(title, entries) {
  const sorted = entries.slice().sort((a, b) => entryName(a).localeCompare(entryName(b)));
  overlayEl.innerHTML = `<div class="modal-backdrop">
    <h2 class="screen-title">${esc(title)} (${entries.length})</h2>
    <div class="deck-grid">${sorted.map((e) => cardHtml(e)).join('') || '<p class="subtitle">Empty.</p>'}</div>
    <button class="btn primary" id="close-overlay">Close</button>
  </div>`;
  document.getElementById('close-overlay').addEventListener('click', closeOverlay);
}

function showDeck() {
  if (run) showCardList('Your Deck', run.deck);
}

function openPicker(mode, after) {
  picker = { mode, after };
  const title = mode === 'upgrade' ? 'Choose a Card to Upgrade' : 'Choose a Card to Remove';
  const entries = run.deck.map((entry, idx) => ({ entry, idx }))
    .filter(({ entry }) => mode === 'remove' || (!entry.up && CARDS[entry.id].rarity !== 'status'));
  overlayEl.innerHTML = `<div class="modal-backdrop">
    <h2 class="screen-title">${title}</h2>
    <p class="subtitle">${mode === 'upgrade' ? 'The upgraded version is shown on hover of your choice — trust the lantern.' : 'Gone forever. A lean deck is a strong deck.'}</p>
    <div class="deck-grid">${entries.map(({ entry, idx }) => {
      const shown = mode === 'upgrade' ? { id: entry.id, up: true } : entry;
      return cardHtml(shown, '', `data-pick="${idx}"`);
    }).join('') || '<p class="subtitle">No eligible cards.</p>'}</div>
    <button class="btn" id="cancel-picker">Cancel</button>
  </div>`;
  overlayEl.querySelectorAll('[data-pick]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.pick);
      if (mode === 'upgrade') { run.deck[idx].up = true; sfx.relic(); }
      else { run.deck.splice(idx, 1); sfx.playCard(); }
      const done = picker.after;
      closeOverlay();
      done();
    });
  });
  document.getElementById('cancel-picker').addEventListener('click', closeOverlay);
}

// ------------------------------------------------------------------ tooltip
document.addEventListener('mousemove', (event) => {
  const host = event.target.closest('[data-tip]');
  if (!host) { tooltipEl.style.display = 'none'; return; }
  tooltipEl.innerHTML = host.dataset.tip;
  tooltipEl.style.display = 'block';
  const pad = 16;
  let x = event.clientX + pad;
  let y = event.clientY + pad;
  const rect = tooltipEl.getBoundingClientRect();
  if (x + rect.width > window.innerWidth - 8) x = event.clientX - rect.width - pad;
  if (y + rect.height > window.innerHeight - 8) y = event.clientY - rect.height - pad;
  tooltipEl.style.left = `${x}px`;
  tooltipEl.style.top = `${y}px`;
});

// ------------------------------------------------------------------ keyboard
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (overlayEl.innerHTML) { closeOverlay(); return; }
    if (selectedCard !== null || armedPotion !== null) {
      selectedCard = null; armedPotion = null; render();
    }
    return;
  }
  if (!run) return;
  if (event.key.toLowerCase() === 'd' && !overlayEl.innerHTML) { showDeck(); return; }
  if (screen !== 'combat' || !combat || combat.over || overlayEl.innerHTML) return;
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    doEndTurn();
    return;
  }
  const num = Number(event.key);
  if (num >= 1 && num <= 9 && num <= combat.hand.length) clickHandCard(num - 1);
});

// ------------------------------------------------------------- shot staging
// Deterministic scenes for the entry screenshots (?shot=combat|map|shop|boss).
// These are real renders of the live game with a staged run state.
function stageShot(kind) {
  newRun('drowned-archive-cover', 0);
  run.hp = 54; run.gold = 137; run.floor = 5;
  run.relics = ['brass-bookmark', 'venom-quill', 'storm-lantern'];
  run.potions = ['fire-flask', 'ward-tonic'];
  run.deck = [
    ...STARTER_DECK.map((id) => makeEntry(id)),
    makeEntry('venom-ink', true), makeEntry('riptide'), makeEntry('candle-flare'),
    makeEntry('rising-ink'), makeEntry('brine-splash'), makeEntry('iron-binding'),
  ];
  if (kind === 'map') {
    // Walk a plausible path down the first six rows.
    let node = run.map.rows[0][1];
    for (let r = 0; r <= 5; r++) {
      run.visited.add(node.id);
      run.currentNode = node.id;
      run.floor = node.row;
      const nextId = node.next[Math.min(1, node.next.length - 1)];
      node = run.map.nodes[nextId];
    }
    screen = 'map';
    render();
    return;
  }
  if (kind === 'shop') {
    shopStock = makeShopStock();
    shopStock.cards = [
      { id: 'final-chapter', price: 148, sold: false },
      { id: 'catalyst-page', price: 74, sold: false },
      { id: 'lantern-oil', price: 82, sold: false },
    ];
    shopStock.relic = { id: 'echoing-bell', price: 162, sold: false };
    shopStock.potion = { id: 'venom-vial', price: 49, sold: false };
    screen = 'shop';
    render();
    return;
  }
  const boss = kind === 'boss';
  if (boss) { run.floor = FLOORS; run.hp = 41; run.gold = 203; }
  combat = startCombat(run, new Rng('cover-combat'),
    boss ? ['keeper-of-the-deep'] : ['candle-wisp', 'drowned-scribe', 'margin-rat'],
    boss ? 'boss' : 'battle');
  combat.turn = boss ? 4 : 3;
  combat.energy = 3;
  combat.player.block = boss ? 9 : 7;
  combat.player.strength = 2;
  combat.player.thorns = 3;
  combat.hand = [
    makeEntry('venom-ink', true), makeEntry('riptide'), makeEntry('iron-binding'),
    makeEntry('candle-flare'), makeEntry('expose'), makeEntry('paper-cut'),
  ];
  combat.drawPile = run.deck.slice(0, 8).map((e) => ({ ...e }));
  combat.discardPile = run.deck.slice(8, 12).map((e) => ({ ...e }));
  const [first, second] = combat.enemies;
  if (first) { first.statuses.poison = 6; first.statuses.burn = 3; first.hp = Math.round(first.maxHp * 0.62); }
  if (second) { second.statuses.vuln = 2; second.hp = Math.round(second.maxHp * 0.78); }
  if (boss && first) { first.hp = 121; first.strength = 2; first.statuses.poison = 9; }
  combatLog = boss
    ? ['The Keeper: The Water Rises.', 'Played Venom Ink+.', 'Poison ticks for 9.']
    : ['Drowned Scribe: Red Ink.', 'Played Venom Ink+.', 'Candle Wisp is burning.'];
  screen = 'combat';
  render();
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot);
else render();
