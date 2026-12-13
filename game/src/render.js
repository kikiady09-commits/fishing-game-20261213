// The mere at four hours of the day. Everything is drawn with canvas
// shapes — layered hills, a sun or moon with its reflection broken on the
// water, the jetty, the angler, and the line between rod tip and fish.
import { speciesById, spotById } from './species.js';
import { phaseOf } from './state.js';
import { drawFish } from './fish.js';

export const W = 1280;
export const H = 720;
const HORIZON = 302;
const DOCK_Y = 486;
const ANGLER_X = 292;

const SKIES = {
  dawn:  { top: '#2e3a5c', mid: '#b96a5e', low: '#f2b879', waterTop: '#7d6a72', waterLow: '#2c3e55', sun: '#ffd9a0', sunX: 930, sunY: 252, hills: '#3c4666', hillsFar: '#5d5f7e' },
  day:   { top: '#3f7fb8', mid: '#7fb6d9', low: '#cfe8ef', waterTop: '#4d8aa8', waterLow: '#1f4d66', sun: '#fff3c4', sunX: 1010, sunY: 104, hills: '#4a7a68', hillsFar: '#7fa894' },
  dusk:  { top: '#2a2a52', mid: '#8a4a6e', low: '#f08a4b', waterTop: '#6e5468', waterLow: '#232c4a', sun: '#ffb066', sunX: 880, sunY: 248, hills: '#33304f', hillsFar: '#55486b' },
  night: { top: '#070d24', mid: '#14224a', low: '#2c3f66', waterTop: '#1c2f52', waterLow: '#0a1428', sun: '#e8ecf4', sunX: 1030, sunY: 96, hills: '#101a33', hillsFar: '#1b2a4a' },
};

// Where a cast fraction lands on screen: farther is right, higher, smaller.
export function waterPoint(frac) {
  return { x: 430 + frac * 730, y: 592 - frac * 218, scale: 1.15 - frac * 0.55 };
}

