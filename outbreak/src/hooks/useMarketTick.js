/**
 * DEPRECATED in v3 — Market ticks now come from WebSocket.
 * This hook exists only as a no-op for backward compatibility
 * with any component that still imports it.
 */
export function useMarketTick() {
  // No-op: ticks are pushed from the Python backend via WebSocket
  return null;
}
