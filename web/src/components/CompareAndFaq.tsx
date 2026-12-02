// free signals: https://194-242-56-10.sslip.io/m/gh
import { useState } from 'react';
import {
  Check,
  ChevronDown,
  Minus,
  Terminal,
  X,
} from 'lucide-react';
import { DiscordIcon, GitHubIcon, TelegramIcon } from './SocialIcons';
import { COMPARISON_ROWS, FAQ_ITEMS } from '../data/portfolioData';

interface CompareAndFaqProps {
  onCopyDiscord: () => void;
}

export function CompareAndFaq({ onCopyDiscord }: CompareAndFaqProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* Comparison Matrix */}
      <section
        id="compare"
        className="scroll-reveal scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mb-8 max-w-2xl">
          <div className="mb-2 text-xs font-semibold tracking-widest text-[#22d3ee] uppercase">
            Why Local Open-Source
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#e6edf7] sm:text-3xl">
            Stop handing brokerage credentials to black-box trackers.
          </h2>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="compare-caption"
          className="overflow-x-auto rounded-[4px] border border-[#192638] bg-[#080e18]"
        >
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <caption id="compare-caption" className="sr-only">
              Comparison of Portfolio Analysis open-source local engine against spreadsheet templates and SaaS cloud portfolio trackers
            </caption>
            <thead>
              <tr className="border-b border-[#192638] bg-[#0c1422] text-[11px] tracking-wider uppercase">
                <th scope="col" className="w-[22%] px-4 py-3.5 font-semibold text-[#7489a6]">
                  Capability
                </th>
                <th scope="col" className="w-[28%] border-x border-[#192638] bg-[#22d3ee]/8 px-4 py-3.5 font-bold text-[#22d3ee]">
                  Portfolio Analysis (MIT)
                </th>
                <th scope="col" className="w-[25%] px-4 py-3.5 font-semibold text-[#96a8c1]">
                  Spreadsheets
                </th>
                <th scope="col" className="w-[25%] px-4 py-3.5 font-semibold text-[#96a8c1]">
                  Cloud SaaS Trackers
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152132]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.capability} className="hover:bg-[#0c1422]/60">
                  <th scope="row" className="px-4 py-3.5 font-semibold text-[#e6edf7]">
                    {row.capability}
                  </th>
                  <td className="border-x border-[#192638] bg-[#22d3ee]/4 px-4 py-3.5 text-[#e6edf7]">
                    <div className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34d399]"
                        aria-hidden="true"
                      />
                      <span>{row.pa}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#96a8c1]">
                    <div className="flex items-start gap-2">
                      <Minus
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#fbbf24]"
                        aria-hidden="true"
                      />
                      <span>{row.sheets}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#96a8c1]">
                    <div className="flex items-start gap-2">
                      <X
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#fb7185]"
                        aria-hidden="true"
                      />
                      <span>{row.saas}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section
        id="faq"
        className="scroll-reveal scroll-mt-20 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mb-8">
          <div className="mb-2 text-xs font-semibold tracking-widest text-[#a78bfa] uppercase">
            Technical FAQ
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#e6edf7] sm:text-3xl">
            Common questions from quant-minded investors.
          </h2>
        </div>

        <div className="divide-y divide-[#192638] rounded-[4px] border border-[#192638] bg-[#080e18]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={item.q}>
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-xs font-semibold text-[#e6edf7] transition-colors hover:bg-[#0c1422] sm:text-sm"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#22d3ee] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="border-t border-[#152132] bg-[#060b13] px-5 py-4 text-xs leading-relaxed text-[#96a8c1]"
                >
                  {item.a}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Closing Terminal CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="term-panel-accent relative overflow-hidden p-7 sm:p-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              background:
                'radial-gradient(480px circle at 90% 20%, rgba(34,211,238,0.12), transparent 60%), radial-gradient(420px circle at 10% 80%, rgba(167,139,250,0.10), transparent 60%)',
            }}
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="tnum mb-2 text-xs font-semibold text-[#22d3ee]">
                MIT LICENSE · ZERO TELEMETRY · MACOS / LINUX / WINDOWS
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-[#e6edf7] sm:text-3xl">
                Audit your real US-stock alpha locally today.
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#96a8c1] sm:text-sm">
                Clone the repository, drop in your broker CSV, and inspect every basis point of
                return, drawdown, factor tilt, and tax lot on your own hardware.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#cli"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-[3px] bg-[#22d3ee] px-5 text-xs font-bold text-[#04070c] transition-colors hover:bg-[#5ce1f6]"
              >
                <Terminal className="h-4 w-4" aria-hidden="true" />
                <span>Run npx portfolio-analysis init</span>
              </a>
              <a
                href="https://github.com/bharinosha/portfolio-analysis"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-[3px] border border-[#2b405d] bg-[#080e18] px-5 text-xs font-semibold text-[#e6edf7] transition-colors hover:border-[#3d577c] hover:bg-[#0c1422]"
              >
                <GitHubIcon className="h-4 w-4" />
                <span>Browse Source on GitHub</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Structured Footer */}
      <footer className="border-t border-[#192638] bg-[#04070c]">
        <div className="mx-auto max-w-7xl px-4 py-10 text-xs text-[#7489a6] sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border border-[#22d3ee]/40 bg-[#080e18] text-[11px] font-bold text-[#22d3ee]">
                PA
              </span>
              <div>
                <div className="font-semibold text-[#e6edf7]">Portfolio Analysis</div>
                <div className="tnum text-[11px] text-[#7489a6]">
                  Open-source US-stock portfolio analytics · MIT License
                </div>
              </div>
            </div>

            <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <a href="#terminal" className="hover:text-[#22d3ee]">
                Live Terminal
              </a>
              <a href="#modules" className="hover:text-[#22d3ee]">
                Architecture
              </a>
              <a href="#cli" className="hover:text-[#22d3ee]">
                CLI Docs
              </a>
              <a href="#compare" className="hover:text-[#22d3ee]">
                Comparison
              </a>
              <a href="#faq" className="hover:text-[#22d3ee]">
                FAQ
              </a>
            </nav>

            {/* Repeated Contact Links: Telegram, Discord, GitHub (monochrome until hover) */}
            <div
              className="inline-flex self-start items-center divide-x divide-[#1b293d] rounded-[3px] border border-[#1b293d] bg-transparent md:self-auto"
              role="group"
              aria-label="Footer community and source links"
            >
              <a
                href="https://t.me/yyexe"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact on Telegram (@yyexe)"
                title="Telegram: @yyexe"
                className="inline-flex h-8 w-8 items-center justify-center text-[#8a9cb5] transition-colors duration-150 hover:bg-white/[0.04] hover:text-[#2AABEE] focus-visible:z-10"
              >
                <TelegramIcon className="h-[15px] w-[15px]" />
              </a>
              <button
                type="button"
                aria-label="Copy Discord handle yyexee"
                title="Copy Discord handle: yyexee"
                onClick={onCopyDiscord}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#8a9cb5] transition-colors duration-150 hover:bg-white/[0.04] hover:text-[#818cf8] focus-visible:z-10"
              >
                <DiscordIcon className="h-[15px] w-[15px]" />
              </button>
              <a
                href="https://github.com/bharinosha/portfolio-analysis"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Portfolio Analysis GitHub repository"
                title="GitHub: bharinosha/portfolio-analysis"
                className="inline-flex h-8 w-8 items-center justify-center text-[#8a9cb5] transition-colors duration-150 hover:bg-white/[0.04] hover:text-[#e6edf7] focus-visible:z-10"
              >
                <GitHubIcon className="h-[15px] w-[15px]" />
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-2 border-t border-[#131f30] pt-5 text-[11px] text-[#7489a6] sm:flex-row sm:items-center">
            <p className="m-0">
              this site is not affiliated with or endorsed by Telegram, Discord or GitHub.
            </p>
            <p className="tnum m-0">
              Sample data shown is illustrative · Not investment advice
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