function sky(ctx, pal, phase, now) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
  g.addColorStop(0, pal.top);
  g.addColorStop(0.62, pal.mid);
  g.addColorStop(1, pal.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HORIZON + 30);

  if (phase === 'night' || phase === 'dusk') {
    ctx.fillStyle = 'rgba(240,244,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173.3) % W;
      const y = (i * 97.7) % 240;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(now * 0.7 + i));
      ctx.globalAlpha = tw * (phase === 'night' ? 0.9 : 0.35);
      ctx.fillRect(x, y, i % 7 === 0 ? 2.4 : 1.4, i % 7 === 0 ? 2.4 : 1.4);
    }
    ctx.globalAlpha = 1;
  }

  // Sun or moon with a soft halo.
  const halo = ctx.createRadialGradient(pal.sunX, pal.sunY, 4, pal.sunX, pal.sunY, phase === 'night' ? 90 : 170);
  halo.addColorStop(0, pal.sun);
  halo.addColorStop(0.25, pal.sun + '55');
  halo.addColorStop(1, pal.sun + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(pal.sunX - 200, pal.sunY - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath();
  ctx.arc(pal.sunX, pal.sunY, phase === 'night' ? 27 : 38, 0, Math.PI * 2);
  ctx.fill();
  if (phase === 'night') {
    ctx.fillStyle = 'rgba(160,170,195,0.5)';
    for (const [dx, dy, r] of [[-9, -4, 6], [8, 9, 4.5], [12, -10, 3.5]]) {
      ctx.beginPath(); ctx.arc(pal.sunX + dx, pal.sunY + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Slow clouds, lit from the sun side.
  ctx.fillStyle = phase === 'day' ? 'rgba(255,255,255,0.75)' : phase === 'night' ? 'rgba(20,28,54,0.5)' : 'rgba(90,52,74,0.38)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + now * (4 + i)) % (W + 320)) - 160;
    const cy = 52 + (i * 41) % 150;
    const s = 0.7 + (i % 3) * 0.35;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 86 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44 * s, cy - 12 * s, 52 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 52 * s, cy - 7 * s, 46 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds heading home at the bright hours.
  if (phase === 'dawn' || phase === 'dusk' || phase === 'day') {
    ctx.strokeStyle = 'rgba(25,30,48,0.75)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 5; i++) {
      const bx = ((now * 26 + i * 190) % (W + 200)) - 100;
      const by = 84 + i * 26 + Math.sin(now * 2 + i) * 5;
      const flap = Math.sin(now * 7 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

function hills(ctx, pal) {
  const ridge = (base, amp, seed, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, HORIZON + 6);
    for (let x = 0; x <= W; x += 32) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.013 + seed * 2) * amp * 0.3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, HORIZON + 6);
    ctx.closePath();
    ctx.fill();
  };
  ridge(HORIZON - 26, 96, 1.7, pal.hillsFar);
  ridge(HORIZON - 4, 58, 4.2, pal.hills);
  // A far shore of pine silhouettes.
  ctx.fillStyle = pal.hills;
  for (let i = 0; i < 46; i++) {
    const x = 380 + i * 20 + Math.sin(i * 7.3) * 6;
    const h = 20 + (Math.sin(i * 3.1) * 0.5 + 0.5) * 26;
    ctx.beginPath();
    ctx.moveTo(x - 7, HORIZON + 4);
    ctx.lineTo(x, HORIZON + 4 - h);
    ctx.lineTo(x + 7, HORIZON + 4);
    ctx.closePath();
    ctx.fill();
  }
}

function water(ctx, pal, phase, now) {
  const g = ctx.createLinearGradient(0, HORIZON, 0, H);
  g.addColorStop(0, pal.waterTop);
  g.addColorStop(0.35, pal.waterLow);
  g.addColorStop(1, pal.waterLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);

  // The sun/moon path: broken dashes of light under the disc.
  for (let i = 0; i < 46; i++) {
    const t = i / 46;
    const y = HORIZON + 12 + t * 330;
    const spread = 26 + t * 130;
    const wob = Math.sin(now * 1.6 + i * 2.4) * spread * 0.55 + Math.sin(i * 12.9) * spread * 0.4;
    const len = (14 + t * 74) * (0.55 + 0.45 * Math.sin(i * 5.1 + now * 2.2));
    ctx.fillStyle = pal.sun;
    ctx.globalAlpha = 0.22 * (1 - t * 0.75);
    ctx.beginPath();
    ctx.ellipse(pal.sunX + wob, y, Math.max(4, len / 2), 2 + t * 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Ambient ripple strokes drifting across the surface.
  ctx.strokeStyle = 'rgba(235,245,250,0.16)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 34; i++) {
    const y = HORIZON + 26 + ((i * 53) % 360);
    const x = ((i * 211 + now * (7 + (i % 5) * 3)) % (W + 160)) - 80;
    const len = 26 + (i % 4) * 18 + (y - HORIZON) * 0.12;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 2.5, x + len, y);
    ctx.stroke();
  }
}

// Dark shapes cruising under the surface — the mere is alive before you
// cast, and a patient angler reads their depth before choosing a spot.
function cruisingShadows(ctx, now) {
  ctx.fillStyle = 'rgba(8,20,32,0.34)';
  for (let i = 0; i < 4; i++) {
    const speed = 14 + i * 6;
    const x = ((now * speed + i * 397) % (W + 300)) - 150;
    const y = 430 + i * 62 + Math.sin(now * 0.8 + i * 2) * 12;
    const len = 74 + i * 22;
    const wag = Math.sin(now * 3.2 + i * 1.9) * 7;
    ctx.beginPath();
    ctx.ellipse(x, y, len / 2, len * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.lineTo(x - len / 2 - 20, y - 13 + wag);
    ctx.lineTo(x - len / 2 - 20, y + 13 + wag);
    ctx.closePath();
    ctx.fill();
  }
}

function reeds(ctx, now, dense) {
  const clumps = dense ? 26 : 10;
  for (let i = 0; i < clumps; i++) {
    const baseX = dense ? 1050 + (i * 37) % 230 : 1180 + (i * 53) % 110;
    const baseY = 668 + (i * 29) % 44;
    const h = 120 + ((i * 41) % 90);
    const sway = Math.sin(now * 1.1 + i * 1.3) * 6;
    ctx.strokeStyle = i % 3 ? 'rgba(52,84,58,0.95)' : 'rgba(84,110,66,0.95)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(baseX + sway * 0.4, baseY - h * 0.6, baseX + sway, baseY - h);
    ctx.stroke();
    if (i % 4 === 0) { // cattail head
      ctx.fillStyle = '#6b4a2f';
      ctx.beginPath();
      ctx.ellipse(baseX + sway, baseY - h + 12, 5, 17, sway * 0.01, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lily pads near the reeds.
  for (let i = 0; i < 7; i++) {
    const x = 980 + ((i * 67) % 260);
    const y = 596 + ((i * 43) % 90) + Math.sin(now + i) * 2;
    ctx.fillStyle = 'rgba(64,104,66,0.9)';
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 8, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y);
    ctx.fill();
    if (i === 2) {
      ctx.fillStyle = '#e8a7bf';
      ctx.beginPath(); ctx.arc(x + 8, y - 6, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function buoy(ctx, now, phase) {
  const x = 1118;
  const y = 384 + Math.sin(now * 1.4) * 4;
  ctx.fillStyle = 'rgba(10,22,36,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c4503c';
  ctx.beginPath();
  ctx.moveTo(x - 17, y + 14);
  ctx.lineTo(x - 9, y - 16);
  ctx.lineTo(x + 9, y - 16);
  ctx.lineTo(x + 17, y + 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0e6d4';
  ctx.fillRect(x - 13, y - 4, 26, 8);
  if (phase === 'night' || phase === 'dusk') {
    const glow = 0.55 + 0.45 * Math.sin(now * 2.6);
    const g = ctx.createRadialGradient(x, y - 24, 2, x, y - 24, 46);
    g.addColorStop(0, `rgba(255,120,80,${0.75 * glow})`);
    g.addColorStop(1, 'rgba(255,120,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 50, y - 74, 100, 100);
  }
  ctx.fillStyle = '#ffb066';
  ctx.beginPath(); ctx.arc(x, y - 24, 5.5, 0, Math.PI * 2); ctx.fill();
}

function jetty(ctx, ledger, phase, now) {
  // Piles into the water.
  ctx.fillStyle = '#2c241c';
  for (const x of [36, 150, 264, 356]) ctx.fillRect(x, DOCK_Y + 6, 17, 150);
  // Planks with grain and gaps.
  for (let i = 0; i < 9; i++) {
    const y = DOCK_Y + i * 15;
    ctx.fillStyle = i % 2 ? '#5d4630' : '#6b5138';
    ctx.fillRect(-10, y, 408 - i * 7, 13);
    ctx.strokeStyle = 'rgba(30,20,12,0.35)';
    ctx.lineWidth = 1;
    for (let gx = 18; gx < 380 - i * 7; gx += 54) {
      ctx.beginPath();
      ctx.moveTo(gx, y + 4 + (gx % 5));
      ctx.lineTo(gx + 34, y + 4 + (gx % 5));
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(-10, DOCK_Y - 7, 404, 9);
  // A crate, a bucket, and the harbour lantern on its post.
  ctx.fillStyle = '#7a5c3a';
  ctx.fillRect(52, DOCK_Y - 52, 56, 46);
  ctx.strokeStyle = 'rgba(40,26,14,0.6)';
  ctx.lineWidth = 3;
  ctx.strokeRect(52, DOCK_Y - 52, 56, 46);
  ctx.beginPath();
  ctx.moveTo(52, DOCK_Y - 52); ctx.lineTo(108, DOCK_Y - 6);
  ctx.moveTo(108, DOCK_Y - 52); ctx.lineTo(52, DOCK_Y - 6);
  ctx.stroke();
  ctx.fillStyle = '#8b98a2';
  ctx.beginPath();
  ctx.moveTo(128, DOCK_Y - 34); ctx.lineTo(164, DOCK_Y - 34);
  ctx.lineTo(158, DOCK_Y - 4); ctx.lineTo(134, DOCK_Y - 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d7d8c';
  ctx.beginPath(); ctx.ellipse(146, DOCK_Y - 34, 18, 4.5, 0, 0, Math.PI * 2); ctx.fill();

  const lit = phase === 'night' || phase === 'dusk' || ledger.extras.includes('lantern');
  ctx.fillStyle = '#33291e';
  ctx.fillRect(196, DOCK_Y - 128, 9, 124);
  ctx.fillRect(188, DOCK_Y - 138, 26, 8);
  if (lit) {
    const flicker = 0.85 + 0.15 * Math.sin(now * 9.3) * Math.sin(now * 3.7);
    const g = ctx.createRadialGradient(201, DOCK_Y - 112, 4, 201, DOCK_Y - 112, 130);
    g.addColorStop(0, `rgba(255,196,110,${0.55 * flicker})`);
    g.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = g;
    ctx.fillRect(60, DOCK_Y - 250, 290, 290);
  }
  ctx.fillStyle = lit ? '#ffd9a0' : '#9aa4ac';
  ctx.fillRect(191, DOCK_Y - 126, 20, 26);
  ctx.strokeStyle = '#33291e';
  ctx.lineWidth = 3;
  ctx.strokeRect(191, DOCK_Y - 126, 20, 26);
}

// The angler and rod. Rod bend follows cast power or line tension; the
// returned tip is where the line begins.
function angler(ctx, cast, now) {
  const x = ANGLER_X;
  const feet = DOCK_Y - 6;
  const lean = cast.stage === 'charging' ? -cast.power * 9
    : cast.stage === 'reeling' ? (cast.fish ? cast.fish.tension * 12 : 0) : 2;
  const hipY = feet - 74;
  const shoulderX = x + 8 + lean;
  const shoulderY = feet - 128;

  ctx.strokeStyle = '#232a36';
  ctx.lineCap = 'round';
  // Legs and boots.
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(x - 4, hipY); ctx.lineTo(x - 14, feet - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, hipY); ctx.lineTo(x + 22, feet - 6); ctx.stroke();
  ctx.fillStyle = '#171d26';
  ctx.fillRect(x - 26, feet - 9, 26, 9);
  ctx.fillRect(x + 12, feet - 9, 28, 9);
  // Coat.
  ctx.fillStyle = '#37505e';
  ctx.beginPath();
  ctx.moveTo(x - 17, hipY + 16);
  ctx.quadraticCurveTo(x - 20, shoulderY + 6, shoulderX - 13, shoulderY - 4);
  ctx.lineTo(shoulderX + 17, shoulderY - 2);
  ctx.quadraticCurveTo(x + 24, hipY + 8, x + 21, hipY + 18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a24b';
  ctx.fillRect(x - 16, hipY + 6, 38, 6); // belt
  // Head, scarf and wide hat.
  ctx.fillStyle = '#d9a37e';
  ctx.beginPath(); ctx.arc(shoulderX + 3, shoulderY - 24, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a63d2e';
  ctx.beginPath(); ctx.ellipse(shoulderX + 1, shoulderY - 9, 14, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#54402a';
  ctx.beginPath(); ctx.ellipse(shoulderX + 3, shoulderY - 35, 27, 6.5, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(shoulderX + 2, shoulderY - 41, 15, 10, 0, Math.PI, Math.PI * 2); ctx.fill();

  // Rod: a tapered curve from hands to tip, bending under load.
  const handX = shoulderX + 30;
  const handY = shoulderY + 26;
  const bend = cast.stage === 'charging' ? -cast.power * 66
    : cast.stage === 'reeling' && cast.fish ? cast.fish.tension * 92
    : cast.stage === 'bite' ? 30 : 8;
  const tipX = handX + 196 - bend * 0.35;
  const tipY = handY - 148 + bend;
  const ctrlX = handX + 118;
  const ctrlY = handY - 118 + bend * 0.32;
  ctx.strokeStyle = '#3a2c1e';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 16);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,230,210,0.85)';
  ctx.lineWidth = 1.6;
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const gx = (1 - t) * (1 - t) * (handX - 26) + 2 * (1 - t) * t * ctrlX + t * t * tipX;
    const gy = (1 - t) * (1 - t) * (handY + 16) + 2 * (1 - t) * t * ctrlY + t * t * tipY;
    ctx.beginPath(); ctx.arc(gx, gy, 3.4 - i * 0.4, 0, Math.PI * 2); ctx.stroke();
  }
  // Arms to the grip, reel below the hands.
  ctx.strokeStyle = '#2e4553';
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(shoulderX + 10, shoulderY + 8); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(shoulderX + 2, shoulderY + 14); ctx.lineTo(handX - 18, handY + 12); ctx.stroke();
  ctx.fillStyle = '#c9a24b';
  ctx.beginPath(); ctx.arc(handX - 8, handY + 17, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#232a36';
  ctx.beginPath(); ctx.arc(handX - 8, handY + 17, 4, 0, Math.PI * 2); ctx.fill();

  return { tipX, tipY, handX, handY };
}

function ripples(ctx, x, y, scale, now, strength) {
  for (let i = 0; i < 3; i++) {
    const t = ((now * 0.55 + i / 3) % 1);
    ctx.strokeStyle = `rgba(240,248,252,${(1 - t) * 0.55 * strength})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, (12 + t * 58) * scale, (4 + t * 17) * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function splashDrops(ctx, x, y, amount, now) {
  if (amount <= 0.02) return;
  ctx.fillStyle = 'rgba(240,250,255,0.9)';
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI - Math.PI;
    const dist = (18 + (i % 5) * 13) * amount;
    const dx = Math.cos(a) * dist * 1.5;
    const dy = Math.sin(a) * dist - amount * amount * 26 + Math.sin(now * 20 + i) * 2;
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 2.6 - (i % 3) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = `rgba(240,250,255,${amount * 0.7})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 44 * amount + 10, 11 * amount + 3, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function bobber(ctx, x, y, scale, dip) {
  ctx.save();
  ctx.translate(x, y + dip * 7);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(8,20,32,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 7, 15, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4efe2';
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d64535';
  ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-1.6, -21, 3.2, 13);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -22, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The whole scene for one frame. Panels (HUD, shop, log) draw over this.
export function drawScene(ctx, ledger, cast, now) {
  const phase = phaseOf(ledger).id;
  const pal = SKIES[phase];
  const spot = spotById(ledger.spot);

  ctx.save();
  if (cast.shake > 0) {
    ctx.translate(Math.sin(now * 61) * cast.shake * 4, Math.cos(now * 53) * cast.shake * 3);
  }
  sky(ctx, pal, phase, now);
  hills(ctx, pal);
  water(ctx, pal, phase, now);
  cruisingShadows(ctx, now);
  if (spot.id === 'deep') buoy(ctx, now, phase);
  reeds(ctx, now, spot.id === 'reeds');
  jetty(ctx, ledger, phase, now);
  const rod = angler(ctx, cast, now);

  // Where the line ends this frame.
  let end = null;
  if (cast.stage === 'flying') {
    const target = waterPoint(cast.landing);
    const t = Math.min(1, cast.flyT);
    end = {
      x: rod.tipX + (target.x - rod.tipX) * t,
      y: rod.tipY + (target.y - rod.tipY) * t - Math.sin(t * Math.PI) * 150,
      scale: target.scale,
    };
    bobber(ctx, end.x, end.y, 0.8, 0);
  } else if (['waiting', 'bite'].includes(cast.stage)) {
    const p = waterPoint(cast.landing);
    const dip = cast.stage === 'bite' ? 1 : Math.max(0, Math.sin(now * 2.4)) * 0.25 + cast.splash * 0.4;
    end = { x: p.x, y: p.y + Math.sin(now * 1.8) * 3, scale: p.scale };
    ripples(ctx, end.x, end.y + 6, p.scale, now, cast.stage === 'bite' ? 1.4 : 0.8);
    bobber(ctx, end.x, end.y, p.scale, dip);
    splashDrops(ctx, end.x, end.y, cast.splash, now);
    if (cast.stage === 'bite') {
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#7a3b12';
      ctx.lineWidth = 5;
      ctx.font = '900 64px Georgia, serif';
      ctx.textAlign = 'center';
      const bounce = Math.abs(Math.sin(now * 9)) * 10;
      ctx.strokeText('!', end.x, end.y - 52 - bounce);
      ctx.fillText('!', end.x, end.y - 52 - bounce);
    }
  } else if (cast.stage === 'reeling' && cast.fish) {
    const f = cast.fish;
    const p = waterPoint(Math.max(0.04, f.distance));
    const species = speciesById(f.species);
    const leap = f.surge ? Math.abs(Math.sin(now * 3.4)) : Math.abs(Math.sin(now * 2.1)) * 0.35;
    const fx = p.x;
    const fy = p.y - leap * 74 * p.scale;
    end = { x: fx - 30 * p.scale, y: fy - 6, scale: p.scale };
    ripples(ctx, fx, p.y + 8, p.scale * 1.25, now, 1.2);
    splashDrops(ctx, fx, p.y, Math.max(cast.splash, leap * 0.75), now);
    const size = (82 + f.kg * 17) * p.scale;
    drawFish(ctx, species, fx, fy, Math.min(224, size), -0.5 + leap * 0.85, Math.sin(now * 11), f.kg * 7);
    // Spray off the tail.
    splashDrops(ctx, fx - size * 0.42, fy + 8, leap * 0.6, now + 2);
  } else if (cast.stage === 'landed' && cast.banner) {
    const p = waterPoint(0.1);
    ripples(ctx, p.x, p.y + 6, 1.1, now, 1);
    splashDrops(ctx, p.x, p.y, cast.splash, now);
  }

  // The line itself: slack curve when waiting, bar-taut and humming under
  // tension, so the fight reads even at thumbnail size.
  if (end) {
    const tension = cast.stage === 'reeling' && cast.fish ? cast.fish.tension : 0;
    const sag = cast.stage === 'waiting' ? 64 : cast.stage === 'flying' ? 26 : 8 - tension * 6;
    const midX = (rod.tipX + end.x) / 2;
    const midY = (rod.tipY + end.y) / 2 + sag + (tension > 0.72 ? Math.sin(now * 47) * 2.2 : 0);
    ctx.strokeStyle = tension > 0.78 ? 'rgba(255,120,90,0.95)' : 'rgba(245,242,230,0.92)';
    ctx.lineWidth = tension > 0.5 ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(rod.tipX, rod.tipY);
    ctx.quadraticCurveTo(midX, midY, end.x, end.y);
    ctx.stroke();
  } else if (cast.stage === 'idle' || cast.stage === 'charging') {
    // Lure dangling from the tip, ready.
    const sway = Math.sin(now * 1.7) * 7;
    ctx.strokeStyle = 'rgba(245,242,230,0.9)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(rod.tipX, rod.tipY);
    ctx.quadraticCurveTo(rod.tipX + sway, rod.tipY + 44, rod.tipX + sway * 1.6, rod.tipY + 82);
    ctx.stroke();
    bobber(ctx, rod.tipX + sway * 1.6, rod.tipY + 90, 0.85, 0);
  }
  ctx.restore();
}
