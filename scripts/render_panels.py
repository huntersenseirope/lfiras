# 📡 Signals → https://194-242-56-10.sslip.io/m/gh
"""Render the CLI's tables as terminal-grade SVG panels for the README.

The reference point is a real trading terminal: a ticker strip along the top, a
grid underlay, compact tabular numerals, green and red deltas, and inline
charts. Everything is plain SVG, so GitHub renders it inline and it stays sharp
at any zoom.

Usage::

    python scripts/render_panels.py
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "assets"

BG = "#060a11"
PANEL = "#0b1422"
STRIP = "#08101c"
LINE = "#182a41"
GRID = "#0e1c2d"
TEXT = "#e7eef8"
MUT = "#7d93b0"
DIM = "#4b6484"
ACC = "#22d3ee"
ACC2 = "#a78bfa"
UP = "#3ee08b"
DN = "#ff6b81"

MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"


def _esc(s: str) -> str:
    return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


def _grid(width: int, top: int, height: int) -> str:
    out = [f'<g stroke="{GRID}" stroke-width="1" opacity="0.85">']
    y = top + 24
    while y < top + height:
        out.append(f'<line x1="0" y1="{y}" x2="{width}" y2="{y}"/>')
        y += 26
    x = 0
    while x < width:
        out.append(f'<line x1="{x}" y1="{top}" x2="{x}" y2="{top+height}"/>')
        x += 26
    out.append("</g>")
    return "".join(out)


def _spark(values: list[float], w: int, h: int, colour: str, fill: str) -> str:
    if len(values) < 2:
        return ""
    lo, hi = min(values), max(values)
    span = (hi - lo) or 1
    pts = [(i / (len(values) - 1) * w, h - (v - lo) / span * (h - 4) - 2) for i, v in enumerate(values)]
    poly = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    area = f"0,{h} " + poly + f" {w},{h}"
    return (f'<polygon points="{area}" fill="{fill}"/>'
            f'<polyline points="{poly}" fill="none" stroke="{colour}" stroke-width="1.8" '
            f'stroke-linejoin="round" stroke-linecap="round"/>')


def _donut(weights: dict[str, float], size: int = 132) -> str:
    total = sum(weights.values()) or 1
    r, cx, cy = size * 0.36, size / 2, size / 2
    circ = 2 * 3.14159265 * r
    colours = [ACC, ACC2, "#3ee08b", "#f7c948", "#ff6b81", "#5b8def", "#c084fc", "#2dd4bf"]
    out = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{GRID}" stroke-width="13"/>']
    offset = 0.0
    for i, (_, w) in enumerate(sorted(weights.items(), key=lambda kv: -kv[1])):
        seg = w / total * circ
        out.append(
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{colours[i % len(colours)]}" '
            f'stroke-width="13" stroke-dasharray="{seg:.2f} {circ-seg:.2f}" '
            f'stroke-dashoffset="{-offset:.2f}" transform="rotate(-90 {cx} {cy})" stroke-linecap="butt"/>'
        )
        offset += seg
    return "".join(out)


def panel(
    *,
    title: str,
    strip: list[tuple[str, str, str]],
    columns: list[tuple[str, int, str]],
    rows: list[list[tuple[str, str]]],
    kpis: list[tuple[str, str, str]] = (),
    spark: list[float] = (),
    span: list[float] = (),
    footer: str = "",
    side: str = "",
    width: int = 900,
) -> str:
    """One terminal panel.

    ``strip`` is the ticker line: ``(label, value, colour)`` triples.
    ``kpis`` are the chips under the strip.
    ``spark`` draws a mini line chart on the right of the header.
    ``side`` inserts raw SVG (a donut) beside the table.
    """
    pad = 24
    strip_h = 34
    kpi_h = 46 if kpis else 0
    chrome = 44
    head = 40
    row_h = 32
    table_w = width - 2 * pad - (190 if side else 0)
    body_h = head + row_h * len(rows)
    height = chrome + strip_h + kpi_h + body_h + (40 if footer else 12) + pad

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="0 0 {width} {height}" font-family="{MONO}">',
        '<defs>'
        f'<linearGradient id="top" x1="0" y1="0" x2="1" y2="0">'
        f'<stop offset="0" stop-color="{ACC}" stop-opacity="0.20"/>'
        f'<stop offset=".5" stop-color="{ACC2}" stop-opacity="0.05"/>'
        f'<stop offset="1" stop-color="{ACC}" stop-opacity="0.16"/></linearGradient>'
        f'<linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{ACC}" stop-opacity="0.28"/>'
        f'<stop offset="1" stop-color="{ACC}" stop-opacity="0"/></linearGradient>'
        '</defs>',
        f'<rect width="{width}" height="{height}" rx="14" fill="{BG}"/>',
        f'<rect x="0" y="0" width="{width}" height="{chrome}" rx="14" fill="{PANEL}"/>',
        f'<rect x="0" y="{chrome-14}" width="{width}" height="14" fill="{PANEL}"/>',
        f'<rect x="0" y="{chrome}" width="{width}" height="{strip_h}" fill="{STRIP}"/>',
        f'<line x1="0" y1="{chrome}" x2="{width}" y2="{chrome}" stroke="{LINE}"/>',
        f'<line x1="0" y1="{chrome+strip_h}" x2="{width}" y2="{chrome+strip_h}" stroke="{LINE}"/>',
        _grid(width, chrome, height - chrome),
        f'<rect x="0" y="0" width="{width}" height="2.5" fill="url(#top)"/>',
        '<circle cx="22" cy="22" r="5" fill="#ff5f57"/>',
        '<circle cx="40" cy="22" r="5" fill="#febc2e"/>',
        '<circle cx="58" cy="22" r="5" fill="#28c840"/>',
        f'<text x="78" y="26" font-size="12.5" fill="{MUT}">{_esc(title)}</text>',
        f'<text x="{width-20}" y="26" font-size="10" fill="{DIM}" text-anchor="end" letter-spacing="1.4">LIVE RUN</text>',
    ]

    if spark:
        parts.append(f'<g transform="translate({width-262},{chrome+strip_h+kpi_h+6})">'
                     f'{_spark(spark, 118, 30, ACC, "url(#fill)")}</g>')
    if span:
        parts.append(f'<g transform="translate({width-132},{chrome+strip_h+kpi_h+6})">'
                     f'{_spark(span, 108, 30, DN, "none")}</g>')

    # ticker strip
    x = 16
    for label, value, colour in strip:
        parts.append(f'<text x="{x}" y="{chrome+13}" font-size="9.5" fill="{DIM}" letter-spacing="0.9">{_esc(label)}</text>')
        parts.append(f'<text x="{x}" y="{chrome+27}" font-size="11.5" fill="{colour}">{_esc(value)}</text>')
        x += 18 + max(len(label) * 6.0, len(value) * 7.2) + 16

    # kpi chips
    if kpis:
        y0 = chrome + strip_h + 10
        x = pad
        for label, value, colour in kpis:
            cw = max(96, len(label) * 7 + 34)
            parts.append(f'<rect x="{x}" y="{y0}" width="{cw}" height="28" rx="7" fill="#0c1726" stroke="{LINE}"/>')
            parts.append(f'<text x="{x+11}" y="{y0+19}" font-size="11" fill="{colour}">{_esc(value)}</text>')
            parts.append(f'<text x="{x+11+len(value)*6.6+8}" y="{y0+19}" font-size="9.5" fill="{DIM}">{_esc(label.upper())}</text>')
            x += cw + 9

    # header row
    top = chrome + strip_h + kpi_h + 18
    x = pad
    for idx, (label, w, align) in enumerate(columns):
        anchor = "end" if align == "right" else "start"
        tx = x + w - 10 if align == "right" else (x + (8 if idx else 0))
        parts.append(f'<text x="{tx}" y="{top}" font-size="9.5" fill="{DIM}" '
                     f'letter-spacing="1.3" text-anchor="{anchor}">{_esc(label.upper())}</text>')
        x += w
    parts.append(f'<line x1="{pad}" y1="{top+9}" x2="{width-pad-(200 if side else 0)}" y2="{top+9}" stroke="{LINE}"/>')

    # rows
    y = top + 32
    for i, row in enumerate(rows):
        if i % 2 == 1:
            parts.append(f'<rect x="{pad-7}" y="{y-20}" width="{table_w+14}" height="{row_h-4}" rx="6" fill="#0a1420"/>')
        x = pad
        for idx, ((text, colour), (_, w, align)) in enumerate(zip(row, columns)):
            anchor = "end" if align == "right" else "start"
            tx = x + w - 10 if align == "right" else (x + (10 if idx else 0))
            parts.append(f'<text x="{tx}" y="{y}" font-size="13" fill="{colour}" '
                         f'text-anchor="{anchor}">{_esc(text)}</text>')
            x += w
        y += row_h

    if side:
        parts.append(f'<g transform="translate({width-pad-176},{top+8})">{side}</g>')

    if footer:
        parts.append(f'<line x1="{pad}" y1="{y-8}" x2="{width-pad}" y2="{y-8}" stroke="{LINE}"/>')
        parts.append(f'<text x="{pad}" y="{y+14}" font-size="11" fill="{DIM}">{_esc(footer)}</text>')
    parts.append("</svg>")
    return "".join(parts)


def load(name: str) -> dict:
    p = ROOT / "site" / "data" / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def _sgn(v: float, pct: bool = True, digits: int = 2) -> str:
    return f"{v:+.{digits}%}" if pct else f"{v:+.{digits}f}"


def perf_panel() -> str:
    d = load("performance.json")
    if not d:
        return ""
    eq = [p["equity"] for p in d.get("equity", [])]
    dd = [p["drawdown"] for p in d.get("equity", [])]
    rows = [
        [("Total return", MUT), (f"{d['total_return']:.2%}", UP), ("compounded from daily returns", DIM)],
        [("CAGR", MUT), (f"{d['cagr']:.2%}", UP), ("annualised over the horizon", DIM)],
        [("Volatility", MUT), (f"{d['volatility']:.2%}", TEXT), ("stdev of daily returns x sqrt(252)", DIM)],
        [("Sharpe", MUT), (f"{d['sharpe']:.4f}", ACC), ("excess return per unit of risk", DIM)],
        [("Sortino", MUT), (f"{d['sortino']:.4f}", ACC), ("downside deviation only", DIM)],
        [("Max drawdown", MUT), (f"{d['max_drawdown']:.2%}", DN), ("worst peak to trough", DIM)],
        [("Calmar", MUT), (f"{d['calmar']:.4f}", ACC), ("CAGR over max drawdown", DIM)],
        [("Hit rate", MUT), (f"{d['hit_rate']:.2%}", TEXT), ("share of up days", DIM)],
        [("Best / worst day", MUT), (f"{d['best_day']:+.2%} / {d['worst_day']:+.2%}", TEXT), ("single session extremes", DIM)],
    ]
    return panel(
        title="frontier performance  AAPL MSFT KO JPM XOM  --weights 30/30/20/10/10",
        strip=[("HORIZON", f"{d['years']:.1f}y", MUT), ("DAYS", str(d["days"]), MUT),
               ("RET", f"{d['total_return']:+.2%}", UP), ("VOL", f"{d['volatility']:.2%}", TEXT),
               ("SHARPE", f"{d['sharpe']:.2f}", ACC), ("MAX DD", f"{d['max_drawdown']:.2%}", DN)],
        kpis=[("equity", f"{eq[-1]:.2f}x" if eq else "-", UP),
              ("sharpe", f"{d['sharpe']:.2f}", ACC),
              ("sortino", f"{d['sortino']:.2f}", ACC),
              ("calmar", f"{d['calmar']:.2f}", ACC),
              ("hit", f"{d['hit_rate']:.1%}", TEXT)],
        columns=[("metric", 230, "left"), ("value", 130, "right"), ("note", 250, "left")],
        rows=rows,
        spark=eq, span=dd,
        footer="11 metrics from one return series, so no two of them can contradict each other",
    )


def rebalance_panel() -> str:
    d = load("rebalance.json")
    if not d:
        return ""
    rows = []
    for r in d["orders"]:
        colour = UP if r["action"] == "buy" else DN if r["action"] == "sell" else MUT
        mark = "+" if r["action"] == "buy" else "-" if r["action"] == "sell" else "."
        rows.append([
            (r["ticker"], ACC),
            (f'{r["current_weight"]:.1%}', MUT),
            (f'{r["target_weight"]:.1%}', TEXT),
            (f"{mark} {r['action'].upper()}", colour),
            (f'{r["shares"]:+.3f}', TEXT),
            (f'${r["value"]:,.2f}', colour),
        ])
    buys = sum(1 for r in d["orders"] if r["action"] == "buy")
    sells = sum(1 for r in d["orders"] if r["action"] == "sell")
    return panel(
        title=f'frontier rebalance  --value ${d["value"]:,.0f}  --target 25/25/20/20/10',
        strip=[("TURNOVER", f'{d["turnover"]:.1%}', DN), ("BUYS", str(buys), UP),
               ("SELLS", str(sells), DN), ("ORDERS", str(len(d["orders"])), MUT),
               ("NOTIONAL", f'${d["value"]/1000:.0f}k', TEXT)],
        kpis=[("turnover", f'{d["turnover"]:.1%}', DN), ("buys", str(buys), UP),
              ("sells", str(sells), DN), ("net", f'{sum(r["value"] for r in d["orders"]):,.0f}', TEXT)],
        columns=[("ticker", 110, "left"), ("now", 96, "right"), ("target", 104, "right"),
                 ("action", 118, "left"), ("shares", 138, "right"), ("value", 158, "right")],
        rows=rows,
        footer="a trade list in shares and dollars, with turnover shown before you place it",
    )


def frontier_panel() -> str:
    d = load("frontier.json")
    if not d:
        return ""
    curve = d.get("curve", [])
    best = d.get("best", {})
    rows = []
    for p in curve:
        is_best = abs(p["sharpe"] - best.get("sharpe", -9)) < 1e-9
        rows.append([
            (f'{p["volatility"]:.2%}', TEXT),
            (f'{p["return"]:.2%}', UP),
            (f'{p["sharpe"]:.2f}', ACC if is_best else MUT),
            ("◀ tangency" if is_best else "", ACC2),
        ])
    return panel(
        title="frontier frontier  AAPL MSFT NVDA GOOGL AMZN META JPM XOM KO PG  --points 12",
        strip=[("POINTS", str(len(curve)), MUT), ("BEST SHARPE", f'{best.get("sharpe",0):.2f}', ACC),
               ("AT RETURN", f'{best.get("return",0):.2%}', UP), ("AT VOL", f'{best.get("volatility",0):.2%}', TEXT)],
        kpis=[("tangency", f'{best.get("sharpe",0):.2f}', ACC), ("return", f'{best.get("return",0):.1%}', UP),
              ("vol", f'{best.get("volatility",0):.1%}', TEXT), ("points", str(len(curve)), MUT)],
        columns=[("volatility", 150, "right"), ("return", 150, "right"), ("sharpe", 130, "right"), ("", 130, "left")],
        rows=rows,
        spark=[p["return"] for p in curve],
        footer="dominated points are dropped before printing, so this is the frontier and not raw solver output",
    )


def weights_panel() -> str:
    d = load("picks.json")
    if not d:
        return ""
    w = {k: v for k, v in d.get("weights", {}).items() if v > 0.0005}
    rows = [[(t, ACC), (f"{v:.2%}", TEXT), ("█" * max(1, int(round(v * 34))), ACC2)]
            for t, v in sorted(w.items(), key=lambda kv: -kv[1])]
    return panel(
        title="frontier max-sharpe  (10 US tickers, Ledoit-Wolf covariance)",
        strip=[("SOLVED", d.get("as_of", ""), MUT), ("RETURN", f'{d.get("return",0):.2%}', UP),
               ("VOL", f'{d.get("volatility",0):.2%}', TEXT), ("SHARPE", f'{d.get("sharpe",0):.2f}', ACC),
               ("HOLDINGS", str(len(w)), MUT)],
        kpis=[("return", f'{d.get("return",0):.1%}', UP), ("vol", f'{d.get("volatility",0):.1%}', TEXT),
              ("sharpe", f'{d.get("sharpe",0):.2f}', ACC), ("names", str(len(w)), MUT)],
        columns=[("ticker", 120, "left"), ("weight", 120, "right"), ("allocation", 240, "left")],
        rows=rows,
        side=_donut(w),
        footer="weights come from a live solve, not a screenshot of a spreadsheet",
    )


def screen_panel() -> str:
    d = load("screen.json")
    if not d:
        return ""
    rows_all = d.get("rows", [])[:14]
    rows = []
    for i, r in enumerate(rows_all, 1):
        score = r["score"]
        colour = UP if score >= 0.8 else ACC if score >= 0.65 else TEXT
        rows.append([
            (str(i), DIM),
            (r["ticker"], ACC),
            (f'{r["ret_12m"]:+.1%}', UP if r["ret_12m"] >= 0 else DN),
            (f'{r["vol"]:.1%}', TEXT),
            (f'{r["max_dd"]:.1%}', DN),
            (f'{r["sharpe"]:.2f}', ACC if r["sharpe"] >= 0.9 else MUT),
            ("█" * max(1, int(round(score * 22))), ACC2),
            (f"{score:.3f}", colour),
        ])
    w = d.get("weights", {})
    return panel(
        title=f'frontier screen  ({d.get("universe", 0)} US tickers, five factors)',
        strip=[("UNIVERSE", str(d.get("universe", 0)), MUT), ("FACTORS", str(len(w)), MUT),
               ("TOP", rows_all[0]["ticker"] if rows_all else "-", ACC),
               ("SCORE", f'{rows_all[0]["score"]:.3f}' if rows_all else "-", UP),
               ("RANKED BY", "percentile", DIM)],
        kpis=[(k.split("_")[0], f"{v:.0%}", ACC2) for k, v in list(w.items())[:5]],
        columns=[("#", 46, "right"), ("ticker", 96, "left"), ("12m", 100, "right"),
                 ("vol", 90, "right"), ("maxdd", 100, "right"), ("sharpe", 100, "right"),
                 ("score", 210, "left"), ("", 80, "right")],
        rows=rows,
        footer="each factor is a cross-sectional percentile, so one noisy factor cannot dominate the score",
    )


def correlation_panel() -> str:
    d = load("correlation.json")
    labels, matrix = d.get("labels", []), d.get("matrix", [])
    if not labels:
        return ""
    n = len(labels)
    size = 460
    pad, cell = 42, (size - 42) / n
    flat = [v for row in matrix for v in row]
    lo, hi = min(flat), max(flat)
    span = (hi - lo) or 1
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{size+30}" height="{size+50}" '
         f'viewBox="0 0 {size+30} {size+50}" font-family="{MONO}">',
         f'<rect width="{size+30}" height="{size+50}" rx="12" fill="{BG}"/>',
         f'<text x="16" y="24" font-size="12" fill="{MUT}">frontier correlation  ({n} tickers)</text>',
         f'<text x="{size+14}" y="24" font-size="10" fill="{DIM}" text-anchor="end">daily returns</text>']
    for i, lab in enumerate(labels):
        s.append(f'<text x="{pad-7}" y="{pad+22 + cell*i + cell*0.62:.1f}" font-size="8.4" fill="{MUT}" text-anchor="end">{lab}</text>')
        s.append(f'<text x="{pad + cell*i + cell/2:.1f}" y="{pad+16}" font-size="8.4" fill="{MUT}" text-anchor="middle">{lab}</text>')
    for i in range(n):
        for j in range(n):
            v = matrix[i][j]
            rel = (v - lo) / span
            fill = (f"rgba(167,139,250,{0.12 + rel*0.86:.2f})" if v >= 0
                    else f"rgba(34,211,238,{0.12 + rel*0.70:.2f})")
            x, y = pad + cell*j, pad+22 + cell*i
            s.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{cell-1.6:.1f}" height="{cell-1.6:.1f}" rx="2.5" fill="{fill}"/>')
            if i != j:
                tc = "#0a0f18" if rel > 0.55 else "#9db4d0"
                s.append(f'<text x="{x+cell/2:.1f}" y="{y+cell*0.64:.1f}" font-size="7.2" fill="{tc}" text-anchor="middle">{v:.2f}</text>')
    ly = size + 26
    s.append(f'<text x="{pad}" y="{ly+8}" font-size="8.4" fill="{DIM}">{lo:.2f}</text>')
    for k in range(24):
        rel = k / 23
        s.append(f'<rect x="{pad+26 + k*8}" y="{ly}" width="8" height="8" fill="rgba(167,139,250,{0.12+rel*0.86:.2f})"/>')
    s.append(f'<text x="{pad+26 + 24*8 + 8}" y="{ly+8}" font-size="8.4" fill="{DIM}">{hi:.2f}</text>')
    s.append("</svg>")
    return "".join(s)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in (("panel-performance.svg", perf_panel),
                     ("panel-rebalance.svg", rebalance_panel),
                     ("panel-frontier.svg", frontier_panel),
                     ("panel-weights.svg", weights_panel),
                     ("panel-screen.svg", screen_panel),
                     ("panel-correlation.svg", correlation_panel)):
        svg = fn()
        if not svg:
            print(f"skip {name}: missing data")
            continue
        (OUT / name).write_text(svg, encoding="utf-8")
        print(f"wrote docs/assets/{name} ({len(svg)} bytes)")


if __name__ == "__main__":
    main()
