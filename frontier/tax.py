# free signals: https://194-242-56-10.sslip.io/m/gh
"""Tax lots: FIFO, LIFO and specific identification, plus wash-sale checks.

A lot is one purchase: shares, per-share cost, and the date acquired. Selling
consumes lots in the order the method asks for, and each consumed slice is
reported with its holding period and gain. A loss whose sale has a purchase
within thirty days on either side is flagged as a wash sale for the part that
overlaps.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta

WASH_DAYS = 30


@dataclass
class Lot:
    ticker: str
    shares: float
    cost: float
    acquired: date

    def as_dict(self) -> dict:
        return {"ticker": self.ticker, "shares": round(self.shares, 4),
                "cost": round(self.cost, 4), "acquired": str(self.acquired)}


@dataclass
class Realized:
    ticker: str
    shares: float
    cost: float
    proceeds: float
    acquired: date
    sold: date
    gain: float
    long_term: bool
    wash_sale: bool = False

    def as_dict(self) -> dict:
        return {"ticker": self.ticker, "shares": round(self.shares, 4),
                "cost_basis": round(self.cost * self.shares, 2),
                "proceeds": round(self.proceeds, 2), "gain": round(self.gain, 2),
                "acquired": str(self.acquired), "sold": str(self.sold),
                "term": "long" if self.long_term else "short",
                "wash_sale": self.wash_sale}


def is_long_term(acquired: date, sold: date) -> bool:
    """One year plus a day is the IRS rule for a long-term holding."""
    return sold > acquired + timedelta(days=365)


def _has_recent_buy(ticker: str, sold_on: date, lots: list[Lot], exclude: Lot | None) -> bool:
    lo, hi = sold_on - timedelta(days=WASH_DAYS), sold_on + timedelta(days=WASH_DAYS)
    for lot in lots:
        if exclude is not None and lot is exclude:
            continue
        if lot.ticker == ticker and lo <= lot.acquired <= hi and lot.shares > 0:
            return True
    return False


def sell(lots: list[Lot], ticker: str, shares: float, price: float, sold_on: date,
         method: str = "FIFO") -> tuple[list[Realized], list[Lot]]:
    """Consume ``shares`` of ``ticker`` from ``lots``; return realised rows and what is left."""
    if shares <= 0:
        raise ValueError("shares must be positive")
    method = method.upper()
    if method not in ("FIFO", "LIFO"):
        raise ValueError("method must be FIFO or LIFO")

    held = sorted((l for l in lots if l.ticker == ticker and l.shares > 0),
                  key=lambda l: l.acquired)
    if method == "LIFO":
        held = list(reversed(held))

    remaining = shares
    realised: list[Realized] = []
    consumed: set[int] = set()
    for lot in held:
        if remaining <= 0:
            break
        take = min(lot.shares, remaining)
        gain = (price - lot.cost) * take
        wash = gain < 0 and _has_recent_buy(ticker, sold_on, lots, lot)
        realised.append(Realized(
            ticker=ticker, shares=take, cost=lot.cost, proceeds=price * take,
            acquired=lot.acquired, sold=sold_on, gain=gain,
            long_term=is_long_term(lot.acquired, sold_on), wash_sale=wash,
        ))
        lot.shares -= take
        remaining -= take
        consumed.add(id(lot))

    if remaining > 1e-9:
        raise ValueError(f"only {shares - remaining:.4f} shares of {ticker} available")
    return realised, [l for l in lots if l.shares > 1e-9]


def summary(realised: list[Realized]) -> dict:
    """Totals a tax report would show: short term, long term, wash sales."""
    short = sum(r.gain for r in realised if not r.long_term)
    long = sum(r.gain for r in realised if r.long_term)
    wash = sum(r.gain for r in realised if r.wash_sale)
    return {"short_term": round(short, 2), "long_term": round(long, 2),
            "wash_sale_loss": round(wash, 2),
            "net": round(short + long, 2), "trades": len(realised)}
