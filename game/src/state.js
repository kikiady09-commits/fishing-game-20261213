// The ledger itself: one angler, one purse, one day at a time. This module
// owns the money, the catch log and the tackle you own; cast.js runs the
// moment-to-moment fishing and asks this module to write results down.
import { BAITS, CASTS_PER_DAY, EXTRAS, RODS, phaseForCast, speciesById } from './species.js';

export function newLedger(seed) {
  return {
    seed,
    day: 1,
    coins: 12,
    castsUsed: 0,
    spot: 'jetty',
    rod: 'cane',
    bait: 'crumb',
    extras: [],
    log: [],          // every catch ever landed, newest last
    dayLog: [],       // catches landed today
    escaped: 0,
    bestKg: 0,
    totalEarned: 0,
    panel: null,      // null | 'shop' | 'log' | 'dayend'
    shopRow: 0,
    message: '',
    messageAt: 0,
  };
}

export function phaseOf(ledger) {
  return phaseForCast(Math.min(ledger.castsUsed, CASTS_PER_DAY - 1));
}

export function castsLeft(ledger) {
  return CASTS_PER_DAY - ledger.castsUsed;
}

export function rodOf(ledger) {
  return RODS.find((r) => r.id === ledger.rod) || RODS[0];
}

export function baitOf(ledger) {
  return BAITS.find((b) => b.id === ledger.bait) || BAITS[0];
}

export function hasExtra(ledger, id) {
  return ledger.extras.includes(id);
}

// What the fishmonger pays for one landed fish, keepnet freshness included.
export function priceOfCatch(ledger, speciesId, kg) {
  const species = speciesById(speciesId);
  const fresh = hasExtra(ledger, 'keepnet') ? 1.25 : 1;
  return Math.max(1, Math.round(species.price * kg * fresh));
}

export function recordCatch(ledger, speciesId, kg, now) {
  const coins = priceOfCatch(ledger, speciesId, kg);
  const entry = {
    species: speciesId,
    kg: Math.round(kg * 100) / 100,
    coins,
    spot: ledger.spot,
    phase: phaseOf(ledger).id,
    day: ledger.day,
  };
  ledger.log.push(entry);
  ledger.dayLog.push(entry);
  ledger.coins += coins;
  ledger.totalEarned += coins;
  ledger.bestKg = Math.max(ledger.bestKg, entry.kg);
  say(ledger, `${speciesById(speciesId).name} · ${entry.kg.toFixed(2)} kg · +${coins} coins`, now);
  return entry;
}

export function recordEscape(ledger, speciesId, now) {
  ledger.escaped += 1;
  say(ledger, `The ${speciesById(speciesId).name.toLowerCase()} shook free…`, now);
}

export function say(ledger, text, now) {
  ledger.message = text;
  ledger.messageAt = now;
}

// Spend one cast of daylight. Returns true when the day is spent and the
// ledger page should turn.
export function spendCast(ledger) {
  ledger.castsUsed += 1;
  return ledger.castsUsed >= CASTS_PER_DAY;
}

export function startNextDay(ledger) {
  ledger.day += 1;
  ledger.castsUsed = 0;
  ledger.dayLog = [];
  ledger.panel = null;
}

export function dayWorth(ledger) {
  return ledger.dayLog.reduce((sum, e) => sum + e.coins, 0);
}

export function dayWeight(ledger) {
  return ledger.dayLog.reduce((sum, e) => sum + e.kg, 0);
}

// One flat list for the shop counter: rods, baits and extras in shelf order.
export function shopShelves(ledger) {
  const rows = [];
  for (const rod of RODS) rows.push({ kind: 'rod', item: rod, owned: ledger.rod === rod.id });
  for (const bait of BAITS) rows.push({ kind: 'bait', item: bait, owned: ledger.bait === bait.id });
  for (const extra of EXTRAS) rows.push({ kind: 'extra', item: extra, owned: hasExtra(ledger, extra.id) });
  return rows;
}

// Buy (or equip, when already owned and free to swap) the highlighted row.
// Returns a sentence for the message line, or null when nothing happened.
export function buyRow(ledger, row) {
  const { kind, item } = row;
  if (kind === 'extra' && row.owned) return `You already own the ${item.name}.`;
  if (row.owned) return `The ${item.name} is already in your hands.`;
  if (ledger.coins < item.price) return `The ${item.name} costs ${item.price} — you hold ${ledger.coins}.`;
  ledger.coins -= item.price;
  if (kind === 'rod') ledger.rod = item.id;
  if (kind === 'bait') ledger.bait = item.id;
  if (kind === 'extra') ledger.extras.push(item.id);
  return item.price === 0 ? `You take up the ${item.name}.` : `Bought: ${item.name} (−${item.price} coins).`;
}
