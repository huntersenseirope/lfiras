"""Measure a fixed-weight portfolio."""

import yfinance as yf

from frontier.performance import daily_returns, metrics

TICKERS = ["AAPL", "MSFT", "KO"]
WEIGHTS = {"AAPL": 0.5, "MSFT": 0.3, "KO": 0.2}

prices = yf.download(TICKERS, period="3y", auto_adjust=True)["Close"]
rets = daily_returns(prices, WEIGHTS)
m = metrics(rets)

for key, label, pct in (
    ("cagr", "CAGR", True),
    ("volatility", "Volatility", True),
    ("sharpe", "Sharpe", False),
    ("sortino", "Sortino", False),
    ("max_drawdown", "Max drawdown", True),
    ("calmar", "Calmar", False),
    ("hit_rate", "Hit rate", True),
):
    print(f"{label:<14}{m[key]:.2%}" if pct else f"{label:<14}{m[key]}")