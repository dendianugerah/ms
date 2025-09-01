"use client";

import { ReactNode } from "react";

export function ChromeWidget({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="bg-[#0c0d0f] border border-white/5 rounded-xl overflow-hidden shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
  <div className="px-3 py-2 text-[11px] md:text-[12px] text-white/70 border-b border-white/5 flex items-center justify-between">
        <span className="font-medium tracking-wide leading-tight tabular-nums">{title}</span>
        <div className="flex items-center gap-1.5 text-white/60">
          {actions ?? (
            <>
              <button className="btn-ghost" title="Refresh" aria-label="Refresh">⟲</button>
              <button className="btn-ghost" title="More" aria-label="More">⋮</button>
            </>
          )}
        </div>
      </div>
  <div className="p-2.5 md:p-3">{children}</div>
    </div>
  );
}
