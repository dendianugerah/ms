"use client";

import { ReactNode, useMemo } from "react";
import { useMarket } from "@/stores/market";
import { useFlash } from "@/hooks/use-flash";
import { ChromeWidget } from "@/components/ui/widget-chrome";

export function OrderBookWidget({ actions }: { actions?: ReactNode }) {
  const { state } = useMarket();
  const t = state.tickers[state.selected];
  const priceFlash = useFlash(t?.price);
  const up = (t?.price ?? 0) >= (t?.prevPrice ?? 0);
  const hairlineBg: React.CSSProperties = {
    backgroundImage:
      "linear-gradient(to right, transparent calc(50% - 0.5px), rgba(255,255,255,0.12) calc(50% - 0.5px), rgba(255,255,255,0.12) calc(50% + 0.5px), transparent calc(50% + 0.5px))," +
      "linear-gradient(to right, transparent calc(50% - 6px), rgba(255,255,255,0.06) calc(50% - 6px), rgba(255,255,255,0.06) calc(50% - 5px), transparent calc(50% - 5px))," +
      "linear-gradient(to right, transparent calc(50% + 5px), rgba(255,255,255,0.06) calc(50% + 5px), rgba(255,255,255,0.06) calc(50% + 6px), transparent calc(50% + 6px))",
  };

  const maxVol = useMemo(() => {
    const arr = [...(t?.orderBook.bids ?? []), ...(t?.orderBook.asks ?? [])];
    return arr.reduce((m, l) => Math.max(m, l.volume), 1);
  }, [t]);

  const strength = useMemo(() => {
    if (!t) return 50;
    const b = t.orderBook.bids.slice(0, 8).reduce((s, l) => s + l.volume, 0);
    const a = t.orderBook.asks.slice(0, 8).reduce((s, l) => s + l.volume, 0);
    return Math.round((b / (a + b)) * 100);
  }, [t]);

  const bids = t?.orderBook.bids.slice(0, 12) ?? [];
  const asks = t?.orderBook.asks.slice(0, 12) ?? [];
  const cumBids = bids.reduce<number[]>((acc, l, i) => {
    acc[i] = (acc[i - 1] || 0) + l.volume;
    return acc;
  }, []);
  const cumAsks = asks.reduce<number[]>((acc, l, i) => {
    acc[i] = (acc[i - 1] || 0) + l.volume;
    return acc;
  }, []);

  return (
    <ChromeWidget title={`Order Book • ${state.selected}`} actions={actions}>
      {!t ? (
        <div className="text-white/60 text-sm">Loading…</div>
      ) : (
        <div className="space-y-1.5 md:space-y-2">

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[10px] md:text-[11px] text-white/50">
            <div className="text-right pr-1.5">Bid Vol</div>
            <div className="text-center">Price</div>
            <div className="text-left pl-1.5">Ask Vol</div>
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-1.5 md:gap-2">

            <div className="text-right space-y-0.5">
              {bids.map((l, i) => (
                <div key={`b${i}`} className="relative py-0.5 rounded hover:bg-white/5">
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 h-3 bg-emerald-500/15 rounded-l" style={{ width: `${(l.volume / maxVol) * 85}%` }} />
                  <div className="relative z-10 flex items-center justify-end gap-2">
                    <span className="text-white/50 text-[10px] num">{l.price.toFixed(2)}</span>
                    <span className="text-white/60 text-[10px] num">{cumBids[i].toLocaleString()}</span>
                    <span className="text-white/80 num pr-1.5">{l.volume.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-col items-center">
              <div className="flex-1 w-full" style={hairlineBg} />
              <div className={`my-1 text-white font-semibold num ${priceFlash ? "animate-flash" : ""} ${up ? "text-emerald-300" : "text-rose-300"}`}>
                {t.price.toFixed(2)}
              </div>
              <div className="flex-1 w-full" style={hairlineBg} />
              <div className="text-[10px] text-white/50 mt-1">Mid</div>
            </div>
            <div className="text-left space-y-0.5">
              {asks.map((l, i) => (
              <div key={`a${i}`} className="relative py-0.5 rounded hover:bg-white/5">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-3 bg-rose-500/20 rounded-r" style={{ width: `${(l.volume / maxVol) * 85}%` }} />
                  <div className="relative z-10 flex items-center gap-2">
                    <span className="text-white/50 text-[10px] num">{l.price.toFixed(2)}</span>
                    <span className="text-white/80 num pl-1.5">{l.volume.toLocaleString()}</span>
                    <span className="text-white/60 text-[10px] num">{cumAsks[i].toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-1.5">
            <div className="h-2 bg-white/5 rounded overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${strength}%` }} />
            </div>
            <div className="flex justify-between text-[10px] text-white/50 mt-1">
              <span>Bid strength</span>
              <span>{strength}%</span>
            </div>
          </div>
        </div>
      )}
    </ChromeWidget>
  );
}
