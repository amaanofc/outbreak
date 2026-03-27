"""
OUTBREAK — Game Logic & Semantic Matching
==========================================
Handles frustration counter, hint system, and characteristic
validation against user chat inputs.
"""

import re
from typing import Dict, List, Any, Optional

# Agent personalities
AGENTS = {
    "NOVA": {
        "name": "NOVA",
        "role": "Quant Dev",
        "style": "analytical",
        "prefix": "Interesting observation.",
    },
    "RIDGE": {
        "name": "RIDGE",
        "role": "Risk Mgr",
        "style": "cautious",
        "prefix": "Risk assessment:",
    },
    "SABLE": {
        "name": "SABLE",
        "role": "Researcher",
        "style": "theoretical",
        "prefix": "From a theoretical perspective,",
    },
}

# Characteristic definitions with trigger keywords
CHARACTERISTICS = [
    {
        "id": "corr_cascade",
        "displayLabel": "Correlation Cascade",
        "keywords": ["correlation", "decorrelat", "pairs", "decoupl", "breakdown", "matrix", "co-movement"],
        "counterStrategy": "Deploy cross-asset hedging overlays",
        "portfolioBoost": 8,
        "hints": [
            "Look at how different assets are moving relative to each other...",
            "The correlation matrix might reveal unusual patterns.",
            "Pairs that normally move together are diverging."
        ],
    },
    {
        "id": "vol_shift",
        "displayLabel": "Volatility Regime Shift",
        "keywords": ["volatil", "vol", "implied", "realized", "skew", "iv", "rv", "vega", "regime"],
        "counterStrategy": "Implement dynamic vol-targeting",
        "portfolioBoost": 7,
        "hints": [
            "Compare the implied and realized volatility...",
            "The vol surface might show unusual divergence.",
            "IV is spiking beyond what realized movement justifies."
        ],
    },
    {
        "id": "momentum_ignition",
        "displayLabel": "Momentum Ignition",
        "keywords": ["momentum", "spoof", "layer", "fake", "ignit", "manipulation", "wash"],
        "counterStrategy": "Activate momentum dampeners",
        "portfolioBoost": 9,
        "hints": [
            "Order flow looks suspicious — watch for patterns...",
            "Large orders appear and vanish. This could be manipulation.",
            "Look for spoofing signatures in the order book."
        ],
    },
    {
        "id": "liquidity_siphon",
        "displayLabel": "Liquidity Siphon",
        "keywords": ["liquid", "depth", "book", "thin", "dry", "siphon", "bid", "ask", "spread"],
        "counterStrategy": "Activate reserve liquidity pools",
        "portfolioBoost": 8,
        "hints": [
            "The order book depth is changing...",
            "Bid-side liquidity seems to be evaporating.",
            "Market makers are pulling their quotes."
        ],
    },
    {
        "id": "contagion_vector",
        "displayLabel": "Cross-Asset Contagion",
        "keywords": ["contagi", "spread", "spillover", "cross-asset", "cascade", "systemic", "domino"],
        "counterStrategy": "Isolate affected sectors",
        "portfolioBoost": 7,
        "hints": [
            "The crisis doesn't seem limited to one asset...",
            "Look at how shocks propagate from one asset to others.",
            "This looks like systemic contagion."
        ],
    },
    {
        "id": "dark_pool",
        "displayLabel": "Dark Pool Arbitrage",
        "keywords": ["dark", "pool", "off-exchange", "hidden", "arbitrage", "internal", "crossing"],
        "counterStrategy": "Route orders through lit markets only",
        "portfolioBoost": 6,
        "hints": [
            "Some volume isn't showing up in the visible book...",
            "Off-exchange activity seems elevated.",
            "Hidden liquidity pools might be exploited."
        ],
    },
    {
        "id": "gamma_squeeze",
        "displayLabel": "Gamma Squeeze",
        "keywords": ["gamma", "squeeze", "option", "delta", "hedg", "pin", "expir", "convex"],
        "counterStrategy": "Reduce options exposure near expiry",
        "portfolioBoost": 9,
        "hints": [
            "Options market activity is unusual...",
            "Dealers may be forced to hedge, creating feedback.",
            "A gamma squeeze amplifies directional moves."
        ],
    },
    {
        "id": "flash_crash",
        "displayLabel": "Algorithmic Flash Crash",
        "keywords": ["flash", "crash", "algo", "hft", "circuit", "halt", "cascad", "feedback", "spiral"],
        "counterStrategy": "Implement volatility circuit breakers",
        "portfolioBoost": 10,
        "hints": [
            "The speed of price moves is abnormal...",
            "This looks like algorithmic feedback loops.",
            "Multiple assets are crashing simultaneously."
        ],
    },
]


