// Wave escalation — each wave is a readable step up: more embers,
// faster drift, hotter hunters. Clearing a wave banks a bonus and
// the next wave surges in.
import { TIDE_CONFIG as CFG } from './config.js';
import { spawnEmber } from './hazards.js';
import { spawnCore } from './cores.js';

export function waveEmberCount(wave) {
  return Math.min(26, CFG.waveEmberBase + (wave - 1) * CFG.waveEmberPerWave);
}

export function waveSurge(state, rng) {
  const count = waveEmberCount(state.wave);
  for (let i = 0; i < count; i++) {
    state.embers.push(spawnEmber(rng, state.wave, state));
  }
  while (state.cores.length < CFG.coreTarget) {
    state.cores.push(spawnCore(rng));
  }
  state.embersLeft = state.embers.length;
}

export function waveCleared(state) {
  return state.embers.length === 0 && state.phase === 'playing';
}

export function advanceWave(state, rng) {
  state.wave += 1;
  state.waveBanner = `WAVE ${state.wave}`;
  state.waveBannerTimer = 2.2;
  waveSurge(state, rng);
}
