// Rendering helpers shared by every screen: cards, status chips, intents,
// the top bar, and floating combat numbers.

import { CARDS, entryCost, entryName, entryText } from './cards.js';
import { RELICS, POTIONS } from './relics.js';
import { intentText } from './enemies.js';
import { icon } from './art.js';

export const STATUS_INFO = {
  poison: { name: 'Poison', icon: 'flask', text: 'Takes this much damage at the start of its turn, then Poison decreases by 1.' },
  burn: { name: 'Burn', icon: 'flame', text: 'Takes this much damage at the start of its turn, then Burn decreases by 1.' },
  vuln: { name: 'Vulnerable', icon: 'eye', text: 'Takes 50% more damage from attacks.' },
  weak: { name: 'Weak', icon: 'wave', text: 'Deals 25% less attack damage.' },
  frail: { name: 'Frail', icon: 'page', text: 'Gains 25% less Block from cards.' },
  strength: { name: 'Strength', icon: 'swords', text: 'Attacks deal this much extra damage.' },
  dexterity: { name: 'Dexterity', icon: 'shield', text: 'Cards grant this much extra Block.' },
  thorns: { name: 'Thorns', icon: 'thorn', text: 'Attackers take this much damage back.' },
  regen: { name: 'Regen', icon: 'heart', text: 'Heals this much HP at the start of your turn.' },
  energyPerTurn: { name: 'Inkwell', icon: 'bolt', text: 'Gain this much extra Energy each turn.' },
  poisonPlayer: { name: 'Poisoned', icon: 'flask', text: 'You take this much damage after the enemy phase, then it decreases by 1.' },
  burnPlayer: { name: 'Burning', icon: 'flame', text: 'You take this much damage after the enemy phase, then it decreases by 1.' },
};

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

export function cardHtml(entry, extraClass = '', attrs = '') {
  const def = CARDS[entry.id];
  const classes = ['card', `rarity-${def.rarity}`, entry.up ? 'upgraded' : '',
    def.unplayable ? 'unplayable' : '', extraClass].join(' ');
  return `<div class="${classes}" style="--hue:${def.hue}" ${attrs} role="button" aria-label="${esc(entryName(entry))}">
    <div class="cost">${def.unplayable ? '–' : entryCost(entry)}</div>
    <div class="card-name">${esc(entryName(entry))}</div>
    <div class="card-art">${icon(def.icon, 52)}</div>
    <div class="card-type">${def.type}${def.exhaust ? ' · exhaust' : ''}</div>
    <div class="card-text">${esc(entryText(entry))}</div>
    <div class="rarity-gem"></div>
  </div>`;
}

export function statusChips(statuses) {
  let html = '';
  for (const [key, value] of Object.entries(statuses)) {
    if (!value || value <= 0) continue;
    const info = STATUS_INFO[key];
    if (!info) continue;
    html += `<span class="status-chip ${key}" data-tip="<b>${info.name} ${value}</b><br>${info.text}">` +
      `${icon(info.icon, 15)} ${value}</span>`;
  }
  return html;
}

export function intentHtml(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const icons = { attack: 'swords', defend: 'shield', buff: 'star', debuff: 'eye', curse: 'page' };
  let extra = '';
  if (m.kind === 'attack' && m.burn) extra = ` +${m.burn} Burn`;
  if (m.kind === 'attack' && m.poison) extra = ` +${m.poison} Poison`;
  return `<div class="intent ${m.kind}" data-tip="<b>${esc(m.label)}</b><br>${intentTip(enemy)}">` +
    `${icon(icons[m.kind] || 'question', 20)} ${esc(intentText(enemy))}${extra}` +
    ` <span class="intent-label">${esc(m.label)}</span></div>`;
}

function intentTip(enemy) {
  const m = enemy.intent;
  switch (m.kind) {
    case 'attack': return `Intends to attack for ${intentText(enemy)} damage.`;
    case 'defend': return `Intends to gain ${m.block} Block${m.strength ? ` and ${m.strength} Strength` : ''}.`;
    case 'buff': return `Intends to gain ${m.strength} Strength. Kill it before it grows.`;
    case 'debuff': return `Intends to apply ${m.n} ${STATUS_INFO[m.status]?.name || m.status} to you.`;
    case 'curse': return `Intends to shuffle a ${CARDS[m.card]?.name || 'curse'} into your discard pile.`;
    default: return '';
  }
}

export function hpLine(hp, maxHp, block) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hp-line">
    ${block > 0 ? `<span class="block-badge">${icon('shield', 15)} ${block}</span>` : ''}
    <div class="hp-track"><div class="fill" style="width:${pct}%"></div>
    <div class="hp-num">${Math.max(0, hp)} / ${maxHp}</div></div>
  </div>`;
}

export function topbarHtml(run, screen) {
  if (!run) {
    return `<span class="brand">The Drowned Archive</span><span class="spacer"></span>` +
      `<button data-action="mute" title="Toggle sound">${icon('bell', 17)} Sound</button>`;
  }
  const relics = run.relics.map((id) => {
    const r = RELICS[id];
    return `<span class="relic-chip" style="color:hsl(${r.hue} 80% 78%)" ` +
      `data-tip="<b>${esc(r.name)}</b><br>${esc(r.text)}">${icon(r.icon, 19)}</span>`;
  }).join('');
  const potions = [0, 1, 2].map((i) => {
    const id = run.potions[i];
    if (!id) return `<span class="potion-chip empty">${icon('flask', 18)}</span>`;
    const p = POTIONS[id];
    return `<button class="potion-chip" data-potion="${i}" style="color:hsl(${p.hue} 85% 80%)" ` +
      `data-tip="<b>${esc(p.name)}</b><br>${esc(p.text)}<br><i>Click to use.</i>">${icon(p.icon, 19)}</button>`;
  }).join('');
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  return `
    <span class="brand">The Drowned Archive</span>
    <span class="stat" title="Health">${icon('heart', 19)} ${run.hp}/${run.maxHp}
      <span class="hp-bar"><span class="hp-fill" style="display:block;width:${hpPct}%"></span></span></span>
    <span class="stat" title="Gold">${icon('coin', 19)} ${run.gold}</span>
    <span class="stat" title="Floor">${icon('compass', 19)} Floor ${run.floor + 1}</span>
    ${run.ascension > 0 ? `<span class="stat" title="Ascension">${icon('flame', 18)} Asc ${run.ascension}</span>` : ''}
    <span class="relic-row">${relics}</span>
    <span class="spacer"></span>
    <span class="relic-row">${potions}</span>
    <button data-action="deck">${icon('book', 17)} Deck (${run.deck.length})</button>
    ${screen !== 'map' && screen !== 'title' ? `<button data-action="map-view">${icon('compass', 17)} Map</button>` : ''}
    <button data-action="mute" title="Toggle sound">${icon('bell', 17)}</button>`;
}

// A rising combat number at a screen position.
export function spawnFloater(layer, x, y, text, kind) {
  const el = document.createElement('div');
  el.className = `floater ${kind}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

export function elementCenter(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 3 };
}
