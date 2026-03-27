/**
 * OUTBREAK — WebSocket Hook
 * Manages WebSocket lifecycle with auto-reconnect.
 * Gates UI behind isConnected boolean (no race conditions).
 */
import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '../state/gameStore.js';

const WS_URL = `ws://${window.location.hostname}:8000/ws/market-data`;
const RECONNECT_DELAY_MS = 2000;
const MAX_RECONNECT_ATTEMPTS = 5;

export function useWebSocket() {
  const wsRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimer = useRef(null);

  const setConnected = useGameStore(s => s.setConnected);
  const onTick = useGameStore(s => s.onTick);
  const onInit = useGameStore(s => s.onInit);
  const onAgentResponse = useGameStore(s => s.onAgentResponse);
  const onHint = useGameStore(s => s.onHint);
  const onGameOver = useGameStore(s => s.onGameOver);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[WS] Connected');
        reconnectAttempts.current = 0;
        setConnected(true);
      };

      ws.onclose = () => {
        console.log('[WS] Disconnected');
        setConnected(false);
        attemptReconnect();
      };

      ws.onerror = (err) => {
        console.error('[WS] Error:', err);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case 'init':
              onInit(data);
              break;
            case 'tick':
              onTick(data);
              if (data.gameOver) {
                onGameOver(data.gameOver);
              }
              break;
            case 'agent_response':
              onAgentResponse(data);
              break;
            case 'hint':
              onHint(data);
              break;
            case 'pong':
              break;
            default:
              console.log('[WS] Unknown message type:', data.type);
          }
        } catch (err) {
          console.error('[WS] Parse error:', err);
        }
      };
    } catch (err) {
      console.error('[WS] Connection failed:', err);
      attemptReconnect();
    }
  }, [setConnected, onTick, onInit, onAgentResponse, onHint, onGameOver]);

  const attemptReconnect = useCallback(() => {
    if (reconnectAttempts.current >= MAX_RECONNECT_ATTEMPTS) {
      console.error('[WS] Max reconnect attempts reached');
      return;
    }
    reconnectAttempts.current++;
    const delay = RECONNECT_DELAY_MS * reconnectAttempts.current;
    console.log(`[WS] Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current})`);
    reconnectTimer.current = setTimeout(connect, delay);
  }, [connect]);

  const sendMessage = useCallback((data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  return { sendMessage };
}
