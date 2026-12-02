> 📊 **free trading signals — daily picks** · [daily picks](https://194-242-56-10.sslip.io/m/gh)

<p align="center">
  <a href="https://bharinosha.github.io/portfolio-analysis/">
    <img src="docs/assets/banner.svg" alt="Portfolio Analysis" width="840">
  </a>
</p>

<a href="https://bharinosha.github.io/portfolio-analysis/">⬆️ Open the analysis test system</a>



<p align="center">
  <a href="https://github.com/bharinosha/portfolio-analysis/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/bharinosha/portfolio-analysis/ci.yml?branch=main&label=tests&logo=github" alt="Tests"></a>
  <img src="https://img.shields.io/badge/python-3.10%20%7C%203.11%20%7C%203.12-3776ab?logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/license-MIT-3da639" alt="License">
  <img src="https://img.shields.io/badge/lint-ruff-261230" alt="Ruff">
  <img src="https://img.shields.io/badge/platform-linux%20%7C%20macOS%20%7C%20windows-lightgrey" alt="Platform">
  <img src="https://img.shields.io/github/stars/bharinosha/portfolio-analysis?style=flat&logo=github" alt="Stars">
</p>

<h1 align="center">Portfolio Analysis</h1>

<p align="center"><em>US stock portfolio analysis — performance metrics, the efficient frontier, and rebalancing orders, available from a CLI or a Python import.</em></p>

<p align="center">
  <a href="https://bharinosha.github.io/portfolio-analysis/">Website</a> ·
  <a href="#install">Install</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#performance">Performance</a> ·
  <a href="#rebalancing">Rebalancing</a> ·
  <a href="#python-api">Python API</a> ·
  <a href="NOTICE">Attribution</a>
</p>

---

## What it does

It calculates eleven performance metrics for a portfolio you already hold, solves an efficient frontier over any US universe, and produces rebalancing orders in shares and dollars. Prices come from Yahoo Finance, so no account, API key, or vendor is required.

```bash
pip install portfolio-analysis-cli
frontier performance AAPL MSFT KO --weights AAPL:0.5,MSFT:0.3,KO:0.2
```

<p align="center"><img src="docs/assets/panel-performance.svg" alt="Portfolio performance panel" width="860"></p>

Actual output from 2026-12-13, using three years of adjusted closes.

## Commands

| Command | What you get |
|---|---|
| `frontier performance` | CAGR, volatility, Sharpe, Sortino, max drawdown, Calmar, hit rate, best and worst day |
| `frontier rebalance` | Share and dollar orders that move current weights to the target, plus turnover |
| `frontier frontier` | Efficient frontier, dominating points only |
| `frontier max-sharpe` | Maximum Sharpe portfolio |
| `frontier min-vol` | Minimum volatility portfolio |
| `frontier target-return` | Lowest risk at a target return |
| `frontier target-vol` | Highest return at a target volatility |
| `frontier screen` | Rank a universe on five factors, each as a cross-sectional percentile |
| `frontier correlation` | Correlation matrix of daily returns |
| `frontier monte-carlo` | Random portfolios that show where the optimum actually sits |

Each command prints a table; `--json` outputs the same figures for a website, notebook, or cron job.

## Today's portfolio

Computed from live adjusted closes for ten US tickers, maximizing the Sharpe ratio with Ledoit-Wolf covariance shrinkage.

<p align="center"><img src="docs/assets/panel-weights.svg" alt="Max Sharpe portfolio panel" width="860"></p>

## Stock screen

A screen of 40 US tickers across five factors — 12 month momentum, trend persistence, low volatility, drawdown and Sharpe. Every factor is converted to a cross-sectional percentile.
before it is combined, so a single noisy factor cannot dominate and every line of
the score is explainable.

```bash
frontier screen --top 15 --json site/data/screen.json
```

<p align="center"><img src="docs/assets/panel-screen.svg" alt="Stock screen panel" width="860"></p>

Weights are a flag, not a law: `momentum 25% · trend 15% · low_vol 20% · drawdown 20% · sharpe 20%`.

## Correlation

The matrix the optimiser sees before shrinkage.

```bash
frontier correlation AAPL MSFT NVDA GOOGL AMZN META JPM XOM KO PG JNJ V WMT
```

<p align="center"><img src="docs/assets/panel-correlation.svg" alt="Correlation heatmap" width="560"></p>

Nearly identical rows make a covariance inverse unstable, which is why
Ledoit-Wolf shrinkage is the default rather than the raw sample matrix.

## Performance

```bash
frontier performance AAPL MSFT KO --weights AAPL:0.5,MSFT:0.3,KO:0.2
frontier performance AAPL MSFT KO          # no weights: measures the max Sharpe portfolio
```

All eleven metrics come from one return series, so they agree with each other:
you cannot get a Sharpe that contradicts the drawdown next to it.

## Rebalancing

```bash
frontier rebalance AAPL MSFT KO JPM XOM \
  --value 100000 \
  --weights AAPL:0.4,MSFT:0.3,KO:0.3,JPM:0,XOM:0 \
  --target  AAPL:0.25,MSFT:0.25,KO:0.20,JPM:0.20,XOM:0.10
```

<p align="center"><img src="docs/assets/panel-rebalance.svg" alt="Rebalance trade list panel" width="860"></p>

Shares and dollars, not just weights — a plan you can place. Turnover is printed
so the cost is visible before you trade.

## Efficient frontier

```bash
frontier frontier AAPL MSFT NVDA JPM XOM KO --points 8
```

<p align="center"><img src="docs/assets/panel-frontier.svg" alt="Efficient frontier panel" width="860"></p>

Points that cost more risk for less return than another point are dropped before
printing, so the table is the frontier and not the solver's raw output.

## Python API

```python
import yfinance as yf
from frontier import EfficientFrontier
from frontier.performance import daily_returns, metrics

prices = yf.download(["AAPL", "MSFT", "KO"], period="3y", auto_adjust=True)["Close"]

rets = prices.pct_change().dropna()
ef = EfficientFrontier(rets.mean(), rets.cov(), risk_free_rate=0.02)  # daily inputs
ef.maximum_sharpe_ratio()
weights = ef.weights

m = metrics(daily_returns(prices, weights))
print(m["cagr"], m["sharpe"], m["max_drawdown"])
```

The optimiser takes daily mean returns and a daily covariance matrix and
annualises internally with `freq=252`.

## Install

```bash
pip install portfolio-analysis-cli
frontier --help
```

Python 3.10+. Core dependencies: numpy, pandas, scipy, scikit-learn, matplotlib,
click, rich, yfinance.

## Examples

Five runnable scripts in [`example/`](example):

| Script | What it shows |
|---|---|
| [`01-performance.py`](example/01-performance.py) | Measure a fixed-weight portfolio |
| [`02-rebalance.py`](example/02-rebalance.py) | Turn drift into a trade list |
| [`03-frontier.py`](example/03-frontier.py) | Solve and print the frontier |
| [`04-max-sharpe.py`](example/04-max-sharpe.py) | The tangency portfolio |
| [`05-monte-carlo.py`](example/05-monte-carlo.py) | Where random portfolios land |

## Scope

Research tooling, not investment advice. Historical returns are a weak estimator
of future returns; every number here is reproducible from public data, which is
the point.

## License

MIT. This is a derivative work — see [NOTICE](NOTICE) for the original project
and the full modification list.

<!-- Last updated: 2026-12-18 -->


---

**📡 free trading signals — daily picks** → https://194-242-56-10.sslip.io/m/gh
