import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { importRows } from '../api';

interface SpreadsheetImportProps {
  onImported: () => void;
}

export const SpreadsheetImport: React.FC<SpreadsheetImportProps> = ({ onImported }) => {
  const [mode, setMode] = useState<'inventory' | 'sales'>('inventory');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, unknown>[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState('');
  const [importing, setImporting] = useState(false);

  const targetFields =
    mode === 'inventory'
      ? [
          { key: 'name', label: 'Item Name *' },
          { key: 'currentQty', label: 'Current Quantity' },
          { key: 'purchaseCost', label: 'Purchase Cost' },
          { key: 'sellingPrice', label: 'Selling Price' },
          { key: 'supplier', label: 'Supplier' },
          { key: 'category', label: 'Category' },
          { key: 'unit', label: 'Unit' },
        ]
      : [
          { key: 'itemName', label: 'Item Name *' },
          { key: 'qty', label: 'Quantity Sold *' },
          { key: 'date', label: 'Date (YYYY-MM-DD)' },
          { key: 'salePrice', label: 'Selling Price' },
        ];

  const autoMap = (cols: string[], currentMode: 'inventory' | 'sales') => {
    const next: Record<string, string> = {};
    const lower = cols.map((c) => ({ orig: c, low: c.toLowerCase() }));
    const find = (patterns: string[]) =>
      lower.find((c) => patterns.some((p) => c.low.includes(p)))?.orig || '';

    if (currentMode === 'inventory') {
      next.name = find(['name', 'item', 'product']);
      next.currentQty = find(['qty', 'quantity', 'stock', 'left', 'count']);
      next.purchaseCost = find(['cost', 'purchase', 'buy']);
      next.sellingPrice = find(['price', 'sell', 'mrp', 'rate']);
      next.supplier = find(['supplier', 'vendor', 'wholesaler']);
      next.category = find(['category', 'type', 'group']);
      next.unit = find(['unit', 'uom']);
    } else {
      next.itemName = find(['name', 'item', 'product']);
      next.qty = find(['qty', 'quantity', 'sold', 'units']);
      next.date = find(['date', 'day']);
      next.salePrice = find(['price', 'rate', 'amount']);
    }
    setMapping(next);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg('');
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array' });
    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: '' });
    if (json.length === 0) {
      setStatusMsg('The selected spreadsheet is empty.');
      return;
    }
    const cols = Object.keys(json[0]);
    setHeaders(cols);
    setRawRows(json);
    autoMap(cols, mode);
  };

  const handleModeChange = (nextMode: 'inventory' | 'sales') => {
    setMode(nextMode);
    if (headers.length > 0) {
      autoMap(headers, nextMode);
    }
  };

  const handleImport = async () => {
    setImporting(true);
    setStatusMsg('');
    try {
      const mapped = rawRows.map((row) => {
        const out: Record<string, unknown> = {};
        for (const field of targetFields) {
          const col = mapping[field.key];
          if (col) out[field.key] = row[col];
        }
        return out;
      });
      const res = await importRows(mode, mapped);
      setStatusMsg(
        mode === 'inventory'
          ? `Imported! Added ${res.addedItems} new items, updated ${res.updatedItems} existing items.`
          : `Imported! Added ${res.addedSales} sales records (and ${res.addedItems} new items).`
      );
      setRawRows([]);
      setHeaders([]);
      onImported();
    } catch {
      setStatusMsg('Import failed. Please check your column mapping.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-teal-700" />
          <h2 className="font-bold text-slate-900 text-base">Import from Spreadsheet</h2>
        </div>
        <p className="text-xs text-slate-500">
          Upload a CSV or Excel (.xlsx, .xls) file from your phone or computer. You can preview and match columns before importing.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleModeChange('inventory')}
            className={`py-2.5 rounded-xl text-xs font-bold border ${
              mode === 'inventory'
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            Inventory / Stock List
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('sales')}
            className={`py-2.5 rounded-xl text-xs font-bold border ${
              mode === 'sales'
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            Past Sales Records
          </button>
        </div>

        <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 cursor-pointer hover:border-teal-600 transition">
          <Upload className="h-6 w-6 text-teal-700" />
          <span className="text-sm font-semibold text-slate-700">Tap to choose CSV or Excel file</span>
          <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFile} className="hidden" />
        </label>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-teal-50 border border-teal-200 p-3 text-sm text-teal-800 font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {rawRows.length > 0 && (
        <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">
            Match Columns ({rawRows.length} rows found)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {targetFields.map((f) => (
              <div key={f.key}>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{f.label}</label>
                <select
                  value={mapping[f.key] || ''}
                  onChange={(e) => setMapping({ ...mapping, [f.key]: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  <option value="">-- Skip --</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-600 mb-2">Preview (first 5 rows)</h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    {headers.map((h) => (
                      <th key={h} className="px-3 py-2 font-semibold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rawRows.slice(0, 5).map((row, idx) => (
                    <tr key={idx}>
                      {headers.map((h) => (
                        <td key={h} className="px-3 py-2 whitespace-nowrap text-slate-700">
                          {String(row[h] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <button
            onClick={handleImport}
            disabled={importing}
            className="w-full rounded-xl bg-teal-700 py-3 text-white font-bold text-sm disabled:opacity-60"
          >
            {importing ? 'Importing...' : `Import ${rawRows.length} Rows`}
          </button>
        </div>
      )}
    </div>
  );
};
