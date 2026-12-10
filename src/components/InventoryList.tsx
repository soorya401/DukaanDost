import React, { useState } from 'react';
import { Plus, Search, Edit2, Trash2, ArrowUpDown, X } from 'lucide-react';
import { Item, ItemForecast } from '../types';
import { saveItem, deleteItem, recordAdjustment } from '../api';

interface InventoryListProps {
  items: Item[];
  forecasts: Record<string, ItemForecast>;
  onUpdated: () => void;
}

export const InventoryList: React.FC<InventoryListProps> = ({ items, forecasts, onUpdated }) => {
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<Partial<Item> | null>(null);
  const [adjustItem, setAdjustItem] = useState<Item | null>(null);
  const [adjType, setAdjType] = useState<'delivery' | 'damaged' | 'correction'>('delivery');
  const [adjQty, setAdjQty] = useState('');
  const [adjNote, setAdjNote] = useState('');

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.supplier.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem?.name) return;
    await saveItem(editingItem);
    setEditingItem(null);
    onUpdated();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this item and its history?')) return;
    await deleteItem(id);
    onUpdated();
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustItem) return;
    const raw = Number(adjQty);
    if (!raw || isNaN(raw)) return;
    const qtyChange = adjType === 'damaged' ? -Math.abs(raw) : adjType === 'delivery' ? Math.abs(raw) : raw;
    await recordAdjustment({
      itemId: adjustItem.id,
      type: adjType,
      qtyChange,
      date: new Date().toISOString().slice(0, 10),
      note: adjNote,
    });
    setAdjustItem(null);
    setAdjQty('');
    setAdjNote('');
    onUpdated();
  };

  const statusBadge = (f?: ItemForecast) => {
    if (!f) return null;
    if (f.status === 'out_of_stock') {
      return <span className="rounded-full bg-red-100 text-red-800 px-2 py-0.5 text-[11px] font-bold">Out of stock</span>;
    }
    if (f.status === 'running_low') {
      return <span className="rounded-full bg-red-100 text-red-800 px-2 py-0.5 text-[11px] font-bold">Running low</span>;
    }
    if (f.status === 'reorder_soon') {
      return <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[11px] font-bold">Reorder soon</span>;
    }
    return <span className="rounded-full bg-teal-100 text-teal-800 px-2 py-0.5 text-[11px] font-bold">Healthy</span>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search items or suppliers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl bg-white border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
        <button
          onClick={() =>
            setEditingItem({
              name: '',
              category: 'Kirana',
              unit: 'pcs',
              currentQty: 0,
              purchaseCost: 0,
              sellingPrice: 0,
              supplier: '',
              targetCoverDays: 15,
            })
          }
          className="flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2.5 text-sm font-semibold text-white shrink-0 active:scale-95 transition"
        >
          <Plus className="h-4 w-4" />
          Add Item
        </button>
      </div>

      <div className="space-y-2.5">
        {filtered.map((item) => {
          const f = forecasts[item.id];
          return (
            <div key={item.id} className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">{item.name}</h3>
                    {statusBadge(f)}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.category} • Supplier: {item.supplier || '—'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-base font-bold text-slate-900">
                    {item.currentQty} <span className="text-xs font-normal text-slate-500">{item.unit}</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    Buy ₹{item.purchaseCost} / Sell ₹{item.sellingPrice}
                  </p>
                </div>
              </div>

              {f && (
                <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2 border border-slate-100">
                  {f.explanation}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => {
                    setAdjustItem(item);
                    setAdjType('delivery');
                    setAdjQty('');
                    setAdjNote('');
                  }}
                  className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  Adjust Stock
                </button>
                <button
                  onClick={() => setEditingItem(item)}
                  className="flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveItem}
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl p-5 space-y-3.5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {editingItem.id ? 'Edit Item' : 'Add New Item'}
              </h3>
              <button type="button" onClick={() => setEditingItem(null)} className="p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Item Name *</label>
              <input
                required
                value={editingItem.name || ''}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="e.g. A4 Notebook (200 pages)"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                <select
                  value={editingItem.category || 'Kirana'}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option>Kirana</option>
                  <option>Stationery</option>
                  <option>Snacks</option>
                  <option>Personal Care</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Unit</label>
                <input
                  value={editingItem.unit || 'pcs'}
                  onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="pcs, pack, kg"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Current Qty</label>
                <input
                  type="number"
                  value={editingItem.currentQty ?? 0}
                  onChange={(e) => setEditingItem({ ...editingItem, currentQty: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Buy Cost (₹)</label>
                <input
                  type="number"
                  value={editingItem.purchaseCost ?? 0}
                  onChange={(e) => setEditingItem({ ...editingItem, purchaseCost: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Sell Price (₹)</label>
                <input
                  type="number"
                  value={editingItem.sellingPrice ?? 0}
                  onChange={(e) => setEditingItem({ ...editingItem, sellingPrice: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Supplier</label>
              <input
                value={editingItem.supplier || ''}
                onChange={(e) => setEditingItem({ ...editingItem, supplier: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="e.g. Vidya Paper Mart"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-teal-700 py-3 text-white font-bold text-sm"
            >
              Save Item
            </button>
          </form>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {adjustItem && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleAdjustSubmit}
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Adjust Stock: {adjustItem.name}</h3>
              <button type="button" onClick={() => setAdjustItem(null)} className="p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Current stock: <strong>{adjustItem.currentQty} {adjustItem.unit}</strong>
            </p>

            <div className="grid grid-cols-3 gap-2">
              {(['delivery', 'damaged', 'correction'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setAdjType(t)}
                  className={`py-2 rounded-xl text-xs font-bold capitalize border ${
                    adjType === t
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {t === 'delivery' ? '+ Delivery' : t === 'damaged' ? '- Damaged' : 'Correction'}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {adjType === 'correction' ? 'Quantity Change (+ or -)' : 'Quantity'}
              </label>
              <input
                type="number"
                required
                value={adjQty}
                onChange={(e) => setAdjQty(e.target.value)}
                placeholder={adjType === 'correction' ? 'e.g. -2 or 5' : 'e.g. 20'}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Note (optional)</label>
              <input
                value={adjNote}
                onChange={(e) => setAdjNote(e.target.value)}
                placeholder="e.g. Weekly supplier delivery"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <button type="submit" className="w-full rounded-xl bg-teal-700 py-3 text-white font-bold text-sm">
              Update Stock
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
