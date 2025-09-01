"use client";

import { OrderBook, OrderBookLevel, Ticker, Trade } from "@/types";

export type SimulatorConfig = {
  symbols: string[];
  basePrice?: number;
};

type Listeners = Set<() => void>;

class Emitter {
  private listeners: Listeners = new Set();
  on(cb: () => void) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }
  emit() {
    for (const cb of this.listeners) cb();
  }
}

export class MarketSimulator {
  private tickers = new Map<string, Ticker>();
  private timer: number | null = null;
  private emitter = new Emitter();

  constructor(private cfg: SimulatorConfig) {
    for (const s of cfg.symbols) {
      const p = (cfg.basePrice ?? 100) * (0.7 + Math.random() * 0.6);
      const orderBook = this.genOrderBook(p);
      this.tickers.set(s, {
        symbol: s,
        price: p,
        prevPrice: p,
        open: p,
        changePct: 0,
        orderBook,
        trades: [],
      });
    }
  }

  subscribe(cb: () => void) {
    return this.emitter.on(cb);
  }

  getSnapshot() {
    return Array.from(this.tickers.values()).reduce<Record<string, Ticker>>(
      (acc, t) => {
        acc[t.symbol] = { ...t, trades: t.trades.slice(-100) };
        return acc;
      },
      {}
    );
  }

  start() {
    if (this.timer) return;
    const step = () => {
      for (const [sym, t] of this.tickers) {
        const drift = (Math.random() - 0.5) * 0.3;
        const volBoost = Math.random() < 0.1 ? (Math.random() - 0.5) * 1.2 : 0;
        const pct = drift + volBoost * 0.1;
        const prev = t.price;
        const next = Math.max(0.01, prev * (1 + pct / 100));
        const price = +next.toFixed(2);
        const changePct = ((price - t.open) / t.open) * 100;
        const orderBook = this.genOrderBook(price);
        const trade: Trade | null = Math.random() < 0.7 ? {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: Date.now(),
          price: price + (Math.random() - 0.5) * 0.05,
          lot: Math.floor(1 + Math.random() * 100) * 10,
          side: price >= prev ? "BUY" : "SELL",
        } : null;

        const trades = trade ? [...t.trades, trade] : t.trades;

        this.tickers.set(sym, {
          ...t,
          prevPrice: prev,
          price,
          changePct,
          orderBook,
          trades: trades.slice(-300),
        });
      }
      this.emitter.emit();
      this.timer = (setTimeout(step, 400) as unknown) as number;
    };
    step();
  }

  stop() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private genOrderBook(mid: number): OrderBook {
    const levels = 12;
    const spread = Math.max(0.02, mid * 0.001);
    const bids: OrderBookLevel[] = [];
    const asks: OrderBookLevel[] = [];
    for (let i = 0; i < levels; i++) {
      const priceBid = +(mid - spread * (i + 1)).toFixed(2);
      const priceAsk = +(mid + spread * (i + 1)).toFixed(2);
      const volBias = 1 + Math.sin(Date.now() / 10000 + i) * 0.3;
      const baseVol = 1000 * Math.exp(-i / 3) * volBias;
      bids.push({ price: priceBid, volume: Math.floor(baseVol * (0.8 + Math.random() * 0.6)) });
      asks.push({ price: priceAsk, volume: Math.floor(baseVol * (0.8 + Math.random() * 0.6)) });
    }
    return { bids, asks };
  }
}
