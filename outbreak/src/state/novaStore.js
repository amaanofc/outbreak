import { create } from 'zustand';

export const useNovaStore = create((set, get) => ({
  chatHistory: [
    { role: 'system', content: 'NOVA ONLINE. AWAITING INPUT.' }
  ],
  isProcessing: false,

  sendChat: async (text) => {
    // 1. Add user message
    set((state) => ({
      chatHistory: [...state.chatHistory, { role: 'user', content: text }],
      isProcessing: true
    }));

    // 2. Mock API call or real LLM
    try {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000));
      
      // Basic static fallback logic for now, easily replacable with true fetch to `/api/nova`
      let response = "I am processing the quantitative anomaly. The localized order flow indicates heavy spoofing. Consider checking the Level 2 depth on the Right Exhibit.";
      
      const tl = text.toLowerCase();
      if (tl.includes("spoofing")) {
        response = "Spoofing is the act of placing large non-bona-fide orders to create a false impression of supply/demand. Look for rapid cancellations in the depth chart.";
      } else if (tl.includes("greek") || tl.includes("delta")) {
        response = "Delta measures directional exposure. A sudden negative delta spike across the index might imply highly coordinated put buying.";
      }

      set((state) => ({
        chatHistory: [...state.chatHistory, { role: 'nova', content: response }],
        isProcessing: false
      }));

    } catch (err) {
      set((state) => ({
        chatHistory: [...state.chatHistory, { role: 'nova', content: 'ERR: Neural link disconnected.' }],
        isProcessing: false
      }));
    }
  }
}));
