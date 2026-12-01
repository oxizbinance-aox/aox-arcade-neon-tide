// Rendering — the lagoon, the HUD, and the title / game-over screens.
// The HUD is drawn on the canvas in every gameplay frame: SCORE huge
// at top centre, LIVES counted top left, WAVE top right, and the COMBO
// line with its risk note right under the score.
import { TIDE_CONFIG as CFG, TIDE_COLORS as C } from './config.js';
import { comboLabel } from './comboRisk.js';
import { drawPlayer } from './player.js';
import { drawEmber } from './hazards.js';
import { drawCore } from './cores.js';
import { drawParticles } from './particles.js';

function drawLagoon(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, CFG.height);
  g.addColorStop(0, C.lagoonMid);
  g.addColorStop(1, C.lagoonDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.width, CFG.height);
  ctx.strokeStyle = C.gridLine;
  ctx.lineWidth = 1;
  for (let x = 40; x < CFG.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 90);
    ctx.lineTo(x, CFG.height);
    ctx.stroke();
  }
  for (let y = 130; y < CFG.height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CFG.width, y);
    ctx.stroke();
  }
  // Slow tide glow drifting across the floor.
  const gx = (Math.sin(time * 0.25) * 0.5 + 0.5) * CFG.width;
  const glow = ctx.createRadialGradient(gx, CFG.height * 0.7, 40, gx, CFG.height * 0.7, 420);
  glow.addColorStop(0, 'rgba(29, 233, 255, 0.07)');
  glow.addColorStop(1, 'rgba(29, 233, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CFG.width, CFG.height);
}

export function drawHud(ctx, state) {
  // Score — huge, top centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = C.soft;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('S C O R E', CFG.width / 2, 30);
  ctx.fillStyle = C.white;
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText(String(state.score).padStart(6, '0'), CFG.width / 2, 84);
  // Combo line with its risk note, right under the score.
  const comboText = comboLabel(state.combo);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillStyle = state.combo.multiplier > 1 ? C.core : C.soft;
  ctx.fillText(comboText, CFG.width / 2, 112);
  // Lives — counted, top left.
  ctx.textAlign = 'left';
  ctx.fillStyle = C.soft;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('LIVES', 28, 30);
  for (let i = 0; i < state.lives; i++) {
    const x = 44 + i * 34;
    const y = 58;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = C.player;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-9, -8);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-9, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = C.soft;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`BEST ${String(state.best).padStart(6, '0')}`, 28, 96);
  // Wave — top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = C.soft;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('WAVE', CFG.width - 28, 30);
  ctx.fillStyle = C.white;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(String(state.wave), CFG.width - 28, 76);
  ctx.fillStyle = C.soft;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`EMBERS ${state.embers.length}`, CFG.width - 28, 100);
  // Wave banner, centre screen.
  if (state.waveBannerTimer > 0) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(1, state.waveBannerTimer);
    ctx.fillStyle = C.white;
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(state.waveBanner, CFG.width / 2, CFG.height / 2 - 40);
    ctx.globalAlpha = 1;
  }
  // Death reason banner — a clear reason for every death.
  if (state.deathBannerTimer > 0 && state.deathReason) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(1, state.deathBannerTimer);
    ctx.fillStyle = C.danger;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(state.deathReason, CFG.width / 2, CFG.height - 96);
    ctx.globalAlpha = 1;
  }
  // Controls footnote.
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(143, 163, 255, 0.75)';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('ARROWS / WASD move · SPACE fire · R restart · grab cores near embers for RISK BONUS', CFG.width / 2, CFG.height - 16);
}

function drawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = C.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = C.player;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

export function drawTitleScreen(ctx, state) {
  drawLagoon(ctx, state.time);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.player;
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.shadowColor = C.playerGlow;
  ctx.shadowBlur = 32;
  ctx.fillText('NEON TIDE', CFG.width / 2, 218);
  ctx.shadowBlur = 0;
  ctx.fillStyle = C.pink;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('RIDE THE TIDE · GRAB THE CORES · NEVER TOUCH AN EMBER', CFG.width / 2, 262);
  drawPanel(ctx, CFG.width / 2 - 330, 300, 660, 190);
  ctx.fillStyle = C.white;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('ONE RULE, TEN SECONDS TO LEARN', CFG.width / 2, 340);
  ctx.fillStyle = C.soft;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Steer the skiff. Blast embers. Collect tide-cores.', CFG.width / 2, 374);
  ctx.fillText('Cores grabbed close to an ember pay a RISK BONUS.', CFG.width / 2, 402);
  ctx.fillText('Combo grows with every grab — one hit wipes it out.', CFG.width / 2, 430);
  ctx.fillText('Arrows / WASD or mouse to move · Space to fire', CFG.width / 2, 462);
  const blink = Math.sin(state.time * 4) > -0.2;
  if (blink) {
    ctx.fillStyle = C.core;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO START', CFG.width / 2, 556);
  }
  ctx.fillStyle = C.soft;
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText(`BEST SCORE ${String(state.best).padStart(6, '0')}  ·  3 LIVES  ·  WAVES GET FASTER`, CFG.width / 2, 606);
}

export function drawGameOverScreen(ctx, state) {
  drawLagoon(ctx, state.time);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.danger;
  ctx.font = 'bold 88px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(255, 59, 48, 0.5)';
  ctx.shadowBlur = 28;
  ctx.fillText('GAME OVER', CFG.width / 2, 196);
  ctx.shadowBlur = 0;
  ctx.fillStyle = C.soft;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('F I N A L   S C O R E', CFG.width / 2, 268);
  ctx.fillStyle = C.white;
  ctx.font = 'bold 110px system-ui, sans-serif';
  ctx.fillText(String(state.score).padStart(6, '0'), CFG.width / 2, 386);
  ctx.fillStyle = C.core;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`WAVE REACHED ${state.wave}   ·   BEST COMBO x${state.combo.best}   ·   BEST ${String(state.best).padStart(6, '0')}`, CFG.width / 2, 448);
  ctx.fillStyle = C.soft;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(state.deathReason ? `Last run ended: ${state.deathReason.toLowerCase()}` : '', CFG.width / 2, 486);
  const blink = Math.sin(state.time * 4) > -0.2;
  if (blink) {
    ctx.fillStyle = C.core;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('PRESS R OR CLICK TO RIDE AGAIN', CFG.width / 2, 560);
  }
}

export function drawWorld(ctx, state) {
  drawLagoon(ctx, state.time);
  for (const core of state.cores) drawCore(ctx, core, state.time);
  for (const ember of state.embers) drawEmber(ctx, ember);
  if (state.player.alive) drawPlayer(ctx, state.player);
  for (const bolt of state.bolts) {
    ctx.fillStyle = C.bolt;
    ctx.shadowColor = C.bolt;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(bolt.x, bolt.y, CFG.boltRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  drawParticles(ctx, state.particles);
  drawHud(ctx, state);
}
