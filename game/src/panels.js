// Everything that is not the mere: the top ledger bar, cast and tension
// meters, the catch banner, and the parchment panels for the shop, the
// logbook and the end of the day. UI hugs the edges and stays out of the
// water the judge is looking at.
import { CASTS_PER_DAY, SPOTS, speciesById, spotById } from './species.js';
import { baitOf, castsLeft, dayWeight, dayWorth, phaseOf, rodOf, shopShelves } from './state.js';
import { drawFish } from './fish.js';
import { W } from './render.js';

const INK = '#f3ead6';
const INK_DIM = '#cbbfa4';
const PANEL = 'rgba(24,28,40,0.88)';
const PARCHMENT = '#f1e4c3';
const PARCH_INK = '#3d2f1d';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = PANEL) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, x + 4, y + 6, w, h, 14);
  ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,75,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#e8b93e';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#9a7414';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#9a7414';
  ctx.font = `900 ${r * 1.25}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('S', x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

// The top bar: day, light, casts left as pips, catches counted, purse.
export function drawHud(ctx, ledger, cast, now) {
  ctx.fillStyle = 'rgba(14,18,30,0.86)';
  ctx.fillRect(0, 0, W, 60);
  ctx.fillStyle = '#c9a24b';
  ctx.fillRect(0, 60, W, 3);

  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '900 27px Georgia, serif';
  ctx.fillText('SALTMERE LEDGER', 22, 40);
  ctx.font = '600 16px Georgia, serif';
  ctx.fillStyle = INK_DIM;
  const phase = phaseOf(ledger);
  ctx.fillText(`Day ${ledger.day} · ${phase.name} · ${spotById(ledger.spot).name}`, 300, 39);

  // Casts left, one pip per cast of daylight.
  ctx.font = '700 14px Georgia, serif';
  ctx.fillStyle = INK_DIM;
  ctx.fillText('CASTS', 640, 24);
  for (let i = 0; i < CASTS_PER_DAY; i++) {
    ctx.fillStyle = i < castsLeft(ledger) ? '#ffd166' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(648 + i * 17, 42, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Catches counted — the number the whole day is judged by.
  ctx.fillStyle = INK_DIM;
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText('CAUGHT', 892, 24);
  ctx.fillStyle = INK;
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText(String(ledger.dayLog.length), 892, 50);
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = INK_DIM;
  ctx.fillText(`today · ${ledger.log.length} all-time`, 930, 48);

  coinIcon(ctx, 1128, 31, 14);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText(String(ledger.coins), 1152, 42);

  if (ledger.message && now - ledger.messageAt < 4.2) {
    ctx.font = '700 21px Georgia, serif';
    const w = ctx.measureText(ledger.message).width + 44;
    panel(ctx, (W - w) / 2, 76, w, 42);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(ledger.message, W / 2, 104);
    ctx.textAlign = 'left';
  }
}

// Bottom hint strip: what the keys do right now, in the current stage.
export function drawHints(ctx, ledger, cast) {
  ctx.fillStyle = 'rgba(14,18,30,0.86)';
  ctx.fillRect(0, 678, W, 42);
  ctx.fillStyle = '#c9a24b';
  ctx.fillRect(0, 678, W, 3);
  let text;
  if (ledger.panel === 'shop') text = '↑↓ choose · Enter buy / equip · B or Esc back to the water';
  else if (ledger.panel === 'log') text = 'L or Esc back to the water';
  else if (ledger.panel === 'dayend') text = 'Enter — turn the page and fish tomorrow';
  else if (cast.stage === 'idle') text = 'Hold SPACE / mouse to charge a cast · 1 2 3 choose spot · B shop · L logbook · M mute';
  else if (cast.stage === 'charging') text = 'Release to cast — farther reaches deeper, heavier water';
  else if (cast.stage === 'waiting') text = 'Watch the bobber… small dips are nibbles. Wait for the true bite!';
  else if (cast.stage === 'bite') text = 'STRIKE! Press SPACE now!';
  else if (cast.stage === 'reeling') text = 'Hold SPACE to reel · release when the fish surges or tension runs red';
  else text = 'SPACE to cast again · B shop · L logbook';
  ctx.fillStyle = INK;
  ctx.font = '600 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, W / 2, 706);
  ctx.textAlign = 'left';
}

// Spot cards, shown while idle, up in the sky where they belong.
export function drawSpotCards(ctx, ledger) {
  ctx.textAlign = 'left';
  const x = 856;
  const y = 78;
  const w = 400;
  panel(ctx, x, y, w, 218);
  ctx.fillStyle = INK;
  ctx.font = '900 19px Georgia, serif';
  ctx.fillText('WHERE TO CAST', x + 20, y + 32);
  SPOTS.forEach((spot, i) => {
    const cy = y + 46 + i * 47;
    const active = ledger.spot === spot.id;
    if (active) {
      ctx.fillStyle = 'rgba(201,162,75,0.28)';
      roundRect(ctx, x + 12, cy - 4, w - 24, 44, 9);
      ctx.fill();
      ctx.strokeStyle = '#c9a24b';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.fillStyle = active ? '#ffd166' : INK_DIM;
    ctx.font = '900 17px Georgia, serif';
    ctx.fillText(`${spot.key}`, x + 24, cy + 22);
    ctx.fillStyle = INK;
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText(spot.name, x + 52, cy + 22);
    ctx.font = '600 13.5px Georgia, serif';
    ctx.fillStyle = INK_DIM;
    const note = spot.id === 'jetty' ? 'dace · perch · trout at dawn & dusk'
      : spot.id === 'reeds' ? 'pike in the stems · roach in the morning'
      : 'bream · mudwhisker · old saltmere by night';
    ctx.fillText(note, x + 52, cy + 36);
  });
  ctx.font = '600 14px Georgia, serif';
  ctx.fillStyle = INK_DIM;
  ctx.fillText(`Rod: ${rodOf(ledger).name}   ·   Bait: ${baitOf(ledger).name}`, x + 20, y + 204);
}

// Cast power with the depth zones it buys you.
export function drawPowerMeter(ctx, cast, ledger) {
  ctx.textAlign = 'left';
  const x = 430;
  const y = 622;
  const w = 560;
  panel(ctx, x - 18, y - 44, w + 36, 88);
  ctx.fillStyle = INK;
  ctx.font = '900 17px Georgia, serif';
  ctx.fillText('CAST POWER', x, y - 16);
  const zones = [['SHALLOWS', '#7fb6d9'], ['MID-WATER', '#4d8aa8'], ['THE DEEP', '#274b73']];
  zones.forEach(([label, colour], i) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x + (w / 3) * i, y, w / 3 - 3, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + (w / 3) * i + w / 6, y + 36);
    ctx.textAlign = 'left';
  });
  const px = x + cast.power * w;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(px, y - 8);
  ctx.lineTo(px - 9, y - 22);
  ctx.lineTo(px + 9, y - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(px - 2, y - 8, 4, 28);
}

// Line tension: green to wind, amber to think, red to let go.
export function drawTensionMeter(ctx, cast) {
  if (!cast.fish) return;
  ctx.textAlign = 'left';
  const x = 430;
  const y = 622;
  const w = 560;
  const t = cast.fish.tension;
  panel(ctx, x - 18, y - 44, w + 36, 88);
  ctx.fillStyle = INK;
  ctx.font = '900 17px Georgia, serif';
  const species = speciesById(cast.fish.species);
  ctx.fillText(`LINE TENSION — ${species.name.toUpperCase()} ${cast.fish.surge ? '· IT RUNS!' : '· it rests, wind!'}`, x, y - 16);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#58b368');
  grad.addColorStop(0.55, '#e8b93e');
  grad.addColorStop(0.8, '#e07840');
  grad.addColorStop(1, '#d64535');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x, y, w, 20);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w * Math.min(1, t), 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, 20);
  ctx.fillStyle = t > 0.78 ? '#ff8a70' : INK_DIM;
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText(t > 0.78 ? 'EASE OFF — the line will snap!' : `line out ${(cast.fish.distance * 40).toFixed(0)} m · hold to reel, release on the surge`, x, y + 38);
}

// The landing card: the fish, its weight, its price, and the count.
export function drawCatchBanner(ctx, ledger, cast) {
  if (!cast.banner || cast.bannerT <= 0) return;
  ctx.textAlign = 'left';
  const { species, kg, coins, count } = cast.banner;
  const x = 48;
  const y = 128;
  const w = 452;
  const h = 216;
  panel(ctx, x, y, w, h, 'rgba(241,228,195,0.96)');
  ctx.fillStyle = PARCH_INK;
  ctx.font = '900 17px Georgia, serif';
  ctx.fillText(`CATCH #${count} — COUNTED IN THE LEDGER`, x + 24, y + 36);
  drawFish(ctx, speciesById(species), x + w / 2, y + 104, 292, -0.04, 0.4, kg * 7);
  ctx.textAlign = 'center';
  ctx.fillStyle = PARCH_INK;
  ctx.font = '900 33px Georgia, serif';
  ctx.fillText(speciesById(species).name, x + w / 2, y + 168);
  ctx.font = '700 21px Georgia, serif';
  ctx.fillStyle = '#7a5a24';
  ctx.fillText(`${kg.toFixed(2)} kg   ·   +${coins} coins`, x + w / 2, y + 198);
  ctx.textAlign = 'left';
}

