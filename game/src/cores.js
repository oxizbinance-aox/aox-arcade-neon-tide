// Tide-cores — the glowing pickups. They bob in the lagoon, and
// grabbing one near an ember is where the risk bonus lives.
import { TIDE_CONFIG as CFG, TIDE_COLORS as C } from './config.js';
import { pickInRange } from './random.js';

export function spawnCore(rng) {
  return {
    x: pickInRange(rng, 60, CFG.width - 60),
    y: pickInRange(rng, 130, CFG.height - 60),
    phase: pickInRange(rng, 0, Math.PI * 2),
    bob: pickInRange(rng, 4, 9),
    taken: false,
  };
}

export function nearestEmberDistance(core, embers) {
  let best = Infinity;
  for (const ember of embers) {
    const d = Math.hypot(ember.x - core.x, ember.y - core.y) - ember.radius;
    if (d < best) best = d;
  }
  return best;
}

export function coreCollected(core, player) {
  const dx = core.x - player.x;
  const dy = core.y - player.y;
  return Math.hypot(dx, dy) < CFG.coreRadius + CFG.playerRadius + 6;
}

export function drawCore(ctx, core, time) {
  const bobY = Math.sin(time * 2 + core.phase) * core.bob * 0.4;
  const glow = 0.65 + Math.sin(time * 3 + core.phase) * 0.35;
  ctx.save();
  ctx.translate(core.x, core.y + bobY);
  ctx.globalAlpha = glow;
  ctx.shadowColor = C.coreGlow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = C.core;
  ctx.rotate(Math.PI / 4);
  const s = CFG.coreRadius;
  ctx.fillRect(-s * 0.62, -s * 0.62, s * 1.24, s * 1.24);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff8d0';
  ctx.fillRect(-s * 0.26, -s * 0.26, s * 0.52, s * 0.52);
  ctx.restore();
  ctx.globalAlpha = 1;
}
