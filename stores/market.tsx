"use client";

import React, { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { MarketSimulator } from "@/services/simulator";
import { MarketState, WidgetInstance, WidgetType } from "@/types";

const symbols = [
  "BBCA", "BBRI", "BMRI", "ASII", "TLKM", "UNVR", "ICBP", "BBNI", "ANTM", "GOTO"
];

const defaultWidgets: WidgetInstance[] = [
  { id: "w1", type: "watchlist" },
  { id: "w2", type: "orderbook" },
  { id: "w3", type: "trades" },
];

const simulator = new MarketSimulator({ symbols, basePrice: 100 });

type Ctx = {
  state: MarketState;
  addWidget: (t: WidgetType) => void;
  removeWidget: (id: string) => void;
  moveWidget: (from: number, to: number) => void;
  selectSymbol: (s: string) => void;
};

const MarketCtx = createContext<Ctx | null>(null);

export function MarketProvider({ children }: { children: React.ReactNode }) {
  const [tickers, setTickers] = useState(simulator.getSnapshot());
  const [selected, setSelected] = useState(symbols[0]);
  const [widgets, setWidgets] = useState<WidgetInstance[]>(defaultWidgets);

  useEffect(() => {
    simulator.start();
    const unsub = simulator.subscribe(() => setTickers(simulator.getSnapshot()));
    return () => {
      unsub();
      simulator.stop();
    };
  }, []);

  const addWidget = useCallback((t: WidgetType) => {
    setWidgets((w) => [...w, { id: `w${Date.now()}`, type: t }]);
  }, []);

  const removeWidget = useCallback((id: string) => {
    setWidgets((w) => w.filter((x) => x.id !== id));
  }, []);

  const moveWidget = useCallback((from: number, to: number) => {
    setWidgets((w) => {
      const arr = w.slice();
      const [it] = arr.splice(from, 1);
      arr.splice(to, 0, it);
      return arr;
    });
  }, []);

  const selectSymbol = useCallback((s: string) => setSelected(s), []);

  const state: MarketState = useMemo(() => ({
    symbols,
    tickers,
    selected,
    widgets,
  }), [tickers, selected, widgets]);

  const value = useMemo(() => ({ state, addWidget, removeWidget, moveWidget, selectSymbol }), [state, addWidget, removeWidget, moveWidget, selectSymbol]);

  return <MarketCtx.Provider value={value}>{children}</MarketCtx.Provider>;
}

export function useMarket() {
  const ctx = use(MarketCtx);
  if (!ctx) throw new Error("useMarket must be used within MarketProvider");
  return ctx;
}
