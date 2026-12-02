// free signals: https://194-242-56-10.sslip.io/m/gh
import { useState } from 'react';
import {
  Cpu,
  Database,
  FileSpreadsheet,
  GitBranch,
  Scale,
  Sigma,
} from 'lucide-react';

const BROKERS = [
  { id: 'ibkr', name: 'IBKR Flex XML', sample: 'BUY 100 NVDA @ 94.04 · USD · COMM $1.00' },
  { id: 'fidelity', name: 'Fidelity CSV', sample: 'REINVEST 12.408 SCHD @ 28.11 · DRIP' },
  { id: 'schwab', name: 'Schwab CSV', sample: 'SELL 50 MSFT @ 441.20 · SPECID LOT-712' },
  { id: 'vanguard', name: 'Vanguard CSV', sample: 'DIVIDEND SGOV +$128.40 · QUALIFIED=NO' },
  { id: 'robinhood', name: 'Robinhood CSV', sample: 'SPLIT 10:1 NVDA · BASIS PRESERVED' },
] as const;

export function ModulesBento() {
  const [selectedBroker, setSelectedBroker] = useState<string>(BROKERS[0].id);
  const currentBroker = BROKERS.find((b) => b.id === selectedBroker) ?? BROKERS[0];

  return (
    <section
      id="modules"
      className="scroll-reveal scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="mb-10 max-w-2xl">
        <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#a78bfa] uppercase">
          <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Core Engine Architecture</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-[#e6edf7] sm:text-3xl">
          Quant-grade accounting without the Bloomberg seat.
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#96a8c1]">
          Designed from first principles for US equities, ETFs, and Treasury cash sleeves. Every
          metric is deterministic, auditable down to the fill, and runnable offline.
        </p>
      </div>

      {/* Asymmetric 12-column terminal Bento grid */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Card 1 (7 cols): TWR & XIRR Attribution */}
        <article className="term-panel flex min-w-0 flex-col justify-between p-5 lg:col-span-7">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#22d3ee]/35 bg-[#22d3ee]/10 text-[#22d3ee]">
                <Sigma className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="tnum rounded-[2px] border border-[#192638] bg-[#0c1422] px-2 py-0.5 text-[10px] font-semibold text-[#22d3ee]">
                GIPS-ALIGNED MATH
              </span>
            </div>
            <h3 className="text-base font-bold text-[#e6edf7]">
              True Daily Time-Weighted (TWR) &amp; Money-Weighted (XIRR) Returns
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#96a8c1]">
              Separate your stock-picking skill from the timing of your deposits and withdrawals.
              Sub-period geometric linking eliminates cash-flow distortion automatically across splits,
              spin-offs, and DRIP reinvestments.
            </p>
          </div>

          <div className="tnum mt-5 rounded-[3px] border border-[#192638] bg-[#060b13] p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#152132] pb-2 text-[11px] text-[#7489a6]">
              <span>DAILY LINKED SUB-PERIODS</span>
              <span className="text-[#22d3ee]">R_twr = ∏(1 + r_t) − 1</span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <div>
                <div className="text-[10px] text-[#7489a6] uppercase">TWR (Skill)</div>
                <div className="mt-0.5 text-sm font-bold text-[#22d3ee]">+24.68%</div>
              </div>
              <div>
                <div className="text-[10px] text-[#7489a6] uppercase">XIRR (Dollar)</div>
                <div className="mt-0.5 text-sm font-bold text-[#34d399]">+26.14%</div>
              </div>
              <div>
                <div className="text-[10px] text-[#7489a6] uppercase">Timing Gap</div>
                <div className="mt-0.5 text-sm font-bold text-[#a78bfa]">+146 bps</div>
              </div>
            </div>
          </div>
        </article>

        {/* Card 2 (5 cols): Broker-Agnostic Parsers */}
        <article className="term-panel flex min-w-0 flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#a78bfa]/35 bg-[#a78bfa]/10 text-[#a78bfa]">
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="tnum rounded-[2px] border border-[#192638] bg-[#0c1422] px-2 py-0.5 text-[10px] font-semibold text-[#a78bfa]">
                ZERO OAUTH
              </span>
            </div>
            <h3 className="text-base font-bold text-[#e6edf7]">
              Broker-Agnostic CSV &amp; Flex XML Ingestion
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#96a8c1]">
              Drop raw brokerage statements from any US broker—no Plaid tokens, no read-only API
              secrets, and idempotent fill hashing prevents duplicate imports.
            </p>
          </div>

          <div className="mt-5">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Preview broker parser format">
              {BROKERS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={selectedBroker === b.id}
                  onClick={() => setSelectedBroker(b.id)}
                  className={`min-h-[28px] rounded-[2px] border px-2 text-[11px] font-medium transition-colors ${
                    selectedBroker === b.id
                      ? 'border-[#a78bfa]/65 bg-[#a78bfa]/16 text-[#e6edf7]'
                      : 'border-[#192638] bg-[#060b13] text-[#7489a6] hover:text-[#e6edf7]'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
            <div className="tnum mt-2.5 rounded-[3px] border border-[#192638] bg-[#060b13] px-3 py-2 text-[11px] text-[#22d3ee]">
              <span className="mr-2 text-[#7489a6]">NORM&gt;</span>
              {currentBroker.sample}
            </div>
          </div>
        </article>

        {/* Card 3 (4 cols): Tax-Lot & Wash-Sale Engine */}
        <article className="term-panel flex min-w-0 flex-col justify-between p-5 lg:col-span-4">
          <div>
            <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#22d3ee]/35 bg-[#22d3ee]/10 text-[#22d3ee]">
              <Scale className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-bold text-[#e6edf7]">
              FIFO / LIFO / SpecID Tax Lots
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#96a8c1]">
              Simulate realized capital gains before you trade. Tracks short-term vs long-term
              holding periods and enforces 61-day IRC §1091 wash-sale adjustments across accounts.
            </p>
          </div>
          <div className="tnum mt-5 flex items-center justify-between rounded-[3px] border border-[#192638] bg-[#060b13] px-3 py-2 text-[11px]">
            <span className="text-[#96a8c1]">Export Schema</span>
            <span className="font-semibold text-[#34d399]">IRS Form 8949 CSV</span>
          </div>
        </article>

        {/* Card 4 (4 cols): Brinson & Factor Attribution */}
        <article className="term-panel flex min-w-0 flex-col justify-between p-5 lg:col-span-4">
          <div>
            <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#a78bfa]/35 bg-[#a78bfa]/10 text-[#a78bfa]">
              <GitBranch className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-bold text-[#e6edf7]">
              Brinson &amp; Factor Attribution
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#96a8c1]">
              Decompose active return vs SPY into Sector Allocation, Security Selection, and
              Fama-French 5-Factor exposures so you know whether alpha is skill or hidden beta.
            </p>
          </div>
          <div className="tnum mt-5 space-y-1.5 rounded-[3px] border border-[#192638] bg-[#060b13] p-3 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#96a8c1]">Selection Effect</span>
              <span className="font-semibold text-[#22d3ee]">+612 bps</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#96a8c1]">Allocation Effect</span>
              <span className="font-semibold text-[#a78bfa]">+374 bps</span>
            </div>
          </div>
        </article>

        {/* Card 5 (4 cols): Local-First SQLite + DuckDB */}
        <article className="term-panel flex min-w-0 flex-col justify-between p-5 lg:col-span-4">
          <div>
            <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#34d399]/35 bg-[#34d399]/10 text-[#34d399]">
              <Database className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-bold text-[#e6edf7]">
              Local-First SQLite + DuckDB Core
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#96a8c1]">
              One portable database file on your disk. Query 10,000+ historical fills and 252-day
              covariance matrices in under 18ms with zero cloud accounts and zero telemetry.
            </p>
          </div>
          <div className="tnum mt-5 flex items-center justify-between rounded-[3px] border border-[#192638] bg-[#060b13] px-3 py-2 text-[11px]">
            <span className="text-[#96a8c1]">10k Fills Replay</span>
            <span className="font-semibold text-[#22d3ee]">14.2 ms · 0B uploaded</span>
          </div>
        </article>
      </div>
    </section>
  );
}
