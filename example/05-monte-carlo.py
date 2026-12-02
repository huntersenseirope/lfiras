# 📡 Signals → https://194-242-56-10.sslip.io/m/gh
"""Where random portfolios land against the optimum."""

import numpy as np
import yfinance as yf

TICKERS = ["AAPL", "MSFT", "NVDA", "JPM", "XOM", "KO"]
TRIALS = 20000

prices = yf.download(TICKERS, period="3y", auto_adjust=True)["Close"]
rets = prices.pct_change().dropna()
mu, cov = rets.mean() * 252, rets.cov() * 252

rng = np.random.default_rng(7)
w = rng.random((TRIALS, len(TICKERS)))
w /= w.sum(axis=1, keepdims=True)

r = w @ mu.to_numpy()
v = np.sqrt(np.einsum("ij,jk,ik->i", w, cov.to_numpy(), w))
s = (r - 0.02) / np.where(v == 0, np.nan, v)

print(f"best random Sharpe  {np.nanmax(s):.2f}")
print(f"median random Sharpe{np.nanmedian(s):.2f}")
print(f"best random return  {r[np.nanargmax(s)]:.2%} at {v[np.nanargmax(s)]:.2%} volatility")