export interface Item {
  id: string;
  name: string;
  category: string;
  unit: string;
  currentQty: number;
  purchaseCost: number;
  sellingPrice: number;
  supplier: string;
  targetCoverDays: number;
  outOfStockCount?: number;
}

export interface SaleRecord {
  id: string;
  itemId: string;
  itemName: string;
  qty: number;
  salePrice: number;
  date: string;
  note?: string;
}

export interface StockAdjustment {
  id: string;
  itemId: string;
  itemName: string;
  type: 'delivery' | 'damaged' | 'correction';
  qtyChange: number;
  date: string;
  note?: string;
}

export interface ItemForecast {
  itemId: string;
  dailyRate: number;
  qtyLast14: number;
  qtyLast30: number;
  totalSold: number;
  daysLeft: number | null;
  suggestedReorderQty: number;
  status: 'out_of_stock' | 'running_low' | 'reorder_soon' | 'healthy';
  confidence: 'good' | 'low';
  explanation: string;
}

export interface ShopState {
  items: Item[];
  sales: SaleRecord[];
  adjustments: StockAdjustment[];
  forecasts: Record<string, ItemForecast>;
}
