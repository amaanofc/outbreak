/**
 * OUTBREAK — Zustand Store v3
 * Fed exclusively by WebSocket. No local simulation.
 */
import { create } from 'zustand';
import { audioManager } from '../utils/audio.js';

export const useGameStore = create((set, get) => ({
  // ─── Connection ────────────────────────────────────
  isConnected: false,
  wsReady: false,

  // ─── Scenario ──────────────────────────────────────
  scenario: null,
  assetSymbols: [],

  // ─── Market Data (from WS ticks) ──────────────────
  marketData: null,
  elapsedTicks: 0,

  // ─── Virus ─────────────────────────────────────────
  virusIntensity: 1,
  characteristics: [],

  // ─── Portfolio ─────────────────────────────────────
  portfolio: {
    health: 100,
    var24h: 0.12,
    drawdown: -0.04,
    liquidity: 0.88,
  },

  // ─── Chat ──────────────────────────────────────────
  messages: [],
  pendingAttachments: [],
  agentTyping: false,
  typingAgent: null,

  // ─── UI ────────────────────────────────────────────
  activeInstrument: 'price_monitor',
  selectedAsset: 'MRDX',
  selectedPairA: 'APEX',
  selectedPairB: 'CRUX',
  gamePhase: 'briefing', // 'briefing' | 'booting' | 'playing' | 'won' | 'lost'

  // ─── Unlock Flash ──────────────────────────────────
  lastUnlock: null,

  // ─── WebSocket send function (set by App) ─────────
  _sendMessage: null,
  setSendMessage: (fn) => set({ _sendMessage: fn }),

  // ─── WS Handlers ──────────────────────────────────
  setConnected: (val) => set({ isConnected: val, wsReady: val }),

  onInit: (data) => {
    const chars = (data.scenario?.characteristics || []).map(c => ({
      ...c,
      unlocked: false,
      unlockedAt: null,
    }));
    set({
      scenario: data.scenario,
      assetSymbols: data.assets || [],
      characteristics: chars,
      messages: [{
        id: 'sys_0',
        sender: 'SYSTEM',
        text: '⚡ Crisis Response Team activated. All agents online.',
        timestamp: '09:30:00',
        type: 'system',
      }],
    });
  },

  onTick: (data) => {
    const state = get();
    if (state.gamePhase !== 'playing') return;

    // Build news messages from any new published news
    const newMessages = [...state.messages];
    const existingNewsIds = new Set(state.messages.filter(m => m.type === 'news').map(m => m.id));

    (data.publishedNews || []).forEach(n => {
      const id = `news_${n.tick}`;
      if (!existingNewsIds.has(id)) {
        newMessages.push({
          id,
          sender: 'SYSTEM',
          text: `📰 ${n.headline}`,
          timestamp: formatTick(data.tick),
          type: 'news',
          severity: n.severity,
        });
        audioManager.play('notification');
      }
    });

    set({
      marketData: data,
      elapsedTicks: data.tick,
      portfolio: data.portfolio || state.portfolio,
      virusIntensity: data.virusIntensity ?? state.virusIntensity,
      messages: newMessages,
    });

    // Alarm at low health
    if (data.portfolio?.health < 20 && state.portfolio.health >= 20) {
      audioManager.play('alarm');
    }
  },

  onAgentResponse: (data) => {
    const state = get();

    const agentMsg = {
      id: `agent_${Date.now()}`,
      sender: data.agent,
      text: data.text,
      timestamp: formatTick(state.elapsedTicks),
      type: 'agent',
    };

    const newMessages = [...state.messages, agentMsg];
    const updates = {
      messages: newMessages,
      agentTyping: false,
      typingAgent: null,
    };

    audioManager.play('notification');

    // Handle unlock
    if (data.unlock) {
      const chars = state.characteristics.map(c => {
        if (c.id === data.unlock.characteristicId && !c.unlocked) {
          return { ...c, unlocked: true, unlockedAt: state.elapsedTicks };
        }
        return c;
      });

      const unlockMsg = {
        id: `unlock_${data.unlock.characteristicId}`,
        sender: 'SYSTEM',
        text: `✓ UNLOCKED: "${data.unlock.displayLabel}" — ${data.unlock.counterStrategy}`,
        timestamp: formatTick(state.elapsedTicks),
        type: 'unlock',
      };

      updates.characteristics = chars;
      updates.messages = [...newMessages, unlockMsg];
      updates.lastUnlock = { id: data.unlock.characteristicId, label: data.unlock.displayLabel, at: Date.now() };

      audioManager.play('unlock');
    }

    set(updates);
  },

  onHint: (data) => {
    const state = get();
    set({
      messages: [...state.messages, {
        id: `hint_${Date.now()}`,
        sender: 'SYSTEM',
        text: `💡 HINT: ${data.text}`,
        timestamp: formatTick(state.elapsedTicks),
        type: 'system',
      }],
    });
  },

  onGameOver: (result) => {
    audioManager.stopAmbient();
    set({ gamePhase: result });
  },

  // ─── Actions ───────────────────────────────────────
  startGame: () => {
    const { _sendMessage } = get();
    if (_sendMessage) {
      _sendMessage({ type: 'start_game' });
    }
    set({ gamePhase: 'playing' });
    audioManager.startAmbient();
  },

  setActiveInstrument: (id) => set({ activeInstrument: id }),
  setSelectedAsset: (symbol) => set({ selectedAsset: symbol }),
  setSelectedPairA: (symbol) => set({ selectedPairA: symbol }),
  setSelectedPairB: (symbol) => set({ selectedPairB: symbol }),

  addAttachment: (attachment) => {
    const state = get();
    if (state.pendingAttachments.length >= 3) return;
    set({ pendingAttachments: [...state.pendingAttachments, attachment] });
    audioManager.play('clip');
  },

  removeAttachment: (index) => {
    const state = get();
    const next = [...state.pendingAttachments];
    next.splice(index, 1);
    set({ pendingAttachments: next });
  },

  sendMessage: (text) => {
    const state = get();
    if (!text.trim() && state.pendingAttachments.length === 0) return;
    if (state.agentTyping) return;

    const timestamp = formatTick(state.elapsedTicks);
    const userMsg = {
      id: `user_${Date.now()}`,
      sender: 'you',
      text: text.trim(),
      timestamp,
      type: 'user',
      attachments: [...state.pendingAttachments],
    };

    // Show user message immediately
    set(s => ({
      messages: [...s.messages, userMsg],
      pendingAttachments: [],
      agentTyping: true,
      typingAgent: 'NOVA',
    }));

    audioManager.play('send');

    // Send to backend via WebSocket
    const { _sendMessage } = get();
    if (_sendMessage) {
      _sendMessage({
        type: 'chat',
        text: text.trim(),
        attachments: state.pendingAttachments,
      });
    }
  },

  restart: () => {
    audioManager.stopAmbient();
    // Reload to reset everything
    window.location.reload();
  },
}));

// ─── Helper ──────────────────────────────────────────
function formatTick(tick) {
  const baseMinutes = 9 * 60 + 30; // 09:30
  const totalMinutes = baseMinutes + Math.floor(tick * 0.5);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const s = (tick % 2) * 30;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
