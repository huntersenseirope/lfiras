// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
export type TimeframeKey = '1M' | '6M' | 'YTD' | '1Y' | '3Y';
export type BenchmarkKey = 'SPY' | 'QQQ';

export interface EquityPoint {
  date: string;
  portfolio: number; // Indexed or dollar NAV
  portfolioPct: number; // Cumulative return %
  spyPct: number;
  qqqPct: number;
  drawdown: number; // Negative percentage
}

export interface TimeframeDataset {
  label: string;
  twr: number;
  spyReturn: number;
  qqqReturn: number;
  sharpe: number;
  sortino: number;
  maxDrawdown: number;
  betaSpy: number;
  betaQqq: number;
  volatility: number;
  points: EquityPoint[];
}

export interface TaxLot {
  id: string;
  acquired: string;
  shares: number;
  costBasis: number;
  term: 'LT' | 'ST';
  unrealizedPnl: number;
  unrealizedPct: number;
}

export interface Holding {
  ticker: string;
  name: string;
  sector: 'Semiconductors' | 'Software' | 'Financials' | 'Healthcare' | 'ETF / Dividend' | 'Cash / T-Bills';
  shares: number;
  avgCost: number;
  price: number;
  dayChangePct: number;
  marketValue: number;
  weightPct: number;
  unrealizedPnl: number;
  unrealizedPct: number;
  beta: number;
  dividendYield: number;
  spyCorr: number;
  contribBps: number;
  lots: TaxLot[];
}

export interface FactorExposure {
  code: string;
  name: string;
  portfolio: number;
  benchmark: number;
  tStat: number;
  note: string;
}

export interface StressScenario {
  id: string;
  name: string;
  period: string;
  shockSummary: string;
  portfolioImpactPct: number;
  spyImpactPct: number;
  dollarImpact: number;
  var95: number;
  cvar99: number;
  resilientTicker: string;
  resilientDelta: string;
  exposedTicker: string;
  exposedDelta: string;
}

export interface WashSaleLot {
  ticker: string;
  lotDate: string;
  unrealizedLoss: number;
  washWindowStatus: 'CLEAR' | 'ACTIVE_30D';
  daysRemaining: number;
  proxyCandidate: string;
  taxSavingsEst: number;
}

export interface CliSnippet {
  id: 'summary' | 'risk' | 'rebalance';
  command: string;
  label: string;
  lines: { text: string; tone?: 'cyan' | 'violet' | 'gain' | 'loss' | 'muted' | 'warn' | 'plain' }[];
}

export const PORTFOLIO_NAV = 428940.6;

export const TICKER_TAPE = [
  { symbol: 'SPY', value: '604.28', delta: '+14.82% YTD', positive: true },
  { symbol: 'QQQ', value: '518.94', delta: '+21.34% YTD', positive: true },
  { symbol: 'NVDA', value: '142.60', delta: '+2.18% 1D', positive: true },
  { symbol: 'MSFT', value: '446.80', delta: '+0.64% 1D', positive: true },
  { symbol: 'BRK.B', value: '468.15', delta: '+0.41% 1D', positive: true },
  { symbol: 'VIX', value: '13.42', delta: '-4.28% 1D', positive: false },
  { symbol: 'US10Y', value: '4.18%', delta: '-3 bps', positive: false },
  { symbol: 'PORTFOLIO TWR', value: '+24.68%', delta: 'α +9.86% vs SPY', positive: true },
  { symbol: 'SHARPE', value: '1.94', delta: 'LOCAL ENGINE · SQLITE', positive: true },
];

