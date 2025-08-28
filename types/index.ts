export type Side = "BUY" | "SELL";

export type Trade = {
  id: string;
  time: number;
  price: number;
  lot: number;
  side: Side;
};

export type OrderBookLevel = {
  price: number;
  volume: number; // lots
};

export type OrderBook = {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
};

export type Ticker = {
  symbol: string;
  price: number;
  prevPrice: number;
  open: number;
  changePct: number;
  orderBook: OrderBook;
  trades: Trade[];
};

export type WidgetType = "watchlist" | "orderbook" | "trades";

export type WidgetInstance = {
  id: string;
  type: WidgetType;
};

export type MarketState = {
  symbols: string[];
  tickers: Record<string, Ticker>;
  selected: string;
  widgets: WidgetInstance[];
};
