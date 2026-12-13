// Staged scenes for screenshots (?shot=cover|dawn|shop|night). Each one
// arranges a real ledger and a real cast mid-moment, then the ordinary
// renderer draws it — the screenshots are the game, posed.
import { recordCatch } from './state.js';

function fillDay(ledger, catches) {
  for (const [species, kg] of catches) recordCatch(ledger, species, kg, -100);
  ledger.message = '';
}

// Cover: dusk on the deep hole, a mudwhisker running hard, tension in the
// red, six fish already counted in the top bar.
function coverScene(ledger, cast) {
  ledger.day = 3;
  ledger.castsUsed = 8; // dusk
  ledger.spot = 'deep';
  ledger.rod = 'willow';
  ledger.bait = 'worm';
  ledger.coins = 96;
  fillDay(ledger, [['dace', 0.4], ['perch', 1.1], ['trout', 2.2], ['bream', 2.6], ['perch', 0.8], ['trout', 1.7]]);
  ledger.coins = 148;
  cast.stage = 'reeling';
  cast.landing = 0.72;
  cast.splash = 0.85;
  cast.fish = { species: 'catfish', kg: 6.4, distance: 0.58, tension: 0.84, surge: 1, surgeT: 1 };
}

// Dawn: first light, empty ledger, choosing where to cast.
function dawnScene(ledger, cast) {
  ledger.day = 1;
  ledger.castsUsed = 0;
  ledger.spot = 'reeds';
  ledger.coins = 12;
  cast.stage = 'idle';
}

// Shop: the harbour counter at dusk, purse full enough to matter.
function shopScene(ledger, cast) {
  ledger.day = 2;
  ledger.castsUsed = 7;
  ledger.spot = 'jetty';
  ledger.rod = 'willow';
  ledger.bait = 'worm';
  fillDay(ledger, [['perch', 1.3], ['trout', 2.4], ['bream', 3.1], ['dace', 0.5], ['pike', 3.8]]);
  ledger.coins = 164;
  ledger.panel = 'shop';
  ledger.shopRow = 2; // Carbon Ledger highlighted
  cast.stage = 'idle';
}

// Night: a lantern koi just landed, banner up, logbook open beside it
// showing what the day was worth.
function nightScene(ledger, cast) {
  ledger.day = 4;
  ledger.castsUsed = 10; // night
  ledger.spot = 'jetty';
  ledger.rod = 'carbon';
  ledger.bait = 'glow';
  ledger.extras = ['lantern', 'keepnet'];
  fillDay(ledger, [['trout', 1.9], ['bream', 2.8], ['perch', 1.2], ['catfish', 5.6], ['eel', 1.4], ['trout', 2.6], ['bream', 1.7], ['eel', 0.9]]);
  const phases = ['dawn', 'day', 'day', 'dusk', 'dusk', 'dusk', 'night', 'night'];
  ledger.dayLog.forEach((e, i) => { e.phase = phases[i]; });
  const entry = recordCatch(ledger, 'koi', 2.85, -100);
  ledger.message = '';
  ledger.panel = 'log';
  cast.stage = 'landed';
  cast.splash = 0.7;
  cast.banner = { species: 'koi', kg: 2.85, coins: entry.coins, count: ledger.dayLog.length };
  cast.bannerT = 99;
}

export const SHOTS = {
  cover: coverScene,
  dawn: dawnScene,
  shop: shopScene,
  night: nightScene,
};

export function stageShot(name, ledger, cast) {
  const scene = SHOTS[name];
  if (!scene) return false;
  scene(ledger, cast);
  return true;
}
