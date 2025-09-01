"use client";

import { ReactNode } from "react";

export function ChromeWidget({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-[#0c0d0f] border border-white/5 rounded-xl overflow-hidden shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
      <div className="px-3 py-2 text-xs text-white/70 border-b border-white/5 flex items-center justify-between">
        <span className="font-medium tracking-wide">{title}</span>
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}
