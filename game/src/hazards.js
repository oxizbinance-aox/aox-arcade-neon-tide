// Embers — the drifting hazards. They spawn at the edges, drift across
// the lagoon, and the hotter ones hunt the skiff slowly. Touching one
// costs a life and the whole combo.
import { TIDE_CONFIG as CFG, TIDE_COLORS as C } from './config.js';
import { pickInRange, pickInt } from './random.js';

export function spawnEmber(rng, wave, field) {
  const edge = pickInt(rng, 0, 3);
  let x;
  let y;
  if (edge === 0) { x = pickInRange(rng, 40, CFG.width - 40); y = 100; }
  else if (edge === 1) { x = pickInRange(rng, 40, CFG.width - 40); y = CFG.height - 20; }
  else if (edge === 2) { x = 20; y = pickInRange(rng, 120, CFG.height - 40); }
  else { x = CFG.width - 20; y = pickInRange(rng, 120, CFG.height - 40); }
  const hot = rng() < Math.min(0.45, 0.12 + wave * 0.03);
  const speed = (CFG.emberBaseSpeed + wave * CFG.emberSpeedPerWave) * pickInRange(rng, 0.7, 1.3);
  const angle = pickInRange(rng, 0, Math.PI * 2);
  return {
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: CFG.emberRadius * pickInRange(rng, 0.8, 1.25),
    hot,
    pulse: pickInRange(rng, 0, Math.PI * 2),
    spin: pickInRange(rng, -1.4, 1.4),
  };
}

export function updateEmbers(embers, player, dt, time) {
  for (const ember of embers) {
    ember.pulse += dt * 3;
    if (ember.hot && player.alive) {
      const dx = player.x - ember.x;
      const dy = player.y - ember.y;
      const dist = Math.hypot(dx, dy) || 1;
      const pull = 26;
      ember.vx += (dx / dist) * pull * dt;
      ember.vy += (dy / dist) * pull * dt;
      const speed = Math.hypot(ember.vx, ember.vy);
      const cap = CFG.emberBaseSpeed * 1.9;
      if (speed > cap) {
        ember.vx = (ember.vx / speed) * cap;
        ember.vy = (ember.vy / speed) * cap;
      }
    }
    ember.x += ember.vx * dt;
    ember.y += ember.vy * dt;
    if (ember.x < 14 || ember.x > CFG.width - 14) ember.vx *= -1;
    if (ember.y < 96 || ember.y > CFG.height - 14) ember.vy *= -1;
    ember.x = Math.max(14, Math.min(CFG.width - 14, ember.x));
    ember.y = Math.max(96, Math.min(CFG.height - 14, ember.y));
  }
  return embers;
}

export function drawEmber(ctx, ember) {
  const wobble = 1 + Math.sin(ember.pulse) * 0.12;
  const r = ember.radius * wobble;
  ctx.save();
  ctx.translate(ember.x, ember.y);
  ctx.shadowColor = C.emberGlow;
  ctx.shadowBlur = 16;
  ctx.fillStyle = ember.hot ? C.emberHot : C.ember;
  ctx.beginPath();
  const spikes = 8;
  for (let i = 0; i < spikes * 2; i++) {
    const rr = i % 2 === 0 ? r : r * 0.62;
    const a = (i / (spikes * 2)) * Math.PI * 2 + ember.pulse * 0.2;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function emberTouchesPlayer(ember, player) {
  const dx = ember.x - player.x;
  const dy = ember.y - player.y;
  return Math.hypot(dx, dy) < ember.radius + CFG.playerRadius - 4;
}
