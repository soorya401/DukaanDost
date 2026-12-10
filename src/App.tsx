import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Upload,
  BarChart3,
  Store,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ShopState } from './types';
import { fetchState, loadSampleData, resetAllData } from './api';
import { Dashboard } from './components/Dashboard';
import { QuickSales } from './components/QuickSales';
import { InventoryList } from './components/InventoryList';
import { SpreadsheetImport } from './components/SpreadsheetImport';
import { Reports } from './components/Reports';

type Tab = 'dashboard' | 'sales' | 'inventory' | 'import' | 'reports';

export function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [state, setState] = useState<ShopState | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await fetchState();
      setState(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleLoadSample = async () => {
    await loadSampleData();
    await load();
  };

  const handleReset = async () => {
    if (!confirm('Clear all items, sales, and adjustments?')) return;
    await resetAllData();
    await load();
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Home', icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: 'sales', label: 'Sales', icon: <ShoppingCart className="h-5 w-5" /> },
    { id: 'inventory', label: 'Stock', icon: <Package className="h-5 w-5" /> },
    { id: 'import', label: 'Import', icon: <Upload className="h-5 w-5" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="h-5 w-5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20 sm:pb-8">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-teal-800 text-white shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-teal-700 flex items-center justify-center">
              <Store className="h-5 w-5 text-teal-100" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">DukaanDost</h1>
              <p className="text-[11px] text-teal-200 leading-tight">Inventory &amp; Sales Forecaster</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleLoadSample}
              title="Load sample kirana & stationery data"
              className="flex items-center gap-1 rounded-lg bg-teal-700 hover:bg-teal-600 px-2.5 py-1.5 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sample Data</span>
            </button>
            <button
              onClick={handleReset}
              title="Clear all data"
              className="flex items-center gap-1 rounded-lg bg-teal-900/60 hover:bg-teal-900 px-2.5 py-1.5 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Desktop / Tablet Top Tabs */}
        <nav className="hidden sm:flex max-w-3xl mx-auto px-4 gap-1 pb-2">
          {navItems.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                tab === n.id ? 'bg-white text-teal-900' : 'text-teal-100 hover:bg-teal-700'
              }`}
            >
              {n.icon}
              {n.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-4">
        {loading || !state ? (
          <div className="py-16 text-center text-sm text-slate-500">Loading your shop...</div>
        ) : (
          <>
            {tab === 'dashboard' && <Dashboard state={state} onNavigate={setTab} />}
            {tab === 'sales' && <QuickSales items={state.items} onSaved={load} />}
            {tab === 'inventory' && (
              <InventoryList items={state.items} forecasts={state.forecasts} onUpdated={load} />
            )}
            {tab === 'import' && <SpreadsheetImport onImported={load} />}
            {tab === 'reports' && <Reports state={state} />}
          </>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 grid grid-cols-5">
        {navItems.map((n) => (
          <button
            key={n.id}
            onClick={() => setTab(n.id)}
            className={`flex flex-col items-center justify-center py-2 gap-0.5 text-[11px] font-semibold ${
              tab === n.id ? 'text-teal-700' : 'text-slate-500'
            }`}
          >
            {n.icon}
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;
