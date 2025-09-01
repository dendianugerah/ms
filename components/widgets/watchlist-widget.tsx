"use client";

import { useMarket } from "@/stores/market";
import { ReactNode, useMemo, useState } from "react";
import { ChromeWidget } from "@/components/ui/widget-chrome";

export function WatchlistWidget({ actions }: { actions?: ReactNode }) {
  const { state, selectSymbol } = useMarket();
  const [query, setQuery] = useState("");
  const items = useMemo(() => {
    const list = state.symbols.map((s) => state.tickers[s]).filter(Boolean);
    if (!query) return list;
    const q = query.toLowerCase();
    return list.filter((t) => t.symbol.toLowerCase().includes(q));
  }, [state.symbols, state.tickers, query]);
  return (
    <ChromeWidget
      title="Watchlist"
      actions={
        <div className="flex items-center gap-2">
          {actions}
          <input
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            placeholder="Filter"
            className="input-quiet text-[11px]"
          />
        </div>
      }
    >
      <div className="text-[11px] text-white/50 -mx-0.5 mb-0.5 flex px-0.5">
        <div className="w-20"><span className="chip">Ticker</span></div>
        <div className="flex-1 text-right pr-1.5"><span className="chip">Price</span></div>
        <div className="w-16 text-right"><span className="chip">Change</span></div>
      </div>
      <div className="divide-y divide-white/5 edge-fade-y max-h-[420px] overflow-auto">
        {items.map((t) => {
          const isSel = t.symbol === state.selected;
          const up = t.price >= t.prevPrice;
          return (
            <button
              key={t.symbol}
              onClick={() => selectSymbol(t.symbol)}
              className={`relative w-full text-left px-0.5 py-1.5 flex items-center justify-between hover:bg-white/5 ${isSel ? "bg-white/10" : ""}`}
            >
              {isSel && <span className="absolute left-0 top-0 h-full w-0.5 bg-white/30" />}
                <div className="w-20 font-medium text-white/90">{t.symbol}</div>
                <div className={`flex-1 text-right pr-1.5 num ${up ? "text-emerald-400" : "text-rose-400"}`}>{t.price.toFixed(2)}</div>
                <div className={`w-16 text-right num ${t.changePct>=0 ? "text-emerald-400" : "text-rose-400"}`}>{t.changePct.toFixed(2)}%</div>
            </button>
          );
        })}
      </div>
    </ChromeWidget>
  );
}
