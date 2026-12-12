// The combat engine: turns, energy, piles, statuses and enemy intents.
// It is pure game logic — the UI renders state and replays the event log
// (damage numbers, shakes, sounds) the engine emits as things happen.

import { CARDS, entryCost, entryFx, makeEntry } from './cards.js';
import { rollIntent, spawnEnemy } from './enemies.js';
import { relicValue } from './relics.js';

export function startCombat(run, rng, enemyIds, kind) {
  const combat = {
    kind,
    rng,
    turn: 0,
    energy: 0,
    maxEnergy: 3,
    drawPile: rng.shuffle(run.deck.map((e) => ({ ...e }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    enemies: enemyIds.map((id) => spawnEnemy(rng, id, run.ascension)),
    player: {
      block: 0, strength: 0, dexterity: 0, thorns: 0, regen: 0,
      weak: 0, vuln: 0, frail: 0, energyPerTurn: 0,
    },
    pendingEnergy: 0,
    pendingDraw: 0,
    cardsPlayedThisTurn: 0,
    attacksPlayed: 0,
    over: false,
    won: false,
    events: [],
  };
  combat.player.block += relicValue(run, 'combatStartBlock');
  combat.player.thorns += relicValue(run, 'combatStartThorns');
  for (const enemy of combat.enemies) rollIntent(rng, enemy, run.ascension);
  beginPlayerTurn(run, combat, true);
  return combat;
}

function emit(combat, event) { combat.events.push(event); }
export function drainEvents(combat) {
  const events = combat.events;
  combat.events = [];
  return events;
}

export function beginPlayerTurn(run, combat, first = false) {
  combat.turn++;
  combat.cardsPlayedThisTurn = 0;
  const p = combat.player;
  if (!first) p.block = 0;
  if (p.regen > 0 && run.hp > 0) {
    const healed = Math.min(p.regen, run.maxHp - run.hp);
    if (healed > 0) { run.hp += healed; emit(combat, { type: 'heal', who: 'player', n: healed }); }
  }
  combat.energy = combat.maxEnergy + p.energyPerTurn + combat.pendingEnergy;
  combat.pendingEnergy = 0;
  let drawCount = 5 + combat.pendingDraw;
  combat.pendingDraw = 0;
  if (first) {
    drawCount += relicValue(run, 'firstTurnDraw');
    combat.energy += relicValue(run, 'firstTurnEnergy');
  }
  drawCards(combat, drawCount);
  emit(combat, { type: 'turnStart', turn: combat.turn });
}

export function drawCards(combat, n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = combat.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      emit(combat, { type: 'reshuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
    emit(combat, { type: 'draw' });
  }
}

// --- Damage -----------------------------------------------------------------
// Weak attackers deal 25% less; Vulnerable targets take 50% more. Block
// absorbs first. Returns the HP actually lost.
export function dealDamage(run, combat, target, base, source) {
  let amount = base;
  if (source && source.strength) amount += source.strength;
  if (source && source.weak > 0) amount = Math.floor(amount * 0.75);
  const targetVuln = target === 'player' ? combat.player.vuln : target.statuses.vuln || 0;
  if (targetVuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  if (target === 'player') {
    const blocked = Math.min(combat.player.block, amount);
    combat.player.block -= blocked;
    const lost = amount - blocked;
    run.hp -= lost;
    emit(combat, { type: 'damage', who: 'player', n: lost, blocked });
    if (lost > 0) emit(combat, { type: 'sound', name: 'hurt' });
    return lost;
  }
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  const lost = amount - blocked;
  target.hp -= lost;
  emit(combat, { type: 'damage', who: target, n: lost, blocked });
  if (target.hp <= 0 && !target.dead) {
    target.dead = true;
    emit(combat, { type: 'enemyDie', who: target });
    emit(combat, { type: 'sound', name: 'enemyDie' });
  }
  return lost;
}

function applyStatus(combat, target, status, n) {
  if (target === 'player') {
    combat.player[status] = (combat.player[status] || 0) + n;
    emit(combat, { type: 'status', who: 'player', status, n });
  } else {
    target.statuses[status] = (target.statuses[status] || 0) + n;
    emit(combat, { type: 'status', who: target, status, n });
  }
}

// --- Playing cards ------------------------------------------------------------
export function canPlay(run, combat, handIndex) {
  const entry = combat.hand[handIndex];
  if (!entry || combat.over) return false;
  const def = CARDS[entry.id];
  if (def.unplayable) return false;
  return entryCost(entry) <= combat.energy;
}

export function playCard(run, combat, handIndex, targetEnemy) {
  const entry = combat.hand[handIndex];
  if (!entry || !canPlay(run, combat, handIndex)) return false;
  const def = CARDS[entry.id];
  combat.energy -= entryCost(entry);
  combat.hand.splice(handIndex, 1);
  combat.cardsPlayedThisTurn++;
  if (def.type === 'attack') combat.attacksPlayed++;
  emit(combat, { type: 'playCard', entry });
  emit(combat, { type: 'sound', name: def.type === 'attack' ? 'attack' : 'playCard' });
  applyEffects(run, combat, entryFx(entry), def, targetEnemy);
  if (def.exhaust || def.type === 'power') combat.exhaustPile.push(entry);
  else combat.discardPile.push(entry);
  // Echoing Bell: every 3rd card each turn draws one.
  if (relicValue(run, 'thirdCardDraw') > 0 && combat.cardsPlayedThisTurn % 3 === 0) {
    drawCards(combat, 1);
  }
  checkCombatEnd(run, combat);
  return true;
}

export function applyEffects(run, combat, fxList, def, targetEnemy) {
  const living = () => combat.enemies.filter((e) => !e.dead);
  const targets = () => {
    if (def && def.target === 'all') return living();
    if (targetEnemy && !targetEnemy.dead) return [targetEnemy];
    return living().slice(0, 1);
  };
  for (const fx of fxList) {
    switch (fx.k) {
      case 'dmg': {
        const hits = fx.hits || 1;
        for (let h = 0; h < hits; h++) {
          for (const t of targets()) {
            let n = fx.n;
            if (combat.attacksPlayed === 1 && h === 0 && def && def.type === 'attack') {
              n += relicValue(run, 'firstAttackBonus');
            }
            dealDamage(run, combat, t, n, combat.player);
          }
        }
        break;
      }
      case 'dmgIfPoisoned':
        for (const t of targets()) {
          if ((t.statuses.poison || 0) > 0) dealDamage(run, combat, t, fx.n, combat.player);
        }
        break;
      case 'dmgPerCardInHand':
        for (const t of targets()) {
          dealDamage(run, combat, t, fx.n * combat.hand.length, combat.player);
        }
        break;
      case 'block': {
        let n = fx.n + combat.player.dexterity;
        if (combat.player.frail > 0) n = Math.floor(n * 0.75);
        combat.player.block += Math.max(0, n);
        emit(combat, { type: 'block', who: 'player', n: Math.max(0, n) });
        emit(combat, { type: 'sound', name: 'block' });
        break;
      }
      case 'blockPerEnemy': {
        let n = fx.n * living().length + combat.player.dexterity;
        if (combat.player.frail > 0) n = Math.floor(n * 0.75);
        combat.player.block += Math.max(0, n);
        emit(combat, { type: 'block', who: 'player', n: Math.max(0, n) });
        break;
      }
      case 'draw': drawCards(combat, fx.n); break;
      case 'energy': combat.energy += fx.n; emit(combat, { type: 'energy', n: fx.n }); break;
      case 'energyNextTurn': combat.pendingEnergy += fx.n; break;
      case 'drawNextTurn': combat.pendingDraw += fx.n; break;
      case 'energyPerTurn': combat.player.energyPerTurn += fx.n; break;
      case 'heal': {
        const healed = Math.min(fx.n, run.maxHp - run.hp);
        run.hp += healed;
        if (healed > 0) emit(combat, { type: 'heal', who: 'player', n: healed });
        break;
      }
      case 'selfDmg':
        run.hp -= fx.n;
        emit(combat, { type: 'damage', who: 'player', n: fx.n, blocked: 0 });
        break;
      case 'poison': {
        const bonus = relicValue(run, 'poisonBonus');
        for (const t of targets()) applyStatus(combat, t, 'poison', fx.n + bonus);
        emit(combat, { type: 'sound', name: 'poison' });
        break;
      }
      case 'burn':
        for (const t of targets()) applyStatus(combat, t, 'burn', fx.n);
        emit(combat, { type: 'sound', name: 'burn' });
        break;
      case 'vuln': for (const t of targets()) applyStatus(combat, t, 'vuln', fx.n); break;
      case 'weak': for (const t of targets()) applyStatus(combat, t, 'weak', fx.n); break;
      case 'doublePoison':
        for (const t of targets()) {
          const cur = t.statuses.poison || 0;
          if (cur > 0) applyStatus(combat, t, 'poison', cur);
        }
        break;
      case 'strength': combat.player.strength += fx.n; emit(combat, { type: 'status', who: 'player', status: 'strength', n: fx.n }); break;
      case 'dexterity': combat.player.dexterity += fx.n; emit(combat, { type: 'status', who: 'player', status: 'dexterity', n: fx.n }); break;
      case 'thorns': combat.player.thorns += fx.n; emit(combat, { type: 'status', who: 'player', status: 'thorns', n: fx.n }); break;
      case 'regen': combat.player.regen += fx.n; emit(combat, { type: 'status', who: 'player', status: 'regen', n: fx.n }); break;
      case 'addCard': {
        const entry = makeEntry(fx.id);
        if (fx.where === 'hand') combat.hand.push(entry);
        else combat.discardPile.push(entry);
        break;
      }
      default: break;
    }
  }
}

// --- Enemy phase ---------------------------------------------------------------
export function endPlayerTurn(run, combat) {
  if (combat.over) return;
  // Dread cards in hand bite at end of turn; the rest of the hand discards.
  for (const entry of combat.hand) {
    if (entry.id === 'dread') {
      run.hp -= 2;
      emit(combat, { type: 'damage', who: 'player', n: 2, blocked: 0 });
    }
    combat.discardPile.push(entry);
  }
  combat.hand = [];
  emit(combat, { type: 'sound', name: 'endTurn' });
  if (checkCombatEnd(run, combat)) return;

  for (const enemy of combat.enemies) {
    if (enemy.dead || combat.over) continue;
    tickEnemyStatuses(run, combat, enemy);
    if (enemy.dead) continue;
    enemy.block = 0;
    executeIntent(run, combat, enemy);
    if (checkCombatEnd(run, combat)) return;
    decayEnemyStatuses(enemy);
    rollIntent(combat.rng, enemy, run.ascension);
    enemy.turn++;
  }
  tickPlayerDots(run, combat);
  decayPlayerStatuses(combat);
  if (!checkCombatEnd(run, combat)) beginPlayerTurn(run, combat);
}

// Poison and Burn tick before the enemy acts; both decay by 1 afterwards.
function tickEnemyStatuses(run, combat, enemy) {
  const poison = enemy.statuses.poison || 0;
  if (poison > 0) {
    enemy.hp -= poison;
    emit(combat, { type: 'damage', who: enemy, n: poison, blocked: 0, kind: 'poison' });
    enemy.statuses.poison = poison - 1;
    if (enemy.hp <= 0 && !enemy.dead) {
      enemy.dead = true;
      emit(combat, { type: 'enemyDie', who: enemy });
      emit(combat, { type: 'sound', name: 'enemyDie' });
      return;
    }
  }
  const burn = enemy.statuses.burn || 0;
  if (burn > 0) {
    const dmg = burn + relicValue(run, 'burnBonus');
    enemy.hp -= dmg;
    emit(combat, { type: 'damage', who: enemy, n: dmg, blocked: 0, kind: 'burn' });
    enemy.statuses.burn = burn - 1;
    if (enemy.hp <= 0 && !enemy.dead) {
      enemy.dead = true;
      emit(combat, { type: 'enemyDie', who: enemy });
      emit(combat, { type: 'sound', name: 'enemyDie' });
    }
  }
}

function executeIntent(run, combat, enemy) {
  const m = enemy.intent;
  if (!m) return;
  emit(combat, { type: 'enemyAct', who: enemy, move: m });
  switch (m.kind) {
    case 'attack': {
      const hits = m.hits || 1;
      for (let h = 0; h < hits; h++) {
        dealDamage(run, combat, 'player', m.dmg, {
          strength: enemy.strength,
          weak: enemy.statuses.weak || 0,
        });
        if (combat.player.thorns > 0 && !enemy.dead) {
          enemy.hp -= combat.player.thorns;
          emit(combat, { type: 'damage', who: enemy, n: combat.player.thorns, blocked: 0, kind: 'thorns' });
          if (enemy.hp <= 0 && !enemy.dead) {
            enemy.dead = true;
            emit(combat, { type: 'enemyDie', who: enemy });
          }
        }
        if (run.hp <= 0) return;
      }
      if (m.burn) applyStatus(combat, 'player', 'burnPlayer', m.burn);
      if (m.poison) applyStatus(combat, 'player', 'poisonPlayer', m.poison);
      break;
    }
    case 'defend':
      enemy.block += m.block || 0;
      if (m.strength) enemy.strength += m.strength;
      emit(combat, { type: 'block', who: enemy, n: m.block || 0 });
      break;
    case 'buff':
      enemy.strength += m.strength || 0;
      emit(combat, { type: 'status', who: enemy, status: 'strength', n: m.strength || 0 });
      break;
    case 'debuff':
      applyStatus(combat, 'player', m.status, m.n);
      break;
    case 'curse':
      combat.discardPile.push(makeEntry(m.card));
      emit(combat, { type: 'curse', card: m.card });
      break;
    default: break;
  }
}

function decayEnemyStatuses(enemy) {
  for (const s of ['vuln', 'weak']) {
    if (enemy.statuses[s] > 0) enemy.statuses[s]--;
  }
}

function decayPlayerStatuses(combat) {
  const p = combat.player;
  // Player poison/burn from enemy attacks tick at end of the enemy phase.
  // (Stored separately so card effects never confuse the two directions.)
  if (p.poisonPlayer > 0) { /* handled below via run hp in UI? no: here */ }
  for (const s of ['weak', 'vuln', 'frail']) {
    if (p[s] > 0) p[s]--;
  }
}

export function tickPlayerDots(run, combat) {
  const p = combat.player;
  if (p.poisonPlayer > 0) {
    run.hp -= p.poisonPlayer;
    emit(combat, { type: 'damage', who: 'player', n: p.poisonPlayer, blocked: 0, kind: 'poison' });
    p.poisonPlayer--;
  }
  if (p.burnPlayer > 0) {
    run.hp -= p.burnPlayer;
    emit(combat, { type: 'damage', who: 'player', n: p.burnPlayer, blocked: 0, kind: 'burn' });
    p.burnPlayer--;
  }
}

export function checkCombatEnd(run, combat) {
  if (combat.over) return true;
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    emit(combat, { type: 'defeat' });
    return true;
  }
  if (combat.enemies.every((e) => e.dead)) {
    combat.over = true;
    combat.won = true;
    emit(combat, { type: 'victory' });
    return true;
  }
  return false;
}
