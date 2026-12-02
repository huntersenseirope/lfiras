"""Solve and print the efficient frontier."""

import numpy as np
import yfinance as yf

from frontier import EfficientFrontier

TICKERS = ["AAPL", "MSFT", "NVDA", "JPM", "XOM", "KO"]

prices = yf.download(TICKERS, period="3y", auto_adjust=True)["Close"]
rets = prices.pct_change().dropna()

ef = EfficientFrontier(rets.mean(), rets.cov(), risk_free_rate=0.02)
targets = np.linspace(float(rets.mean().min()) * ef.freq, float(rets.mean().max()) * ef.freq, 10)

for vol, ret in ef.efficient_frontier(targets=targets):
    print(f"vol {vol:.2%}   return {ret:.2%}")