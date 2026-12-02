// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CORR_MATRIX,
  CORR_TICKERS,
  FACTOR_EXPOSURES,
  HOLDINGS,
  PORTFOLIO_NAV,
  STRESS_SCENARIOS,
  WASH_SALE_LOTS,
  type Holding,
} from '../data/portfolioData';

type TabId = 'holdings' | 'factors' | 'stress';
type SortField = 'weightPct' | 'marketValue' | 'unrealizedPct' | 'dayChangePct' | 'beta' | 'contribBps';

const TABS: { id: TabId; code: string; label: string }[] = [
  { id: 'holdings', code: '01', label: 'Holdings & Tax Lots' },
  { id: 'factors', code: '02', label: 'Factor & Correlation Lab' },
  { id: 'stress', code: '03', label: 'Stress Test & Wash-Sale Guard' },
];

const SECTORS = [
  'All',
  'Semiconductors',
  'Software',
  'Financials',
  'Healthcare',
  'ETF / Dividend',
  'Cash / T-Bills',
] as const;

function formatUsd(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n);
}

function getCorrelationCellStyle(val: number) {
  if (val >= 0.99) return 'bg-[#111c2e] text-[#7489a6] border-[#1e2f47]';
  if (val >= 0.6) return 'bg-[#a78bfa]/25 text-[#e6edf7] border-[#a78bfa]/40';
  if (val >= 0.35) return 'bg-[#22d3ee]/16 text-[#e6edf7] border-[#22d3ee]/30';
  if (val >= 0.1) return 'bg-[#0c1422] text-[#96a8c1] border-[#192638]';
  return 'bg-[#34d399]/14 text-[#34d399] border-[#34d399]/35';
}

