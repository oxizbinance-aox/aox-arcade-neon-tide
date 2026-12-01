// Combo + risk scoring — the heart of Neon Tide. Every core and every
// popped ember feeds the combo; the combo multiplies the points. A
// core grabbed close to an ember pays a RISK BONUS on top, and the
// bonus grows with the combo. One hit wipes the combo to x1.
import { TIDE_CONFIG as CFG } from './config.js';

export function createCombo() {
  return {
    count: 0,
    multiplier: 1,
    timer: 0,
    best: 0,
    lastRiskBonus: 0,
    lastWasRisky: false,
  };
}

// Score one pickup. `risky` is true when the core sat inside the risk
// radius of an ember. Returns the points actually banked.
export function comboRisk(combo, basePoints, risky, dt) {
  combo.timer = CFG.comboWindow;
  combo.count += 1;
  combo.multiplier = Math.min(CFG.comboCap, 1 + Math.floor(combo.count / 3));
  if (combo.multiplier > combo.best) combo.best = combo.multiplier;
  let riskBonus = 0;
  if (risky) {
    riskBonus = CFG.riskBonusPerCombo * combo.multiplier;
  }
  combo.lastRiskBonus = riskBonus;
  combo.lastWasRisky = risky;
  return basePoints * combo.multiplier + riskBonus;
}

export function comboSurge(combo, wave) {
  // A new wave feeds the combo: the surge keeps the multiplier alive
  // while the field refills, so a wave clear never feels like a reset.
  combo.timer = CFG.comboWindow;
  return CFG.waveClearBonus + wave * 100;
}

export function comboTick(combo, dt) {
  if (combo.count === 0) return;
  combo.timer -= dt;
  if (combo.timer <= 0) {
    combo.count = 0;
    combo.multiplier = 1;
    combo.timer = 0;
  }
}

export function comboReset(combo) {
  combo.count = 0;
  combo.multiplier = 1;
  combo.timer = 0;
  combo.lastRiskBonus = 0;
  combo.lastWasRisky = false;
}

export function comboLabel(combo) {
  if (combo.multiplier <= 1) return 'COMBO x1 — grab cores to build it';
  if (combo.lastWasRisky) {
    return `COMBO x${combo.multiplier} — RISK BONUS +${combo.lastRiskBonus}`;
  }
  return `COMBO x${combo.multiplier} — grab near embers for RISK BONUS`;
}
