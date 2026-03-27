// ─── Geometric Brownian Motion step ────────────────────
export function gbmStep(price, drift, volatility, dt = 1 / 252) {
  const z = boxMullerRandom();
  return price * Math.exp((drift - 0.5 * volatility * volatility) * dt + volatility * Math.sqrt(dt) * z);
}

// ─── Box-Muller transform for normal random ────────────
export function boxMullerRandom() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// ─── Rolling correlation between two arrays ────────────
export function rollingCorrelation(x, y, window = 30) {
  if (x.length < window || y.length < window) return 0;
  const xSlice = x.slice(-window);
  const ySlice = y.slice(-window);
  const xMean = xSlice.reduce((a, b) => a + b, 0) / window;
  const yMean = ySlice.reduce((a, b) => a + b, 0) / window;
  let num = 0, denX = 0, denY = 0;
  for (let i = 0; i < window; i++) {
    const dx = xSlice[i] - xMean;
    const dy = ySlice[i] - yMean;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : num / den;
}

// ─── Z-Score calculation ───────────────────────────────
export function zScore(values, window = 30) {
  if (values.length < window) return 0;
  const slice = values.slice(-window);
  const mean = slice.reduce((a, b) => a + b, 0) / window;
  const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / window;
  const std = Math.sqrt(variance);
  if (std === 0) return 0;
  return (values[values.length - 1] - mean) / std;
}

// ─── Format helpers ────────────────────────────────────
export function formatPrice(price) {
  return price.toFixed(2);
}

export function formatPercent(value) {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${(value * 100).toFixed(1)}%`;
}

export function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function gameTimestamp(elapsedTicks) {
  const baseHour = 9;
  const baseMin = 30;
  const totalSec = Math.floor(elapsedTicks * 0.5);
  const min = baseMin + Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  const hour = baseHour + Math.floor(min / 60);
  return `${String(hour).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

// ─── Clamp ─────────────────────────────────────────────
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// ─── Linear interpolation ─────────────────────────────
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// ─── Generate returns from price history ───────────────
export function returns(prices) {
  const r = [];
  for (let i = 1; i < prices.length; i++) {
    r.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  return r;
}
