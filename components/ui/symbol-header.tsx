"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMarket } from "@/stores/market";
import { useFlash } from "@/hooks/use-flash";

function Sparkline({ values }: { values: number[] }) {
  const path = useMemo(() => {
    if (!values.length) return "";
    const w = 160;
    const h = 36;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const norm = (v: number) => (max - min === 0 ? 0.5 : (v - min) / (max - min));
    const pts = values.map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const y = h - norm(v) * h;
      return [x, y] as const;
    });
    return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  }, [values]);
  return (
    <svg width={160} height={36} viewBox="0 0 160 36" className="opacity-80">
      <path d={path} fill="none" stroke="currentColor" strokeWidth={1.5} className="text-white/70" />
    </svg>
  );
}

export function SymbolHeader() {
  const { state, selectSymbol } = useMarket();
  const t = state.tickers[state.selected];
  const priceFlash = useFlash(t?.price);
  const up = (t?.price ?? 0) >= (t?.prevPrice ?? 0);
  const delta = (t ? t.price - t.open : 0);
  const pct = t ? (delta / t.open) * 100 : 0;
  const spark = useMemo(() => (t?.trades ?? []).slice(-40).map((tr) => tr.price), [t?.trades]);
  const [open, setOpen] = useState(false);
  const ddRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (ddRef.current && !ddRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
  <div className="bg-[#0c0d0f] border border-white/5 rounded-xl p-2.5 md:p-4 flex items-center justify-between">
      <div className="flex items-center gap-3 md:gap-4">
  <div className="relative" ref={ddRef}>
          <div className="text-xs text-white/60 mb-1">Selected</div>
          <button
            className="flex items-center gap-1 bg-white/5 hover:bg-white/10 border border-white/10 text-[13px] md:text-sm text-white rounded px-2 py-1"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="font-medium">{state.selected}</span>
            <span className="text-white/40">▾</span>
          </button>
          {open && (
            <div className="absolute z-50 mt-1 w-40 bg-[#0c0d0f] border border-white/10 rounded-lg overflow-hidden shadow-xl">
              <div className="max-h-64 overflow-auto divide-y divide-white/5">
                {state.symbols.map((s) => (
                  <button
                    key={s}
                    className={`w-full text-left px-3 py-2 text-sm transition-colors duration-150 ${s === state.selected ? "bg-white/10 text-white" : "text-white/80 hover:bg-white/5"}`}
                    onClick={() => { selectSymbol(s); setOpen(false); }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="h-10 w-px bg-white/10" />
        <div>
          <div className={`text-xl md:text-2xl font-semibold tabular-nums ${priceFlash ? "animate-flash" : ""} ${up ? "text-emerald-300" : "text-rose-300"}`}>
            {t ? t.price.toFixed(2) : "—"}
          </div>
          <div className="text-xs text-white/60">
            {t ? (
              <span className={`${delta >= 0 ? "text-emerald-300" : "text-rose-300"}`}>{delta >= 0 ? "+" : ""}{delta.toFixed(2)} ({pct.toFixed(2)}%)</span>
            ) : "—"}
          </div>
        </div>
      </div>
      <div className="hidden md:flex items-center gap-2">
        <Sparkline values={spark} />
        <button className="btn-ghost" title="Favorite" aria-label="Favorite">☆</button>
        <button className="btn-ghost" title="More" aria-label="More">⋮</button>
      </div>
    </div>
  );
}
