# free signals: https://194-242-56-10.sslip.io/m/gh
"""A small local store: one SQLite file for holdings, lots and snapshots.

No server, no account. The schema is deliberately flat so it can be inspected
with any SQLite tool.
"""

from __future__ import annotations

import sqlite3
from datetime import date
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS holdings (
    ticker TEXT NOT NULL,
    shares REAL NOT NULL,
    cost   REAL NOT NULL,
    sector TEXT DEFAULT '',
    updated TEXT NOT NULL,
    PRIMARY KEY (ticker)
);
CREATE TABLE IF NOT EXISTS lots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker TEXT NOT NULL,
    shares REAL NOT NULL,
    cost REAL NOT NULL,
    acquired TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS snapshots (
    taken TEXT NOT NULL,
    ticker TEXT NOT NULL,
    value REAL NOT NULL
);
"""


class Store:
    def __init__(self, path: str | Path = "portfolio.db"):
        self.path = str(path)
        self.conn = sqlite3.connect(self.path)
        self.conn.row_factory = sqlite3.Row
        self.conn.executescript(SCHEMA)

    def close(self) -> None:
        self.conn.close()

    def add_holding(self, ticker: str, shares: float, cost: float, sector: str = "") -> None:
        self.conn.execute(
            "INSERT INTO holdings(ticker, shares, cost, sector, updated) VALUES(?,?,?,?,?) "
            "ON CONFLICT(ticker) DO UPDATE SET shares=excluded.shares, cost=excluded.cost, "
            "sector=excluded.sector, updated=excluded.updated",
            (ticker.upper(), float(shares), float(cost), sector, str(date.today())),
        )
        self.conn.commit()

    def holdings(self) -> list[dict]:
        rows = self.conn.execute("SELECT ticker, shares, cost, sector FROM holdings ORDER BY ticker")
        return [dict(r) for r in rows]

    def add_lot(self, ticker: str, shares: float, cost: float, acquired: str) -> None:
        self.conn.execute("INSERT INTO lots(ticker, shares, cost, acquired) VALUES(?,?,?,?)",
                          (ticker.upper(), float(shares), float(cost), acquired))
        self.conn.commit()

    def lots(self) -> list[dict]:
        rows = self.conn.execute("SELECT ticker, shares, cost, acquired FROM lots ORDER BY acquired")
        return [dict(r) for r in rows]

    def snapshot(self, values: dict[str, float]) -> None:
        today = str(date.today())
        self.conn.executemany("INSERT INTO snapshots(taken, ticker, value) VALUES(?,?,?)",
                              [(today, t, float(v)) for t, v in values.items()])
        self.conn.commit()

    def last_snapshot(self) -> list[dict]:
        row = self.conn.execute("SELECT MAX(taken) AS d FROM snapshots").fetchone()
        if not row or not row["d"]:
            return []
        rows = self.conn.execute("SELECT ticker, value FROM snapshots WHERE taken=?", (row["d"],))
        return [dict(r) for r in rows]
