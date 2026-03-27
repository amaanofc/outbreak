"""
OUTBREAK — Rolling Correlation Engine
======================================
Computes 30-tick rolling Pearson correlation matrix from returns.
"""

import numpy as np
from typing import List, Optional


def rolling_pearson_matrix(
    returns_matrix: np.ndarray,
    window: int = 30
) -> np.ndarray:
    """
    Compute rolling Pearson correlation matrix.

    Args:
        returns_matrix: Shape (n_ticks, n_assets) — returns for each asset
        window: Rolling window size

    Returns:
        n_assets × n_assets correlation matrix
    """
    if returns_matrix.shape[0] < window:
        # Not enough data — return identity
        n = returns_matrix.shape[1]
        return np.eye(n)

    windowed = returns_matrix[-window:]
    corr = np.corrcoef(windowed.T)

    # Handle NaN (can occur if asset has zero variance in window)
    corr = np.nan_to_num(corr, nan=0.0)
    np.fill_diagonal(corr, 1.0)

    return corr


def correlation_z_scores(
    current_corr: np.ndarray,
    baseline_corr: np.ndarray
) -> np.ndarray:
    """
    Compute z-scores of current correlation vs baseline.
    High z-scores indicate correlation breakdown.
    """
    diff = np.abs(current_corr - baseline_corr)
    # Use upper triangle only (avoid diagonal and duplicates)
    mask = np.triu(np.ones_like(diff, dtype=bool), k=1)
    upper_diffs = diff[mask]

    if len(upper_diffs) == 0 or np.std(upper_diffs) < 1e-8:
        return np.zeros_like(diff)

    mean_diff = np.mean(upper_diffs)
    std_diff = np.std(upper_diffs)

    z_scores = (diff - mean_diff) / std_diff
    np.fill_diagonal(z_scores, 0.0)

    return z_scores
