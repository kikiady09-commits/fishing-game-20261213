// The fishing itself, as a small state machine the renderer just watches:
//   idle → charging → flying → waiting → bite → reeling → landed / lost
// Reading the water is the game: cast distance picks a depth, the bobber
// telegraphs interest before the real bite, and reeling is a negotiation
// with the tension meter — hold to gain line, ease off when the fish runs.
import { SPECIES, spotById, speciesById } from './species.js';
import { baitOf, hasExtra, phaseOf, rodOf } from './state.js';

// A tiny seeded generator so a ?seed= day fishes the same way twice.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newCast() {
  return {
    stage: 'idle',       // idle|charging|flying|waiting|bite|reeling|landed|lost
    power: 0,            // 0..1 while charging, then the cast's reach
    powerDir: 1,
    bobberX: 0, bobberY: 0,
    flyT: 0,
    waitFor: 0,          // seconds until the next event in the water
    nibbles: 0,          // false alarms before the true bite
    biteWindow: 0,       // seconds left to strike
    fish: null,          // { species, kg, distance, tension, surge, surgeT }
    splash: 0,           // 0..1 splash animation after landing / hooking
    banner: null,        // { species, kg, coins } shown after a landing
    bannerT: 0,
    shake: 0,
  };
}

export function beginCharge(cast) {
  cast.stage = 'charging';
  cast.power = 0;
  cast.powerDir = 1;
  cast.banner = null;
}

// Release the cast. Reach is power × rod × spot, so better tackle quite
// literally opens deeper water. Returns where the bobber will land, as a
// fraction across the mere (0 = at your boots, 1 = the far buoy).
export function releaseCast(cast, ledger) {
  const spot = spotById(ledger.spot);
  const reach = Math.min(1, cast.power * rodOf(ledger).reach * (0.55 + spot.castMax * 0.65));
  cast.stage = 'flying';
  cast.flyT = 0;
  cast.landing = 0.14 + reach * 0.8;
  return cast.landing;
}

// Which species is sniffing at the bait? Spot, phase, depth and bait all
// vote; rare fish only turn up when everything lines up.
export function pickSpecies(ledger, reach, rng) {
  const phase = phaseOf(ledger).id;
  const bait = baitOf(ledger);
  const pool = [];
  for (const s of SPECIES) {
    if (!s.spots.includes(ledger.spot)) continue;
    if (!s.phases.includes(phase)) continue;
    const depthFit = 1 - Math.abs(s.depth - reach);
    if (depthFit < 0.35) continue;
    let weight = depthFit * depthFit * 10;
    if (bait.lures.includes(s.id)) weight *= 3.2;
    if (s.rare) weight *= 0.16;
    pool.push({ s, weight });
  }
  if (!pool.length) return null;
  let total = pool.reduce((a, p) => a + p.weight, 0);
  let roll = rng() * total;
  for (const p of pool) {
    roll -= p.weight;
    if (roll <= 0) return p.s;
  }
  return pool[pool.length - 1].s;
}

function rollKg(species, rng) {
  const [lo, hi] = species.kg;
  // Big fish are the tail of the curve, not the middle.
  const t = Math.pow(rng(), 1.6);
  return lo + (hi - lo) * t;
}

// Advance the water by dt seconds. `events` collects what the caller must
// write into the ledger: { type: 'landed'|'escaped'|'snagged'|'missed', … }.
export function stepCast(cast, ledger, dt, rng, holding) {
  const events = [];
  cast.splash = Math.max(0, cast.splash - dt * 1.4);
  cast.shake = Math.max(0, cast.shake - dt * 2.2);
  if (cast.bannerT > 0) cast.bannerT -= dt;

  if (cast.stage === 'charging') {
    cast.power += cast.powerDir * dt * 0.85;
    if (cast.power >= 1) { cast.power = 1; cast.powerDir = -1; }
    if (cast.power <= 0) { cast.power = 0; cast.powerDir = 1; }
  }

  if (cast.stage === 'flying') {
    cast.flyT += dt * 1.7;
    if (cast.flyT >= 1) {
      cast.stage = 'waiting';
      cast.splash = 1;
      const spot = spotById(ledger.spot);
      if (rng() < spot.snag * cast.power) {
        cast.stage = 'lost';
        events.push({ type: 'snagged' });
      } else {
        cast.species = pickSpecies(ledger, cast.landing, rng);
        cast.nibbles = Math.floor(rng() * 3);
        const lantern = hasExtra(ledger, 'lantern') && phaseOf(ledger).id === 'night' ? 0.5 : 1;
        cast.waitFor = (1.6 + rng() * 3.4) * lantern;
      }
    }
  }

  if (cast.stage === 'waiting') {
    cast.waitFor -= dt;
    if (cast.waitFor <= 0) {
      if (!cast.species) {
        cast.stage = 'lost';
        events.push({ type: 'empty' });
      } else if (cast.nibbles > 0) {
        cast.nibbles -= 1;
        cast.splash = 0.55;
        cast.waitFor = 0.9 + rng() * 1.8;
        events.push({ type: 'nibble' });
      } else {
        cast.stage = 'bite';
        cast.biteWindow = 0.85;
        cast.splash = 1;
        events.push({ type: 'bite' });
      }
    }
  }

  if (cast.stage === 'bite') {
    cast.biteWindow -= dt;
    if (cast.biteWindow <= 0) {
      cast.stage = 'lost';
      events.push({ type: 'missed', species: cast.species.id });
    }
  }

  if (cast.stage === 'reeling' && cast.fish) {
    const f = cast.fish;
    const species = speciesById(f.species);
    f.surgeT -= dt;
    if (f.surgeT <= 0) {
      // The fish decides: run hard, or rest and let you wind.
      f.surge = rng() < 0.42 + species.fight * 0.25 ? 1 : 0;
      f.surgeT = 0.7 + rng() * 1.1;
      if (f.surge) cast.splash = Math.max(cast.splash, 0.7);
    }
    const forgive = rodOf(ledger).forgive;
    if (holding) {
      f.tension += dt * (f.surge ? 0.85 : 0.3) * species.fight / forgive;
      f.distance -= dt * (f.surge ? 0.015 : 0.16);
    } else {
      f.tension -= dt * 0.55;
      f.distance += dt * (f.surge ? 0.07 : 0.008);
    }
    f.tension = Math.max(0, f.tension);
    if (f.tension >= 1) {
      cast.stage = 'lost';
      cast.shake = 1;
      events.push({ type: 'escaped', species: f.species });
      cast.fish = null;
    } else if (f.distance <= 0) {
      cast.stage = 'landed';
      cast.splash = 1;
      events.push({ type: 'landed', species: f.species, kg: f.kg });
      cast.fish = null;
    } else if (f.distance > 1.15) {
      cast.stage = 'lost';
      events.push({ type: 'escaped', species: f.species });
      cast.fish = null;
    }
  }

  return events;
}

// Strike during the bite window: the fish is on, and the reel fight begins
// with the line already out at the cast's landing distance.
export function strike(cast, rng) {
  const species = cast.species;
  cast.fish = {
    species: species.id,
    kg: rollKg(species, rng),
    distance: 0.35 + cast.landing * 0.6,
    tension: 0.35,
    surge: 0,
    surgeT: 0.6,
  };
  cast.stage = 'reeling';
  cast.splash = 1;
  cast.shake = 0.6;
  return cast.fish;
}

export function resetToIdle(cast) {
  cast.stage = 'idle';
  cast.power = 0;
  cast.fish = null;
  cast.species = null;
}
