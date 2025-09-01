"use client";

import { MarketProvider } from "@/stores/market";
import { Dashboard } from "@/components/dashboard";

export default function Home() {
  return (
    <div className="min-h-screen text-white">
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <MarketProvider>
          <Dashboard />
        </MarketProvider>
      </div>
    </div>
  );
}
