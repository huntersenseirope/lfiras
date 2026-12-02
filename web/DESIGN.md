# Portfolio Analysis — Design Specification (`DESIGN.md`)

## 1. Visual Identity & Aesthetic Direction
- **Product**: `Portfolio Analysis` — Open-source, local-first US-stock portfolio analysis terminal (CLI + local web UI, MIT license).
- **Aesthetic**: Dark trading-terminal minimalism. High-density institutional precision without clutter: crisp `1px` structural rules, sharp low-radius panels (`2px`–`6px`), zero marketing fluff, zero decorative emojis, zero generic SaaS purple blobs.
- **Signature Visual Hook**: An interactive, live-scrubbable US equity terminal right in the Hero (equity curve vs SPY/QQQ + underwater drawdown + real-time KPI telemetry) followed by a full multi-tab institutional workstation (Holdings & P&L, Factor & Correlation Matrix, Historical Stress & Tax Lots).

## 2. Color System (`color-scheme: dark`)
| Token | Hex | Role | Contrast on `#04070c` |
|---|---|---|---|
| `--bg-void` | `#04070c` | Primary canvas background | — |
| `--bg-panel` | `#080e18` | Elevated terminal panel surface | — |
| `--bg-well` | `#0c1422` | Recessed header/code/table-header well | — |
| `--bg-hover` | `#111c2e` | Interactive row / control hover | — |
| `--border-hairline` | `#192638` | Structural 1px grid and panel rules | — |
| `--border-strong` | `#2b405d` | Focusable borders / active separators | ≥ 3.0:1 |
| `--accent-cyan` | `#22d3ee` | Primary accent: Portfolio series, primary CTA, active tab underline, live telemetry | 11.4:1 |
| `--accent-violet` | `#a78bfa` | Secondary accent: Benchmark (`SPY`/`QQQ`), factor overlays, secondary highlights | 7.6:1 |
| `--text-primary` | `#e6edf7` | Headlines, primary figures, active labels | 16.5:1 |
| `--text-secondary` | `#96a8c1` | Body copy, descriptions, secondary labels | 7.7:1 |
| `--text-muted` | `#7489a6` | Metadata, axis ticks, column captions | 5.1:1 |
| `--gain` | `#34d399` | Positive return (always paired with `+` and directional glyph) | 10.6:1 |
| `--loss` | `#fb7185` | Negative return / drawdown (always paired with `-` and directional glyph) | 7.3:1 |
| `--warn` | `#fbbf24` | Wash-sale / concentration warning (paired with icon/badge) | 11.8:1 |

**Accessibility Color Rules**:
- Never rely on color alone for gains/losses, correlation strength, or active tabs. Always pair `+`/`-` prefixes, `▲`/`▼` icons, numeric values, and `border-block-end` underlines.
- Full `@media (forced-colors: active)` fallbacks using `Canvas`, `CanvasText`, `Highlight`, and `ButtonText`.

## 3. Typography
- **Font Family**: `'JetBrains Mono', 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- **Numeric Precision**: `font-variant-numeric: tabular-nums lining-nums;` on all numbers, KPIs, tables, charts, and timestamps.
- **Scale**:
  - Hero `h1`: `clamp(2.05rem, 4.1vw, 3.35rem)` / `line-height: 1.08` / `letter-spacing: -0.03em` / `700`
  - Section `h2`: `clamp(1.35rem, 2.3vw, 1.95rem)` / `line-height: 1.2` / `letter-spacing: -0.02em` / `600`
  - Panel `h3`: `0.95rem`–`1.05rem` / `600`
  - Body: `0.9rem` (`14.4px`) / `line-height: 1.65`
  - Telemetry / Table / Code: `0.75rem`–`0.8125rem` (`12px`–`13px`)

## 4. Layout, Spacing & Elevation
- **Max Container Width**: `1280px` (`max-w-7xl`) with `16px`–`32px` responsive horizontal padding.
- **Radii**: Sharp terminal geometry — `4px` on panels, `3px` on buttons/tabs/inputs, `2px` on tags/pills.
- **Borders & Glow**: Primary separation via crisp `1px solid var(--border-hairline)`. Subtle restrained top-edge specular sheen (`rgba(34, 211, 238, 0.14)`) and micro radial spotlight behind the hero terminal only — no glowing neon soup.

## 5. Motion & Progressive Enhancement
- **Scroll-Driven Reveals**: Native CSS `animation-timeline: view()` + `animation-range: entry 0% entry 28%` gated behind `@media (prefers-reduced-motion: no-preference)` and `@supports ((animation-timeline: view()) and (animation-range: entry))`, animating only compositor properties (`opacity`, `transform`).
- **Transitions**: Crisp `140ms cubic-bezier(0.2, 0.8, 0.2, 1)` for hover/tab/filter interactions.
- **Reduced Motion**: All scroll reveals, ticker tape marquee, and cursor blinks disable cleanly under `prefers-reduced-motion: reduce`.
