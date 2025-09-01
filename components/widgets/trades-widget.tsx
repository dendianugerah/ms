"use client";

import { ReactNode, useMemo, useState } from "react";
import { useMarket } from "@/stores/market";
import { useFlash } from "@/hooks/use-flash";
import { ChromeWidget } from "@/components/ui/widget-chrome";

function SidePill({ side }: { side: "BUY" | "SELL" }) {
  const cls = side === "BUY" ? "bg-emerald-600/30 text-emerald-300 border-emerald-700/40" : "bg-rose-600/30 text-rose-300 border-rose-700/40";
  return <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${cls}`}>{side}</span>;
}

export function TradesWidget({ actions }: { actions?: ReactNode }) {
  const { state } = useMarket();
  const t = state.tickers[state.selected];
  const count = t?.trades.length ?? 0;
  const countFlash = useFlash(count);
  const [side, setSide] = useState<"ALL" | "BUY" | "SELL">("ALL");
  const [minLot, setMinLot] = useState<number>(0);
  const rows = useMemo(() => (t?.trades ?? []).slice(-200).reverse(), [t?.trades]);

  const filtered = useMemo(() => {
    return rows.filter((tr) => (side === "ALL" || tr.side === side) && tr.lot >= (minLot || 0));
  }, [rows, side, minLot]);
  const maxLot = useMemo(() => filtered.reduce((m, tr) => Math.max(m, tr.lot), 1), [filtered]);

  const fmtMinute = (ts: number) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <ChromeWidget
      title={`Running Trades • ${state.selected}`}
      actions={
        <div className="flex items-center gap-2">
          {actions}
          <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-2">
              <div className="bg-white/5 border border-white/10 rounded-xl p-0.5 text-[11px]">
                {(["ALL", "BUY", "SELL"] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setSide(v)}
                    className={`px-2 py-0.5 rounded-lg ${side === v ? (v === "BUY" ? "bg-emerald-500/20 text-emerald-300" : v === "SELL" ? "bg-rose-500/20 text-rose-300" : "bg-white/10 text-white") : "text-white/60 hover:text-white"}`}
                  >
                    {v}
                  </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <span className="text-white/50 text-[11px]">Min lot</span>
              <input
                type="number"
                min={0}
                value={minLot}
                onChange={(e) => setMinLot(parseInt(e.currentTarget.value || "0", 10))}
                className="w-16 bg-white/5 border border-white/10 rounded px-2 py-0.5 text-[11px] text-white/80"
              />
            </div>
          </div>
        </div>
      }
    >
      {!t ? (
        <div className="text-white/60 text-sm">Loading…</div>
      ) : (
        <div>
          <div className="max-h-[480px] overflow-auto divide-y divide-white/5">
            <div className="sticky top-0 z-20 bg-[#0c0d0f] text-[10px] md:text-[11px] text-white/60 px-2 py-1.5 border-b border-white/5 pb-4">
              <div className="grid grid-cols-[5.5rem_3.25rem_1fr_4.5rem_4.5rem_3.5rem_3.5rem] items-center">
                <div className="text-left"><span className="chip">Time</span></div>
                <div className="text-left"><span className="chip">Code</span></div>
                <div className="text-right pr-2"><span className="chip">Price</span></div>
                <div className="text-right pr-2"><span className="chip">Lot</span></div>
                <div className="text-right pr-2"><span className="chip">Change</span></div>
                <div className="text-right pr-1"><span className="chip">%</span></div>
                <div className="text-right"><span className="chip">Side</span></div>
              </div>
            </div>
            {filtered.length === 0 && (
              <div className="px-2 py-3 text-[12px] text-white/50">No trades match your filter.</div>
            )}
            {filtered.map((tr, idx) => {
              const prev = filtered[idx - 1];
              const showHeader = idx === 0 || fmtMinute(tr.time) !== (prev ? fmtMinute(prev.time) : "");
              const up = tr.price >= (t.prevPrice ?? tr.price);
              const delta = tr.price - (t.open ?? tr.price);
              const pct = t.open ? (delta / t.open) * 100 : 0;
              return (
                <div key={tr.id}>
                  {showHeader && (
                    <div className="px-1 py-0.5 text-[10px] text-white/40 tracking-wide">{fmtMinute(tr.time)}</div>
                  )}
                  <div className={`px-2 py-1 grid grid-cols-[5.5rem_3.25rem_1fr_4.5rem_4.5rem_3.5rem_3.5rem] items-center hover:bg-white/5 ${tr.side === "BUY" ? "flash-buy" : "flash-sell"}`}>
                    <div className="text-white/80 text-xs num">{new Date(tr.time).toLocaleTimeString()}</div>
                    <div className="text-white/70 text-xs truncate pr-1">{t.symbol}</div>
                    <div className={`text-right pr-2 num ${up ? "text-emerald-400" : "text-rose-400"}`}>{tr.price.toFixed(2)}</div>
                      <div className="text-right pr-2 text-white/80 num relative">
                      <div
                        className={`absolute top-1/2 -translate-y-1/2 h-3 right-0 rounded-l ${tr.side === "BUY" ? "bg-emerald-500/15" : "bg-rose-500/15"}`}
                        style={{ width: `${Math.max(6, (tr.lot / maxLot) * 100)}%` }}
                      />
                      <span className="relative z-10">{tr.lot.toLocaleString()}</span>
                    </div>
                    <div className={`text-right pr-2 num ${delta >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{delta.toFixed(2)}</div>
                    <div className={`text-right pr-1 num ${pct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{pct.toFixed(2)}%</div>
                    <div className="text-right"><SidePill side={tr.side} /></div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className={`mt-2 text-[10px] text-white/50 ${countFlash ? "animate-flash" : ""}`}>{count} trades</div>
        </div>
      )}
    </ChromeWidget>
  );
}
