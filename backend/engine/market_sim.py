"""
OUTBREAK — GBM + Jump-Diffusion Market Simulator
================================================
dS_t = μ S_t dt + σ S_t dW_t + S_t dJ_t
where J ~ N(μ_j, σ_j) with Poisson arrival rate λ

Pathogen effects modulate σ, λ, and correlation structure.
"""

import numpy as np
from typing import Dict, List, Any

class Asset:
    """Single asset with GBM + jump-diffusion price dynamics."""

    def __init__(self, symbol: str, s0: float, mu: float, sigma: float,
                 jump_lambda: float = 0.05, jump_mu: float = -0.02,
                 jump_sigma: float = 0.03):
        self.symbol = symbol
        self.price = s0
        self.mu = mu                     # drift
        self.sigma = sigma               # base volatility
        self.jump_lambda = jump_lambda   # Poisson arrival rate
        self.jump_mu = jump_mu           # mean jump size
        self.jump_sigma = jump_sigma     # jump vol
        self.history: List[float] = [s0]
        self.returns: List[float] = []
        self.iv = sigma                  # implied vol
        self.rv = sigma                  # realized vol
        self.bid_pressure = 0.5
        self.ask_pressure = 0.5

    def step(self, dt: float, dw: float, pathogen_sigma_mult: float = 1.0,
             pathogen_jump_mult: float = 1.0) -> float:
        """Advance one time step with jump-diffusion."""
        sigma_eff = self.sigma * pathogen_sigma_mult

        # GBM component
        drift = (self.mu - 0.5 * sigma_eff ** 2) * dt
        diffusion = sigma_eff * np.sqrt(dt) * dw

        # Jump component (Poisson arrivals)
        lambda_eff = self.jump_lambda * pathogen_jump_mult
        n_jumps = np.random.poisson(lambda_eff * dt)
        jump = 0.0
        if n_jumps > 0:
            jump = np.sum(np.random.normal(self.jump_mu, self.jump_sigma, n_jumps))

        # Log-return
        log_return = drift + diffusion + jump
        self.price *= np.exp(log_return)
        self.price = max(self.price, 0.01)

        self.history.append(self.price)
        ret = self.price / self.history[-2] - 1 if len(self.history) >= 2 else 0
        self.returns.append(ret)

        # Update realized vol (rolling 20-tick window)
        if len(self.returns) >= 20:
            self.rv = float(np.std(self.returns[-20:]) * np.sqrt(252 * 12))  # annualized

        return self.price

    def snapshot(self) -> Dict[str, Any]:
        prev_price = self.history[-2] if len(self.history) >= 2 else self.price
        change = (self.price - prev_price) / prev_price

        return {
            "symbol": self.symbol,
            "price": round(self.price, 2),
            "change": round(change, 4),
            "history": [round(p, 2) for p in self.history[-60:]],
            "iv": round(self.iv, 4),
            "rv": round(self.rv, 4),
            "bidPressure": round(self.bid_pressure, 3),
            "askPressure": round(self.ask_pressure, 3),
        }


