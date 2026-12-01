// Deterministic staging for the four screenshots. A `?shot=` query
// param freezes the game in one exact state, built by the game's own
// code from a fixed seed — the shots are real renders, never edits.
//   ?shot=cover      dense mid-wave play, full HUD, high combo
//   ?shot=escalation high wave, hot embers closing in on the skiff
//   ?shot=title      the title / start screen
//   ?shot=gameover   game over with the final score shown big
import { TIDE_CONFIG as CFG } from './config.js';
import { seededRng, pickInRange } from './random.js';
import { createPlayer } from './player.js';
import { spawnEmber } from './hazards.js';
import { spawnCore } from './cores.js';
import { createCombo } from './comboRisk.js';
import { createParticles, burstSparks, floatScore } from './particles.js';
import { TIDE_COLORS as C } from './config.js';

function baseState(overrides) {
  const state = {
    phase: 'playing',
    score: 0,
    lives: 3,
    wave: 1,
    best: 18200,
    time: 0,
    player: createPlayer(),
    embers: [],
    cores: [],
    bolts: [],
    combo: createCombo(),
    particles: createParticles(),
    deathReason: '',
    deathBannerTimer: 0,
    waveBanner: '',
    waveBannerTimer: 0,
    rng: seededRng(20261201),
  };
  return Object.assign(state, overrides || {});
}

function keepOutOfHud(ember, rng) {
  // Staged shots must keep the HUD readable: no ember may sit on the
  // score, lives, wave or footnote text.
  if (ember.y < 150) ember.y = 160 + pickInRange(rng, 0, 120);
  if (ember.y > 650) ember.y = 600 + pickInRange(rng, 0, 40);
  if (ember.y < 150 && ember.x < 200) ember.x = 220 + pickInRange(rng, 0, 120);
  if (ember.y < 150 && ember.x > 1080) ember.x = 940 + pickInRange(rng, 0, 120);
  // Keep the centre wave banner clear too.
  if (ember.x > 460 && ember.x < 820 && ember.y > 220 && ember.y < 360) {
    ember.y = 380 + pickInRange(rng, 0, 60);
  }
}

function scatterEmbers(state, count, wave, rng, nearPlayer) {
  for (let i = 0; i < count; i++) {
    const ember = spawnEmber(rng, wave, state);
    if (nearPlayer && i < 4) {
      // A few threats parked close to the skiff, for the escalation read.
      const a = pickInRange(rng, 0, Math.PI * 2);
      const d = pickInRange(rng, 110, 190);
      ember.x = Math.max(30, Math.min(CFG.width - 30, state.player.x + Math.cos(a) * d));
      ember.y = Math.max(130, Math.min(CFG.height - 30, state.player.y + Math.sin(a) * d));
      ember.hot = true;
    }
    keepOutOfHud(ember, rng);
    state.embers.push(ember);
  }
}

function scatterCores(state, count, rng) {
  for (let i = 0; i < count; i++) {
    const core = spawnCore(rng);
    if (core.y < 150) core.y = 160 + pickInRange(rng, 0, 120);
    if (core.y > 650) core.y = 600 + pickInRange(rng, 0, 40);
    state.cores.push(core);
  }
}

export function stageShot(shot) {
  const rng = seededRng(20261201);
  if (shot === 'title') {
    const state = baseState({ phase: 'title', best: 18200, time: 0.4 });
    return state;
  }
  if (shot === 'gameover') {
    const state = baseState({
      phase: 'gameover',
      score: 24860,
      lives: 0,
      wave: 7,
      best: 24860,
      time: 0.4,
      deathReason: 'HIT BY EMBER — WAVE 7',
    });
    state.combo.best = 8;
    state.combo.multiplier = 8;
    return state;
  }
  if (shot === 'escalation') {
    const state = baseState({
      score: 31240,
      lives: 1,
      wave: 9,
      best: 31240,
      time: 2.6,
    });
    state.player.x = 640;
    state.player.y = 430;
    state.combo.count = 24;
    state.combo.multiplier = 9;
    state.combo.best = 9;
    state.combo.timer = 3.2;
    state.combo.lastRiskBonus = 270;
    state.combo.lastWasRisky = true;
    scatterEmbers(state, 16, 9, rng, true);
    scatterCores(state, 5, rng);
    state.waveBanner = 'WAVE 9';
    state.waveBannerTimer = 1.4;
    state.bolts.push({ x: 690, y: 400, vx: 400, vy: -260, life: 0.8 });
    state.bolts.push({ x: 620, y: 380, vx: -300, vy: -420, life: 0.8 });
    burstSparks(state.particles, 900, 250, C.ember, 14, 160);
    floatScore(state.particles, 900, 220, '+900', C.core);
    return state;
  }
  // cover — the densest, brightest full-gameplay frame.
  const state = baseState({
    score: 12840,
    lives: 3,
    wave: 4,
    best: 18200,
    time: 2.0,
  });
  state.player.x = 620;
  state.player.y = 420;
  state.combo.count = 15;
  state.combo.multiplier = 6;
  state.combo.best = 6;
  state.combo.timer = 3.6;
  state.combo.lastRiskBonus = 180;
  state.combo.lastWasRisky = true;
  scatterEmbers(state, 13, 4, rng, false);
  scatterCores(state, 7, rng);
  // Two extra cores near the skiff so the centre of the cover is busy.
  state.cores.push({ x: 500, y: 330, phase: 0.4, bob: 6, taken: false });
  state.cores.push({ x: 760, y: 520, phase: 1.8, bob: 7, taken: false });
  state.bolts.push({ x: 700, y: 380, vx: 500, vy: -200, life: 0.9 });
  state.bolts.push({ x: 560, y: 360, vx: -420, vy: -300, life: 0.9 });
  state.bolts.push({ x: 640, y: 330, vx: 120, vy: -600, life: 0.9 });
  burstSparks(state.particles, 820, 300, C.core, 16, 180);
  burstSparks(state.particles, 420, 520, C.ember, 10, 140);
  floatScore(state.particles, 820, 270, '+300', C.core);
  floatScore(state.particles, 420, 490, '+100', C.white);
  return state;
}

export function shotFromUrl() {
  try {
    return new URLSearchParams(window.location.search).get('shot') || '';
  } catch (err) {
    return '';
  }
}