export function TerminalWorkstation() {
  const [activeTab, setActiveTab] = useState<TabId>('holdings');
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('weightPct');
  const [sortDesc, setSortDesc] = useState<boolean>(true);
  const [selectedTicker, setSelectedTicker] = useState<string>('NVDA');
  const [hoveredCorr, setHoveredCorr] = useState<{ r: number; c: number }>({ r: 0, c: 5 });
  const [scenarioId, setScenarioId] = useState<string>(STRESS_SCENARIOS[0].id);

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const filteredHoldings = useMemo(() => {
    const base =
      selectedSector === 'All'
        ? HOLDINGS
        : HOLDINGS.filter((h) => h.sector === selectedSector);
    return [...base].sort((a, b) =>
      sortDesc ? b[sortField] - a[sortField] : a[sortField] - b[sortField]
    );
  }, [selectedSector, sortField, sortDesc]);

  const inspectedHolding: Holding = useMemo(
    () => HOLDINGS.find((h) => h.ticker === selectedTicker) ?? HOLDINGS[0],
    [selectedTicker]
  );

  const activeScenario = useMemo(
    () => STRESS_SCENARIOS.find((s) => s.id === scenarioId) ?? STRESS_SCENARIOS[0],
    [scenarioId]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDesc((d) => !d);
    } else {
      setSortField(field);
      setSortDesc(true);
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    else return;

    e.preventDefault();
    setActiveTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  const corrVal = CORR_MATRIX[hoveredCorr.r][hoveredCorr.c];
  const corrPairA = CORR_TICKERS[hoveredCorr.r];
  const corrPairB = CORR_TICKERS[hoveredCorr.c];

  return (
    <section
      id="terminal"
      className="scroll-reveal scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#22d3ee] uppercase">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Workstation Preview</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#e6edf7] sm:text-3xl">
            Every position, factor, and tax lot in one terminal.
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-[#96a8c1]">
          Explore a sample 8-position US equity &amp; T-Bill ledger. Sort columns, inspect FIFO
          tax lots, probe cross-asset correlations, or trigger historical drawdown shocks.
        </p>
      </div>

      {/* Main Terminal Frame */}
      <div className="term-panel overflow-hidden">
        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Portfolio Analysis workstation views"
          className="flex overflow-x-auto border-b border-[#192638] bg-[#0c1422] px-2"
        >
          {TABS.map((tab, idx) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`term-tab flex shrink-0 items-center gap-2 px-4 py-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  selected ? 'text-[#22d3ee]' : 'text-[#7489a6] hover:text-[#e6edf7]'
                }`}
              >
                <span className="tnum text-[10px] text-[#7489a6]">{tab.code}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: HOLDINGS & TAX LOTS */}
        <div
          role="tabpanel"
          aria-labelledby="tab-holdings"
          hidden={activeTab !== 'holdings'}
        >
          <div className="p-4 sm:p-5">
            {/* Sector filter bar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter holdings by sector">
                <SlidersHorizontal className="mr-1 h-3.5 w-3.5 text-[#7489a6]" aria-hidden="true" />
                {SECTORS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    aria-pressed={selectedSector === sec}
                    onClick={() => setSelectedSector(sec)}
                    className={`min-h-[28px] rounded-[2px] border px-2.5 text-[11px] font-medium transition-colors ${
                      selectedSector === sec
                        ? 'border-[#22d3ee]/60 bg-[#22d3ee]/14 text-[#22d3ee]'
                        : 'border-[#192638] bg-[#060b13] text-[#96a8c1] hover:border-[#2b405d] hover:text-[#e6edf7]'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
              <div className="tnum text-[11px] text-[#7489a6]">
                Showing {filteredHoldings.length} of {HOLDINGS.length} positions · Click a row to inspect tax lots
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              {/* Responsive Sortable Holdings Table */}
              <div className="min-w-0 lg:col-span-8">
                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="holdings-table-caption"
                  className="table-scroll-region rounded-[3px] border border-[#192638] bg-[#060b13]"
                >
                  <table className="holdings-table tnum text-left text-xs">
                    <caption id="holdings-table-caption" className="sr-only">
                      Sample US-stock portfolio holdings with weights, market value, unrealized profit and loss, daily change, beta, and YTD contribution
                    </caption>
                    <thead>
                      <tr className="border-b border-[#192638] text-[10px] tracking-wider text-[#7489a6] uppercase">
                        <th scope="col" className="px-3 py-2.5 font-semibold">
                          Ticker
                        </th>
                        {(
                          [
                            ['weightPct', 'Weight'],
                            ['marketValue', 'Mkt Val'],
                            ['unrealizedPct', 'Unreal. P&L'],
                            ['dayChangePct', '1D Chg'],
                            ['beta', 'Beta'],
                            ['contribBps', 'Contrib'],
                          ] as [SortField, string][]
                        ).map(([field, label]) => (
                          <th key={field} scope="col" className="px-3 py-2.5 text-right font-semibold">
                            <button
                              type="button"
                              onClick={() => handleSort(field)}
                              className={`inline-flex min-h-[24px] items-center justify-end gap-1 uppercase transition-colors ${
                                sortField === field ? 'text-[#22d3ee]' : 'text-[#7489a6] hover:text-[#e6edf7]'
                              }`}
                            >
                              <span>{label}</span>
                              {sortField === field &&
                                (sortDesc ? (
                                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                                ) : (
                                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                                ))}
                            </button>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#131f30]">
                      {filteredHoldings.map((h) => {
                        const isSelected = h.ticker === inspectedHolding.ticker;
                        return (
                          <tr
                            key={h.ticker}
                            onClick={() => setSelectedTicker(h.ticker)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-[#22d3ee]/10'
                                : 'hover:bg-[#0d1626]'
                            }`}
                          >
                            <th
                              scope="row"
                              className={`px-3 py-2.5 font-normal ${
                                isSelected ? 'bg-[#0c1c2b]' : 'bg-[#060b13]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedTicker(h.ticker)}
                                aria-pressed={isSelected}
                                className="flex w-full flex-col text-left"
                              >
                                <span className="flex items-center gap-1.5 font-bold text-[#e6edf7]">
                                  {isSelected && (
                                    <span
                                      className="inline-block h-1.5 w-1.5 rounded-full bg-[#22d3ee]"
                                      aria-hidden="true"
                                    />
                                  )}
                                  {h.ticker}
                                </span>
                                <span className="text-[10px] text-[#7489a6]">{h.name}</span>
                              </button>
                            </th>
                            <td data-label="Weight" className="px-3 py-2.5 text-right text-[#e6edf7]">
                              {h.weightPct.toFixed(2)}%
                            </td>
                            <td data-label="Mkt Val" className="px-3 py-2.5 text-right text-[#e6edf7]">
                              {formatUsd(h.marketValue)}
                            </td>
                            <td
                              data-label="Unreal. P&L"
                              className={`px-3 py-2.5 text-right font-medium ${
                                h.unrealizedPct >= 0 ? 'text-[#34d399]' : 'text-[#fb7185]'
                              }`}
                            >
                              <div>
                                {h.unrealizedPct >= 0 ? '+' : ''}
                                {h.unrealizedPct.toFixed(2)}%
                              </div>
                              <div className="text-[10px] opacity-80">
                                {h.unrealizedPnl >= 0 ? '+' : ''}
                                {formatUsd(h.unrealizedPnl)}
                              </div>
                            </td>
                            <td
                              data-label="1D Chg"
                              className={`px-3 py-2.5 text-right ${
                                h.dayChangePct >= 0 ? 'text-[#34d399]' : 'text-[#fb7185]'
                              }`}
                            >
                              <span className="inline-flex items-center justify-end gap-0.5">
                                {h.dayChangePct >= 0 ? (
                                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                ) : (
                                  <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                                )}
                                {h.dayChangePct >= 0 ? '+' : ''}
                                {h.dayChangePct.toFixed(2)}%
                              </span>
                            </td>
                            <td data-label="Beta" className="px-3 py-2.5 text-right text-[#a78bfa]">
                              {h.beta.toFixed(2)}
                            </td>
                            <td data-label="Contrib" className="px-3 py-2.5 text-right text-[#22d3ee]">
                              +{h.contribBps} bps
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Position & Tax-Lot Inspector Drawer */}
              <aside
                aria-label={`Tax lot details for ${inspectedHolding.ticker}`}
                className="flex min-w-0 flex-col justify-between rounded-[3px] border border-[#192638] bg-[#060b13] p-4 lg:col-span-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-[#192638] pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-[#22d3ee]">
                          {inspectedHolding.ticker}
                        </h3>
                        <span className="rounded-[2px] border border-[#192638] bg-[#0c1422] px-1.5 py-0.5 text-[10px] text-[#96a8c1]">
                          {inspectedHolding.sector}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#96a8c1]">{inspectedHolding.name}</p>
                    </div>
                    <div className="tnum text-right">
                      <div className="text-sm font-bold text-[#e6edf7]">
                        {formatUsd(inspectedHolding.price)}
                      </div>
                      <div className="text-[10px] text-[#7489a6]">
                        {inspectedHolding.shares} sh @ {formatUsd(inspectedHolding.avgCost)}
                      </div>
                    </div>
                  </div>

                  {/* Quick Position Diagnostics */}
                  <dl className="tnum mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-[2px] border border-[#152132] bg-[#080e18] p-2">
                      <dt className="text-[10px] text-[#7489a6] uppercase">SPY Corr</dt>
                      <dd className="mt-0.5 font-semibold text-[#a78bfa]">
                        {inspectedHolding.spyCorr.toFixed(2)}
                      </dd>
                    </div>
                    <div className="rounded-[2px] border border-[#152132] bg-[#080e18] p-2">
                      <dt className="text-[10px] text-[#7489a6] uppercase">Div Yield</dt>
                      <dd className="mt-0.5 font-semibold text-[#e6edf7]">
                        {inspectedHolding.dividendYield.toFixed(2)}%
                      </dd>
                    </div>
                    <div className="rounded-[2px] border border-[#152132] bg-[#080e18] p-2">
                      <dt className="text-[10px] text-[#7489a6] uppercase">Beta</dt>
                      <dd className="mt-0.5 font-semibold text-[#22d3ee]">
                        {inspectedHolding.beta.toFixed(2)}
                      </dd>
                    </div>
                  </dl>

                  {/* FIFO Tax Lots */}
                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wider text-[#7489a6] uppercase">
                      <span>Open Tax Lots (FIFO)</span>
                      <span>Form 8949 Ready</span>
                    </div>
                    <div className="space-y-2">
                      {inspectedHolding.lots.map((lot) => (
                        <div
                          key={lot.id}
                          className="tnum rounded-[2px] border border-[#152132] bg-[#080e18] p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#e6edf7]">{lot.id}</span>
                            <span
                              className={`rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold ${
                                lot.term === 'LT'
                                  ? 'bg-[#22d3ee]/14 text-[#22d3ee]'
                                  : 'bg-[#a78bfa]/18 text-[#a78bfa]'
                              }`}
                            >
                              {lot.term === 'LT' ? 'LONG-TERM' : 'SHORT-TERM'}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#96a8c1]">
                            <span>
                              {lot.acquired} · {lot.shares} sh @ ${lot.costBasis.toFixed(2)}
                            </span>
                            <span
                              className={`font-semibold ${
                                lot.unrealizedPnl >= 0 ? 'text-[#34d399]' : 'text-[#fb7185]'
                              }`}
                            >
                              {lot.unrealizedPnl >= 0 ? '+' : ''}
                              {formatUsd(lot.unrealizedPnl)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="tnum mt-4 border-t border-[#192638] pt-3 text-[11px] text-[#7489a6]">
                  Portfolio Total NAV:{' '}
                  <strong className="text-[#e6edf7]">{formatUsd(PORTFOLIO_NAV)}</strong>
                </div>
              </aside>
            </div>
          </div>
        </div>

        {/* TAB 2: FACTOR & CORRELATION LAB */}
        <div
          role="tabpanel"
          aria-labelledby="tab-factors"
          hidden={activeTab !== 'factors'}
        >
          <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-12">
            {/* Fama-French 5-Factor Regression */}
            <div className="min-w-0 rounded-[3px] border border-[#192638] bg-[#060b13] p-4 lg:col-span-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#e6edf7]">
                    Fama-French 5-Factor Loadings (252D OLS)
                  </h3>
                  <p className="text-[11px] text-[#7489a6]">
                    R² = 0.89 · Annualized Jensen Alpha = +5.84% (t = 2.64)
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-[#22d3ee]">
                    <span className="h-2 w-2 rounded-[1px] bg-[#22d3ee]" aria-hidden="true" />
                    Portfolio
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#a78bfa]">
                    <span className="h-2 w-2 rounded-[1px] bg-[#a78bfa]" aria-hidden="true" />
                    S&amp;P 500
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {FACTOR_EXPOSURES.map((f) => {
                  // Scale -0.6 to +1.2 -> percentage position
                  const minV = -0.6;
                  const maxV = 1.2;
                  const zeroPct = ((0 - minV) / (maxV - minV)) * 100;
                  const toPct = (v: number) =>
                    Math.max(0, Math.min(100, ((v - minV) / (maxV - minV)) * 100));

                  const pLeft = Math.min(zeroPct, toPct(f.portfolio));
                  const pWidth = Math.abs(toPct(f.portfolio) - zeroPct);
                  const bLeft = Math.min(zeroPct, toPct(f.benchmark));
                  const bWidth = Math.abs(toPct(f.benchmark) - zeroPct);

                  return (
                    <div key={f.code} className="tnum">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-[#e6edf7]">{f.code}</span>
                          <span className="ml-2 text-[#96a8c1]">{f.name}</span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px]">
                          <span className="font-semibold text-[#22d3ee]">
                            {f.portfolio >= 0 ? '+' : ''}
                            {f.portfolio.toFixed(2)}
                          </span>
                          <span className="text-[#a78bfa]">
                            SPY {f.benchmark >= 0 ? '+' : ''}
                            {f.benchmark.toFixed(2)}
                          </span>
                          <span className="hidden rounded-[2px] border border-[#192638] bg-[#0c1422] px-1.5 py-0.5 text-[10px] text-[#7489a6] sm:inline">
                            t={f.tStat > 0 ? `+${f.tStat}` : f.tStat}
                          </span>
                        </div>
                      </div>

                      <div className="relative h-5 rounded-[2px] border border-[#152132] bg-[#080e18]">
                        {/* Zero axis */}
                        <div
                          className="absolute inset-y-0 w-px bg-[#2b405d]"
                          style={{ left: `${zeroPct}%` }}
                          aria-hidden="true"
                        />
                        {/* Portfolio bar */}
                        <div
                          className="absolute top-1 h-1.5 rounded-[1px] bg-[#22d3ee]"
                          style={{ left: `${pLeft}%`, width: `${pWidth}%` }}
                          aria-hidden="true"
                        />
                        {/* Benchmark bar */}
                        <div
                          className="absolute bottom-1 h-1.5 rounded-[1px] bg-[#a78bfa]/80"
                          style={{ left: `${bLeft}%`, width: `${bWidth}%` }}
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-[#7489a6]">{f.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 6x6 Correlation Matrix */}
            <div className="flex min-w-0 flex-col justify-between rounded-[3px] border border-[#192638] bg-[#060b13] p-4 lg:col-span-6">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#e6edf7]">
                      Cross-Asset Correlation Matrix (252D Daily)
                    </h3>
                    <p className="text-[11px] text-[#7489a6]">
                      Select or hover any cell to inspect pairwise diversification
                    </p>
                  </div>
                  <span className="tnum rounded-[2px] border border-[#192638] bg-[#0c1422] px-2 py-0.5 text-[10px] text-[#34d399]">
                    Avg Pairwise ρ: 0.31
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="tnum w-full border-separate border-spacing-1 text-center text-[11px]">
                    <caption className="sr-only">
                      252-day pairwise return correlation matrix for top six holdings
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col" className="p-1 text-left text-[10px] text-[#7489a6]">
                          SYM
                        </th>
                        {CORR_TICKERS.map((t, ci) => (
                          <th
                            key={t}
                            scope="col"
                            className={`p-1 text-[10px] font-bold ${
                              hoveredCorr.c === ci ? 'text-[#22d3ee]' : 'text-[#96a8c1]'
                            }`}
                          >
                            {t}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {CORR_TICKERS.map((rowTicker, ri) => (
                        <tr key={rowTicker}>
                          <th
                            scope="row"
                            className={`p-1 text-left text-[10px] font-bold ${
                              hoveredCorr.r === ri ? 'text-[#22d3ee]' : 'text-[#96a8c1]'
                            }`}
                          >
                            {rowTicker}
                          </th>
                          {CORR_MATRIX[ri].map((val, ci) => {
                            const isActive = hoveredCorr.r === ri && hoveredCorr.c === ci;
                            return (
                              <td key={`${ri}-${ci}`} className="p-0">
                                <button
                                  type="button"
                                  onMouseEnter={() => setHoveredCorr({ r: ri, c: ci })}
                                  onFocus={() => setHoveredCorr({ r: ri, c: ci })}
                                  onClick={() => setHoveredCorr({ r: ri, c: ci })}
                                  aria-label={`Correlation between ${rowTicker} and ${CORR_TICKERS[ci]} is ${val.toFixed(
                                    2
                                  )}`}
                                  className={`flex min-h-[34px] w-full items-center justify-center rounded-[2px] border font-medium transition-colors ${getCorrelationCellStyle(
                                    val
                                  )} ${isActive ? 'ring-1 ring-[#22d3ee]' : ''}`}
                                >
                                  {val.toFixed(2)}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Active Pair Diagnostic */}
              <div className="tnum mt-4 rounded-[2px] border border-[#192638] bg-[#080e18] p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#22d3ee]">
                    ρ({corrPairA}, {corrPairB}) = {corrVal.toFixed(2)}
                  </span>
                  <span className="text-[11px] text-[#96a8c1]">
                    {corrVal >= 0.99
                      ? 'Identity pair (self-correlation)'
                      : corrVal >= 0.6
                      ? 'High co-movement — monitor combined weight'
                      : corrVal >= 0.3
                      ? 'Moderate equity co-movement'
                      : 'Strong portfolio diversifier / ballast'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TAB 3: STRESS TEST & WASH-SALE GUARD */}
        <div
          role="tabpanel"
          aria-labelledby="tab-stress"
          hidden={activeTab !== 'stress'}
        >
          <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-12">
            {/* Historical & Synthetic Stress Simulator */}
            <div className="min-w-0 rounded-[3px] border border-[#192638] bg-[#060b13] p-4 lg:col-span-7">
              <div className="mb-3">
                <h3 className="text-sm font-bold text-[#e6edf7]">
                  Historical &amp; Synthetic Drawdown Stress Simulator
                </h3>
                <p className="text-[11px] text-[#7489a6]">
                  Select a market regime to replay current weights against realized factor covariance
                </p>
              </div>

              <div
                className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
                role="group"
                aria-label="Stress test regime scenarios"
              >
                {STRESS_SCENARIOS.map((sc) => {
                  const active = sc.id === activeScenario.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setScenarioId(sc.id)}
                      className={`min-h-[46px] rounded-[2px] border p-2.5 text-left transition-colors ${
                        active
                          ? 'border-[#22d3ee] bg-[#22d3ee]/12 text-[#e6edf7]'
                          : 'border-[#192638] bg-[#080e18] text-[#96a8c1] hover:border-[#2b405d]'
                      }`}
                    >
                      <div className="text-[11px] font-bold">{sc.name}</div>
                      <div className="tnum mt-0.5 text-[10px] text-[#7489a6]">{sc.period}</div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-[2px] border border-[#192638] bg-[#080e18] p-4">
                <p className="text-xs text-[#96a8c1]">{activeScenario.shockSummary}</p>

                <div className="tnum mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-[2px] border border-[#152132] bg-[#060b13] p-2.5">
                    <div className="text-[10px] text-[#7489a6] uppercase">Portfolio Impact</div>
                    <div className="mt-1 text-base font-bold text-[#fb7185]">
                      {activeScenario.portfolioImpactPct.toFixed(1)}%
                    </div>
                    <div className="text-[10px] text-[#96a8c1]">
                      {formatUsd(activeScenario.dollarImpact)}
                    </div>
                  </div>

                  <div className="rounded-[2px] border border-[#152132] bg-[#060b13] p-2.5">
                    <div className="text-[10px] text-[#7489a6] uppercase">SPY Benchmark</div>
                    <div className="mt-1 text-base font-bold text-[#a78bfa]">
                      {activeScenario.spyImpactPct.toFixed(1)}%
                    </div>
                    <div className="text-[10px] text-[#34d399]">
                      Spread:{' '}
                      {activeScenario.portfolioImpactPct - activeScenario.spyImpactPct >= 0
                        ? '+'
                        : ''}
                      {(activeScenario.portfolioImpactPct - activeScenario.spyImpactPct).toFixed(1)}
                      %
                    </div>
                  </div>

                  <div className="rounded-[2px] border border-[#152132] bg-[#060b13] p-2.5">
                    <div className="text-[10px] text-[#7489a6] uppercase">1D VaR (95%)</div>
                    <div className="mt-1 text-base font-bold text-[#fbbf24]">
                      {activeScenario.var95.toFixed(2)}%
                    </div>
                    <div className="text-[10px] text-[#7489a6]">Regime vol</div>
                  </div>

                  <div className="rounded-[2px] border border-[#152132] bg-[#060b13] p-2.5">
                    <div className="text-[10px] text-[#7489a6] uppercase">1D CVaR (99%)</div>
                    <div className="mt-1 text-base font-bold text-[#fb7185]">
                      {activeScenario.cvar99.toFixed(2)}%
                    </div>
                    <div className="text-[10px] text-[#7489a6]">Expected tail</div>
                  </div>
                </div>

                <div className="tnum mt-4 grid gap-2 border-t border-[#152132] pt-3 text-xs sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-[2px] bg-[#34d399]/8 px-3 py-2">
                    <span className="text-[#96a8c1]">Most Resilient</span>
                    <span className="font-bold text-[#34d399]">
                      {activeScenario.resilientTicker} ({activeScenario.resilientDelta})
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-[2px] bg-[#fb7185]/8 px-3 py-2">
                    <span className="text-[#96a8c1]">Largest Drawdown</span>
                    <span className="font-bold text-[#fb7185]">
                      {activeScenario.exposedTicker} ({activeScenario.exposedDelta})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tax-Loss Harvesting & Wash-Sale Guard */}
            <div className="flex min-w-0 flex-col justify-between rounded-[3px] border border-[#192638] bg-[#060b13] p-4 lg:col-span-5">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#e6edf7]">
                      IRC §1091 Wash-Sale Guard
                    </h3>
                    <p className="text-[11px] text-[#7489a6]">
                      Cross-account 61-day window (±30D) lot scanner
                    </p>
                  </div>
                  <ShieldAlert className="h-4 w-4 text-[#22d3ee]" aria-hidden="true" />
                </div>

                <div className="space-y-3">
                  {WASH_SALE_LOTS.map((lot) => {
                    const isClear = lot.washWindowStatus === 'CLEAR';
                    return (
                      <div
                        key={`${lot.ticker}-${lot.lotDate}`}
                        className="tnum rounded-[2px] border border-[#192638] bg-[#080e18] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#e6edf7]">{lot.ticker}</span>
                            <span className="text-[11px] text-[#7489a6]">{lot.lotDate}</span>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-[10px] font-bold ${
                              isClear
                                ? 'bg-[#34d399]/15 text-[#34d399]'
                                : 'bg-[#fbbf24]/15 text-[#fbbf24]'
                            }`}
                          >
                            {isClear ? (
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            )}
                            {isClear ? 'HARVEST CLEAR' : `LOCKED ${lot.daysRemaining}D`}
                          </span>
                        </div>

                        <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
                          <div>
                            <div className="text-[#7489a6]">Unrealized Loss</div>
                            <div className="font-semibold text-[#fb7185]">
                              {formatUsd(lot.unrealizedLoss)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[#7489a6]">Est. Tax Offset (32%)</div>
                            <div className="font-semibold text-[#34d399]">
                              +{formatUsd(lot.taxSavingsEst)}
                            </div>
                          </div>
                        </div>

                        <div className="mt-2 border-t border-[#152132] pt-2 text-[11px] text-[#96a8c1]">
                          Non-identical proxy: <strong className="text-[#22d3ee]">{lot.proxyCandidate}</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 rounded-[2px] border border-[#22d3ee]/25 bg-[#22d3ee]/6 p-3 text-[11px] text-[#96a8c1]">
                Checks fills across taxable brokerage, IRA, and Roth IRA ledgers locally so you
                never trigger an accidental cross-account wash sale.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