export const TIMEFRAME_DATA: Record<TimeframeKey, TimeframeDataset> = {
  '1M': {
    label: '1 Month',
    twr: 4.12,
    spyReturn: 2.38,
    qqqReturn: 3.15,
    sharpe: 2.31,
    sortino: 3.12,
    maxDrawdown: -1.84,
    betaSpy: 0.88,
    betaQqq: 0.72,
    volatility: 11.4,
    points: [
      { date: 'Nov 14', portfolio: 411960, portfolioPct: 0.0, spyPct: 0.0, qqqPct: 0.0, drawdown: 0.0 },
      { date: 'Nov 18', portfolio: 414820, portfolioPct: 0.69, spyPct: 0.42, qqqPct: 0.58, drawdown: 0.0 },
      { date: 'Nov 20', portfolio: 413150, portfolioPct: 0.29, spyPct: 0.11, qqqPct: -0.14, drawdown: -0.4 },
      { date: 'Nov 22', portfolio: 417940, portfolioPct: 1.45, spyPct: 0.85, qqqPct: 1.12, drawdown: 0.0 },
      { date: 'Nov 26', portfolio: 420680, portfolioPct: 2.12, spyPct: 1.24, qqqPct: 1.65, drawdown: 0.0 },
      { date: 'Nov 29', portfolio: 418210, portfolioPct: 1.52, spyPct: 0.96, qqqPct: 1.21, drawdown: -0.59 },
      { date: 'Dec 02', portfolio: 412940, portfolioPct: 0.24, spyPct: 0.34, qqqPct: 0.22, drawdown: -1.84 },
      { date: 'Dec 04', portfolio: 419550, portfolioPct: 1.84, spyPct: 1.18, qqqPct: 1.54, drawdown: -0.27 },
      { date: 'Dec 06', portfolio: 422890, portfolioPct: 2.65, spyPct: 1.62, qqqPct: 2.19, drawdown: 0.0 },
      { date: 'Dec 09', portfolio: 424730, portfolioPct: 3.1, spyPct: 1.89, qqqPct: 2.48, drawdown: 0.0 },
      { date: 'Dec 11', portfolio: 426190, portfolioPct: 3.45, spyPct: 2.11, qqqPct: 2.86, drawdown: 0.0 },
      { date: 'Dec 14', portfolio: 428940, portfolioPct: 4.12, spyPct: 2.38, qqqPct: 3.15, drawdown: 0.0 },
    ],
  },
  '6M': {
    label: '6 Months',
    twr: 13.84,
    spyReturn: 8.92,
    qqqReturn: 11.46,
    sharpe: 1.88,
    sortino: 2.64,
    maxDrawdown: -6.18,
    betaSpy: 0.91,
    betaQqq: 0.74,
    volatility: 13.2,
    points: [
      { date: 'Jun 15', portfolio: 376790, portfolioPct: 0.0, spyPct: 0.0, qqqPct: 0.0, drawdown: 0.0 },
      { date: 'Jul 01', portfolio: 386410, portfolioPct: 2.55, spyPct: 1.84, qqqPct: 2.71, drawdown: 0.0 },
      { date: 'Jul 16', portfolio: 394820, portfolioPct: 4.78, spyPct: 3.12, qqqPct: 4.34, drawdown: 0.0 },
      { date: 'Aug 05', portfolio: 370420, portfolioPct: -1.69, spyPct: -2.41, qqqPct: -3.85, drawdown: -6.18 },
      { date: 'Aug 20', portfolio: 388960, portfolioPct: 3.23, spyPct: 1.96, qqqPct: 2.62, drawdown: -1.48 },
      { date: 'Sep 06', portfolio: 382450, portfolioPct: 1.5, spyPct: 0.88, qqqPct: 1.15, drawdown: -3.13 },
      { date: 'Sep 23', portfolio: 398120, portfolioPct: 5.66, spyPct: 3.92, qqqPct: 4.98, drawdown: 0.0 },
      { date: 'Oct 10', portfolio: 405880, portfolioPct: 7.72, spyPct: 5.14, qqqPct: 6.72, drawdown: 0.0 },
      { date: 'Oct 28', portfolio: 401290, portfolioPct: 6.5, spyPct: 4.35, qqqPct: 5.84, drawdown: -1.13 },
      { date: 'Nov 12', portfolio: 414620, portfolioPct: 10.04, spyPct: 6.84, qqqPct: 8.95, drawdown: 0.0 },
      { date: 'Nov 28', portfolio: 421400, portfolioPct: 11.84, spyPct: 7.91, qqqPct: 10.22, drawdown: 0.0 },
      { date: 'Dec 14', portfolio: 428940, portfolioPct: 13.84, spyPct: 8.92, qqqPct: 11.46, drawdown: 0.0 },
    ],
  },
  YTD: {
    label: 'Year to Date',
    twr: 24.68,
    spyReturn: 14.82,
    qqqReturn: 21.34,
    sharpe: 1.94,
    sortino: 2.86,
    maxDrawdown: -8.42,
    betaSpy: 0.91,
    betaQqq: 0.76,
    volatility: 13.8,
    points: [
      { date: 'Jan 02', portfolio: 344030, portfolioPct: 0.0, spyPct: 0.0, qqqPct: 0.0, drawdown: 0.0 },
      { date: 'Feb 01', portfolio: 356920, portfolioPct: 3.75, spyPct: 2.15, qqqPct: 3.42, drawdown: 0.0 },
      { date: 'Mar 04', portfolio: 371480, portfolioPct: 7.98, spyPct: 5.44, qqqPct: 7.18, drawdown: 0.0 },
      { date: 'Apr 18', portfolio: 354120, portfolioPct: 2.93, spyPct: 1.92, qqqPct: 2.64, drawdown: -4.67 },
      { date: 'May 20', portfolio: 378250, portfolioPct: 9.95, spyPct: 6.82, qqqPct: 9.48, drawdown: 0.0 },
      { date: 'Jun 24', portfolio: 389610, portfolioPct: 13.25, spyPct: 9.14, qqqPct: 13.12, drawdown: 0.0 },
      { date: 'Jul 16', portfolio: 401820, portfolioPct: 16.8, spyPct: 11.05, qqqPct: 15.84, drawdown: 0.0 },
      { date: 'Aug 05', portfolio: 367980, portfolioPct: 6.96, spyPct: 4.62, qqqPct: 6.21, drawdown: -8.42 },
      { date: 'Sep 19', portfolio: 396440, portfolioPct: 15.23, spyPct: 10.48, qqqPct: 14.32, drawdown: -1.34 },
      { date: 'Oct 24', portfolio: 408920, portfolioPct: 18.86, spyPct: 12.14, qqqPct: 16.95, drawdown: 0.0 },
      { date: 'Nov 18', portfolio: 418650, portfolioPct: 21.69, spyPct: 13.68, qqqPct: 19.44, drawdown: 0.0 },
      { date: 'Dec 14', portfolio: 428940, portfolioPct: 24.68, spyPct: 14.82, qqqPct: 21.34, drawdown: 0.0 },
    ],
  },
  '1Y': {
    label: '1 Year',
    twr: 28.42,
    spyReturn: 18.26,
    qqqReturn: 24.91,
    sharpe: 2.02,
    sortino: 2.94,
    maxDrawdown: -8.42,
    betaSpy: 0.92,
    betaQqq: 0.77,
    volatility: 14.1,
    points: [
      { date: 'Dec 25', portfolio: 334010, portfolioPct: 0.0, spyPct: 0.0, qqqPct: 0.0, drawdown: 0.0 },
      { date: 'Jan 26', portfolio: 348900, portfolioPct: 4.46, spyPct: 2.84, qqqPct: 4.12, drawdown: 0.0 },
      { date: 'Feb 26', portfolio: 361450, portfolioPct: 8.22, spyPct: 5.62, qqqPct: 7.45, drawdown: 0.0 },
      { date: 'Mar 26', portfolio: 373880, portfolioPct: 11.94, spyPct: 8.15, qqqPct: 10.62, drawdown: 0.0 },
      { date: 'Apr 26', portfolio: 356210, portfolioPct: 6.65, spyPct: 4.38, qqqPct: 5.88, drawdown: -4.73 },
      { date: 'May 26', portfolio: 380420, portfolioPct: 13.89, spyPct: 9.76, qqqPct: 13.15, drawdown: 0.0 },
      { date: 'Jul 26', portfolio: 401820, portfolioPct: 20.3, spyPct: 14.08, qqqPct: 19.24, drawdown: 0.0 },
      { date: 'Aug 26', portfolio: 367980, portfolioPct: 10.17, spyPct: 7.42, qqqPct: 9.18, drawdown: -8.42 },
      { date: 'Sep 26', portfolio: 398120, portfolioPct: 19.19, spyPct: 13.55, qqqPct: 17.85, drawdown: -0.92 },
      { date: 'Oct 26', portfolio: 409850, portfolioPct: 22.71, spyPct: 15.22, qqqPct: 20.41, drawdown: 0.0 },
      { date: 'Nov 26', portfolio: 420680, portfolioPct: 25.95, spyPct: 16.88, qqqPct: 22.76, drawdown: 0.0 },
      { date: 'Dec 26', portfolio: 428940, portfolioPct: 28.42, spyPct: 18.26, qqqPct: 24.91, drawdown: 0.0 },
    ],
  },
  '3Y': {
    label: '3 Years',
    twr: 76.45,
    spyReturn: 49.18,
    qqqReturn: 68.72,
    sharpe: 1.62,
    sortino: 2.38,
    maxDrawdown: -14.85,
    betaSpy: 0.94,
    betaQqq: 0.79,
    volatility: 15.4,
    points: [
      { date: 'Q1 24', portfolio: 243090, portfolioPct: 0.0, spyPct: 0.0, qqqPct: 0.0, drawdown: 0.0 },
      { date: 'Q2 24', portfolio: 264820, portfolioPct: 8.94, spyPct: 6.12, qqqPct: 9.84, drawdown: 0.0 },
      { date: 'Q3 24', portfolio: 279450, portfolioPct: 14.96, spyPct: 11.45, qqqPct: 15.22, drawdown: 0.0 },
      { date: 'Q4 24', portfolio: 301240, portfolioPct: 23.92, spyPct: 17.84, qqqPct: 23.65, drawdown: 0.0 },
      { date: 'Q1 25', portfolio: 284190, portfolioPct: 16.91, spyPct: 13.12, qqqPct: 16.48, drawdown: -5.66 },
      { date: 'Q2 25', portfolio: 256510, portfolioPct: 5.52, spyPct: 6.48, qqqPct: 8.12, drawdown: -14.85 },
      { date: 'Q3 25', portfolio: 312840, portfolioPct: 28.69, spyPct: 20.92, qqqPct: 29.44, drawdown: 0.0 },
      { date: 'Q4 25', portfolio: 339820, portfolioPct: 39.79, spyPct: 28.14, qqqPct: 38.92, drawdown: 0.0 },
      { date: 'Q1 26', portfolio: 371480, portfolioPct: 52.82, spyPct: 34.86, qqqPct: 48.12, drawdown: 0.0 },
      { date: 'Q2 26', portfolio: 389610, portfolioPct: 60.27, spyPct: 39.72, qqqPct: 55.44, drawdown: 0.0 },
      { date: 'Q3 26', portfolio: 398120, portfolioPct: 63.77, spyPct: 43.28, qqqPct: 60.15, drawdown: -1.12 },
      { date: 'Q4 26', portfolio: 428940, portfolioPct: 76.45, spyPct: 49.18, qqqPct: 68.72, drawdown: 0.0 },
    ],
  },
};

