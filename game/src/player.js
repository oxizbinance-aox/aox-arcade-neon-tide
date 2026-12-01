// The tide-skiff — the player craft. One frame of steering, one frame
// of shooting: velocity eases toward the input so it feels instant
// without teleporting.
import { TIDE_CONFIG as CFG, TIDE_COLORS as C } from './config.js';

export function createPlayer() {
  return {
    x: CFG.width / 2,
    y: CFG.height / 2 + 80,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    cooldown: 0,
    shield: 0,
    alive: true,
    trail: [],
  };
}

export function steerPlayer(player, steer, dt) {
  const accel = CFG.playerAccel;
  if (steer.from === 'mouse') {
    const dx = steer.x - player.x;
    const dy = steer.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 8) {
      const want = Math.min(CFG.playerSpeed, dist * 6);
      player.vx = (dx / dist) * want;
      player.vy = (dy / dist) * want;
    } else {
      player.vx *= 0.86;
      player.vy *= 0.86;
    }
  } else {
    player.vx += steer.x * accel * dt;
    player.vy += steer.y * accel * dt;
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > CFG.playerSpeed) {
      player.vx = (player.vx / speed) * CFG.playerSpeed;
      player.vy = (player.vy / speed) * CFG.playerSpeed;
    }
    if (steer.from === 'none') {
      player.vx *= Math.pow(0.0015, dt);
      player.vy *= Math.pow(0.0015, dt);
    }
  }
  player.x = Math.max(24, Math.min(CFG.width - 24, player.x + player.vx * dt));
  player.y = Math.max(96, Math.min(CFG.height - 24, player.y + player.vy * dt));
  if (Math.hypot(player.vx, player.vy) > 30) {
    player.angle = Math.atan2(player.vy, player.vx);
  }
  player.cooldown = Math.max(0, player.cooldown - dt);
  player.shield = Math.max(0, player.shield - dt);
  player.trail.push({ x: player.x, y: player.y, life: 0.35 });
  if (player.trail.length > 14) player.trail.shift();
  for (const dot of player.trail) dot.life -= dt;
  player.trail = player.trail.filter((dot) => dot.life > 0);
}

export function playerFiresBolt(player) {
  if (player.cooldown > 0) return null;
  player.cooldown = CFG.boltCooldown;
  const noseX = player.x + Math.cos(player.angle) * 22;
  const noseY = player.y + Math.sin(player.angle) * 22;
  return {
    x: noseX,
    y: noseY,
    vx: Math.cos(player.angle) * CFG.boltSpeed + player.vx * 0.4,
    vy: Math.sin(player.angle) * CFG.boltSpeed + player.vy * 0.4,
    life: 1.1,
  };
}

export function drawPlayer(ctx, player) {
  for (const dot of player.trail) {
    ctx.globalAlpha = Math.max(0, dot.life / 0.35) * 0.35;
    ctx.fillStyle = C.player;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);
  if (player.shield > 0) {
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(performance.now() / 90);
    ctx.strokeStyle = C.player;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.shadowColor = C.playerGlow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = C.player;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-14, -13);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-14, 13);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#062a33';
  ctx.beginPath();
  ctx.arc(4, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
