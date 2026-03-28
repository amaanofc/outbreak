import { create } from 'zustand';
import { useGameStore } from './gameStore.js';

// Pre-defined story beats
const STORY_NODES = {
  boot: {
    id: 'boot',
    caller: 'TEAM NOVA',
    dialogue: "We're seeing massive volatility spikes on MRDX. Anomaly detection is screaming spoofing. What's your read?",
    timeLimit: 60,
    choices: [
      { id: 'A', text: 'Classic spoofing. Cancel the algorithms.', correct: false, response: "If we cancel now, we expose the underlying blocks!" },
      { id: 'B', text: 'It\'s an absorption attempt. Hold the bid.', correct: true, response: "Holding bid verified. Liquidity stabilising." },
      { id: 'C', text: 'Liquidate MRDX immediately.', correct: false, response: "Are you insane? That'll trigger a cascade." }
    ],
    next: 'correlation_crash'
  },
  correlation_crash: {
    id: 'correlation_crash',
    caller: 'MERIDIAN RISK',
    dialogue: "MRDX holds, but the contagion is spreading. HAZE and VOLK just decoupled by 3 standard deviations. Do we hedge or dump the paired strategy?",
    timeLimit: 45,
    choices: [
      { id: 'A', text: 'Dump HAZE, it is toxic.', correct: false, response: "Wrong move. The structural pair is broken entirely now." },
      { id: 'B', text: 'Hedge both via VIX exposure.', correct: true, response: "VIX hedge executed. The correlation floor is holding." },
      { id: 'C', text: 'Ride it out. It is mean-reverting.', correct: false, response: "It's not mean-reverting! We're blowing through risk limits!" }
    ],
    next: 'victory'
  },
  victory: {
    id: 'victory',
    caller: 'MD',
    dialogue: "You stabilized the book. It was a coordinated attack by another fund. Outstanding work, analyst.",
    timeLimit: 0,
    choices: [],
    next: null
  }
};

export const useStoryStore = create((set, get) => ({
  currentNodeId: 'boot',
  isPhoneActive: false,
  isPhoneRinging: true, // starts ringing
  isBookActive: false,
  timeRemaining: 60,
  storyStatus: 'playing', // 'playing', 'won', 'lost'

  toggleBook: () => set(state => ({ isBookActive: !state.isBookActive })),
  closeBook: () => set({ isBookActive: false }),

  answerPhone: () => {
    const node = STORY_NODES[get().currentNodeId];
    if (!node) return;
    
    set({ 
      isPhoneActive: true, 
      isPhoneRinging: false,
      timeRemaining: node.timeLimit 
    });
  },

  makeChoice: (choiceId) => {
    const node = STORY_NODES[get().currentNodeId];
    if (!node) return;

    const choice = node.choices.find(c => c.id === choiceId);
    if (!choice) return;

    if (choice.correct) {
      // Stabilize the market visually on the monitors
      useGameStore.setState(s => ({
        virusIntensity: Math.max(0.1, s.virusIntensity - 0.4),
        portfolio: { ...s.portfolio, health: Math.min(100, s.portfolio.health + 30) }
      }));

      if (node.next === 'victory') {
        set({ storyStatus: 'won', isPhoneActive: false });
        useGameStore.setState({ gamePhase: 'won' });
      } else {
        set({ 
          currentNodeId: node.next,
          isPhoneActive: false,
          isPhoneRinging: true // Next call rings immediately or on a timer!
        });
      }
    } else {
      // Wrong choice -> instant death for high stakes, or sub-penalty?
      // For this hackathon, let's make it instant death if wrong the narrative way.
      set({ storyStatus: 'lost', isPhoneActive: false });
      useGameStore.setState({ gamePhase: 'lost' });
    }
  },

  tickTimer: () => {
    const { isPhoneActive, timeRemaining, storyStatus } = get();
    if (storyStatus !== 'playing' || !isPhoneActive) return;
    
    if (timeRemaining <= 1) {
      set({ timeRemaining: 0, storyStatus: 'lost', isPhoneActive: false });
    } else {
      set({ timeRemaining: timeRemaining - 1 });
    }
  }
}));