// The harbour shop: rods, baits and extras on parchment shelves.
export function drawShop(ctx, ledger) {
  ctx.textAlign = 'left';
  const x = 724;
  const y = 76;
  const w = 528;
  const h = 584;
  panel(ctx, x, y, w, h, 'rgba(241,228,195,0.97)');
  ctx.fillStyle = PARCH_INK;
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText('HARBOUR SHOP', x + 26, y + 44);
  coinIcon(ctx, x + w - 118, y + 34, 13);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7a5a24';
  ctx.font = '900 26px Georgia, serif';
  ctx.fillText(String(ledger.coins), x + w - 96, y + 44);
  ctx.font = 'italic 600 15px Georgia, serif';
  ctx.fillStyle = '#6d5836';
  ctx.fillText('“Gear changes the cast, friend. Choose well.”', x + 26, y + 70);

  const rows = shopShelves(ledger);
  rows.forEach((row, i) => {
    const cy = y + 88 + i * 54;
    const selected = ledger.shopRow === i;
    if (selected) {
      ctx.fillStyle = 'rgba(201,162,75,0.35)';
      roundRect(ctx, x + 14, cy - 6, w - 28, 50, 10);
      ctx.fill();
      ctx.strokeStyle = '#9a7414';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = PARCH_INK;
    ctx.font = '900 19px Georgia, serif';
    ctx.fillText(row.item.name, x + 30, cy + 18);
    ctx.font = '600 13.5px Georgia, serif';
    ctx.fillStyle = '#6d5836';
    ctx.fillText(row.item.note, x + 30, cy + 38);
    ctx.textAlign = 'right';
    if (row.owned) {
      ctx.fillStyle = '#3e7a44';
      ctx.font = '900 16px Georgia, serif';
      ctx.fillText(row.kind === 'extra' ? 'OWNED' : 'IN HAND', x + w - 30, cy + 24);
    } else {
      const afford = ledger.coins >= row.item.price;
      ctx.fillStyle = afford ? '#7a5a24' : '#b0552f';
      ctx.font = '900 19px Georgia, serif';
      ctx.fillText(`${row.item.price}c`, x + w - 30, cy + 24);
    }
    ctx.textAlign = 'left';
  });
}

// The logbook: today's page and what the day was worth.
export function drawLogbook(ctx, ledger, title = 'LOGBOOK') {
  ctx.textAlign = 'left';
  const x = 724;
  const y = 76;
  const w = 528;
  const h = 584;
  panel(ctx, x, y, w, h, 'rgba(241,228,195,0.97)');
  ctx.fillStyle = PARCH_INK;
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText(title, x + 26, y + 44);
  ctx.font = 'italic 600 15px Georgia, serif';
  ctx.fillStyle = '#6d5836';
  ctx.fillText(`Day ${ledger.day} on the mere — every catch, in ink.`, x + 26, y + 70);

  const rows = ledger.dayLog.slice(-9);
  if (!rows.length) {
    ctx.font = '600 18px Georgia, serif';
    ctx.fillStyle = PARCH_INK;
    ctx.fillText('Nothing yet. The mere is patient; be likewise.', x + 26, y + 120);
  }
  rows.forEach((entry, i) => {
    const cy = y + 98 + i * 42;
    const species = speciesById(entry.species);
    drawFish(ctx, species, x + 78, cy + 8, 88, 0, 0, entry.kg * 7);
    ctx.fillStyle = PARCH_INK;
    ctx.font = '700 18px Georgia, serif';
    ctx.fillText(species.name, x + 128, cy + 6);
    ctx.font = '600 14px Georgia, serif';
    ctx.fillStyle = '#6d5836';
    ctx.fillText(`${entry.kg.toFixed(2)} kg · ${spotById(entry.spot).name} · ${entry.phase}`, x + 128, cy + 26);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7a5a24';
    ctx.font = '900 18px Georgia, serif';
    ctx.fillText(`+${entry.coins}c`, x + w - 28, cy + 14);
    ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(109,88,54,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 26, cy + 36);
    ctx.lineTo(x + w - 26, cy + 36);
    ctx.stroke();
  });

  const fy = y + h - 86;
  ctx.fillStyle = 'rgba(201,162,75,0.3)';
  roundRect(ctx, x + 16, fy - 12, w - 32, 70, 10);
  ctx.fill();
  ctx.fillStyle = PARCH_INK;
  ctx.font = '900 20px Georgia, serif';
  ctx.fillText(`Today: ${ledger.dayLog.length} fish · ${dayWeight(ledger).toFixed(2)} kg`, x + 30, fy + 16);
  ctx.fillText(`The day was worth ${dayWorth(ledger)} coins`, x + 30, fy + 44);
  ctx.textAlign = 'right';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#6d5836';
  ctx.fillText(`best ${ledger.bestKg.toFixed(2)} kg · escaped ${ledger.escaped}`, x + w - 30, fy + 16);
  ctx.fillText(`purse ${ledger.coins}c`, x + w - 30, fy + 44);
  ctx.textAlign = 'left';
}