export const HOLDINGS: Holding[] = [
  {
    ticker: 'NVDA',
    name: 'NVIDIA Corp.',
    sector: 'Semiconductors',
    shares: 540,
    avgCost: 78.4,
    price: 142.6,
    dayChangePct: 2.18,
    marketValue: 77004.0,
    weightPct: 17.95,
    unrealizedPnl: 34668.0,
    unrealizedPct: 81.89,
    beta: 1.62,
    dividendYield: 0.03,
    spyCorr: 0.72,
    contribBps: 742,
    lots: [
      { id: 'LOT-901', acquired: '2024-02-14', shares: 340, costBasis: 69.2, term: 'LT', unrealizedPnl: 24956.0, unrealizedPct: 106.07 },
      { id: 'LOT-942', acquired: '2025-04-09', shares: 200, costBasis: 94.04, term: 'LT', unrealizedPnl: 9712.0, unrealizedPct: 51.64 },
    ],
  },
  {
    ticker: 'MSFT',
    name: 'Microsoft Corp.',
    sector: 'Software',
    shares: 155,
    avgCost: 342.1,
    price: 446.8,
    dayChangePct: 0.64,
    marketValue: 69254.0,
    weightPct: 16.15,
    unrealizedPnl: 16228.5,
    unrealizedPct: 30.6,
    beta: 0.94,
    dividendYield: 0.74,
    spyCorr: 0.81,
    contribBps: 418,
    lots: [
      { id: 'LOT-712', acquired: '2023-11-02', shares: 100, costBasis: 328.5, term: 'LT', unrealizedPnl: 11830.0, unrealizedPct: 36.01 },
      { id: 'LOT-884', acquired: '2025-07-21', shares: 55, costBasis: 366.83, term: 'LT', unrealizedPnl: 4398.5, unrealizedPct: 21.8 },
    ],
  },
  {
    ticker: 'BRK.B',
    name: 'Berkshire Hathaway B',
    sector: 'Financials',
    shares: 130,
    avgCost: 374.5,
    price: 468.15,
    dayChangePct: 0.41,
    marketValue: 60859.5,
    weightPct: 14.19,
    unrealizedPnl: 12174.5,
    unrealizedPct: 25.01,
    beta: 0.68,
    dividendYield: 0.0,
    spyCorr: 0.64,
    contribBps: 294,
    lots: [
      { id: 'LOT-640', acquired: '2024-01-19', shares: 130, costBasis: 374.5, term: 'LT', unrealizedPnl: 12174.5, unrealizedPct: 25.01 },
    ],
  },
  {
    ticker: 'AVGO',
    name: 'Broadcom Inc.',
    sector: 'Semiconductors',
    shares: 295,
    avgCost: 134.8,
    price: 186.4,
    dayChangePct: 1.46,
    marketValue: 54988.0,
    weightPct: 12.82,
    unrealizedPnl: 15222.0,
    unrealizedPct: 38.28,
    beta: 1.24,
    dividendYield: 1.28,
    spyCorr: 0.74,
    contribBps: 386,
    lots: [
      { id: 'LOT-819', acquired: '2024-08-05', shares: 195, costBasis: 126.4, term: 'LT', unrealizedPnl: 11700.0, unrealizedPct: 47.47 },
      { id: 'LOT-971', acquired: '2026-05-12', shares: 100, costBasis: 151.18, term: 'ST', unrealizedPnl: 3522.0, unrealizedPct: 23.3 },
    ],
  },
  {
    ticker: 'LLY',
    name: 'Eli Lilly & Co.',
    sector: 'Healthcare',
    shares: 56,
    avgCost: 786.5,
    price: 842.2,
    dayChangePct: -0.58,
    marketValue: 47163.2,
    weightPct: 10.99,
    unrealizedPnl: 3119.2,
    unrealizedPct: 7.08,
    beta: 0.56,
    dividendYield: 0.68,
    spyCorr: 0.42,
    contribBps: 164,
    lots: [
      { id: 'LOT-908', acquired: '2025-03-11', shares: 36, costBasis: 742.0, term: 'LT', unrealizedPnl: 3607.2, unrealizedPct: 13.5 },
      { id: 'LOT-993', acquired: '2026-10-08', shares: 20, costBasis: 866.6, term: 'ST', unrealizedPnl: -488.0, unrealizedPct: -2.82 },
    ],
  },
  {
    ticker: 'JPM',
    name: 'JPMorgan Chase & Co.',
    sector: 'Financials',
    shares: 182,
    avgCost: 178.2,
    price: 241.5,
    dayChangePct: 0.85,
    marketValue: 43953.0,
    weightPct: 10.25,
    unrealizedPnl: 11520.6,
    unrealizedPct: 35.52,
    beta: 0.96,
    dividendYield: 2.08,
    spyCorr: 0.71,
    contribBps: 278,
    lots: [
      { id: 'LOT-755', acquired: '2024-03-27', shares: 182, costBasis: 178.2, term: 'LT', unrealizedPnl: 11520.6, unrealizedPct: 35.52 },
    ],
  },
  {
    ticker: 'SCHD',
    name: 'Schwab US Dividend ETF',
    sector: 'ETF / Dividend',
    shares: 1495,
    avgCost: 27.95,
    price: 28.42,
    dayChangePct: -0.14,
    marketValue: 42487.9,
    weightPct: 9.9,
    unrealizedPnl: 702.65,
    unrealizedPct: 1.68,
    beta: 0.74,
    dividendYield: 3.52,
    spyCorr: 0.79,
    contribBps: 112,
    lots: [
      { id: 'LOT-804', acquired: '2024-06-14', shares: 995, costBasis: 26.82, term: 'LT', unrealizedPnl: 1592.0, unrealizedPct: 5.97 },
      { id: 'LOT-988', acquired: '2026-09-22', shares: 500, costBasis: 30.2, term: 'ST', unrealizedPnl: -889.35, unrealizedPct: -5.89 },
    ],
  },
  {
    ticker: 'SGOV',
    name: 'iShares 0-3M Treasury ETF',
    sector: 'Cash / T-Bills',
    shares: 330,
    avgCost: 100.42,
    price: 100.7,
    dayChangePct: 0.02,
    marketValue: 33231.0,
    weightPct: 7.75,
    unrealizedPnl: 92.4,
    unrealizedPct: 0.28,
    beta: 0.01,
    dividendYield: 4.62,
    spyCorr: -0.04,
    contribBps: 74,
    lots: [
      { id: 'LOT-960', acquired: '2026-02-03', shares: 330, costBasis: 100.42, term: 'ST', unrealizedPnl: 92.4, unrealizedPct: 0.28 },
    ],
  },
];

