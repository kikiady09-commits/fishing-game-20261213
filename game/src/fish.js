// Drawing a fish that looks like its species: body shape, fin colour and
// markings all come from the catalogue in species.js. One function, used
// for the fish on the line, the catch banner and the logbook sketches.

// Outline of a fish body, nose at (+0.5, 0), tail root at (-0.5, 0), in
// unit space; `deep` is how tall the body is as a fraction of its length.
function bodyPath(ctx, shape) {
  const deep = shape === 'deep' ? 0.42 : shape === 'long' ? 0.2 : shape === 'eel' ? 0.11 : 0.27;
  ctx.beginPath();
  ctx.moveTo(0.5, 0);
  ctx.bezierCurveTo(0.34, -deep * 0.72, 0.05, -deep * 0.58, -0.34, -deep * 0.3);
  ctx.quadraticCurveTo(-0.5, -deep * 0.12, -0.5, 0);
  ctx.quadraticCurveTo(-0.5, deep * 0.12, -0.34, deep * 0.3);
  ctx.bezierCurveTo(0.05, deep * 0.58, 0.34, deep * 0.72, 0.5, 0);
  ctx.closePath();
  return deep;
}

function tailPath(ctx, shape, wag) {
  const spread = shape === 'eel' ? 0.1 : 0.3;
  ctx.beginPath();
  ctx.moveTo(-0.48, 0);
  ctx.quadraticCurveTo(-0.72, -spread + wag, -0.8, -spread * 1.25 + wag);
  ctx.quadraticCurveTo(-0.66, wag * 0.4, -0.8, spread * 1.25 + wag);
  ctx.quadraticCurveTo(-0.72, spread + wag, -0.48, 0);
  ctx.closePath();
}

function markings(ctx, species, deep, seed) {
  ctx.save();
  bodyPath(ctx, species.shape);
  ctx.clip();
  // Pale belly along the lower third.
  ctx.fillStyle = species.belly;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(0.02, deep * 0.52, 0.52, deep * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (species.pattern === 'bands') {
    ctx.fillStyle = 'rgba(38,52,30,0.55)';
    for (let i = 0; i < 5; i++) {
      const x = 0.28 - i * 0.17;
      ctx.beginPath();
      ctx.ellipse(x, 0, 0.045, deep * 0.62, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'spots' || species.pattern === 'speckle') {
    const n = species.pattern === 'spots' ? 26 : 60;
    ctx.fillStyle = species.pattern === 'spots' ? 'rgba(240,244,205,0.8)' : 'rgba(90,40,25,0.75)';
    for (let i = 0; i < n; i++) {
      const a = Math.sin(seed * 91 + i * 47.3) * 0.42;
      const b = Math.cos(seed * 57 + i * 31.7) * deep * 0.42;
      ctx.beginPath();
      ctx.arc(a, b, species.pattern === 'spots' ? 0.028 : 0.016, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(90,66,30,0.4)';
    ctx.lineWidth = 0.012;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        ctx.beginPath();
        ctx.arc(0.34 - col * 0.13 + (row % 2) * 0.06, -deep * 0.3 + row * deep * 0.22, 0.075, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'koi') {
    ctx.fillStyle = '#e07840';
    const blobs = [[0.3, -0.06, 0.1], [0.04, 0.07, 0.13], [-0.28, -0.05, 0.09], [0.44, 0.04, 0.055], [-0.08, -0.1, 0.07]];
    for (const [x, y, r] of blobs) {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.72, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'plates') {
    ctx.fillStyle = 'rgba(230,238,240,0.75)';
    for (let i = 0; i < 6; i++) {
      const x = 0.34 - i * 0.15;
      ctx.beginPath();
      ctx.moveTo(x, -deep * 0.34);
      ctx.lineTo(x + 0.05, 0);
      ctx.lineTo(x, deep * 0.34);
      ctx.lineTo(x - 0.05, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Gill curve and a sheen along the back.
  ctx.strokeStyle = 'rgba(20,30,35,0.35)';
  ctx.lineWidth = 0.014;
  ctx.beginPath();
  ctx.arc(0.3, 0, deep * 0.52, -0.9, 0.9);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(0.05, -deep * 0.34, 0.42, deep * 0.16, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Draw one fish centred at (x, y), `len` pixels nose-to-tail-root, rotated
// by `angle`. `wag` (-1..1) bends the tail; `seed` fixes its markings.
export function drawFish(ctx, species, x, y, len, angle, wag = 0, seed = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(len / 1.32, len / 1.32); // len is nose-to-tailtip
  ctx.lineWidth = 0.012;

  // Tail and fins first, body over their roots.
  ctx.fillStyle = species.fin;
  tailPath(ctx, species.shape, wag * 0.12);
  ctx.fill();
  ctx.beginPath(); // dorsal fin
  ctx.moveTo(0.16, -0.1);
  ctx.quadraticCurveTo(-0.05, -0.34, -0.3, -0.12);
  ctx.quadraticCurveTo(-0.05, -0.16, 0.16, -0.1);
  ctx.fill();
  ctx.beginPath(); // pectoral fin
  ctx.moveTo(0.24, 0.08);
  ctx.quadraticCurveTo(0.1, 0.3, -0.02, 0.26);
  ctx.quadraticCurveTo(0.08, 0.12, 0.24, 0.08);
  ctx.fill();

  const deep = bodyPath(ctx, species.shape);
  const grad = ctx.createLinearGradient(0, -deep * 0.6, 0, deep * 0.6);
  grad.addColorStop(0, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,28,34,0.45)';
  ctx.stroke();
  markings(ctx, species, deep, seed);

  if (species.id === 'catfish') {
    ctx.strokeStyle = 'rgba(230,228,220,0.9)';
    ctx.lineWidth = 0.016;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0.48, 0.03 * s);
      ctx.quadraticCurveTo(0.66, 0.12 * s, 0.76, 0.24 * s);
      ctx.stroke();
    }
  }
  if (species.id === 'pike') {
    ctx.fillStyle = 'rgba(245,245,235,0.9)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0.5 - i * 0.045, 0.015);
      ctx.lineTo(0.485 - i * 0.045, 0.07);
      ctx.lineTo(0.47 - i * 0.045, 0.015);
      ctx.fill();
    }
  }

  // Eye: white, pupil, glint.
  ctx.fillStyle = '#f6f2e4';
  ctx.beginPath(); ctx.arc(0.37, -deep * 0.22, 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17222a';
  ctx.beginPath(); ctx.arc(0.385, -deep * 0.22, 0.026, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.arc(0.395, -deep * 0.3, 0.01, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