class MarketSimulator:
    """
    Multi-asset market simulator with correlated GBM + jump-diffusion.
    Pathogen effects progressively distort the correlation structure.
    """

    ASSET_CONFIGS = [
        {"symbol": "MRDX", "s0": 148.50, "mu": 0.05, "sigma": 0.18},
        {"symbol": "VOLK", "s0": 92.30, "mu": 0.03, "sigma": 0.22},
        {"symbol": "APEX", "s0": 61.20, "mu": 0.07, "sigma": 0.25},
        {"symbol": "CRUX", "s0": 45.80, "mu": 0.04, "sigma": 0.20},
        {"symbol": "NOIR", "s0": 112.60, "mu": 0.02, "sigma": 0.15},
        {"symbol": "FLUX", "s0": 78.40, "mu": 0.06, "sigma": 0.28},
        {"symbol": "HAZE", "s0": 94.10, "mu": 0.03, "sigma": 0.19},
        {"symbol": "BOLT", "s0": 43.50, "mu": 0.08, "sigma": 0.30},
    ]

    # Base correlation matrix (positive correlations — "normal" market)
    BASE_CORR = np.array([
        [1.00, 0.72, 0.65, 0.58, 0.45, 0.40, 0.55, 0.35],
        [0.72, 1.00, 0.70, 0.62, 0.50, 0.45, 0.48, 0.30],
        [0.65, 0.70, 1.00, 0.75, 0.55, 0.50, 0.42, 0.38],
        [0.58, 0.62, 0.75, 1.00, 0.48, 0.42, 0.55, 0.45],
        [0.45, 0.50, 0.55, 0.48, 1.00, 0.60, 0.52, 0.40],
        [0.40, 0.45, 0.50, 0.42, 0.60, 1.00, 0.48, 0.55],
        [0.55, 0.48, 0.42, 0.55, 0.52, 0.48, 1.00, 0.42],
        [0.35, 0.30, 0.38, 0.45, 0.40, 0.55, 0.42, 1.00],
    ])

    def __init__(self, scenario: Dict[str, Any]):
        self.scenario = scenario
        self.tick = 0
        self.dt = 1.0 / (252 * 12)  # ~5-min intervals

        self.assets = [Asset(**cfg) for cfg in self.ASSET_CONFIGS]
        self.n = len(self.assets)

        # Cholesky of base correlation for correlated draws
        self._update_cholesky(self.BASE_CORR)

        # Pathogen state
        self.pathogen_active = True
        self.pathogen_effects = {
            "corrBreaking": 0.0,
            "volInjection": 0.0,
            "momentumIgnition": 0.0,
            "liquiditySiphon": 0.0,
        }

        # News queue
        self.news_events = sorted(scenario.get("newsEvents", []), key=lambda x: x["tick"])
        self.published_news: List[Dict] = []

    def _update_cholesky(self, corr_matrix: np.ndarray):
        """Compute Cholesky decomposition, ensuring positive-definiteness."""
        # Regularize
        eigvals = np.linalg.eigvalsh(corr_matrix)
        if np.min(eigvals) < 1e-6:
            corr_matrix += np.eye(self.n) * (1e-6 - np.min(eigvals))
        self.cholesky = np.linalg.cholesky(corr_matrix)

    def _pathogen_correlation(self, unlocked_count: int) -> np.ndarray:
        """Break correlations as the attack progresses."""
        attack_strength = max(0, 1.0 - unlocked_count * 0.12)

        # Gradually decorrelate: push off-diag toward 0 (or negative)
        broken = self.BASE_CORR.copy()
        noise = np.random.normal(0, 0.08 * attack_strength, (self.n, self.n))
        noise = (noise + noise.T) / 2  # symmetrize

        broken += noise
        # Decay off-diagonal
        for i in range(self.n):
            for j in range(self.n):
                if i != j:
                    decay = 1.0 - attack_strength * 0.6
                    broken[i, j] *= decay

        np.fill_diagonal(broken, 1.0)
        # Clip to valid range
        broken = np.clip(broken, -0.95, 0.95)
        np.fill_diagonal(broken, 1.0)

        return broken

    def _update_order_book(self, attack_strength: float):
        """Simulate order book imbalance during attacks."""
        for asset in self.assets:
            base_bid = 0.5 + np.random.normal(0, 0.05)
            imbalance = attack_strength * np.random.uniform(0.1, 0.4)

            # During attacks: bids collapse, asks dominate
            asset.bid_pressure = max(0.05, base_bid - imbalance)
            asset.ask_pressure = min(0.95, 1.0 - asset.bid_pressure)

            # IV spikes during attacks
            asset.iv = asset.sigma * (1.0 + attack_strength * np.random.uniform(0.5, 2.0))

    def step(self, unlocked_count: int = 0) -> Dict[str, Any]:
        """Advance simulation by one tick."""
        self.tick += 1
        attack_strength = max(0, 1.0 - unlocked_count * 0.12)

        # Pathogen effects
        self.pathogen_effects = {
            "corrBreaking": round(attack_strength * 0.8, 3),
            "volInjection": round(attack_strength * np.random.uniform(0.3, 0.7), 3),
            "momentumIgnition": round(attack_strength * np.random.uniform(0.1, 0.5), 3),
            "liquiditySiphon": round(attack_strength * np.random.uniform(0.2, 0.6), 3),
        }

        # Update correlation structure
        current_corr = self._pathogen_correlation(unlocked_count)
        self._update_cholesky(current_corr)

        # Generate correlated normal draws
        z = np.random.normal(0, 1, self.n)
        correlated_z = self.cholesky @ z

        # Step each asset
        sigma_mult = 1.0 + self.pathogen_effects["volInjection"]
        jump_mult = 1.0 + attack_strength * 2.0  # more jumps during attack

        for i, asset in enumerate(self.assets):
            # Momentum ignition: occasional large directional push
            momentum = 0.0
            if np.random.random() < self.pathogen_effects["momentumIgnition"] * 0.1:
                momentum = np.random.choice([-1, 1]) * np.random.uniform(0.02, 0.08)
                correlated_z[i] += momentum / (asset.sigma * np.sqrt(self.dt))

            asset.step(self.dt, correlated_z[i], sigma_mult, jump_mult)

        # Update order book
        self._update_order_book(attack_strength)

        # Publish news
        for event in self.news_events:
            if event["tick"] == self.tick and event not in self.published_news:
                self.published_news.append(event)

        return self.snapshot(current_corr)

    def snapshot(self, current_corr: np.ndarray = None) -> Dict[str, Any]:
        """Full state snapshot for WebSocket push."""
        if current_corr is None:
            current_corr = self.BASE_CORR

        return {
            "tick": self.tick,
            "assets": [a.snapshot() for a in self.assets],
            "correlationMatrix": current_corr.round(3).tolist(),
            "pathogenEffects": self.pathogen_effects,
            "publishedNews": [
                {
                    "tick": n["tick"],
                    "headline": n["headline"],
                    "severity": n.get("severity", "info"),
                }
                for n in self.published_news
            ],
        }
