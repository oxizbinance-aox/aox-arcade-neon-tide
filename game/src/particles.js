// Particles + floating score text — the juice. Sparks on a pop, a
// gold burst on a risky grab, and the points themselves floating up
// so the player sees exactly what each move paid.
import { TIDE_COLORS as C } from './config.js';

export function createParticles() {
  return { sparks: [], floats: [] };
}

export function burstSparks(particles, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.8);
    particles.sparks.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 0.5 + Math.random() * 0.3,
      maxLife: 0.8,
      color,
      size: 2 + Math.random() * 3,
    });
  }
}

export function floatScore(particles, x, y, text, color) {
  particles.floats.push({ x, y, text, color: color || C.white, life: 1.1, maxLife: 1.1 });
}

export function updateParticles(particles, dt) {
  for (const s of particles.sparks) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.96;
    s.vy *= 0.96;
    s.life -= dt;
  }
  particles.sparks = particles.sparks.filter((s) => s.life > 0);
  for (const f of particles.floats) {
    f.y -= 42 * dt;
    f.life -= dt;
  }
  particles.floats = particles.floats.filter((f) => f.life > 0);
}

export function drawParticles(ctx, particles) {
  for (const s of particles.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of particles.floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
