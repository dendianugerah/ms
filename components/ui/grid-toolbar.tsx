"use client";

import { useState } from "react";

export function GridToolbar() {
  const [tf, setTf] = useState<"1D" | "1W">("1D");
  return (
    <div className="flex items-center justify-between py-1">
      <h1 className="text-[15px] md:text-[17px] font-semibold text-white leading-[1.15] tracking-[-0.01em]">MS Dashboard</h1>
      <div className="bg-white/5 border border-white/10 rounded-xl p-0.5 text-[11px]">
        {(["1D", "1W"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setTf(v)}
            className={`px-2 py-0.5 rounded-lg transition-colors duration-150 ${tf === v ? "bg-white/10 text-white" : "text-white/60 hover:text-white"}`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
