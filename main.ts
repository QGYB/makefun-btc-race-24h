import { BPS, runBars } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const LOOKBACK = 90;
const RANGE = 0.005;
const REBOUND = 0.003;
const MAX_REBOUND = 0.0045;
const STOP = 0.008;
const TARGET = 0.009;

const closes: number[] = [];
let previousBarTime: number | undefined;
let peak = 0;
let exitPending = false;

await runBars({
  onBatch(state, batch) {
    const bar = batch.bars.find(({ symbol }) => symbol === SYMBOL);
    if (!bar) return [];

    const close = Number(bar.c);
    const previous = closes.at(-1);
    // A move across a missing minute is not a one-minute rebound.
    const consecutive = previousBarTime !== undefined && bar.t - previousBarTime === 60_000;
    previousBarTime = bar.t;
    closes.push(close);
    if (closes.length > LOOKBACK + 1) closes.shift();
    if (state.warmingUp) return [];

    const held = state.positions.get(SYMBOL);
    if (held) {
      peak = Math.max(peak, close);
      const markedValue = Number(state.value(SYMBOL, held.qty));
      const cost = Number(held.cost);
      exitPending ||= close <= peak * (1 - STOP)
        || markedValue <= cost * (1 - STOP)
        || markedValue >= cost * (1 + TARGET);
      if (!exitPending) return [];
      return [{ side: 'sell', symbol: SYMBOL, qty: held.qty, max_slippage_bps: 100 }];
    }

    peak = 0;
    exitPending = false;
    if (closes.length <= LOOKBACK || !consecutive || previous === undefined || close <= previous) return [];

    const low = Math.min(...closes);
    const high = Math.max(...closes);
    const recovery = close / low - 1;
    if (high / low - 1 < RANGE || recovery < REBOUND || recovery > MAX_REBOUND) return [];

    // Limit estimated single-leg impact to 20 bps at the observed close depth.
    const depth = BigInt(bar.c_depth[0]);
    const byDepth = depth * 20n / BPS;
    const byWeight = state.equity * BigInt(state.hello.caps.max_weight_bps) / BPS;
    const budget = state.cash < byWeight ? state.cash : byWeight;
    const spend = budget < byDepth ? budget : byDepth;
    if (spend < BigInt(state.hello.fees.min_notional_quote_units)) return [];

    peak = close;
    return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: spend, max_slippage_bps: 60 }];
  },
});
