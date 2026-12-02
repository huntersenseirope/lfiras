// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Database,
  Lock,
  Terminal,
} from 'lucide-react';
import { DiscordIcon, GitHubIcon } from './components/SocialIcons';
import { Navbar } from './components/Navbar';
import { HeroTerminal } from './components/HeroTerminal';
import { TerminalWorkstation } from './components/TerminalWorkstation';
import { ModulesBento } from './components/ModulesBento';
import { CliWorkflow } from './components/CliWorkflow';
import { CompareAndFaq } from './components/CompareAndFaq';

const QUICK_CMD = 'npx portfolio-analysis@latest init';
const DISCORD_HANDLE = 'yyexee';

function copyTextSafe(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => {
      const prev = document.activeElement as HTMLElement | null;
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      prev?.focus({ preventScroll: true });
    });
  }
  const prev = document.activeElement as HTMLElement | null;
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  prev?.focus({ preventScroll: true });
  return Promise.resolve();
}

export function App() {
  const [copiedHero, setCopiedHero] = useState(false);
  const [discordToastOpen, setDiscordToastOpen] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleCopyDiscord = useCallback(() => {
    void copyTextSafe(DISCORD_HANDLE);
    setDiscordToastOpen(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setDiscordToastOpen(false);
    }, 2400);
  }, []);

  const handleHeroCopy = async () => {
    await copyTextSafe(QUICK_CMD);
    setCopiedHero(true);
    window.setTimeout(() => setCopiedHero(false), 1800);
  };

  return (
    <div id="top" className="min-h-screen bg-[#04070c] text-[#e6edf7]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar onCopyDiscord={handleCopyDiscord} />

      <main>
        {/* HERO COMMAND DECK */}
        <section className="terminal-grid-bg hero-atmosphere relative border-b border-[#152132]">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
              {/* Left 5 cols: Value Prop + CLI Copy + CTAs */}
              <div className="min-w-0 lg:col-span-5">
                <div className="mb-4 inline-flex items-center gap-2 rounded-[2px] border border-[#22d3ee]/35 bg-[#080e18] px-2.5 py-1 text-[11px] font-semibold text-[#22d3ee]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22d3ee]" aria-hidden="true" />
                  <span>OPEN SOURCE · MIT · US EQUITIES</span>
                </div>

                <h1
                  id="main-content"
                  tabIndex={-1}
                  className="text-3xl font-bold tracking-tight text-[#e6edf7] outline-none sm:text-4xl lg:text-[2.85rem] lg:leading-[1.09]"
                >
                  US-stock portfolio analytics, built like a{' '}
                  <span className="text-[#22d3ee]">trading terminal</span>.
                </h1>

                <p className="mt-4 text-sm leading-relaxed text-[#96a8c1]">
                  Audit true daily TWR/XIRR, Fama-French 5-factor tilts, correlation matrices, and
                  IRC §1091 wash-sale tax lots directly from broker CSVs. Local SQLite engine—zero
                  cloud lock-in, zero account linking.
                </p>

                {/* Primary copyable CLI bar */}
                <div className="mt-6 flex items-center justify-between gap-2 rounded-[3px] border border-[#2b405d] bg-[#080e18] p-1.5 pl-3.5">
                  <code className="tnum min-w-0 overflow-x-auto text-[11px] whitespace-nowrap text-[#e6edf7] sm:text-xs">
                    <span className="mr-2 select-none text-[#22d3ee]">$</span>
                    {QUICK_CMD}
                  </code>
                  <button
                    type="button"
                    onClick={handleHeroCopy}
                    aria-label="Copy quickstart CLI command"
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-[2px] bg-[#22d3ee] px-3 text-xs font-bold text-[#04070c] transition-colors hover:bg-[#5ce1f6]"
                  >
                    {copiedHero ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Secondary Action Links */}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a
                    href="#terminal"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-[3px] border border-[#22d3ee]/45 bg-[#22d3ee]/10 px-4 text-xs font-semibold text-[#22d3ee] transition-colors hover:bg-[#22d3ee]/18"
                  >
                    <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Explore Live Workstation</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="https://github.com/bharinosha/portfolio-analysis"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-[3px] border border-[#192638] bg-[#080e18] px-4 text-xs font-semibold text-[#e6edf7] transition-colors hover:border-[#2b405d] hover:bg-[#0c1422]"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                  </a>
                </div>

                {/* Compact Engineering Proof Strip */}
                <ul className="tnum mt-7 grid grid-cols-1 gap-x-4 gap-y-2 border-t border-[#152132] pt-5 text-[11px] text-[#96a8c1] sm:grid-cols-2">
                  <li className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#34d399]" aria-hidden="true" />
                    <span>100% local · Zero telemetry</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Database className="h-3.5 w-3.5 shrink-0 text-[#22d3ee]" aria-hidden="true" />
                    <span>SQLite + DuckDB engine</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[#a78bfa]" aria-hidden="true">
                      //
                    </span>
                    <span>IBKR · Fidelity · Schwab CSV</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="font-bold text-[#22d3ee]" aria-hidden="true">
                      //
                    </span>
                    <span>Splits, DRIP &amp; Form 8949</span>
                  </li>
                </ul>
              </div>

              {/* Right 7 cols: Live Interactive Hero Terminal */}
              <div className="min-w-0 lg:col-span-7">
                <HeroTerminal />
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE MULTI-TAB WORKSTATION */}
        <TerminalWorkstation />

        {/* CORE ENGINE ARCHITECTURE BENTO */}
        <ModulesBento />

        {/* CLI & SELF-HOSTED PIPELINE */}
        <CliWorkflow />

        {/* COMPARISON MATRIX, FAQ & FOOTER */}
        <CompareAndFaq onCopyDiscord={handleCopyDiscord} />
      </main>

      {/* Discord handle copy toast */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`pointer-events-none fixed top-[72px] right-4 z-50 transition-all duration-150 ${
          discordToastOpen
            ? 'translate-y-0 opacity-100'
            : '-translate-y-2 opacity-0'
        }`}
      >
        {discordToastOpen && (
          <div className="inline-flex items-center gap-2 rounded-[3px] border border-[#2b405d] bg-[#080e18] px-3.5 py-2 text-xs font-semibold text-[#e6edf7] shadow-lg">
            <DiscordIcon className="h-3.5 w-3.5 shrink-0 text-[#818cf8]" />
            <span>copied: {DISCORD_HANDLE}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