export const FACTOR_EXPOSURES: FactorExposure[] = [
  { code: 'MKT-RF', name: 'Market Beta', portfolio: 0.91, benchmark: 1.0, tStat: 18.4, note: '7.7% T-Bill buffer dampens market beta' },
  { code: 'SMB', name: 'Size (Small-Big)', portfolio: -0.34, benchmark: -0.18, tStat: -4.2, note: 'Mega-cap US equity tilt (NVDA, MSFT, BRK.B)' },
  { code: 'HML', name: 'Value (High-Low)', portfolio: 0.14, benchmark: 0.02, tStat: 1.9, note: 'Balanced by BRK.B, JPM, and SCHD value sleeve' },
  { code: 'RMW', name: 'Profitability', portfolio: 0.48, benchmark: 0.21, tStat: 5.7, note: 'Strong operating-margin quality factor tilt' },
  { code: 'UMD', name: 'Momentum (12-1M)', portfolio: 0.36, benchmark: 0.08, tStat: 4.1, note: 'Positive semiconductor & AI earnings drift' },
];

export const CORR_TICKERS = ['NVDA', 'MSFT', 'BRK.B', 'LLY', 'JPM', 'SGOV'] as const;

export const CORR_MATRIX: number[][] = [
  [1.0, 0.68, 0.34, 0.29, 0.41, -0.05],
  [0.68, 1.0, 0.51, 0.36, 0.49, -0.03],
  [0.34, 0.51, 1.0, 0.31, 0.64, 0.02],
  [0.29, 0.36, 0.31, 1.0, 0.24, 0.01],
  [0.41, 0.49, 0.64, 0.24, 1.0, -0.02],
  [-0.05, -0.03, 0.02, 0.01, -0.02, 1.0],
];

