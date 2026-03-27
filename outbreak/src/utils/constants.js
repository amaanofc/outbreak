// ─── Agent Definitions ─────────────────────────────────
export const AGENTS = {
  NOVA: { name: 'NOVA', role: 'Quant Dev', color: '#0000cc', statusColor: '#44cc44' },
  RIDGE: { name: 'RIDGE', role: 'Risk Mgr', color: '#006600', statusColor: '#44cc44' },
  SABLE: { name: 'SABLE', role: 'Researcher', color: '#660066', statusColor: '#44cc44' },
};

export const AGENT_ORDER = ['NOVA', 'RIDGE', 'SABLE'];

// ─── Instrument Tabs ───────────────────────────────────
export const INSTRUMENTS = [
  { id: 'price_monitor', label: 'PRICE', icon: '📈' },
  { id: 'correlation', label: 'CORR', icon: '⬡' },
  { id: 'order_flow', label: 'ORDER FLOW', icon: '◈' },
  { id: 'vol_surface', label: 'VOL', icon: '∿' },
  { id: 'news', label: 'NEWS', icon: '📰' },
  { id: 'anomaly', label: 'ANOMALY', icon: '⚡' },
  { id: 'pairs', label: 'PAIRS', icon: '⇄' },
];

// ─── Timing ────────────────────────────────────────────
export const TICK_INTERVAL_MS = 500;
export const BASE_HEALTH_DECAY_PER_TICK = 0.04;  // ~4.8% per minute
export const PATHOGEN_DAMAGE_PER_TICK = 0.06;     // additional damage per unresolved char
export const MAX_PENDING_ATTACHMENTS = 3;
export const TYPING_DELAY_MS = 1500;

// ─── Colors ────────────────────────────────────────────
export const COLORS = {
  critical: '#ee3333',
  warning: '#ff8c00',
  nominal: '#44aa44',
  accent: '#4a9fff',
  bg: '#050508',
  panelBg: 'rgba(4, 8, 16, 0.92)',
  chatBg: '#e4e2dc',
  chatAccent: '#b6b4ae',
};

// ─── Asset Names ───────────────────────────────────────
export const ASSET_COLORS = {
  MRDX: '#ee3333',
  VOLK: '#4488cc',
  APEX: '#ee8800',
  CRUX: '#ee5500',
  NOIR: '#aa44ff',
  FLUX: '#44ddaa',
  HAZE: '#ff6688',
  BOLT: '#88ccff',
};
