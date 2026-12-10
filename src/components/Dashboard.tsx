import React from 'react';
import { AlertTriangle, Clock, TrendingUp, ShoppingBag, PlusCircle, Upload, PackageCheck } from 'lucide-react';
import { ShopState } from '../types';

interface DashboardProps {
  state: ShopState;
  onNavigate: (tab: 'dashboard' | 'sales' | 'inventory' | 'import' | 'reports') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ state, onNavigate }) => {
  const { items, sales, forecasts } = state;
  const today = new Date().toISOString().slice(0, 10);

  const todaysSales = sales.filter((s) => s.date === today);
  const todaysUnits = todaysSales.reduce((acc, s) => acc + s.qty, 0);
  const todaysRevenue = todaysSales.reduce((acc, s) => acc + s.qty * s.salePrice, 0);
  const itemById = new Map(items.map((i) => [i.id, i]));
  const todaysProfit = todaysSales.reduce((acc, s) => {
    const cost = itemById.get(s.itemId)?.purchaseCost ?? 0;
    return acc + s.qty * (s.salePrice - cost);
  }, 0);
  const stockValue = items.reduce((acc, i) => acc + i.currentQty * i.purchaseCost, 0);

  const runningLow = items.filter((item) => {
    const f = forecasts[item.id];
    return f && (f.status === 'out_of_stock' || f.status === 'running_low');
  });

  const reorderSoon = items.filter((item) => {
    const f = forecasts[item.id];
    return f && f.status === 'reorder_soon';
  });

  const sellingWell = [...items]
    .filter((item) => (forecasts[item.id]?.qtyLast14 || 0) > 0)
    .sort((a, b) => (forecasts[b.id]?.qtyLast14 || 0) - (forecasts[a.id]?.qtyLast14 || 0))
    .slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          onClick={() => onNavigate('sales')}
          className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-teal-700 p-3 text-white shadow-sm active:scale-95 transition"
        >
          <PlusCircle className="h-5 w-5" />
          <span className="text-xs font-semibold text-center leading-tight">Quick Sales</span>
        </button>
        <button
          onClick={() => onNavigate('inventory')}
          className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 p-3 text-slate-800 shadow-sm active:scale-95 transition"
        >
          <PackageCheck className="h-5 w-5 text-teal-700" />
          <span className="text-xs font-semibold text-center leading-tight">Stock &amp; Items</span>
        </button>
        <button
          onClick={() => onNavigate('import')}
          className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-200 p-3 text-slate-800 shadow-sm active:scale-95 transition"
        >
          <Upload className="h-5 w-5 text-teal-700" />
          <span className="text-xs font-semibold text-center leading-tight">Import Sheet</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white p-3.5 border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Stock Value ({items.length} items)</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">
            ₹{stockValue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl bg-red-50 p-3.5 border border-red-200 shadow-xs">
          <p className="text-xs text-red-700 font-medium">Running Low</p>
          <p className="text-2xl font-bold text-red-700 mt-0.5">{runningLow.length}</p>
        </div>
        <div className="rounded-xl bg-amber-50 p-3.5 border border-amber-200 shadow-xs">
          <p className="text-xs text-amber-700 font-medium">Reorder Soon</p>
          <p className="text-2xl font-bold text-amber-700 mt-0.5">{reorderSoon.length}</p>
        </div>
        <div className="rounded-xl bg-teal-50 p-3.5 border border-teal-200 shadow-xs">
          <p className="text-xs text-teal-800 font-medium">Today&apos;s Sales</p>
          <p className="text-xl font-bold text-teal-800 mt-0.5">
            ₹{todaysRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-teal-700">
            {todaysUnits} units • Profit ₹{todaysProfit.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Running Low Alerts */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-red-50 border-b border-red-100">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <h2 className="font-bold text-red-900 text-sm sm:text-base">Running Low ({runningLow.length})</h2>
          </div>
          <span className="text-xs text-red-700 font-medium">Action needed</span>
        </div>
        {runningLow.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">All items have comfortable stock right now.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {runningLow.map((item) => {
              const f = forecasts[item.id];
              return (
                <div key={item.id} className="p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm sm:text-base">{item.name}</h3>
                      <p className="text-xs text-slate-500">
                        Supplier: {item.supplier || 'Not set'} • Cost: ₹{item.purchaseCost}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
                      {item.currentQty} {item.unit} left
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                    {f?.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Reorder Soon */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-amber-50 border-b border-amber-100">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-600" />
            <h2 className="font-bold text-amber-900 text-sm sm:text-base">Reorder Soon ({reorderSoon.length})</h2>
          </div>
          <span className="text-xs text-amber-700 font-medium">4–10 days left</span>
        </div>
        {reorderSoon.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No items in the 4–10 day reorder window.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reorderSoon.map((item) => {
              const f = forecasts[item.id];
              return (
                <div key={item.id} className="p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900 text-sm sm:text-base">{item.name}</h3>
                      <p className="text-xs text-slate-500">Supplier: {item.supplier || 'Not set'}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                      {item.currentQty} {item.unit} left
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                    {f?.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Selling Well */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-teal-50 border-b border-teal-100">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-teal-700" />
            <h2 className="font-bold text-teal-900 text-sm sm:text-base">Selling Well (Last 14 Days)</h2>
          </div>
          <ShoppingBag className="h-4 w-4 text-teal-700" />
        </div>
        {sellingWell.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">Record a few days of sales to see your top movers.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {sellingWell.map((item, idx) => {
              const f = forecasts[item.id];
              return (
                <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-6 w-6 rounded-full bg-teal-100 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 text-sm truncate">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {f?.dailyRate}/day avg • {item.currentQty} {item.unit} in stock
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg shrink-0">
                    {f?.qtyLast14} sold
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
