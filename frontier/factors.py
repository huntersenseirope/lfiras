"""Fama-French five-factor exposures.

Regress the portfolio's excess return on the five factors (market, size, value,
profitability, investment) and report the betas plus alpha and R-squared. The
factor file is the monthly series published by Kenneth French; it is fetched
once and cached next to the package cache.
"""

from __future__ import annotations

import io
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd

FF5_URL = ("https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/ftp/"
           "F-F_Research_Data_5_Factors_2x3_CSV.zip")
FACTORS = ("Mkt-RF", "SMB", "HML", "RMW", "CMA")


def download_factors(cache: Path) -> pd.DataFrame:
    """Monthly factor table, downloaded once and cached as CSV."""
    cache = Path(cache)
    if cache.exists():
        return pd.read_csv(cache, parse_dates=["date"], index_col="date")
    cache.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(FF5_URL, timeout=60) as resp:
        raw = resp.read()
    with zipfile.ZipFile(io.BytesIO(raw)) as zf:
        name = next(n for n in zf.namelist() if n.lower().endswith(".csv"))
        text = zf.read(name).decode("latin-1")

    rows = []
    for line in text.splitlines():
        parts = [p.strip() for p in line.split(",")]
        if len(parts) < 7:
            continue
        head = parts[0].replace(" ", "")
        if len(head) != 6 or not head.isdigit():
            continue
        try:
            vals = [float(x) for x in parts[1:7]]
        except ValueError:
            continue
        y, m = int(head[:4]), int(head[4:6])
        rows.append([pd.Timestamp(year=y, month=m, day=1), *vals])

    df = pd.DataFrame(rows, columns=["date", "Mkt-RF", "SMB", "HML", "RMW", "CMA", "RF"])
    df = df.set_index("date").sort_index()
    # the file is in percent
    df = df / 100.0
    df.to_csv(cache)
    return df


def monthly_returns(prices: pd.DataFrame, weights: dict[str, float] | None = None) -> pd.Series:
    """Monthly portfolio returns from a daily price frame."""
    monthly = prices.resample("ME").last()
    rets = monthly.pct_change().dropna()
    if weights:
        cols = [c for c in rets.columns if c in weights]
        w = np.array([weights[c] for c in cols], dtype=float)
        w = w / w.sum()
        return pd.Series(rets[cols].to_numpy() @ w, index=rets.index)
    return rets.mean(axis=1)


def exposures(returns: pd.Series, factors: pd.DataFrame) -> dict:
    """OLS of excess returns on the five factors."""
    df = factors.join(returns.rename("port"), how="inner").dropna()
    if len(df) < 24:
        raise ValueError("need at least 24 overlapping months")
    y = (df["port"] - df["RF"]).to_numpy()
    X = np.column_stack([np.ones(len(df)), df[list(FACTORS)].to_numpy()])
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    pred = X @ beta
    resid = y - pred
    ss_tot = float(((y - y.mean()) ** 2).sum())
    ss_res = float((resid ** 2).sum())
    r2 = 1 - ss_res / ss_tot if ss_tot else 0.0
    out = {"alpha": round(float(beta[0]) * 12, 4)}
    for i, f in enumerate(FACTORS, start=1):
        out[f.lower()] = round(float(beta[i]), 4)
    out["r2"] = round(r2, 4)
    out["months"] = int(len(df))
    return out
