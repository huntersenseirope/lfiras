// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { CLI_SNIPPETS, type CliSnippet } from '../data/portfolioData';

const INSTALL_METHODS = [
  { id: 'npx', label: 'npx', cmd: 'npx portfolio-analysis@latest init' },
  { id: 'pipx', label: 'pipx', cmd: 'pipx install portfolio-analysis && pa init' },
  { id: 'docker', label: 'Docker', cmd: 'docker run -p 4173:4173 -v ~/.pa:/data ghcr.io/bharinosha/portfolio-analysis' },
  { id: 'cargo', label: 'Cargo', cmd: 'cargo install portfolio-analysis-cli && pa serve' },
] as const;

const TONE_CLASS: Record<NonNullable<CliSnippet['lines'][number]['tone']>, string> = {
  cyan: 'text-[#22d3ee]',
  violet: 'text-[#a78bfa]',
  gain: 'text-[#34d399]',
  loss: 'text-[#fb7185]',
  warn: 'text-[#fbbf24]',
  muted: 'text-[#7489a6]',
  plain: 'text-[#e6edf7]',
};

export function CliWorkflow() {
  const [installId, setInstallId] = useState<string>('npx');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeSnippetId, setActiveSnippetId] = useState<CliSnippet['id']>('summary');

  const activeInstall = INSTALL_METHODS.find((m) => m.id === installId) ?? INSTALL_METHODS[0];
  const activeSnippet = CLI_SNIPPETS.find((s) => s.id === activeSnippetId) ?? CLI_SNIPPETS[0];

  const copyCommand = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <section
      id="cli"
      className="scroll-reveal scroll-mt-20 border-y border-[#152132] bg-[#060b13]/80 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Setup & 3-Step Pipeline */}
          <div className="min-w-0 lg:col-span-5">
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#22d3ee] uppercase">
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CLI &amp; Self-Hosted Pipeline</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[#e6edf7] sm:text-3xl">
              From broker CSV to live terminal in under 60 seconds.
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#96a8c1]">
              Script every report from your shell or launch the bundled local web UI on{' '}
              <code className="rounded-[2px] border border-[#192638] bg-[#0c1422] px-1.5 py-0.5 text-[#22d3ee]">
                localhost:4173
              </code>
              . Export JSON, Parquet, or institutional PDF tearsheets cleanly in CI or cron.
            </p>

            {/* Install Command Box */}
            <div className="mt-6 overflow-hidden rounded-[4px] border border-[#192638] bg-[#04070c]">
              <div
                className="flex items-center gap-1 border-b border-[#192638] bg-[#0c1422] px-2 py-1.5"
                role="group"
                aria-label="Choose installation method"
              >
                {INSTALL_METHODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={installId === m.id}
                    onClick={() => setInstallId(m.id)}
                    className={`min-h-[28px] rounded-[2px] px-2.5 text-[11px] font-semibold transition-colors ${
                      installId === m.id
                        ? 'bg-[#22d3ee]/16 text-[#22d3ee]'
                        : 'text-[#7489a6] hover:text-[#e6edf7]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                <code className="min-w-0 overflow-x-auto text-xs whitespace-nowrap text-[#e6edf7]">
                  <span className="mr-2 select-none text-[#22d3ee]">$</span>
                  {activeInstall.cmd}
                </code>
                <button
                  type="button"
                  onClick={() => copyCommand(activeInstall.cmd, 'install')}
                  aria-label="Copy install command"
                  className="inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-[2px] border border-[#192638] bg-[#080e18] px-2.5 text-[11px] font-medium text-[#96a8c1] transition-colors hover:border-[#22d3ee]/50 hover:text-[#22d3ee]"
                >
                  {copiedKey === 'install' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34d399]" aria-hidden="true" />
                      <span className="text-[#34d399]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 3-step pipeline */}
            <ol className="mt-6 space-y-3 text-xs">
              <li className="flex gap-3 rounded-[3px] border border-[#152132] bg-[#080e18] p-3">
                <span className="tnum font-bold text-[#22d3ee]">01</span>
                <div>
                  <div className="font-semibold text-[#e6edf7]">Import brokerage statements</div>
                  <div className="mt-0.5 text-[#96a8c1]">
                    <code>pa import ./ibkr-2026.xml ./fidelity.csv</code> — deduplicated into SQLite.
                  </div>
                </div>
              </li>
              <li className="flex gap-3 rounded-[3px] border border-[#152132] bg-[#080e18] p-3">
                <span className="tnum font-bold text-[#a78bfa]">02</span>
                <div>
                  <div className="font-semibold text-[#e6edf7]">Sync splits, dividends &amp; FF5 factors</div>
                  <div className="mt-0.5 text-[#96a8c1]">
                    <code>pa sync --prices yahoo --factors french</code> — cached locally for offline runs.
                  </div>
                </div>
              </li>
              <li className="flex gap-3 rounded-[3px] border border-[#152132] bg-[#080e18] p-3">
                <span className="tnum font-bold text-[#34d399]">03</span>
                <div>
                  <div className="font-semibold text-[#e6edf7]">Inspect in shell or local browser UI</div>
                  <div className="mt-0.5 text-[#96a8c1]">
                    <code>pa serve</code> opens the interactive terminal UI; <code>pa summary</code> prints ANSI tables.
                  </div>
                </div>
              </li>
            </ol>
          </div>

          {/* Right Column: Interactive ANSI CLI Preview */}
          <div className="min-w-0 lg:col-span-7">
            <div className="term-panel-accent overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#192638] bg-[#0c1422] px-3.5 py-2.5">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Preview CLI command output"
                >
                  {CLI_SNIPPETS.map((sn) => (
                    <button
                      key={sn.id}
                      type="button"
                      aria-pressed={activeSnippetId === sn.id}
                      onClick={() => setActiveSnippetId(sn.id)}
                      className={`min-h-[28px] rounded-[2px] border px-2.5 text-[11px] font-semibold transition-colors ${
                        activeSnippetId === sn.id
                          ? 'border-[#22d3ee]/60 bg-[#22d3ee]/14 text-[#22d3ee]'
                          : 'border-[#192638] bg-[#060b13] text-[#7489a6] hover:text-[#e6edf7]'
                      }`}
                    >
                      {sn.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => copyCommand(activeSnippet.command, 'snippet')}
                  aria-label={`Copy command ${activeSnippet.command}`}
                  className="inline-flex min-h-[28px] items-center gap-1.5 rounded-[2px] border border-[#192638] bg-[#060b13] px-2 text-[11px] text-[#96a8c1] hover:border-[#2b405d] hover:text-[#e6edf7]"
                >
                  {copiedKey === 'snippet' ? (
                    <>
                      <Check className="h-3 w-3 text-[#34d399]" aria-hidden="true" />
                      <span className="text-[#34d399]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy cmd</span>
                    </>
                  )}
                </button>
              </div>

              <div className="tnum overflow-x-auto bg-[#04070c] p-4 sm:p-5">
                <div className="mb-3 flex items-center gap-2 text-xs text-[#e6edf7]">
                  <span className="font-bold text-[#22d3ee]">$</span>
                  <span>{activeSnippet.command}</span>
                </div>
                <pre className="m-0 font-mono text-[11.5px] leading-[1.65] sm:text-xs">
                  {activeSnippet.lines.map((line, i) => (
                    <div key={i} className={TONE_CLASS[line.tone ?? 'plain']}>
                      {line.text || '\u00A0'}
                    </div>
                  ))}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