export const STRESS_SCENARIOS: StressScenario[] = [
  {
    id: 'rate-2022',
    name: '2022 Rate Shock',
    period: 'Jan–Oct 2022',
    shockSummary: 'Fed +425 bps tightening cycle; duration & high-multiple compression.',
    portfolioImpactPct: -19.8,
    spyImpactPct: -24.5,
    dollarImpact: -84930,
    var95: -2.41,
    cvar99: -4.18,
    resilientTicker: 'SGOV',
    resilientDelta: '+1.8%',
    exposedTicker: 'NVDA',
    exposedDelta: '-48.2%',
  },
  {
    id: 'covid-2020',
    name: '2020 Liquidity Crash',
    period: 'Feb–Mar 2020',
    shockSummary: '33-day pandemic liquidity freeze; cross-asset correlations spike to 0.92.',
    portfolioImpactPct: -26.4,
    spyImpactPct: -33.9,
    dollarImpact: -113240,
    var95: -4.12,
    cvar99: -7.85,
    resilientTicker: 'SGOV',
    resilientDelta: '+0.4%',
    exposedTicker: 'JPM',
    exposedDelta: '-39.4%',
  },
  {
    id: 'tech-25',
    name: 'Semi & Tech -25%',
    period: 'Synthetic Factor Shock',
    shockSummary: 'NASDAQ-100 drawdown -25% with Value/Financials flat and T-Bills unchanged.',
    portfolioImpactPct: -14.2,
    spyImpactPct: -12.6,
    dollarImpact: -60909,
    var95: -2.86,
    cvar99: -4.92,
    resilientTicker: 'BRK.B',
    resilientDelta: '-2.1%',
    exposedTicker: 'NVDA',
    exposedDelta: '-31.5%',
  },
  {
    id: 'vix-45',
    name: 'Vol Regime (VIX 45)',
    period: 'Synthetic Tail Event',
    shockSummary: 'Carry unwind + realized volatility tripling over 10 trading sessions.',
    portfolioImpactPct: -11.6,
    spyImpactPct: -13.1,
    dollarImpact: -49757,
    var95: -3.24,
    cvar99: -5.68,
    resilientTicker: 'LLY',
    resilientDelta: '-4.2%',
    exposedTicker: 'AVGO',
    exposedDelta: '-18.9%',
  },
];

