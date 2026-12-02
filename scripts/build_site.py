"""Build the landing page from the JSON the CLI writes.

Usage::

    python scripts/build_site.py

Reads ``site/data/picks.json``, ``frontier.json`` and ``performance.json`` and
renders ``site/index.html``. Every number on the page comes from a real run of
the tool on live prices — including the ticker tape and the charts.

Design direction: a trading terminal, not a marketing page. Monospace numerals,
a scrolling tape, a terminal that types a real command, inline SVG charts with
computed polylines, green and red deltas, and no decorative glass.
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
DATA = SITE / "data"
BASE = "https://bharinosha.github.io/portfolio-analysis/"
REPO = "https://github.com/bharinosha/portfolio-analysis"

# Contact links for the header. Change these two lines to move the funnel.
TELEGRAM = "https://t.me/yyexe"
DISCORD = "yyexee"          # Discord handle, copied to the clipboard on click

TEXT = "#e7eef8"
ACC = "#22d3ee"
ACC2 = "#a78bfa"
UP = "#3ee08b"
DN = "#ff6b81"


def load(name: str) -> dict:
    p = DATA / name
    if not p.exists():
        raise SystemExit(f"missing {p}")
    return json.loads(p.read_text(encoding="utf-8"))


def polyline(values: list[float], w: float, h: float, pad: float = 2.0) -> str:
    if len(values) < 2:
        return ""
    lo, hi = min(values), max(values)
    span = (hi - lo) or 1
    return " ".join(
        f"{i / (len(values) - 1) * w:.1f},{h - (v - lo) / span * (h - pad * 2) - pad:.1f}"
        for i, v in enumerate(values)
    )


def donut(weights: dict[str, float], size: int = 190) -> str:
    total = sum(weights.values()) or 1
    r, cx, cy = size * 0.35, size / 2, size / 2
    circ = 2 * 3.14159265 * r
    colours = [ACC, ACC2, UP, "#f7c948", DN, "#5b8def", "#c084fc", "#2dd4bf"]
    out = [f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#101d2c" stroke-width="20"/>']
    offset = 0.0
    for i, (_, wv) in enumerate(sorted(weights.items(), key=lambda kv: -kv[1])):
        seg = wv / total * circ
        out.append(
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{colours[i % len(colours)]}" '
            f'stroke-width="20" stroke-dasharray="{seg:.2f} {circ - seg:.2f}" '
            f'stroke-dashoffset="{-offset:.2f}" transform="rotate(-90 {cx} {cy})"/>'
        )
        offset += seg
    return "".join(out)


def heatmap(labels: list[str], matrix: list[list[float]], size: int = 440) -> str:
    """Correlation heatmap with a relative colour scale and a legend.

    Absolute scaling hides the signal: real equity correlations live between 0.1
    and 0.7, so a 0..1 ramp renders them all the same shade. The scale here runs
    from the observed minimum to the observed maximum.
    """
    n = len(labels)
    if n == 0:
        return ""
    flat = [v for row in matrix for v in row]
    lo, hi = min(flat), max(flat)
    span = (hi - lo) or 1
    pad, cell = 40, (size - 40) / n
    out = [f'<svg viewBox="0 0 {size} {size + 34}" style="width:100%;height:auto;display:block">']
    for i, lab in enumerate(labels):
        out.append(f'<text x="{pad-7}" y="{pad + cell * i + cell * 0.66:.1f}" font-size="8.6" '
                   f'fill="#7d93b0" text-anchor="end" font-family="ui-monospace">{lab}</text>')
        out.append(f'<text x="{pad + cell * i + cell / 2:.1f}" y="{pad-9}" font-size="8.6" '
                   f'fill="#7d93b0" text-anchor="middle" font-family="ui-monospace">{lab}</text>')
    for i in range(n):
        for j in range(n):
            v = matrix[i][j]
            rel = (v - lo) / span          # 0 -> darkest, 1 -> brightest
            if v >= 0:
                fill = f"rgba(167,139,250,{0.12 + rel * 0.86:.2f})"
            else:
                fill = f"rgba(34,211,238,{0.12 + rel * 0.70:.2f})"
            x, y = pad + cell * j, pad + cell * i
            out.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{cell-1.6:.1f}" height="{cell-1.6:.1f}" '
                       f'rx="2.5" fill="{fill}"><title>{labels[i]} / {labels[j]} = {v:+.2f}</title></rect>')
            if i != j:
                out.append(f'<text x="{x + cell/2:.1f}" y="{y + cell*0.65:.1f}" font-size="7.4" '
                           f'fill="{"#0a0f18" if rel > 0.55 else "#9db4d0"}" text-anchor="middle" '
                           f'font-family="ui-monospace">{v:.2f}</text>')
    # legend
    ly = size + 12
    out.append(f'<text x="{pad}" y="{ly+8}" font-size="8.5" fill="#4b6484" font-family="ui-monospace">'
               f'{lo:.2f}</text>')
    steps = 26
    for s in range(steps):
        rel = s / (steps - 1)
        out.append(f'<rect x="{pad+34 + s*9}" y="{ly}" width="9" height="9" '
                   f'fill="rgba(167,139,250,{0.12 + rel*0.86:.2f})"/>')
    out.append(f'<text x="{pad+34 + steps*9 + 8}" y="{ly+8}" font-size="8.5" fill="#4b6484" '
               f'font-family="ui-monospace">{hi:.2f}</text>')
    out.append(f'<text x="{size-pad}" y="{ly+8}" font-size="8.5" fill="#4b6484" text-anchor="end" '
               f'font-family="ui-monospace">correlation of daily returns</text>')
    out.append("</svg>")
    return "".join(out)


def score_bar(v: float) -> str:
    pct = max(2, min(100, v * 100))
    hue = 190 - v * 90
    return (f'<span class="sbar"><span style="width:{pct:.0f}%;'
            f'background:linear-gradient(90deg,hsl({hue:.0f} 88% 58%),{ACC2})"></span></span>')

def render(picks: dict, frontier: dict, perf: dict) -> str:
    weights = {k: v for k, v in picks.get("weights", {}).items() if v > 0.0005}
    ret = picks.get("return", 0.0)
    vol = picks.get("volatility", 0.0)
    sharpe = picks.get("sharpe", 0.0)
    tickers = picks.get("tickers", [])
    curve = frontier.get("curve", [])
    best = frontier.get("best", {})
    screen = load("screen.json")
    corr = load("correlation.json")
    equity = [p["equity"] for p in perf.get("equity", [])]
    drawdown = [p["drawdown"] for p in perf.get("equity", [])]

    # ticker tape: every holding with its weight, repeated for a seamless scroll
    tape_items = "".join(
        f'<span class="tick"><b>{t}</b><span class="w">{w:.1%}</span></span>'
        for t, w in sorted(weights.items(), key=lambda kv: -kv[1])
    )
    tape = f'<div class="tape"><div class="tape-in">{tape_items}{tape_items}{tape_items}</div></div>'

    rows = "".join(
        f'<tr><td class="sym">{t}</td>'
        f'<td class="barcell"><span class="wbar" style="width:{max(4, w * 100):.0f}%"></span></td>'
        f'<td class="num">{w:.2%}</td></tr>'
        for t, w in sorted(weights.items(), key=lambda kv: -kv[1])
    )

    cards = "".join(
        f'<div class="card"><div class="k">{k}</div><div class="v" data-count="{v}">{v}</div><div class="s">{s}</div></div>'
        for k, v, s in (
            ("Expected return", f"{ret:.1%}", "annualised, historical mean"),
            ("Volatility", f"{vol:.1%}", "annualised, Ledoit-Wolf"),
            ("Sharpe", f"{sharpe:.2f}", "risk-free 2%"),
            ("Universe", f"{len(tickers)}", "US tickers screened"),
        )
    )

    eq_pts = polyline(equity, 560, 150)
    dd_pts = polyline(drawdown, 560, 150)

    with (DATA / "performance.json").open(encoding="utf-8") as fh:
        perf_raw = json.load(fh)
    stats = [
        ("CAGR", f'{perf_raw.get("cagr", 0):.1%}', UP),
        ("Sharpe", f'{perf_raw.get("sharpe", 0):.2f}', ACC),
        ("Sortino", f'{perf_raw.get("sortino", 0):.2f}', ACC),
        ("Max drawdown", f'{perf_raw.get("max_drawdown", 0):.1%}', DN),
        ("Calmar", f'{perf_raw.get("calmar", 0):.2f}', ACC),
        ("Hit rate", f'{perf_raw.get("hit_rate", 0):.1%}', TEXT),
    ]
    stats_html = "".join(
        f'<div class="stat"><div class="sv" style="color:{c}" data-count="{v}">{v}</div><div class="sk">{k}</div></div>'
        for k, v, c in stats
    )

    frontier_rows = "".join(
        f'<tr><td class="num">{p["volatility"]:.2%}</td>'
        f'<td class="num up">{p["return"]:.2%}</td>'
        f'<td class="num {"acc" if abs(p["sharpe"] - best.get("sharpe", -9)) < 1e-9 else ""}">{p["sharpe"]:.2f}</td>'
        f'<td class="tang">{"tangency" if abs(p["sharpe"] - best.get("sharpe", -9)) < 1e-9 else ""}</td></tr>'
        for p in curve
    )

    screen_rows = "".join(
        f'<tr><td class="rk">{i}</td><td class="sym">{r["ticker"]}</td>'
        f'<td class="num up">{r["ret_12m"]:+.1%}</td>'
        f'<td class="num">{r["vol"]:.1%}</td>'
        f'<td class="num dn">{r["max_dd"]:.1%}</td>'
        f'<td class="num {"acc" if r["sharpe"] > 0.9 else ""}">{r["sharpe"]:.2f}</td>'
        f'<td class="scb">{score_bar(r["score"])}</td>'
        f'<td class="num score">{r["score"]:.3f}</td></tr>'
        for i, r in enumerate(screen.get("rows", [])[:15], 1)
    )
    corr_svg = heatmap(corr.get("labels", []), corr.get("matrix", []))
    screen_universe = screen.get("universe", 0)
    weights_note = " · ".join(f"{k} {v:.0%}" for k, v in screen.get("weights", {}).items())

    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Portfolio Analysis - performance, efficient frontier and rebalancing for US stocks</title>
<meta name="description" content="Free portfolio analysis for US stocks: CAGR, Sharpe, Sortino, max drawdown and Calmar on your holdings, an efficient frontier solved over your universe, and rebalancing orders in shares and dollars. No account, no API key.">
<link rel="canonical" href="{BASE}">
<link rel="icon" href="logo.svg" type="image/svg+xml">
<meta property="og:title" content="Portfolio Analysis for US stocks">
<meta property="og:description" content="Performance metrics, efficient frontier and rebalancing orders. Runs on Yahoo Finance data, no API key.">
<meta property="og:image" content="{BASE}banner.svg">
<style>
:root{{--bg:#04070c;--pnl:rgba(11,20,34,.82);--ln:#16273c;--tx:#e7eef8;--mut:#7d93b0;--dim:#4b6484;--ac:{ACC};--ac2:{ACC2};--up:{UP};--dn:{DN}}}
*{{box-sizing:border-box}}
html,body{{margin:0;background:var(--bg);color:var(--tx);
font:15.5px/1.65 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;-webkit-font-smoothing:antialiased}}
body::before{{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;
background:
radial-gradient(1100px 520px at 12% -12%,rgba(34,211,238,.14),transparent 60%),
radial-gradient(900px 480px at 92% 0%,rgba(167,139,250,.11),transparent 62%),
linear-gradient(transparent 0 100%)}}
body::after{{content:"";position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.5;
background-image:linear-gradient(rgba(22,39,60,.55) 1px,transparent 1px),
linear-gradient(90deg,rgba(22,39,60,.55) 1px,transparent 1px);
background-size:34px 34px;
mask-image:radial-gradient(1200px 720px at 50% 0%,#000 20%,transparent 78%)}}
a{{color:var(--ac);text-decoration:none}}
.wrap{{position:relative;z-index:1;max-width:1080px;margin:0 auto;padding:0 22px}}
header{{position:sticky;top:0;z-index:9;background:rgba(4,7,12,.9);backdrop-filter:blur(14px);
border-bottom:1px solid var(--ln)}}
.bar{{display:flex;align-items:center;justify-content:space-between;height:62px;gap:14px;flex-wrap:nowrap}}
.brand{{display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:-.02em;font-size:15.5px;
white-space:nowrap;flex:0 0 auto;color:var(--tx)}}
.brand img{{width:30px;height:30px}}
nav{{display:flex;align-items:center;gap:3px;flex:0 1 auto;overflow:hidden}}
nav a.navlink{{color:var(--mut);font-size:13px;padding:6px 10px;border-radius:7px;white-space:nowrap}}
nav a.navlink:hover{{color:var(--tx);background:rgba(34,211,238,.09)}}
.icons{{display:flex;gap:7px;margin-left:8px}}
.icons a{{width:34px;height:34px;border-radius:9px;border:1px solid var(--ln);display:grid;place-items:center;
background:rgba(11,20,34,.75);transition:.16s}}
.icons a:hover{{border-color:var(--ac);transform:translateY(-1px)}}
.icons svg{{width:16px;height:16px;fill:#8ba0bd}}
.icons a:hover svg{{fill:var(--tx)}}
.icons a.cta{{border-color:rgba(34,211,238,.42);background:linear-gradient(180deg,rgba(34,211,238,.14),rgba(11,20,34,.8))}}
.icons a.cta:hover{{border-color:var(--ac);box-shadow:0 0 0 1px rgba(34,211,238,.28),0 8px 24px -10px rgba(34,211,238,.55)}}
.icons a.cta svg{{fill:#bdeaff}}
.icons a.cta:hover svg{{fill:#fff}}
@media(max-width:900px){{nav a.navlink{{display:none}}}}
/* ticker tape */
.tape{{overflow:hidden;border-bottom:1px solid var(--ln);background:#060c15;position:relative;z-index:1}}
.tape-in{{display:flex;gap:0;width:max-content;animation:slide 42s linear infinite}}
.tape:hover .tape-in{{animation-play-state:paused}}
@keyframes slide{{from{{transform:translateX(0)}}to{{transform:translateX(-33.333%)}}}}
.tick{{display:flex;align-items:center;gap:7px;padding:8px 16px;border-right:1px solid #0e1b2a;font-size:12px}}
.tick b{{color:var(--tx);font-weight:600}}
.tick .w{{color:var(--up)}}
main{{padding:52px 0 60px;position:relative;z-index:1}}
h1{{font-size:38px;line-height:1.16;letter-spacing:-.025em;margin:0 0 14px;font-weight:800}}
h1 em{{font-style:normal;background:linear-gradient(100deg,var(--ac),var(--ac2));
-webkit-background-clip:text;background-clip:text;color:transparent}}
.lede{{font-size:17px;color:var(--mut);margin:0 0 24px;max-width:66ch}}
.btn{{display:inline-block;background:linear-gradient(135deg,var(--ac),var(--ac2));color:#04101d;
font-weight:700;padding:11px 20px;border-radius:9px;margin:4px 9px 4px 0;font-size:14px}}
.btn2{{display:inline-block;border:1px solid var(--ln);color:var(--tx);padding:11px 20px;border-radius:9px;font-size:14px}}
.btn2:hover{{border-color:var(--ac)}}
/* terminal */
.term{{background:rgba(6,12,21,.94);border:1px solid var(--ln);border-radius:12px;overflow:hidden;margin:22px 0 0}}
.term-top{{display:flex;align-items:center;gap:7px;padding:9px 13px;background:rgba(11,20,34,.95);
border-bottom:1px solid var(--ln)}}
.dot{{width:9px;height:9px;border-radius:50%}}
.term-top .name{{margin-left:8px;font-size:11.5px;color:var(--dim);letter-spacing:.06em}}
.term-body{{padding:15px 17px;font-size:13.2px;line-height:2;min-height:104px}}
.prompt{{color:var(--up)}}
.typed{{color:var(--tx);white-space:pre-wrap}}
.caret{{display:inline-block;width:7px;height:15px;background:var(--ac);vertical-align:-2px;
animation:blink 1.05s steps(1) infinite}}
@keyframes blink{{50%{{opacity:0}}}}
.out{{color:var(--mut)}}
.out b{{color:var(--up);font-weight:600}}
h2{{font-size:20px;margin:46px 0 6px;letter-spacing:-.01em}}
.sub{{color:var(--dim);font-size:13px;margin:0 0 16px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(178px,1fr));gap:12px;margin:20px 0}}
.card{{background:var(--pnl);border:1px solid var(--ln);border-radius:12px;padding:15px 16px}}
.card .k{{color:var(--dim);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase}}
.card .v{{font-size:26px;font-weight:750;margin:5px 0 2px;font-variant-numeric:tabular-nums}}
.card .s{{color:var(--mut);font-size:11.5px}}
.panel{{background:var(--pnl);border:1px solid var(--ln);border-radius:14px;padding:18px 20px}}
.panel-h{{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:12px}}
.panel-h .t{{color:var(--dim);font-size:10.5px;letter-spacing:.16em;text-transform:uppercase}}
.panel-h .m{{font-size:11.5px;color:var(--mut)}}
.two{{display:grid;grid-template-columns:1.02fr .98fr;gap:14px;align-items:start}}
@media(max-width:860px){{.two{{grid-template-columns:1fr}}}}
table{{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}}
th,td{{text-align:left;padding:9px 8px;border-bottom:1px solid rgba(22,39,60,.8);font-size:14px}}
th{{color:var(--dim);font-size:10px;letter-spacing:.14em;text-transform:uppercase;font-weight:600}}
tr:last-child td{{border-bottom:none}}
td.num,th.num{{text-align:right}}
td.sym{{color:var(--ac);font-weight:650;width:82px}}
td.up,.up{{color:var(--up)}} td.dn,.dn{{color:var(--dn)}} td.acc,.acc{{color:var(--ac)}}
td.tang{{color:var(--ac2);font-size:11.5px}}
.barcell{{width:130px}}
.wbar{{display:block;height:6px;border-radius:4px;background:linear-gradient(90deg,var(--ac),var(--ac2))}}
.stats{{display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:10px}}
.stat{{background:rgba(8,16,28,.85);border:1px solid var(--ln);border-radius:10px;padding:11px 13px}}
.stat .sv{{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums}}
.stat .sk{{color:var(--dim);font-size:10px;letter-spacing:.12em;text-transform:uppercase;margin-top:2px}}
.cmp{{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}}
.cmp .col{{background:var(--pnl);border:1px solid var(--ln);border-radius:12px;padding:16px 18px}}
.cmp .col.us{{border-color:rgba(34,211,238,.45);background:linear-gradient(180deg,rgba(34,211,238,.07),rgba(11,20,34,.85))}}
.cmp h4{{margin:0 0 10px;font-size:13px;letter-spacing:.02em}}
.cmp li{{color:var(--mut);font-size:12.8px;margin:5px 0;list-style:none;padding-left:16px;position:relative}}
.cmp li::before{{content:"–";position:absolute;left:0;color:var(--dim)}}
.cmp .us li::before{{content:"✓";color:var(--up)}}
pre{{background:rgba(6,12,21,.95);border:1px solid var(--ln);border-radius:11px;padding:15px 17px;
overflow:auto;font-size:13px;margin:12px 0}}

/* ---------- motion ---------- */
@media (prefers-reduced-motion: reduce){{
  *{{animation:none!important;transition:none!important}}
  .reveal{{opacity:1!important;transform:none!important}}
}}
.reveal{{opacity:0;transform:translateY(18px);transition:opacity .7s cubic-bezier(.22,.8,.3,1),transform .7s cubic-bezier(.22,.8,.3,1)}}
.reveal.in{{opacity:1;transform:none}}
.reveal.d1{{transition-delay:.08s}} .reveal.d2{{transition-delay:.16s}}
.reveal.d3{{transition-delay:.24s}} .reveal.d4{{transition-delay:.32s}}
@keyframes floatY{{0%,100%{{transform:translateY(0)}}50%{{transform:translateY(-7px)}}}}
@keyframes glowpulse{{0%,100%{{opacity:.42}}50%{{opacity:.85}}}}
@keyframes sweep{{0%{{transform:translateX(-120%)}}100%{{transform:translateX(320%)}}}}
@keyframes hue{{0%{{filter:hue-rotate(0)}}100%{{filter:hue-rotate(24deg)}}}}
.orb{{position:fixed;border-radius:50%;filter:blur(70px);pointer-events:none;z-index:0;
animation:glowpulse 9s ease-in-out infinite}}
.orb.a{{width:420px;height:420px;left:-90px;top:-120px;background:rgba(34,211,238,.20)}}
.orb.b{{width:380px;height:380px;right:-80px;top:180px;background:rgba(167,139,250,.16);animation-delay:2.4s}}
.orb.c{{width:320px;height:320px;left:42%;bottom:-140px;background:rgba(62,224,139,.10);animation-delay:4.1s}}
.hero-logo{{animation:floatY 6.5s ease-in-out infinite}}
h1 em{{background:linear-gradient(100deg,var(--ac),var(--ac2),var(--ac));
background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;
animation:hue 8s linear infinite,gradeshift 7s ease-in-out infinite}}
@keyframes gradeshift{{0%{{background-position:0% 50%}}50%{{background-position:100% 50%}}100%{{background-position:0% 50%}}}}
.card,.panel,.stat,.cmp .col{{position:relative;overflow:hidden}}
.card::after,.panel::after{{content:"";position:absolute;top:0;left:0;width:38%;height:1.5px;
background:linear-gradient(90deg,transparent,var(--ac),transparent);animation:sweep 6.5s linear infinite;opacity:.7}}
.panel:nth-child(2)::after{{animation-delay:2.2s}}
svg polyline.draw{{stroke-dasharray:var(--len,2000);stroke-dashoffset:var(--len,2000);
transition:stroke-dashoffset 1.6s cubic-bezier(.25,.8,.25,1)}}
svg polyline.draw.in{{stroke-dashoffset:0}}
td.cellfill{{transition:background .5s ease}}
footer{{border-top:1px solid var(--ln);margin-top:44px;padding:24px 0 40px;color:var(--dim);font-size:12.5px}}
.rk{{color:var(--dim);width:26px;text-align:right}}
td.score{{color:var(--tx);font-weight:700}}
.sbar{{display:inline-block;width:110px;height:7px;border-radius:5px;background:#0f1b2a;overflow:hidden}}
.sbar span{{display:block;height:100%;border-radius:5px}}
.scb{{width:120px}}
ul.notes{{margin:0;padding:0}}
ul.notes li{{list-style:none;color:var(--mut);font-size:12.6px;line-height:1.62;margin:0 0 12px;padding-left:15px;position:relative}}
ul.notes li::before{{content:"▸";position:absolute;left:0;color:var(--ac)}}
ul.notes b{{color:var(--tx);font-weight:600}}
.follow{{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin:34px 0 0;
background:var(--pnl);border:1px solid var(--ln);border-radius:12px;padding:15px 18px}}
.follow .ft{{color:var(--mut);font-size:13px;margin-right:6px}}
.fbtn{{border:1px solid var(--ln);border-radius:8px;padding:6px 13px;font-size:12.5px;color:var(--tx);transition:.16s}}
.fbtn:hover{{border-color:var(--ac);color:var(--ac);transform:translateY(-1px)}}
.pill{{display:inline-block;border:1px solid var(--ln);border-radius:999px;padding:3px 10px;font-size:12px;
color:var(--mut);margin:0 5px 7px 0}}
</style></head><body>

<header><div class="wrap bar">
  <a class="brand" href="{BASE}"><img src="logo.svg" alt="">Portfolio Analysis</a>
  <nav>
    <a class="navlink" href="#picks">Portfolio</a>
    <a class="navlink" href="#performance">Performance</a>
    <a class="navlink" href="#frontier">Frontier</a>
    <a class="navlink" href="#screen">Screen</a>
    <a class="navlink" href="#correlation">Correlation</a>
    <a class="navlink" href="#install">Install</a>
    <a class="navlink" href="methodology.html">Methodology</a>
    <div class="icons">
      <a class="cta" href="{TELEGRAM}" title="Telegram" aria-label="Telegram" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24"><path d="M11.94 2.4c-5.28 0-9.56 4.28-9.56 9.56s4.28 9.56 9.56 9.56 9.56-4.28 9.56-9.56S17.22 2.4 11.94 2.4Zm4.44 6.53-1.49 7.03c-.11.5-.4.62-.81.39l-2.25-1.66-1.09 1.05c-.12.12-.22.22-.45.22l.16-2.3 4.19-3.79c.18-.16-.04-.25-.28-.09l-5.18 3.26-2.23-.7c-.48-.15-.49-.48.1-.71l8.72-3.36c.4-.15.75.09.61.66Z"/></svg>
      </a>
      <a class="cta" href="#" id="discordBtn" title="Discord: {DISCORD} (click to copy)" aria-label="Discord">
        <svg viewBox="0 0 24 24"><path d="M19.62 5.06A16.4 16.4 0 0 0 15.6 3.8a.06.06 0 0 0-.06.03c-.17.3-.36.7-.5 1.01a15.3 15.3 0 0 0-4.58 0c-.14-.32-.33-.71-.5-1.01a.06.06 0 0 0-.07-.03A16.4 16.4 0 0 0 5.9 5.06a.06.06 0 0 0-.03.03C3.2 9.05 2.5 12.94 2.85 16.78a.07.07 0 0 0 .03.04 16.5 16.5 0 0 0 4.96 2.5.07.07 0 0 0 .07-.02c.38-.52.72-1.07 1.01-1.65a.06.06 0 0 0-.03-.09 10.9 10.9 0 0 1-1.55-.74.06.06 0 0 1 0-.1c.1-.08.21-.16.31-.24a.06.06 0 0 1 .07 0 11.8 11.8 0 0 0 10.02 0 .06.06 0 0 1 .07 0c.1.09.2.17.31.24a.06.06 0 0 1 0 .1c-.5.29-1.01.53-1.56.74a.06.06 0 0 0-.03.09c.3.57.63 1.12 1.01 1.64a.07.07 0 0 0 .07.03 16.4 16.4 0 0 0 4.97-2.5.07.07 0 0 0 .03-.04c.42-4.44-.7-8.29-2.98-11.69a.05.05 0 0 0-.02-.03ZM9.3 14.3c-.96 0-1.76-.88-1.76-1.96s.78-1.97 1.76-1.97c.99 0 1.78.89 1.76 1.97 0 1.08-.78 1.96-1.76 1.96Zm6.5 0c-.96 0-1.76-.88-1.76-1.96s.78-1.97 1.76-1.97c.99 0 1.78.89 1.76 1.97 0 1.08-.77 1.96-1.76 1.96Z"/></svg>
      </a>
      <a href="{REPO}" title="GitHub" aria-label="GitHub">
        <svg viewBox="0 0 16 16"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>
      </a>
      <a href="#install" title="Install" aria-label="Install">
        <svg viewBox="0 0 16 16"><path d="M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14ZM7.25 7.689V2a.75.75 0 0 1 1.5 0v5.689l1.97-1.969a.749.749 0 1 1 1.06 1.06l-3.25 3.25a.749.749 0 0 1-1.06 0L4.22 6.78a.749.749 0 1 1 1.06-1.06l1.97 1.969Z"/></svg>
      </a>
      <a href="{REPO}#readme" title="Docs" aria-label="Docs">
        <svg viewBox="0 0 16 16"><path d="M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm7.251 10.324.004-5.073-.002-2.253A2.25 2.25 0 0 0 5.003 2.5H1.5v9h3.757a3.75 3.75 0 0 1 1.994.574ZM8.755 4.75l-.004 7.322a3.752 3.752 0 0 1 1.992-.572H14.5v-9h-3.495a2.25 2.25 0 0 0-2.25 2.25Z"/></svg>
      </a>
    </div>
  </nav>
</div></header>

{tape}

<div class="orb a"></div><div class="orb b"></div><div class="orb c"></div>
<main><div class="wrap">
<h1>Portfolio analysis that <em>screens, ranks and rebalances</em> US stocks</h1>
<p class="lede">Eleven performance metrics on holdings you already own, an efficient
frontier solved over your own universe, and rebalance orders in shares and dollars.
Yahoo Finance prices — no account, no API key, no vendor.</p>
<a class="btn" href="{REPO}">Get the source</a>
<a class="btn2" href="#picks">See today's portfolio</a>

<div class="term reveal">
  <div class="term-top">
    <span class="dot" style="background:#ff5f57"></span>
    <span class="dot" style="background:#febc2e"></span>
    <span class="dot" style="background:#28c840"></span>
    <span class="name">portfolio-analysis — zsh</span>
  </div>
  <div class="term-body">
    <div><span class="prompt">❯</span> <span class="typed" id="t1">frontier max-sharpe AAPL MSFT NVDA GOOGL AMZN META JPM XOM KO PG</span><span class="caret"></span></div>
    <div class="out">fetching {len(tickers)} tickers ... solved, {len(weights)} positions kept</div>
    <div class="out">return <b>{ret:.2%}</b> · volatility <b>{vol:.2%}</b> · Sharpe <b>{sharpe:.2f}</b></div>
  </div>
</div>

<h2 id="picks" class="reveal">Today's portfolio</h2>
<p class="sub">Solved {picks.get("as_of", date.today())} from live adjusted closes, maximising the Sharpe ratio
with Ledoit-Wolf covariance shrinkage.</p>
<div class="grid reveal d1">{cards}</div>

<div class="two reveal d2">
  <div class="panel">
    <div class="panel-h"><span class="t">Weights</span><span class="m">{len(weights)} of {len(tickers)} kept</span></div>
    <table><thead><tr><th>Ticker</th><th>Allocation</th><th class="num">Weight</th></tr></thead>
    <tbody>{rows}</tbody></table>
  </div>
  <div class="panel">
    <div class="panel-h"><span class="t">Allocation</span><span class="m">concentration</span></div>
    <svg viewBox="0 0 190 190" style="width:100%;max-width:230px;display:block;margin:4px auto">{donut(weights)}</svg>
    <div class="stats" style="margin-top:8px">
      <div class="stat"><div class="sv" style="color:{ACC}">{sharpe:.2f}</div><div class="sk">Sharpe</div></div>
      <div class="stat"><div class="sv">{max(weights.values()):.0%}</div><div class="sk">Largest</div></div>
      <div class="stat"><div class="sv">{1 / sum(v * v for v in weights.values()):.1f}</div><div class="sk">Effective N</div></div>
    </div>
  </div>
</div>

<h2 id="performance" class="reveal">Performance of a held portfolio</h2>
<p class="sub">A 30/30/20/10/10 mix, measured over {perf_raw.get("years", 0):.0f} years — the eleven metrics come from one
return series, so no two of them can contradict each other.</p>
<div class="panel">
  <div class="panel-h"><span class="t">Equity curve</span><span class="m">cumulative, {perf_raw.get("days", 0)} sessions</span></div>
  <svg viewBox="0 0 560 150" preserveAspectRatio="none" style="width:100%;height:150px;display:block">
    <defs><linearGradient id="fillEq" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{ACC}" stop-opacity="0.32"/>
      <stop offset="1" stop-color="{ACC}" stop-opacity="0"/></linearGradient></defs>
    <g stroke="#101d2c" stroke-width="1">
      <line x1="0" y1="30" x2="560" y2="30"/><line x1="0" y1="75" x2="560" y2="75"/>
      <line x1="0" y1="120" x2="560" y2="120"/>
    </g>
    <polygon points="0,150 {eq_pts} 560,150" fill="url(#fillEq)"/>
    <polyline class="draw" points="{eq_pts}" fill="none" stroke="{ACC}" stroke-width="2" stroke-linejoin="round"/>
  </svg>
  <div class="panel-h" style="margin:16px 0 8px"><span class="t">Drawdown</span><span class="m">peak to trough</span></div>
  <svg viewBox="0 0 560 150" preserveAspectRatio="none" style="width:100%;height:110px;display:block">
    <polyline class="draw" points="{dd_pts}" fill="none" stroke="{DN}" stroke-width="1.6" stroke-linejoin="round"/>
  </svg>
</div>
<div class="stats reveal d1" style="margin-top:14px">{stats_html}</div>

<h2 id="frontier" class="reveal">Efficient frontier</h2>
<p class="sub">Solved by targeting a return level and minimising variance at each point. Dominated points are dropped
before printing.</p>
<div class="two">
  <div class="panel">
    <div class="panel-h"><span class="t">Curve</span><span class="m">{len(curve)} points</span></div>
    <svg viewBox="0 0 320 170" preserveAspectRatio="none" style="width:100%;height:190px;display:block">
      <defs><linearGradient id="fillFr" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="{ACC2}" stop-opacity="0.26"/>
        <stop offset="1" stop-color="{ACC2}" stop-opacity="0"/></linearGradient></defs>
      <g stroke="#101d2c" stroke-width="1">
        <line x1="0" y1="40" x2="320" y2="40"/><line x1="0" y1="85" x2="320" y2="85"/>
        <line x1="0" y1="130" x2="320" y2="130"/>
      </g>
      <polygon points="0,170 {polyline([p['return'] for p in curve], 320, 170)} 320,170" fill="url(#fillFr)"/>
      <polyline class="draw" points="{polyline([p['return'] for p in curve], 320, 170)}" fill="none" stroke="{ACC}" stroke-width="2.2"/>
      <polyline points="{polyline([p['volatility'] for p in curve], 320, 170)}" fill="none" stroke="{DN}" stroke-width="1.6" stroke-dasharray="4 4"/>
    </svg>
    <div style="display:flex;justify-content:space-between;color:var(--dim);font-size:11px">
      <span>← volatility</span><span>return →</span>
    </div>
  </div>
  <div class="panel">
    <div class="panel-h"><span class="t">Points</span><span class="m">tangency {best.get("sharpe", 0):.2f}</span></div>
    <table><thead><tr><th class="num">Vol</th><th class="num">Return</th><th class="num">Sharpe</th><th></th></tr></thead>
    <tbody>{frontier_rows}</tbody></table>
  </div>
</div>

<h2 id="screen" class="reveal">Stock screen</h2>
<p class="sub">{screen_universe} US tickers scored on five factors, each converted to a cross-sectional
percentile before they are combined — so one noisy factor cannot dominate. Weights: {weights_note}.</p>
<div class="panel">
  <div class="panel-h"><span class="t">Top 15 of {screen_universe}</span><span class="m">bar = composite score</span></div>
  <table><thead><tr><th class="num">#</th><th>Ticker</th><th class="num">12m</th><th class="num">Vol</th>
  <th class="num">MaxDD</th><th class="num">Sharpe</th><th>Score</th><th class="num"></th></tr></thead>
  <tbody>{screen_rows}</tbody></table>
</div>

<h2 id="correlation" class="reveal">Correlation</h2>
<p class="sub">Daily return correlation, {len(corr.get("labels", []))} tickers. Violet is positive, cyan is negative —
hover any cell for the exact value. This is what the optimiser sees before shrinkage.</p>
<div class="two">
  <div class="panel">
    <div class="panel-h"><span class="t">Matrix</span><span class="m">hover for values</span></div>
    {corr_svg}
  </div>
  <div class="panel">
    <div class="panel-h"><span class="t">How to read it</span><span class="m">practical notes</span></div>
    <ul class="notes">
      <li><b>Low correlation is free diversification.</b> Two names at 0.2 move independently; two at 0.9 are one position with extra steps.</li>
      <li><b>The optimiser inverts this matrix.</b> Nearly identical rows make it unstable, which is why Ledoit-Wolf shrinkage is the default instead of the raw sample covariance.</li>
      <li><b>Correlation is not constant.</b> In a selloff most pairs converge toward 1, so a portfolio that looks diversified here can stop being diversified exactly when it matters.</li>
    </ul>
  </div>
</div>

<h2 class="reveal">Why this instead of another screener</h2>
<div class="cmp reveal d1">
  <div class="col us">
    <h4 style="color:var(--ac)">Portfolio Analysis</h4>
    <ul>
      <li>Runs on your machine, no signup</li>
      <li>No API key, no quota, no vendor</li>
      <li>Eleven metrics and a frontier from the same run</li>
      <li>Rebalance orders in shares and dollars</li>
      <li>MIT, readable source</li>
    </ul>
  </div>
  <div class="col">
    <h4 style="color:var(--mut)">Hosted portfolio tools</h4>
    <ul>
      <li>Account required</li>
      <li>Your holdings on their servers</li>
      <li>Metrics defined behind a paywall</li>
      <li>No reproducible numbers</li>
    </ul>
  </div>
  <div class="col">
    <h4 style="color:var(--mut)">Spreadsheets</h4>
    <ul>
      <li>Manual price entry</li>
      <li>No covariance shrinkage</li>
      <li>Frontier by hand, if at all</li>
      <li>Breaks when you add a ticker</li>
    </ul>
  </div>
</div>

<h2 id="install" class="reveal">Install</h2>
<pre>pip install portfolio-analysis

# performance of holdings you own
frontier performance AAPL MSFT KO --weights AAPL:0.5,MSFT:0.3,KO:0.2

# rebalance back to target
frontier rebalance AAPL MSFT KO --value 100000 --target AAPL:0.4,MSFT:0.3,KO:0.3

# efficient frontier
frontier frontier AAPL MSFT NVDA JPM XOM KO --points 12</pre>
<p style="margin-top:18px">
<span class="pill">Python 3.10+</span><span class="pill">MIT</span>
<span class="pill">yfinance</span><span class="pill">no API key</span>
<span class="pill">CLI + library</span><span class="pill">3 OS in CI</span></p>

<div class="follow reveal">
  <span class="ft">Questions, feedback or a bug?</span>
  <a class="fbtn" href="{TELEGRAM}" target="_blank" rel="noopener">Telegram</a>
  <a class="fbtn" href="#" id="discordBtn2" data-id="{DISCORD}">Discord  ·  {DISCORD}</a>
  <a class="fbtn" href="{REPO}/issues">Open an issue</a>
</div>
<footer>Research tooling, not investment advice. Historical returns are a weak estimator of future returns.
Data: Yahoo Finance. <a href="methodology.html">Methodology</a> · <a href="{REPO}">Source</a> · <a href="{REPO}/blob/main/NOTICE">Attribution</a></footer>
</div></main>

<script>
(function(){{
  var el=document.getElementById('t1');
  if(el){{
    var text=el.textContent, i=0; el.textContent='';
    (function step(){{ if(i<=text.length){{ el.textContent=text.slice(0,i); i++; setTimeout(step,24); }} }})();
  }}

  // reveal on scroll
  var io=new IntersectionObserver(function(es){{
    es.forEach(function(e){{ if(e.isIntersecting){{ e.target.classList.add('in'); io.unobserve(e.target); }} }});
  }},{{threshold:.14, rootMargin:'0px 0px -8% 0px'}});
  document.querySelectorAll('.reveal').forEach(function(n){{ io.observe(n); }});

  // count up
  function animateCount(node){{
    var raw=node.getAttribute('data-count'); if(!raw) return;
    var m=raw.match(/^([+\-]?)([\d.,]+)(.*)$/); if(!m) return;
    var sign=m[1], num=parseFloat(m[2].replace(/,/g,'')), tail=m[3]||'';
    if(!isFinite(num)) return;
    var dec=(m[2].split('.')[1]||'').length, t0=null, dur=1100;
    function frame(ts){{
      if(!t0) t0=ts;
      var p=Math.min(1,(ts-t0)/dur), e=1-Math.pow(1-p,3);
      var val=(num*e).toFixed(dec);
      node.textContent=sign+val+tail;
      if(p<1) requestAnimationFrame(frame);
    }}
    requestAnimationFrame(frame);
  }}
  var io2=new IntersectionObserver(function(es){{
    es.forEach(function(e){{ if(e.isIntersecting){{ animateCount(e.target); io2.unobserve(e.target); }} }});
  }},{{threshold:.6}});
  document.querySelectorAll('[data-count]').forEach(function(n){{ io2.observe(n); }});

  // draw svg polylines
  document.querySelectorAll('polyline.draw').forEach(function(pl){{
    try{{ var len=pl.getTotalLength(); pl.style.setProperty('--len', len); }}catch(e){{}}
  }});
  var io3=new IntersectionObserver(function(es){{
    es.forEach(function(e){{ if(e.isIntersecting){{ e.target.classList.add('in'); io3.unobserve(e.target); }} }});
  }},{{threshold:.25}});
  document.querySelectorAll('polyline.draw').forEach(function(pl){{ io3.observe(pl); }});

  // copy the Discord handle
  function copyDiscord(ev){{
    if(ev) ev.preventDefault();
    var handle="{DISCORD}";
    if(navigator.clipboard) navigator.clipboard.writeText(handle).catch(function(){{}});
    document.querySelectorAll('[data-copied]').forEach(function(n){{n.remove();}});
    var tip=document.createElement('span');
    tip.setAttribute('data-copied','1');
    tip.textContent='copied: '+handle;
    tip.style.cssText='position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#0b1422;'+
      'border:1px solid #22d3ee;color:#e7eef8;padding:8px 16px;border-radius:9px;font-size:12.5px;z-index:99;'+
      'font-family:ui-monospace,monospace;box-shadow:0 10px 30px -10px rgba(34,211,238,.6)';
    document.body.appendChild(tip);
    setTimeout(function(){{tip.remove();}}, 1900);
  }}
  var d1=document.getElementById('discordBtn'); if(d1) d1.addEventListener('click', copyDiscord);
  var d2=document.getElementById('discordBtn2'); if(d2) d2.addEventListener('click', copyDiscord);

  // cursor spotlight on panels
  document.querySelectorAll('.panel,.card').forEach(function(card){{
    card.addEventListener('pointermove', function(ev){{
      var r=card.getBoundingClientRect();
      card.style.backgroundImage='radial-gradient(220px circle at '+(ev.clientX-r.left)+'px '+(ev.clientY-r.top)+'px, rgba(34,211,238,.09), transparent 62%)';
    }});
    card.addEventListener('pointerleave', function(){{ card.style.backgroundImage=''; }});
  }});
}})();
</script>
</body></html>"""


