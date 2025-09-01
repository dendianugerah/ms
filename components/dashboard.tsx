"use client";

import { useMarket } from "@/stores/market";
import { OrderBookWidget } from "@/components/widgets/order-book-widget";
import { TradesWidget } from "@/components/widgets/trades-widget";
import { WatchlistWidget } from "@/components/widgets/watchlist-widget";
import { SymbolHeader } from "@/components/ui/symbol-header";
import { GridToolbar } from "@/components/ui/grid-toolbar";


export function Dashboard() {
  useMarket();
  return (
    <div className="space-y-2 md:space-y-3">
      <GridToolbar />
      <SymbolHeader />
      <div className="grid gap-2 md:gap-3 lg:grid-cols-3">
        <div className="lg:col-span-3">
          <TradesWidget />
        </div>
        <div className="lg:col-span-2">
          <OrderBookWidget />
        </div>
        <div>
          <WatchlistWidget />
        </div>
      </div>
    </div>
  );
}