export const WASH_SALE_LOTS: WashSaleLot[] = [
  {
    ticker: 'SCHD',
    lotDate: '2026-09-22',
    unrealizedLoss: -889.35,
    washWindowStatus: 'CLEAR',
    daysRemaining: 0,
    proxyCandidate: 'VYM / DGRO',
    taxSavingsEst: 284.59,
  },
  {
    ticker: 'LLY',
    lotDate: '2026-10-08',
    unrealizedLoss: -488.0,
    washWindowStatus: 'ACTIVE_30D',
    daysRemaining: 11,
    proxyCandidate: 'XLV',
    taxSavingsEst: 156.16,
  },
];

export const CLI_SNIPPETS: CliSnippet[] = [
  {
    id: 'summary',
    label: 'pa summary',
    command: 'pa summary --benchmark SPY --period ytd --lots fifo',
    lines: [
      { text: 'PORTFOLIO ANALYSIS v2.4.0  ·  sqlite://~/.pa/ledger.db (1,482 fills)', tone: 'muted' },
      { text: '────────────────────────────────────────────────────────────────────', tone: 'muted' },
      { text: 'NAV (USD)        $428,940.60     │  TWR (YTD)          +24.68%', tone: 'cyan' },
      { text: 'XIRR (Annual)       +26.14%      │  SPY Benchmark      +14.82%', tone: 'violet' },
      { text: 'Sharpe (Rf=4.5%)       1.94      │  Active Alpha        +9.86%', tone: 'gain' },
      { text: 'Max Drawdown         -8.42%      │  Portfolio Beta        0.91', tone: 'loss' },
      { text: '', tone: 'plain' },
      { text: 'TOP CONTRIBUTORS (YTD)           WEIGHT     RETURN     CONTRIB', tone: 'muted' },
      { text: '  NVDA  NVIDIA Corp.             17.95%    +81.89%    +742 bps', tone: 'gain' },
      { text: '  MSFT  Microsoft Corp.          16.15%    +30.60%    +418 bps', tone: 'gain' },
      { text: '  AVGO  Broadcom Inc.            12.82%    +38.28%    +386 bps', tone: 'gain' },
      { text: '  BRK.B Berkshire Hathaway B     14.19%    +25.01%    +294 bps', tone: 'gain' },
      { text: '✓ Verified 0 split anomalies · 0 unadjusted dividend gaps (14ms)', tone: 'cyan' },
    ],
  },
  {
    id: 'risk',
    label: 'pa risk --var 99',
    command: 'pa risk --var 99 --factors ff5 --stress rate-2022',
    lines: [
      { text: 'RISK DECOMPOSITION  ·  252D Rolling Covariance  ·  Fama-French 5F', tone: 'muted' },
      { text: '────────────────────────────────────────────────────────────────────', tone: 'muted' },
      { text: 'Parametric VaR (95%, 1D)    -1.64% (-$7,034)   │  Vol (Ann)  13.8%', tone: 'plain' },
      { text: 'Historical CVaR (99%, 1D)   -3.42% (-$14,670)  │  Sortino     2.86', tone: 'loss' },
      { text: 'Effective N (Diversif.)       6.14 positions   │  HHI       0.138', tone: 'cyan' },
      { text: '', tone: 'plain' },
      { text: 'FACTOR LOADINGS        PORTFOLIO     SPY     T-STAT    STATUS', tone: 'muted' },
      { text: '  MKT-RF (Beta)             0.91    1.00     +18.40    DEFENSIVE', tone: 'cyan' },
      { text: '  RMW (Profitability)      +0.48   +0.21      +5.70    QUALITY+', tone: 'gain' },
      { text: '  UMD (Momentum)           +0.36   +0.08      +4.10    OVERWEIGHT', tone: 'violet' },
      { text: '  SMB (Size)               -0.34   -0.18      -4.20    MEGA-CAP', tone: 'warn' },
      { text: '! Concentration Alert: Semiconductors = 30.77% (limit: 25.00%)', tone: 'warn' },
    ],
  },
  {
    id: 'rebalance',
    label: 'pa rebalance',
    command: 'pa rebalance --target targets.toml --tax-aware --drift 2.0',
    lines: [
      { text: 'TAX-AWARE REBALANCE PLAN  ·  IRC §1091 Wash-Sale Guard ENABLED', tone: 'muted' },
      { text: '────────────────────────────────────────────────────────────────────', tone: 'muted' },
      { text: 'TICKER   CURR %   TARGET %   DRIFT      ACTION       EST. TAX IMPACT', tone: 'muted' },
      { text: 'NVDA     17.95%    15.00%   +2.95%   SELL  89 sh    +$1,842 LT CapGain', tone: 'warn' },
      { text: 'SCHD      9.90%    12.00%   -2.10%   BUY  317 sh     $0 (Harvest opt)', tone: 'gain' },
      { text: 'SGOV      7.74%     9.00%   -1.26%   BUY   54 sh     $0 (Cash sleeve)', tone: 'cyan' },
      { text: 'LLY      11.00%    11.00%    0.00%   HOLD           WASH WINDOW 11D', tone: 'violet' },
      { text: '', tone: 'plain' },
      { text: 'Harvestable Loss Available: SCHD LOT-988 (-$889.35 ST) → saves ~$285', tone: 'gain' },
      { text: '✓ Dry-run complete. Export order blotter: pa rebalance --out csv', tone: 'cyan' },
    ],
  },
];