class GameLogic:
    """Manages characteristic unlocks, frustration counter, and hints."""

    def __init__(self):
        self.unlocked: set = set()
        self.frustration_counter: int = 0
        self.wrong_attempts: int = 0
        self.hint_index: Dict[str, int] = {c["id"]: 0 for c in CHARACTERISTICS}
        self.portfolio_health: float = 100.0

    def process_message(
        self,
        text: str,
        attachments: List[Dict],
        game_state: Dict[str, Any],
    ) -> Dict[str, Any]:
        """
        Process user chat message.
        Returns agent response, possible unlock, or hint.
        """
        text_lower = text.lower()

        # Check for characteristic matches
        best_match = None
        best_score = 0

        for char in CHARACTERISTICS:
            if char["id"] in self.unlocked:
                continue

            score = sum(1 for kw in char["keywords"] if kw in text_lower)
            if score > best_score:
                best_score = score
                best_match = char

        # Need at least 2 keyword matches to unlock
        if best_match and best_score >= 2:
            self.unlocked.add(best_match["id"])
            self.frustration_counter = 0
            self.wrong_attempts = 0

            # Apply portfolio boost
            self.portfolio_health = min(100, self.portfolio_health + best_match["portfolioBoost"])

            agent = self._pick_agent()
            return {
                "agent": agent["name"],
                "text": f"{agent['prefix']} You've identified it — \"{best_match['displayLabel']}\". "
                        f"Counter-strategy: {best_match['counterStrategy']}. "
                        f"Portfolio stabilizing. {len(self.unlocked)}/8 characteristics mapped.",
                "unlock": {
                    "characteristicId": best_match["id"],
                    "displayLabel": best_match["displayLabel"],
                    "counterStrategy": best_match["counterStrategy"],
                    "portfolioBoost": best_match["portfolioBoost"],
                },
                "hint": None,
            }

        # Partial match (1 keyword) — acknowledge but don't unlock
        if best_match and best_score == 1:
            self.frustration_counter += 1
            agent = self._pick_agent()
            return {
                "agent": agent["name"],
                "text": f"{agent['prefix']} You're on the right track. "
                        f"There's something in the data supporting your theory. "
                        f"Can you be more specific about what you're seeing?",
                "unlock": None,
                "hint": None,
            }

        # No match — increment frustration
        self.wrong_attempts += 1
        self.frustration_counter += 1

        # Hint system: after 3 wrong attempts, send a hint
        hint = None
        if self.wrong_attempts >= 3:
            hint = self._generate_hint()
            self.wrong_attempts = 0

        agent = self._pick_agent()
        response_text = self._generate_analysis_response(text_lower, agent)

        return {
            "agent": agent["name"],
            "text": response_text,
            "unlock": None,
            "hint": hint,
        }

    def _generate_hint(self) -> Optional[str]:
        """Generate a contextual hint based on what hasn't been unlocked."""
        remaining = [c for c in CHARACTERISTICS if c["id"] not in self.unlocked]
        if not remaining:
            return None

        # Pick the first unresolved characteristic
        target = remaining[0]
        idx = self.hint_index.get(target["id"], 0)
        hints = target["hints"]

        if idx < len(hints):
            self.hint_index[target["id"]] = idx + 1
            return hints[idx]

        return f"Focus on the {target['displayLabel'].lower()} — the data should reveal it."

    def _pick_agent(self) -> Dict:
        """Rotate between agents."""
        agents = list(AGENTS.values())
        idx = (len(self.unlocked) + self.frustration_counter) % len(agents)
        return agents[idx]

    def _generate_analysis_response(self, text: str, agent: Dict) -> str:
        """Generate a contextual analysis response."""
        responses = [
            f"{agent['prefix']} I see your point, but the data pattern isn't fully clear yet. "
            f"Look deeper into the instrument readings.",
            f"{agent['prefix']} Keep analyzing. The attack vector has specific mathematical "
            f"signatures we need to identify.",
            f"{agent['prefix']} The market data shows anomalies, but we need to pinpoint "
            f"the exact mechanism being used against us.",
        ]
        return responses[self.frustration_counter % len(responses)]

    def get_state(self) -> Dict[str, Any]:
        return {
            "unlockedCount": len(self.unlocked),
            "unlocked": list(self.unlocked),
            "portfolioHealth": self.portfolio_health,
            "frustration": self.frustration_counter,
        }
