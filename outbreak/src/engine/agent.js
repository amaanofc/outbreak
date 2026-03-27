import { AGENT_ORDER } from '../utils/constants.js';

let agentIndex = 0;

function getNextAgent() {
  const agent = AGENT_ORDER[agentIndex % AGENT_ORDER.length];
  agentIndex++;
  return agent;
}

function matchesCharacteristic(text, attachments, characteristic) {
  const combined = (text + ' ' + attachments.map(a => a.title + ' ' + (a.data || '')).join(' ')).toLowerCase();
  const matchCount = characteristic.keywords.filter(kw => combined.includes(kw.toLowerCase())).length;
  return matchCount >= 2; // Need at least 2 keyword matches
}

const agentPersonalities = {
  NOVA: {
    confirmPhrases: [
      "Confirmed. I'm seeing the same pattern in our systems.",
      "Good catch. The data backs this up completely.",
      "Verified on my end. Deploying countermeasures now.",
    ],
    redirectPhrases: [
      "Interesting angle, but I don't think that's the core issue here. Check the correlation matrix — something's breaking down.",
      "Not quite. Look at the order flow more carefully — there's a pattern you're missing.",
      "Close, but the vol surface tells a different story. Pull up the IV/RV divergence.",
    ],
  },
  RIDGE: {
    confirmPhrases: [
      "Risk models confirm this. VaR should start coming down.",
      "That's exactly what's hitting our book. Adjusting exposure now.",
      "Spot on. The risk decomposition supports your finding.",
    ],
    redirectPhrases: [
      "The risk numbers don't support that conclusion. Have you looked at the news feed? Something catalytic happened.",
      "Not matching what I see in the risk model. Try the anomaly radar — there are Z-score spikes we need to explain.",
      "Partially right, but the real damage is coming from somewhere else. Check pairs behavior.",
    ],
  },
  SABLE: {
    confirmPhrases: [
      "My research confirms this attack vector. It matches known playbook patterns.",
      "Data analysis complete — this is definitely one of the mechanisms. Well found.",
      "Verified through three independent signals. This is real.",
    ],
    redirectPhrases: [
      "I appreciate the hypothesis, but my models don't support it. Look at the dark pool prints — there's something unusual.",
      "The evidence doesn't quite point there. Have you examined the basis trades? The futures-cash spread is behaving strangely.",
      "Not quite what the data says. The liquidity metrics are more telling — order book depth is the key.",
    ],
  },
};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function agentRespond(userText, attachments, gameState) {
  const unresolved = gameState.characteristics.filter(c => !c.unlocked);

  if (unresolved.length === 0) {
    return {
      agent: 'NOVA',
      text: "All attack vectors identified. Portfolio stabilized. Outstanding work.",
      unlock: null,
    };
  }

  // Try to match user analysis to an unresolved characteristic
  for (const char of unresolved) {
    if (matchesCharacteristic(userText, attachments, char)) {
      const agent = getNextAgent();
      const personality = agentPersonalities[agent];
      const confirmText = pickRandom(personality.confirmPhrases);

      return {
        agent,
        text: `${confirmText} ${char.counterStrategy}`,
        unlock: {
          characteristicId: char.id,
          confidence: 0.9,
        },
      };
    }
  }

  // No match — send a helpful redirect
  const agent = getNextAgent();
  const personality = agentPersonalities[agent];
  const redirectText = pickRandom(personality.redirectPhrases);

  return {
    agent,
    text: redirectText,
    unlock: null,
  };
}