export const COMPARISON_ROWS = [
  {
    capability: 'Data Privacy & Custody',
    pa: '100% local SQLite/DuckDB; zero cloud upload or account linking',
    sheets: 'Manual Google/Excel files; cloud-hosted by default',
    saas: 'Requires Plaid/broker OAuth credentials on third-party servers',
  },
  {
    capability: 'TWR & XIRR Cash-Flow Math',
    pa: 'Exact Modified Dietz / daily TWR + XIRR handling splits & DRIP',
    sheets: 'Breaks on partial fills, spin-offs, and multi-lot dividends',
    saas: 'Often mixes simple return with time-weighted; opaque formulas',
  },
  {
    capability: 'Tax Lots & IRC §1091 Wash Sales',
    pa: 'FIFO / LIFO / SpecID engine with cross-account 30-day wash guard',
    sheets: 'Manual lot matching; highly error-prone',
    saas: 'Paywalled behind $20–$49/mo premium tiers',
  },
  {
    capability: 'Factor & Covariance Risk Lab',
    pa: 'Fama-French 5-Factor, correlation matrix, historical stress tests',
    sheets: 'Not built-in without fragile external add-ons',
    saas: 'Basic sector pie charts only; no factor regression',
  },
  {
    capability: 'License & Extensibility',
    pa: 'MIT Open Source · CLI + JSON/Parquet export + Python/TS plugins',
    sheets: 'Formulas locked to spreadsheet grid',
    saas: 'Closed-source SaaS; recurring subscription',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Does Portfolio Analysis ever send my holdings or broker CSVs to a server?',
    a: 'Never. All transaction ledgers, tax lots, and analytics stay in a local SQLite/DuckDB database on your machine. Outbound network calls only fetch public ticker OHLCV prices and corporate actions (splits/dividends) for tickers you query—or you can run 100% offline with your own CSV/Parquet price cache.',
  },
  {
    q: 'Which US brokerage export formats are supported out of the box?',
    a: 'Built-in zero-config parsers cover Interactive Brokers (Flex XML & Activity CSV), Fidelity, Charles Schwab, Vanguard, Robinhood, E*TRADE, and Snowball/generic CSV schemas. Custom mappings take a 12-line TOML file.',
  },
  {
    q: 'How are stock splits, reverse splits, spin-offs, and DRIP handled?',
    a: 'Every fill is normalized against split-adjusted corporate action tables while preserving raw tax-lot cost basis for IRS Form 8949 reconciliation. Cash dividends and DRIP reinvestments are separated cleanly so total return and price return never drift.',
  },
  {
    q: 'What market data providers can I plug in?',
    a: 'Out of the box you can fetch end-of-day US equity and ETF data via Yahoo Finance (no key required), Polygon.io, Tiingo, or Alpha Vantage. Fama-French factor CSVs sync automatically from the Kenneth French Data Library.',
  },
  {
    q: 'Can I script custom risk checks or export tearsheets for CI/cron?',
    a: 'Yes. Every view in the local web terminal has a deterministic CLI counterpart (`pa summary --json`, `pa risk --format parquet`, `pa report --pdf`) so you can run nightly drift alerts or attach institutional tearsheets to your own notes.',
  },
];
