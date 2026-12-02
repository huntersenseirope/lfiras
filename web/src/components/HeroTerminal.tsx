import { useId, useMemo, useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import {
  PORTFOLIO_NAV,
  TIMEFRAME_DATA,
  type BenchmarkKey,
  type TimeframeKey,
} from '../data/portfolioData';

const TIMEFRAMES: TimeframeKey[] = ['1M', '6M', 'YTD', '1Y', '3Y'];

function formatCurrency(val: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(val);
}

function formatSignedPct(val: number) {
  return `${val >= 0 ? '+' : ''}${val.toFixed(2)}%`;
}

export function HeroTerminal() {
  const [timeframe, setTimeframe] = useState<TimeframeKey>('YTD');
  const [benchmark, setBenchmark] = useState<BenchmarkKey>('SPY');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const gradId = useId();

  const dataset = TIMEFRAME_DATA[timeframe];
  const points = dataset.points;
  const activeIdx = hoverIdx ?? points.length - 1;
  const activePoint = points[activeIdx];

  const benchmarkVal = benchmark === 'SPY' ? activePoint.spyPct : activePoint.qqqPct;
  const alphaSpread = activePoint.portfolioPct - benchmarkVal;
  const betaVal = benchmark === 'SPY' ? dataset.betaSpy : dataset.betaQqq;

  // SVG Geometry
  const width = 680;
  const mainHeight = 205;
  const ddHeight = 68;
  const padLeft = 46;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 18;
  const plotW = width - padLeft - padRight;
  const plotH = mainHeight - padTop - padBottom;

  const {
    portLine,
    portArea,
    benchLine,
    ddPath,
    ddArea,
    yTicks,
    xCoords,
    yPortCoords,
    yBenchCoords,
    yDdCoords,
    zeroY,
  } = useMemo(() => {
    const allVals = points.flatMap((p) => [
      p.portfolioPct,
      benchmark === 'SPY' ? p.spyPct : p.qqqPct,
      0,
    ]);
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const span = Math.max(rawMax - rawMin, 4);
    const minY = rawMin - span * 0.12;
    const maxY = rawMax + span * 0.14;

    const toX = (i: number) =>
      padLeft + (i / Math.max(points.length - 1, 1)) * plotW;
    const toY = (v: number) =>
      padTop + ((maxY - v) / (maxY - minY)) * plotH;

    const xs = points.map((_, i) => toX(i));
    const yP = points.map((p) => toY(p.portfolioPct));
    const yB = points.map((p) =>
      toY(benchmark === 'SPY' ? p.spyPct : p.qqqPct)
    );

    const pLine = xs
      .map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yP[i].toFixed(1)}`)
      .join(' ');
    const pArea = `${pLine} L${xs[xs.length - 1].toFixed(1)},${(
      padTop + plotH
    ).toFixed(1)} L${xs[0].toFixed(1)},${(padTop + plotH).toFixed(1)} Z`;
    const bLine = xs
      .map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yB[i].toFixed(1)}`)
      .join(' ');

    // Drawdown chart scaling
    const ddMin = Math.min(...points.map((p) => p.drawdown), -2);
    const ddPadTop = 8;
    const ddPadBot = 10;
    const ddPlotH = ddHeight - ddPadTop - ddPadBot;
    const toDdY = (v: number) =>
      ddPadTop + (Math.abs(v) / Math.max(Math.abs(ddMin) * 1.15, 2)) * ddPlotH;

    const yDd = points.map((p) => toDdY(p.drawdown));
    const dLine = xs
      .map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yDd[i].toFixed(1)}`)
      .join(' ');
    const dArea = `${dLine} L${xs[xs.length - 1].toFixed(1)},${ddPadTop} L${xs[0].toFixed(1)},${ddPadTop} Z`;

    const ticks = [0, 0.33, 0.66, 1].map((t) => {
      const val = maxY - t * (maxY - minY);
      return { val, y: toY(val) };
    });

    return {
      portLine: pLine,
      portArea: pArea,
      benchLine: bLine,
      ddPath: dLine,
      ddArea: dArea,
      yTicks: ticks,
      xCoords: xs,
      yPortCoords: yP,
      yBenchCoords: yB,
      yDdCoords: yDd,
      zeroY: toY(0),
    };
  }, [points, benchmark, plotW, plotH]);

  const handlePointerScrub = (clientX: number, rect: DOMRect) => {
    const relX = ((clientX - rect.left) / rect.width) * width;
    let closest = 0;
    let bestDist = Infinity;
    xCoords.forEach((x, idx) => {
      const dist = Math.abs(x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        closest = idx;
      }
    });
    setHoverIdx(closest);
  };

  return (
    <figure className="term-panel-accent overflow-hidden">
      {/* Terminal Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#192638] bg-[#0c1422] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#fb7185]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]/70" />
          </div>
          <span className="ml-1 text-[11px] font-medium text-[#96a8c1]">
            pa@local:~/us-equities
          </span>
        </div>

        {/* Benchmark & Timeframe Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-[3px] border border-[#192638] bg-[#060b13] p-0.5"
            role="group"
            aria-label="Select benchmark comparison"
          >
            {(['SPY', 'QQQ'] as BenchmarkKey[]).map((bm) => (
              <button
                key={bm}
                type="button"
                aria-pressed={benchmark === bm}
                onClick={() => setBenchmark(bm)}
                className={`min-h-[26px] rounded-[2px] px-2 text-[11px] font-semibold transition-colors ${
                  benchmark === bm
                    ? 'bg-[#a78bfa]/20 text-[#a78bfa] ring-1 ring-[#a78bfa]/50'
                    : 'text-[#7489a6] hover:text-[#e6edf7]'
                }`}
              >
                vs {bm}
              </button>
            ))}
          </div>

          <div
            className="inline-flex rounded-[3px] border border-[#192638] bg-[#060b13] p-0.5"
            role="group"
            aria-label="Select chart timeframe"
          >
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                aria-pressed={timeframe === tf}
                onClick={() => {
                  setTimeframe(tf);
                  setHoverIdx(null);
                }}
                className={`tnum min-h-[26px] rounded-[2px] px-2 text-[11px] font-semibold transition-colors ${
                  timeframe === tf
                    ? 'bg-[#22d3ee] text-[#04070c]'
                    : 'text-[#7489a6] hover:text-[#e6edf7]'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Telemetry Strip */}
      <div className="tnum grid grid-cols-2 gap-px border-b border-[#192638] bg-[#192638] sm:grid-cols-3 lg:grid-cols-6">
        <div className="bg-[#080e18] px-3 py-2.5">
          <div className="text-[10px] tracking-wider text-[#7489a6] uppercase">
            NAV ({activePoint.date})
          </div>
          <div className="mt-0.5 text-sm font-bold text-[#e6edf7]">
            {hoverIdx === null
              ? `$${PORTFOLIO_NAV.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
              : formatCurrency(activePoint.portfolio)}
          </div>
        </div>

        <div className="bg-[#080e18] px-3 py-2.5">
          <div className="text-[10px] tracking-wider text-[#7489a6] uppercase">
            TWR ({timeframe})
          </div>
          <div
            className={`mt-0.5 inline-flex items-center gap-0.5 text-sm font-bold ${
              activePoint.portfolioPct >= 0 ? 'text-[#22d3ee]' : 'text-[#fb7185]'
            }`}
          >
            {activePoint.portfolioPct >= 0 ? (
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {formatSignedPct(activePoint.portfolioPct)}
          </div>
        </div>

        <div className="bg-[#080e18] px-3 py-2.5">
          <div className="text-[10px] tracking-wider text-[#7489a6] uppercase">
            Alpha vs {benchmark}
          </div>
          <div
            className={`mt-0.5 text-sm font-bold ${
              alphaSpread >= 0 ? 'text-[#34d399]' : 'text-[#fb7185]'
            }`}
          >
            {formatSignedPct(alphaSpread)}
          </div>
        </div>

        <div className="bg-[#080e18] px-3 py-2.5">
          <div className="text-[10px] tracking-wider text-[#7489a6] uppercase">Sharpe</div>
          <div className="mt-0.5 text-sm font-bold text-[#e6edf7]">
            {dataset.sharpe.toFixed(2)}
          </div>
        </div>

        <div className="bg-[#080e18] px-3 py-2.5">
          <div className="text-[10px] tracking-wider text-[#7489a6] uppercase">Max DD</div>
          <div className="mt-0.5 text-sm font-bold text-[#fb7185]">
            {dataset.maxDrawdown.toFixed(2)}%
          </div>
        </div>

        <div className="bg-[#080e18] px-3 py-2.5">
          <div className="text-[10px] tracking-wider text-[#7489a6] uppercase">
            Beta ({benchmark})
          </div>
          <div className="mt-0.5 text-sm font-bold text-[#a78bfa]">
            {betaVal.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Dual-Pane Interactive SVG Chart */}
      <div className="relative bg-[#060b13] px-3 pt-3 pb-2">
        {/* Chart Legend & Live Scrub Readout */}
        <div className="tnum mb-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px]">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#22d3ee]">
              <span className="inline-block h-0.5 w-3.5 bg-[#22d3ee]" aria-hidden="true" />
              Portfolio: <strong>{formatSignedPct(activePoint.portfolioPct)}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#a78bfa]">
              <span
                className="inline-block h-0.5 w-3.5 border-b-2 border-dashed border-[#a78bfa]"
                aria-hidden="true"
              />
              {benchmark}: <strong>{formatSignedPct(benchmarkVal)}</strong>
            </span>
          </div>
          <span className="text-[#7489a6]">
            {hoverIdx === null ? 'Hover or scrub chart to inspect' : `Inspecting ${activePoint.date}`}
          </span>
        </div>

        {/* Main Equity Curve SVG */}
        <svg
          role="img"
          aria-label={`Cumulative time-weighted return chart for ${dataset.label} comparing Portfolio (${formatSignedPct(
            dataset.twr
          )}) against ${benchmark} (${formatSignedPct(
            benchmark === 'SPY' ? dataset.spyReturn : dataset.qqqReturn
          )}).`}
          viewBox={`0 0 ${width} ${mainHeight}`}
          className="h-auto w-full cursor-crosshair select-none"
          onPointerMove={(e) => handlePointerScrub(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y Labels */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={tick.y}
                y2={tick.y}
                stroke="#162233"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 3.5}
                textAnchor="end"
                fill="#7489a6"
                fontSize="10"
                className="tnum"
              >
                {tick.val >= 0 ? `+${tick.val.toFixed(0)}%` : `${tick.val.toFixed(0)}%`}
              </text>
            </g>
          ))}

          {/* Baseline 0% */}
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={zeroY}
            y2={zeroY}
            stroke="#2b405d"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Portfolio Area & Line */}
          <path d={portArea} fill={`url(#${gradId})`} />
          <path
            d={benchLine}
            fill="none"
            stroke="#a78bfa"
            strokeWidth="1.75"
            strokeDasharray="5 3"
            strokeLinejoin="round"
          />
          <path
            d={portLine}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.25"
            strokeLinejoin="round"
          />

          {/* Active Crosshair */}
          <line
            x1={xCoords[activeIdx]}
            x2={xCoords[activeIdx]}
            y1={padTop}
            y2={mainHeight - padBottom}
            stroke="#22d3ee"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <circle
            cx={xCoords[activeIdx]}
            cy={yBenchCoords[activeIdx]}
            r="3.5"
            fill="#04070c"
            stroke="#a78bfa"
            strokeWidth="2"
          />
          <circle
            cx={xCoords[activeIdx]}
            cy={yPortCoords[activeIdx]}
            r="4.5"
            fill="#22d3ee"
            stroke="#04070c"
            strokeWidth="2"
          />

          {/* X Axis Ticks */}
          {[0, Math.floor((points.length - 1) / 3), Math.floor(((points.length - 1) * 2) / 3), points.length - 1].map(
            (i) => (
              <text
                key={i}
                x={xCoords[i]}
                y={mainHeight - 3}
                textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
                fill="#7489a6"
                fontSize="10"
              >
                {points[i].date}
              </text>
            )
          )}
        </svg>

        {/* Underwater Drawdown Sub-pane */}
        <div className="mt-1 border-t border-[#152132] pt-1.5">
          <div className="tnum mb-0.5 flex items-center justify-between px-1 text-[10px]">
            <span className="tracking-wider text-[#7489a6] uppercase">
              Underwater Drawdown
            </span>
            <span className="text-[#fb7185]">
              {activePoint.date}: {activePoint.drawdown.toFixed(2)}%
            </span>
          </div>
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${width} ${ddHeight}`}
            className="h-auto w-full cursor-crosshair select-none"
            onPointerMove={(e) => handlePointerScrub(e.clientX, e.currentTarget.getBoundingClientRect())}
            onPointerLeave={() => setHoverIdx(null)}
          >
            <line
              x1={padLeft}
              x2={width - padRight}
              y1={8}
              y2={8}
              stroke="#192638"
              strokeWidth="1"
            />
            <text x={padLeft - 8} y={11} textAnchor="end" fill="#7489a6" fontSize="9">
              0%
            </text>
            <text x={padLeft - 8} y={ddHeight - 10} textAnchor="end" fill="#fb7185" fontSize="9">
              {dataset.maxDrawdown.toFixed(0)}%
            </text>
            <path d={ddArea} fill="#fb7185" fillOpacity="0.16" />
            <path d={ddPath} fill="none" stroke="#fb7185" strokeWidth="1.5" strokeLinejoin="round" />
            <line
              x1={xCoords[activeIdx]}
              x2={xCoords[activeIdx]}
              y1={8}
              y2={ddHeight - 6}
              stroke="#fb7185"
              strokeOpacity="0.5"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <circle
              cx={xCoords[activeIdx]}
              cy={yDdCoords[activeIdx]}
              r="3"
              fill="#fb7185"
              stroke="#04070c"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </div>

      {/* Live CLI Status Footer */}
      <figcaption className="tnum flex flex-wrap items-center justify-between gap-2 border-t border-[#192638] bg-[#0c1422] px-3.5 py-2 text-[11px] text-[#96a8c1]">
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="text-[#22d3ee]">&gt;</span>
          <code className="whitespace-nowrap text-[#e6edf7]">
            pa analyze --period {timeframe.toLowerCase()} --benchmark {benchmark} --lots fifo
          </code>
          <span className="cursor-blink inline-block h-3.5 w-1.5 bg-[#22d3ee]" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-3 text-[10px] text-[#7489a6]">
          <span className="inline-flex items-center gap-1">
            <Activity className="h-3 w-3 text-[#22d3ee]" aria-hidden="true" />
            14ms SQLite
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3 w-3 text-[#34d399]" aria-hidden="true" />
            Offline Safe
          </span>
        </div>
      </figcaption>
    </figure>
  );
}
