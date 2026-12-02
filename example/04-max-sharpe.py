"""The tangency portfolio for a US universe."""

import yfinance as yf

from frontier import EfficientFrontier

TICKERS = ["AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "JPM", "XOM", "KO", "PG"]

prices = yf.download(TICKERS, period="3y", auto_adjust=True)["Close"]
rets = prices.pct_change().dropna()

ef = EfficientFrontier(rets.mean(), rets.cov(), risk_free_rate=0.02)
ef.maximum_sharpe_ratio()

for ticker, weight in zip(rets.columns, ef.weights):
    if weight > 0.0005:
        print(f"{ticker:<6}{weight:.2%}")

ret, vol, sharpe = ef.properties(verbose=False)
print(f"\nreturn {ret:.2%}   volatility {vol:.2%}   Sharpe {sharpe:.2f}")