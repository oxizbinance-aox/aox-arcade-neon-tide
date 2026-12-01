// Neon Tide — game loop and state machine. Title -> playing -> game
// over, with instant restart (R or click) and a named reason for
// every death. A `?shot=` param freezes a staged frame for screenshots.
import { TIDE_CONFIG as CFG, TIDE_COLORS as C } from './config.js';
import { seededRng } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createPlayer, steerPlayer, playerFiresBolt } from './player.js';
import { updateEmbers, emberTouchesPlayer } from './hazards.js';
import { coreCollected, nearestEmberDistance, spawnCore } from './cores.js';
import { createCombo, comboRisk, comboSurge, comboTick, comboReset } from './comboRisk.js';
import { waveSurge, waveCleared, advanceWave } from './waves.js';
import { createParticles, burstSparks, floatScore, updateParticles } from './particles.js';
import { drawWorld, drawTitleScreen, drawGameOverScreen } from './render.js';
import { stageShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('tide');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

function loadBest() {
  try {
    return Number(window.localStorage.getItem('neon-tide-best') || 0) || 0;
  } catch (err) {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem('neon-tide-best', String(value));
  } catch (err) {
    /* hosted pages may block storage; the best score still shows in-session */
  }
}

function freshState() {
  const state = {
    phase: 'title',
    score: 0,
    lives: CFG.startLives,
    wave: 1,
    best: loadBest(),
    time: 0,
    player: createPlayer(),
    embers: [],
    cores: [],
    bolts: [],
    combo: createCombo(),
    particles: createParticles(),
    deathReason: '',
    deathBannerTimer: 0,
    waveBanner: `WAVE 1`,
    waveBannerTimer: 2.0,
    rng: seededRng((Date.now() % 2147483647) || 7),
  };
  waveSurge(state, state.rng);
  return state;
}

let state = freshState();

function startGame() {
  const best = state.best;
  state = freshState();
  state.best = best;
  state.phase = 'playing';
  audio.unlock();
}

function endGame(reason) {
  state.phase = 'gameover';
  state.deathReason = reason;
  state.player.alive = false;
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
  audio.gameOver();
}

function loseLife(reason) {
  state.lives -= 1;
  comboReset(state.combo);
  state.deathReason = reason;
  state.deathBannerTimer = CFG.dangerFlashSeconds * 2;
  state.player.shield = CFG.respawnShieldSeconds;
  burstSparks(state.particles, state.player.x, state.player.y, C.ember, 26, 260);
  audio.hit();
  if (state.lives <= 0) {
    endGame(reason);
  } else {
    // Knock the skiff back to open water so the next hit is fair.
    state.player.x = CFG.width / 2;
    state.player.y = CFG.height / 2 + 80;
    state.player.vx = 0;
    state.player.vy = 0;
  }
}

function updatePlaying(dt) {
  const steer = input.steerVector();
  steerPlayer(state.player, steer, dt);
  if (input.firing() && state.player.alive) {
    const bolt = playerFiresBolt(state.player);
    if (bolt) {
      state.bolts.push(bolt);
      audio.shoot();
    }
  }
  updateEmbers(state.embers, state.player, dt, state.time);
  for (const bolt of state.bolts) {
    bolt.x += bolt.vx * dt;
    bolt.y += bolt.vy * dt;
    bolt.life -= dt;
  }
  state.bolts = state.bolts.filter((b) => b.life > 0 && b.x > 0 && b.x < CFG.width && b.y > 80 && b.y < CFG.height);

  // Bolts pop embers.
  for (const bolt of [...state.bolts]) {
    for (const ember of [...state.embers]) {
      const dx = bolt.x - ember.x;
      const dy = bolt.y - ember.y;
      if (Math.hypot(dx, dy) < ember.radius + CFG.boltRadius + 2) {
        state.embers.splice(state.embers.indexOf(ember), 1);
        state.bolts.splice(state.bolts.indexOf(bolt), 1);
        const gained = comboRisk(state.combo, CFG.emberValue, false, dt);
        state.score += gained;
        burstSparks(state.particles, ember.x, ember.y, ember.hot ? C.emberHot : C.ember, 18, 220);
        floatScore(state.particles, ember.x, ember.y - 10, `+${gained}`, C.white);
        audio.emberPop();
        break;
      }
    }
  }

  // Cores pay, with a risk bonus for grabbing near an ember.
  for (const core of [...state.cores]) {
    if (!coreCollected(core, state.player)) continue;
    state.cores.splice(state.cores.indexOf(core), 1);
    const nearest = nearestEmberDistance(core, state.embers);
    const risky = nearest < CFG.riskRadius;
    const gained = comboRisk(state.combo, CFG.coreValue, risky, dt);
    state.score += gained;
    burstSparks(state.particles, core.x, core.y, C.core, risky ? 22 : 10, risky ? 240 : 140);
    floatScore(state.particles, core.x, core.y - 14, `+${gained}${risky ? ' RISK!' : ''}`, risky ? C.core : C.white);
    audio.collect(risky);
    state.cores.push(spawnCore(state.rng));
  }
  while (state.cores.length < CFG.coreTarget) state.cores.push(spawnCore(state.rng));

  // Ember contact costs a life — unless the respawn shield is up.
  if (state.player.alive && state.player.shield <= 0) {
    for (const ember of state.embers) {
      if (emberTouchesPlayer(ember, state.player)) {
        loseLife(ember.hot ? 'HIT BY A HUNTER EMBER' : 'HIT BY EMBER');
        break;
      }
    }
  }

  comboTick(state.combo, dt);
  updateParticles(state.particles, dt);
  state.waveBannerTimer = Math.max(0, state.waveBannerTimer - dt);
  state.deathBannerTimer = Math.max(0, state.deathBannerTimer - dt);

  if (waveCleared(state)) {
    const bonus = comboSurge(state.combo, state.wave);
    state.score += bonus;
    floatScore(state.particles, CFG.width / 2, CFG.height / 2 - 90, `WAVE CLEAR +${bonus}`, C.core);
    audio.waveClear();
    advanceWave(state, state.rng);
  }
}

function draw() {
  if (state.phase === 'title') drawTitleScreen(ctx, state);
  else if (state.phase === 'gameover') drawGameOverScreen(ctx, state);
  else drawWorld(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
  last = now;
  state.time += dt;
  if (state.phase === 'playing') updatePlaying(dt);
  else updateParticles(state.particles, dt);
  if (state.phase === 'title' && (input.pressed(' ') || input.pressed('enter') || input.mouse.down)) {
    input.consume(' ');
    input.consume('enter');
    input.mouse.down = false;
    startGame();
  }
  if (state.phase === 'gameover' && (input.pressed('r') || input.mouse.down)) {
    input.consume('r');
    input.mouse.down = false;
    startGame();
  }
  if (state.phase === 'playing' && input.pressed('r')) {
    input.consume('r');
    startGame();
  }
  if (input.pressed('m')) {
    input.consume('m');
    audio.toggleMute();
  }
  draw();
  requestAnimationFrame(frame);
}

// Staged screenshot mode: render one frozen frame and stop.
const shot = shotFromUrl();
if (shot === 'title' || shot === 'cover' || shot === 'escalation' || shot === 'gameover') {
  state = stageShot(shot);
  state.time = state.time || 0;
  draw();
  document.title = `Neon Tide — shot ${shot}`;
} else {
  requestAnimationFrame(frame);
}
