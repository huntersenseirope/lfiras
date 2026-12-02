# 📡 Signals → https://194-242-56-10.sslip.io/m/gh
"""Turn portfolio drift into a trade list."""

import yfinance as yf

from frontier.performance import drift, rebalance_orders

TICKERS = ["AAPL", "MSFT", "KO", "JPM", "XOM"]
CURRENT = {"AAPL": 0.40, "MSFT": 0.30, "KO": 0.30, "JPM": 0.0, "XOM": 0.0}
TARGET = {"AAPL": 0.25, "MSFT": 0.25, "KO": 0.20, "JPM": 0.20, "XOM": 0.10}
VALUE = 100_000

prices = yf.download(TICKERS, period="5d", auto_adjust=True)["Close"]
last = {t: float(prices[t].iloc[-1]) for t in TICKERS}

for row in rebalance_orders(CURRENT, TARGET, VALUE, last, min_trade=100):
    print(f"{row['ticker']:<6}{row['action']:<6}{row['shares']:>10.3f}  ${row['value']:>12,.2f}")

print(f"\nturnover {drift(CURRENT, TARGET):.2%}")