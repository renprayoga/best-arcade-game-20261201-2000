// SATE RUSH — Warung Sate Malam. Tuning constants for the grill, the
// customers and the waves. Everything is in logical pixels on a 1280x720
// canvas; the renderer scales it to the window.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const LIVES = 3;
export const BEST_KEY = 'sate-rush-best';

// Grill: 2 rows x 4 columns of skewers over the charcoal.
export const GRILL = {
  cols: 4,
  rows: 2,
  x: 313,
  y: 310,
  slotW: 150,
  slotH: 110,
  gapX: 18,
  gapY: 14,
};

// One skewer cooks from raw (0) to done (1), stays golden until GOLDEN_END,
// then burns. Cook speed rises a little every wave.
export const COOK = {
  baseSeconds: 7.0,
  perWaveFaster: 0.35,
  minSeconds: 3.8,
  goldenEnd: 1.45,
  refillSeconds: 1.1,
};

// Customers queue at the counter, up to four at once.
export const CUSTOMER = {
  maxOnScreen: 4,
  firstArriveSeconds: 2.5,
  arriveBaseSeconds: 6.0,
  arrivePerWaveFaster: 0.6,
  arriveMinSeconds: 2.8,
  patienceBaseSeconds: 26,
  patiencePerWaveLess: 2.0,
  patienceMinSeconds: 11,
  wantMin: 1,
  wantMax: 3,
};

// Scoring: 10 points per skewer times the combo multiplier (x1..x8).
// A served customer pays a speed tip; a finished wave pays a bonus.
export const SCORE = {
  perSkewer: 10,
  comboMax: 8,
  happyTip: 25,
  waveBonusPerWave: 100,
};

// Serves needed to clear a wave grow with the wave number.
export function waveQuota(wave) {
  return 6 + 4 * wave;
}

export function cookSeconds(wave) {
  return Math.max(
    COOK.minSeconds,
    COOK.baseSeconds - COOK.perWaveFaster * (wave - 1),
  );
}

export function arriveSeconds(wave) {
  return Math.max(
    CUSTOMER.arriveMinSeconds,
    CUSTOMER.arriveBaseSeconds - CUSTOMER.arrivePerWaveFaster * (wave - 1),
  );
}

export function patienceSeconds(wave) {
  return Math.max(
    CUSTOMER.patienceMinSeconds,
    CUSTOMER.patienceBaseSeconds - CUSTOMER.patiencePerWaveLess * (wave - 1),
  );
}
