import React from 'react';
import { Download, TrendingUp, Turtle, AlertCircle, IndianRupee } from 'lucide-react';
import { ShopState } from '../types';

interface ReportsProps {
  state: ShopState;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csvContent = rows
    .map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const Reports: React.FC<ReportsProps> = ({ state }) => {
  const { items, sales, forecasts } = state;

  const bestSelling = [...items]
    .filter((i) => (forecasts[i.id]?.qtyLast30 || 0) > 0)
    .sort((a, b) => (forecasts[b.id]?.qtyLast30 || 0) - (forecasts[a.id]?.qtyLast30 || 0))
    .slice(0, 8);

  const slowMoving = items.filter((i) => (forecasts[i.id]?.qtyLast14 || 0) === 0);

  const frequentStockouts = [...items]
    .filter((i) => (i.outOfStockCount || 0) > 0 || i.currentQty === 0)
    .sort((a, b) => (b.outOfStockCount || 0) - (a.outOfStockCount || 0));

  const stockCostValue = items.reduce((sum, i) => sum + i.currentQty * i.purchaseCost, 0);
  const stockRetailValue = items.reduce((sum, i) => sum + i.currentQty * i.sellingPrice, 0);

  const revenue30 = items.reduce((sum, i) => sum + (forecasts[i.id]?.qtyLast30 || 0) * i.sellingPrice, 0);
  const cost30 = items.reduce((sum, i) => sum + (forecasts[i.id]?.qtyLast30 || 0) * i.purchaseCost, 0);
  const profit30 = revenue30 - cost30;

  const topMarginItems = [...items]
    .filter((i) => i.sellingPrice > 0)
    .map((i) => {
      const unitProfit = i.sellingPrice - i.purchaseCost;
      const marginPct = Math.round((unitProfit / i.sellingPrice) * 100);
      return { item: i, unitProfit, marginPct };
    })
    .sort((a, b) => b.marginPct - a.marginPct)
    .slice(0, 5);

  const exportInventory = () => {
    const header = [
      'Item Name',
      'Category',
      'Current Qty',
      'Unit',
      'Buy Cost',
      'Sell Price',
      'Margin %',
      'Supplier',
      'Daily Sales Rate',
      'Days Left',
      'Suggested Reorder',
      'Status',
    ];
    const rows = items.map((i) => {
      const f = forecasts[i.id];
      return [
        i.name,
        i.category,
        String(i.currentQty),
        i.unit,
        String(i.purchaseCost),
        String(i.sellingPrice),
        i.sellingPrice > 0 ? `${Math.round(((i.sellingPrice - i.purchaseCost) / i.sellingPrice) * 100)}%` : '0%',
        i.supplier,
        String(f?.dailyRate ?? 0),
        f?.daysLeft !== null && f?.daysLeft !== undefined ? String(f.daysLeft) : 'N/A',
        String(f?.suggestedReorderQty ?? 0),
        f?.status ?? 'healthy',
      ];
    });
    downloadCsv(`inventory-forecast-${new Date().toISOString().slice(0, 10)}.csv`, [header, ...rows]);
  };

  const exportSales = () => {
    const header = ['Date', 'Item Name', 'Quantity', 'Sale Price', 'Total Amount', 'Note'];
    const rows = sales.map((s) => [
      s.date,
      s.itemName,
      String(s.qty),
      String(s.salePrice),
      String(s.qty * s.salePrice),
      s.note || '',
    ]);
    downloadCsv(`sales-report-${new Date().toISOString().slice(0, 10)}.csv`, [header, ...rows]);
  };

  return (
    <div className="space-y-4">
      {/* Profit & Margin Insights */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border-b border-emerald-100">
          <IndianRupee className="h-5 w-5 text-emerald-700" />
          <h2 className="font-bold text-emerald-900 text-sm sm:text-base">Profit &amp; Margin Insights</h2>
        </div>
        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-emerald-50/70 p-3 border border-emerald-100">
              <p className="text-[11px] text-emerald-800 font-medium">30-Day Est. Profit</p>
              <p className="text-lg font-bold text-emerald-900">₹{profit30.toLocaleString('en-IN')}</p>
              <p className="text-[11px] text-emerald-700">Sales ₹{revenue30.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
              <p className="text-[11px] text-slate-600 font-medium">Stock Value (Cost)</p>
              <p className="text-lg font-bold text-slate-900">₹{stockCostValue.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200 col-span-2 sm:col-span-1">
              <p className="text-[11px] text-slate-600 font-medium">Stock Value (Retail)</p>
              <p className="text-lg font-bold text-slate-900">₹{stockRetailValue.toLocaleString('en-IN')}</p>
            </div>
          </div>

          {topMarginItems.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">Highest-Margin Items</p>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-100">
                {topMarginItems.map(({ item, unitProfit, marginPct }) => (
                  <div key={item.id} className="px-3 py-2 flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-medium text-slate-800 truncate pr-2">{item.name}</span>
                    <span className="shrink-0 font-bold text-emerald-700">
                      {marginPct}% (₹{unitProfit}/{item.unit})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Downloadable Reports */}
      <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-3">
        <h2 className="font-bold text-slate-900 text-base">Download Reports (CSV)</h2>
        <p className="text-xs text-slate-500">
          Open in Excel, Google Sheets, or share with your supplier on WhatsApp.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            onClick={exportInventory}
            className="flex items-center justify-center gap-2 rounded-xl bg-teal-700 py-3 px-4 text-white text-sm font-bold active:scale-98 transition"
          >
            <Download className="h-4 w-4" />
            Inventory &amp; Reorder CSV
          </button>
          <button
            onClick={exportSales}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-800 py-3 px-4 text-white text-sm font-bold active:scale-98 transition"
          >
            <Download className="h-4 w-4" />
            Sales History CSV
          </button>
        </div>
      </div>

      {/* Best Selling */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 bg-teal-50 border-b border-teal-100">
          <TrendingUp className="h-5 w-5 text-teal-700" />
          <h3 className="font-bold text-teal-900 text-sm">Best-Selling Items (30 Days)</h3>
        </div>
        {bestSelling.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No sales recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {bestSelling.map((i) => {
              const f = forecasts[i.id];
              return (
                <div key={i.id} className="px-4 py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{i.name}</p>
                    <p className="text-xs text-slate-500">{f?.dailyRate}/day avg</p>
                  </div>
                  <span className="font-bold text-teal-800">
                    {f?.qtyLast30} {i.unit}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Slow Moving */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-100 border-b border-slate-200">
          <Turtle className="h-5 w-5 text-slate-600" />
          <h3 className="font-bold text-slate-800 text-sm">Slow-Moving Items (0 sold in 14 days)</h3>
        </div>
        {slowMoving.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">All items have had sales in the last 14 days.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {slowMoving.map((i) => (
              <div key={i.id} className="px-4 py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{i.name}</p>
                  <p className="text-xs text-slate-500">Stock value: ₹{i.currentQty * i.purchaseCost}</p>
                </div>
                <span className="text-xs font-semibold text-slate-600">
                  {i.currentQty} {i.unit} sitting
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Frequently Out of Stock */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border-b border-red-100">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <h3 className="font-bold text-red-900 text-sm">Frequently Out-of-Stock Items</h3>
        </div>
        {frequentStockouts.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No stockouts recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {frequentStockouts.map((i) => (
              <div key={i.id} className="px-4 py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{i.name}</p>
                  <p className="text-xs text-slate-500">Supplier: {i.supplier || '—'}</p>
                </div>
                <span className="rounded-full bg-red-100 text-red-800 px-2.5 py-0.5 text-xs font-bold">
                  {i.outOfStockCount || 0}x out of stock
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
