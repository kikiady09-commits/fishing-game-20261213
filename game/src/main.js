// Saltmere Ledger — entry point. Wires keyboard and mouse to the cast
// state machine, writes results into the ledger, and draws each frame:
// scene first, then the panels that hug the edges.
import { SPOTS } from './species.js';
import {
  buyRow, newLedger, recordCatch, recordEscape, say, shopShelves,
  spendCast, startNextDay,
} from './state.js';
import { beginCharge, makeRng, newCast, releaseCast, resetToIdle, stepCast, strike } from './cast.js';
import { drawScene } from './render.js';
import {
  drawCatchBanner, drawHints, drawHud, drawLogbook, drawPowerMeter,
  drawShop, drawSpotCards, drawTensionMeter,
} from './panels.js';
import { cue, ensureAudio, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('mere');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
const rng = makeRng(seed);
const ledger = newLedger(seed);
const cast = newCast();
const shotName = params.get('shot');
const staged = shotName ? stageShot(shotName, ledger, cast) : false;

let holding = false;
let daySpent = false;
let last = performance.now() / 1000;
let clock = staged ? 14.6 : 0;

function pressAction() {
  ensureAudio();
  if (ledger.panel === 'dayend') {
    startNextDay(ledger);
    daySpent = false;
    resetToIdle(cast);
    say(ledger, `Day ${ledger.day} — first light on the mere.`, clock);
    return;
  }
  if (ledger.panel) return;
  if (cast.stage === 'idle') beginCharge(cast);
  else if (cast.stage === 'bite') {
    strike(cast, rng);
    cue.hook();
  } else if (cast.stage === 'landed' || cast.stage === 'lost') {
    if (daySpent) { ledger.panel = 'dayend'; return; }
    beginCharge(cast);
  }
}

function releaseAction() {
  if (ledger.panel) return;
  if (cast.stage === 'charging') {
    releaseCast(cast, ledger);
    cue.cast();
  }
}

function resolveCast(events) {
  for (const event of events) {
    if (event.type === 'nibble') cue.nibble();
    if (event.type === 'bite') cue.bite();
    if (event.type === 'landed') {
      const entry = recordCatch(ledger, event.species, event.kg, clock);
      cast.banner = { species: event.species, kg: entry.kg, coins: entry.coins, count: ledger.dayLog.length };
      cast.bannerT = 6;
      cue.landed();
      setTimeout(() => cue.coin(), 380);
      daySpent = spendCast(ledger);
    }
    if (event.type === 'escaped') {
      recordEscape(ledger, event.species, clock);
      cue.escaped();
      daySpent = spendCast(ledger);
    }
    if (event.type === 'missed') {
      say(ledger, 'Too slow — it felt the hook and left.', clock);
      cue.escaped();
      daySpent = spendCast(ledger);
    }
    if (event.type === 'snagged') {
      say(ledger, 'Snagged on the old wreck. Bait lost.', clock);
      cue.denied();
      daySpent = spendCast(ledger);
    }
    if (event.type === 'empty') {
      say(ledger, 'Nothing feeds here at this hour. Try another spot or depth.', clock);
      daySpent = spendCast(ledger);
    }
  }
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'arrowdown' || key === 'arrowup') e.preventDefault();
  ensureAudio();

  if (ledger.panel === 'shop') {
    const rows = shopShelves(ledger);
    if (key === 'arrowdown' || key === 's') ledger.shopRow = (ledger.shopRow + 1) % rows.length;
    else if (key === 'arrowup' || key === 'w') ledger.shopRow = (ledger.shopRow + rows.length - 1) % rows.length;
    else if (key === 'enter' || key === ' ') {
      const result = buyRow(ledger, rows[ledger.shopRow]);
      if (result) {
        say(ledger, result, clock);
        if (result.startsWith('Bought') || result.startsWith('You take')) cue.coin();
        else cue.denied();
      }
    } else if (key === 'b' || key === 'escape') ledger.panel = null;
    return;
  }
  if (ledger.panel === 'log') {
    if (key === 'l' || key === 'escape' || key === 'enter') ledger.panel = null;
    return;
  }
  if (ledger.panel === 'dayend') {
    if (key === 'enter' || key === ' ') pressAction();
    return;
  }

  if (key === ' ') { holding = true; pressAction(); }
  else if (['1', '2', '3'].includes(key) && cast.stage === 'idle') {
    ledger.spot = SPOTS[Number(key) - 1].id;
    say(ledger, SPOTS[Number(key) - 1].note, clock);
  } else if (key === 'b') { ledger.panel = 'shop'; }
  else if (key === 'l') { ledger.panel = 'log'; }
  else if (key === 'm') { say(ledger, toggleMute() ? 'Sound off.' : 'Sound on.', clock); }
  else if (key === 'r' && cast.stage === 'idle') {
    startNextDay(ledger);
    ledger.day -= 1;
    say(ledger, 'A fresh page for today.', clock);
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === ' ') {
    holding = false;
    releaseAction();
  }
});

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const p = canvasPoint(e);
  if (ledger.panel === 'shop') {
    const row = Math.floor((p.y - 164) / 54);
    if (p.x > 724 && row >= 0 && row < shopShelves(ledger).length) {
      if (ledger.shopRow === row) {
        const result = buyRow(ledger, shopShelves(ledger)[row]);
        if (result) say(ledger, result, clock);
      } else ledger.shopRow = row;
    }
    return;
  }
  if (!ledger.panel && cast.stage === 'idle' && p.x > 856 && p.y > 126 && p.y < 274) {
    const i = Math.min(2, Math.floor((p.y - 126) / 49));
    ledger.spot = SPOTS[i].id;
    say(ledger, SPOTS[i].note, clock);
    return;
  }
  holding = true;
  pressAction();
});

window.addEventListener('pointerup', () => {
  if (holding) {
    holding = false;
    releaseAction();
  }
});

function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;
  if (!staged) {
    clock += dt;
    if (!ledger.panel) resolveCast(stepCast(cast, ledger, dt, rng, holding));
    else if (cast.bannerT > 0) cast.bannerT -= dt;
  }

  drawScene(ctx, ledger, cast, clock);
  drawHud(ctx, ledger, cast, clock);
  if (!ledger.panel && cast.stage === 'idle') drawSpotCards(ctx, ledger);
  if (cast.stage === 'charging') drawPowerMeter(ctx, cast, ledger);
  if (cast.stage === 'reeling') drawTensionMeter(ctx, cast);
  drawCatchBanner(ctx, ledger, cast);
  if (ledger.panel === 'shop') drawShop(ctx, ledger);
  if (ledger.panel === 'log') drawLogbook(ctx, ledger);
  if (ledger.panel === 'dayend') drawLogbook(ctx, ledger, 'THE DAY, SETTLED');
  drawHints(ctx, ledger, cast);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