def main() -> None:
    picks = load("picks.json")
    frontier = load("frontier.json")
    perf = load("performance.json")
    html = render(picks, frontier, perf)
    out = SITE / "index.html"
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out} ({len(html)} bytes)")

    (SITE / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n", encoding="utf-8")
    (SITE / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        f"<url><loc>{BASE}</loc><changefreq>daily</changefreq></url>"
        f"<url><loc>{BASE}methodology.html</loc><changefreq>monthly</changefreq></url></urlset>", encoding="utf-8")
    (SITE / "llms.txt").write_text(
        f"""# Portfolio Analysis

> Portfolio analysis for US stocks: performance metrics (CAGR, Sharpe, Sortino, max drawdown,
> Calmar), efficient frontier, max Sharpe and min-volatility portfolios, Monte Carlo simulation,
> risk parity and rebalancing orders. MIT, no API key.

## Install
pip install portfolio-analysis

## Commands
- frontier performance : CAGR, volatility, Sharpe, Sortino, max drawdown, Calmar, hit rate
- frontier rebalance   : share and dollar orders to reach target weights, with turnover
- frontier frontier    : efficient frontier
- frontier max-sharpe  : maximum Sharpe portfolio
- frontier min-vol     : minimum volatility portfolio
- frontier monte-carlo : random portfolios against the frontier

## Source
{REPO}

## License
MIT.
""", encoding="utf-8")
    print("wrote robots.txt, sitemap.xml, llms.txt")


if __name__ == "__main__":
    main()
