// Neon Tide tuning — every number the game balances on lives here,
// so a wave or a risk payout can be retuned without touching logic.
export const TIDE_CONFIG = {
  width: 1280,
  height: 720,
  playerRadius: 16,
  playerSpeed: 340,
  playerAccel: 2600,
  boltSpeed: 620,
  boltCooldown: 0.16,
  boltRadius: 5,
  emberRadius: 18,
  coreRadius: 12,
  coreValue: 50,
  emberValue: 100,
  startLives: 3,
  waveClearBonus: 500,
  comboWindow: 4.0,          // seconds before an idle combo decays
  comboCap: 12,              // multiplier tops out at x12
  riskRadius: 130,           // collecting inside this of an ember = risky
  riskBonusPerCombo: 30,     // extra points per combo step on a risky grab
  dangerFlashSeconds: 0.9,
  respawnShieldSeconds: 2.0,
  emberBaseSpeed: 55,
  emberSpeedPerWave: 9,
  coreTarget: 7,             // cores kept on the field
  waveEmberBase: 6,
  waveEmberPerWave: 3,
};

export const TIDE_COLORS = {
  lagoonDeep: '#0a0e2a',
  lagoonMid: '#101744',
  gridLine: 'rgba(80, 120, 255, 0.10)',
  player: '#1de9ff',
  playerGlow: 'rgba(29, 233, 255, 0.55)',
  bolt: '#aefcff',
  ember: '#ff5a3c',
  emberHot: '#ffb03c',
  emberGlow: 'rgba(255, 90, 60, 0.5)',
  core: '#ffd23c',
  coreGlow: 'rgba(255, 210, 60, 0.6)',
  white: '#f4f7ff',
  soft: '#8fa3ff',
  pink: '#ff4d9d',
  danger: '#ff3b30',
  panel: 'rgba(8, 12, 40, 0.82)',
};
