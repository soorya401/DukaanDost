import React, { useState } from 'react';
import { Search, CheckCircle2, Plus, Minus, Calendar } from 'lucide-react';
import { Item } from '../types';
import { recordBulkSales } from '../api';

interface QuickSalesProps {
  items: Item[];
  onSaved: () => void;
}

export const QuickSales: React.FC<QuickSalesProps> = ({ items, onSaved }) => {
  const [search, setSearch] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase())
  );

  const updateQty = (id: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const setExactQty = (id: string, val: string) => {
    const num = Number(val);
    setQuantities((prev) => {
      if (!val || isNaN(num) || num <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: num };
    });
  };

  const selectedEntries = Object.entries(quantities).filter(([, q]) => q > 0);
  const totalUnits = selectedEntries.reduce((sum, [, q]) => sum + q, 0);

  const handleSave = async () => {
    if (selectedEntries.length === 0) return;
    setSaving(true);
    setMessage('');
    try {
      await recordBulkSales(
        selectedEntries.map(([itemId, qty]) => ({
          itemId,
          qty,
          date,
        }))
      );
      setQuantities({});
      setMessage(`Saved ${totalUnits} units across ${selectedEntries.length} item(s)!`);
      onSaved();
    } catch {
      setMessage('Could not save sales. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold text-slate-900 text-base">Quick Daily Sales (Bulk Entry)</h2>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-lg">
            <Calendar className="h-3.5 w-3.5" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent font-medium focus:outline-none"
            />
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Tap +1 / +5 or type quantities for everything sold today, then tap Save All Sales.
        </p>

        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search item name or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl bg-teal-50 border border-teal-200 p-3 text-sm text-teal-800 font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="space-y-2.5">
        {filtered.map((item) => {
          const q = quantities[item.id] || 0;
          return (
            <div
              key={item.id}
              className={`rounded-xl bg-white p-3.5 border transition ${
                q > 0 ? 'border-teal-500 ring-1 ring-teal-500' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 text-sm truncate">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    In stock: {item.currentQty} {item.unit} • ₹{item.sellingPrice}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, -1)}
                    className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 active:bg-slate-200"
                    aria-label="Decrease"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={q || ''}
                    placeholder="0"
                    onChange={(e) => setExactQty(item.id, e.target.value)}
                    className="w-14 h-9 text-center rounded-lg border border-slate-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, 1)}
                    className="h-9 w-9 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center font-bold active:bg-teal-100"
                    aria-label="Add 1"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, 5)}
                    className="h-9 px-2.5 rounded-lg bg-teal-700 text-white text-xs font-bold active:bg-teal-800"
                  >
                    +5
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedEntries.length > 0 && (
        <div className="fixed bottom-16 left-0 right-0 px-4 z-20 sm:static sm:px-0">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full max-w-3xl mx-auto flex items-center justify-center gap-2 rounded-xl bg-teal-700 py-3.5 px-4 text-white font-bold shadow-lg active:scale-98 transition disabled:opacity-60"
          >
            <CheckCircle2 className="h-5 w-5" />
            {saving
              ? 'Saving...'
              : `Save All Sales (${selectedEntries.length} items, ${totalUnits} units)`}
          </button>
        </div>
      )}
    </div>
  );
};
