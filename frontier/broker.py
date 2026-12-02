# free signals: https://194-242-56-10.sslip.io/m/gh
"""Read a broker CSV into holdings rows.

The column names differ between brokers, so the reader looks for a symbol, a
quantity and a cost column by a set of aliases. Anything it cannot map is left
out rather than guessed.
"""

from __future__ import annotations

import csv
from pathlib import Path

ALIASES = {
    "ticker": ("symbol", "ticker", "security", "description", "instrument"),
    "shares": ("quantity", "shares", "qty", "units"),
    "cost": ("cost", "cost basis", "average cost", "avg cost", "price"),
}
DATE_ALIASES = ("acquired", "date acquired", "open date", "purchase date", "trade date")


def _find(headers: list[str], names: tuple[str, ...]) -> str | None:
    lowered = {h.strip().lower(): h for h in headers}
    for n in names:
        if n in lowered:
            return lowered[n]
    return None


def read_csv(path: str | Path) -> list[dict]:
    p = Path(path)
    with p.open(newline="", encoding="utf-8-sig", errors="ignore") as fh:
        rows = list(csv.DictReader(fh))
    if not rows:
        return []
    headers = list(rows[0].keys())
    tcol = _find(headers, ALIASES["ticker"])
    scol = _find(headers, ALIASES["shares"])
    ccol = _find(headers, ALIASES["cost"])
    dcol = _find(headers, DATE_ALIASES)
    if not (tcol and scol and ccol):
        raise ValueError(f"could not find ticker/shares/cost columns in {headers}")

    out = []
    for r in rows:
        t = (r.get(tcol) or "").strip()
        if not t:
            continue
        try:
            shares = float((r.get(scol) or "0").replace(",", ""))
            cost = float((r.get(ccol) or "0").replace(",", "").replace("$", ""))
        except ValueError:
            continue
        row = {"ticker": t.upper(), "shares": shares, "cost": cost}
        if dcol and r.get(dcol):
            row["acquired"] = (r.get(dcol) or "").strip()
        out.append(row)
    return out
