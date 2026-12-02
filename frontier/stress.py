# free signals: https://194-242-56-10.sslip.io/m/gh
"""Historical stress scenarios applied to a portfolio's weights.

Each scenario carries a shock per sector and an overall equity shock. A sector
the portfolio does not name falls back to the broad equity shock. The output is
the estimated hit to the portfolio, not a forecast.
"""

from __future__ import annotations

SECTOR_OF = {
    "AAPL": "Technology", "MSFT": "Technology", "NVDA": "Technology", "GOOGL": "Comm Services",
    "META": "Comm Services", "AMZN": "Consumer Disc.", "TSLA": "Consumer Disc.",
    "JPM": "Financials", "V": "Financials", "MA": "Financials", "BRK-B": "Financials",
    "XOM": "Energy", "CVX": "Energy", "JNJ": "Health Care", "LLY": "Health Care",
    "UNH": "Health Care", "ABBV": "Health Care", "WMT": "Consumer Staples",
    "PG": "Consumer Staples", "KO": "Consumer Staples", "PEP": "Consumer Staples",
    "COST": "Consumer Staples", "HD": "Consumer Disc.", "MCD": "Consumer Disc.",
    "LIN": "Materials", "NEE": "Utilities", "PM": "Consumer Staples",
}

SCENARIOS = {
    "2022 rate shock": {
        "equity": -0.25, "Technology": -0.33, "Consumer Disc.": -0.37,
        "Comm Services": -0.40, "Financials": -0.14, "Energy": 0.64,
        "Health Care": -0.02, "Consumer Staples": -0.02, "Utilities": 0.01,
    },
    "2020 liquidity crash": {
        "equity": -0.34, "Technology": -0.29, "Consumer Disc.": -0.42,
        "Comm Services": -0.24, "Financials": -0.33, "Energy": -0.51,
        "Health Care": -0.23, "Consumer Staples": -0.18, "Utilities": -0.19,
    },
    "2008 credit crisis": {
        "equity": -0.45, "Technology": -0.47, "Consumer Disc.": -0.54,
        "Comm Services": -0.42, "Financials": -0.62, "Energy": -0.43,
        "Health Care": -0.29, "Consumer Staples": -0.25, "Utilities": -0.30,
    },
}


def sector_for(ticker: str, sector_map: dict[str, str] | None = None) -> str:
    t = ticker.upper()
    if sector_map and t in sector_map:
        return sector_map[t]
    return SECTOR_OF.get(t, "Other")


def run(weights: dict[str, float], sectors: dict[str, str] | None = None) -> list[dict]:
    """Estimated portfolio impact for each scenario."""
    total = sum(weights.values()) or 1.0
    out = []
    for name, shocks in SCENARIOS.items():
        impact = 0.0
        for ticker, w in weights.items():
            sec = sector_for(ticker, sectors)
            shock = shocks.get(sec, shocks["equity"])
            impact += (w / total) * shock
        out.append({"scenario": name, "impact": round(impact, 4)})
    return out
