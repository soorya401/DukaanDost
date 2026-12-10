import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { computeItemForecast } from './forecast.js';
import { createSampleData } from './sampleData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'shop-data.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readDb() {
  ensureDataDir();
  if (!fs.existsSync(DATA_FILE)) {
    const initial = createSampleData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { items: [], sales: [], adjustments: [] };
  }
}

function writeDb(db) {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve built frontend in production if dist exists
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get('/api/state', (_req, res) => {
  const db = readDb();
  const forecasts = {};
  for (const item of db.items) {
    forecasts[item.id] = computeItemForecast(item, db.sales);
  }
  res.json({ ...db, forecasts });
});

app.post('/api/items', (req, res) => {
  const db = readDb();
  const payload = req.body;
  const now = new Date().toISOString();

  if (payload.id) {
    const idx = db.items.findIndex((i) => i.id === payload.id);
    if (idx !== -1) {
      db.items[idx] = {
        ...db.items[idx],
        ...payload,
        currentQty: Number(payload.currentQty ?? db.items[idx].currentQty),
        purchaseCost: Number(payload.purchaseCost ?? db.items[idx].purchaseCost),
        sellingPrice: Number(payload.sellingPrice ?? db.items[idx].sellingPrice),
        updatedAt: now,
      };
      writeDb(db);
      return res.json({ item: db.items[idx] });
    }
  }

  const newItem = {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(payload.name || '').trim(),
    category: String(payload.category || 'Kirana').trim(),
    unit: String(payload.unit || 'pcs').trim(),
    currentQty: Number(payload.currentQty) || 0,
    purchaseCost: Number(payload.purchaseCost) || 0,
    sellingPrice: Number(payload.sellingPrice) || 0,
    supplier: String(payload.supplier || '').trim(),
    targetCoverDays: Number(payload.targetCoverDays) || 15,
    outOfStockCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  db.items.push(newItem);
  writeDb(db);
  res.status(201).json({ item: newItem });
});

app.delete('/api/items/:id', (req, res) => {
  const db = readDb();
  const { id } = req.params;
  db.items = db.items.filter((i) => i.id !== id);
  db.sales = db.sales.filter((s) => s.itemId !== id);
  db.adjustments = db.adjustments.filter((a) => a.itemId !== id);
  writeDb(db);
  res.json({ ok: true });
});

app.post('/api/sales/bulk', (req, res) => {
  const db = readDb();
  const { entries } = req.body; // [{ itemId, qty, date, note }]
  if (!Array.isArray(entries) || entries.length === 0) {
    return res.status(400).json({ error: 'No sales entries provided' });
  }

  const today = new Date().toISOString().slice(0, 10);
  const created = [];

  for (const entry of entries) {
    const qty = Number(entry.qty);
    if (!entry.itemId || !qty || qty <= 0) continue;
    const item = db.items.find((i) => i.id === entry.itemId);
    if (!item) continue;

    const prevQty = item.currentQty;
    item.currentQty = Math.max(0, Number((item.currentQty - qty).toFixed(2)));
    if (prevQty > 0 && item.currentQty === 0) {
      item.outOfStockCount = (item.outOfStockCount || 0) + 1;
    }

    const sale = {
      id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      itemId: item.id,
      itemName: item.name,
      qty,
      salePrice: Number(entry.salePrice ?? item.sellingPrice) || 0,
      date: entry.date || today,
      note: entry.note || '',
    };
    db.sales.push(sale);
    created.push(sale);
  }

  writeDb(db);
  res.status(201).json({ created });
});

app.post('/api/adjustments', (req, res) => {
  const db = readDb();
  const { itemId, type, qtyChange, date, note } = req.body;
  const item = db.items.find((i) => i.id === itemId);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const delta = Number(qtyChange);
  if (isNaN(delta) || delta === 0) {
    return res.status(400).json({ error: 'Quantity change must be non-zero' });
  }

  const prevQty = item.currentQty;
  item.currentQty = Math.max(0, Number((item.currentQty + delta).toFixed(2)));
  if (prevQty > 0 && item.currentQty === 0) {
    item.outOfStockCount = (item.outOfStockCount || 0) + 1;
  }

  const adj = {
    id: `adj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    itemId: item.id,
    itemName: item.name,
    type: type || 'correction',
    qtyChange: delta,
    date: date || new Date().toISOString().slice(0, 10),
    note: note || '',
  };
  db.adjustments.push(adj);
  writeDb(db);
  res.status(201).json({ adjustment: adj, item });
});

app.post('/api/import', (req, res) => {
  const db = readDb();
  const { mode, rows } = req.body; // mode: 'inventory' | 'sales'
  if (!Array.isArray(rows)) {
    return res.status(400).json({ error: 'Invalid rows' });
  }

  let addedItems = 0;
  let updatedItems = 0;
  let addedSales = 0;
  const today = new Date().toISOString().slice(0, 10);

  if (mode === 'inventory') {
    for (const r of rows) {
      const name = String(r.name || '').trim();
      if (!name) continue;
      const existing = db.items.find((i) => i.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        if (r.currentQty !== undefined && r.currentQty !== '') existing.currentQty = Number(r.currentQty) || 0;
        if (r.purchaseCost !== undefined && r.purchaseCost !== '') existing.purchaseCost = Number(r.purchaseCost) || 0;
        if (r.sellingPrice !== undefined && r.sellingPrice !== '') existing.sellingPrice = Number(r.sellingPrice) || 0;
        if (r.supplier) existing.supplier = String(r.supplier).trim();
        if (r.category) existing.category = String(r.category).trim();
        if (r.unit) existing.unit = String(r.unit).trim();
        updatedItems++;
      } else {
        db.items.push({
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          category: String(r.category || 'Kirana').trim(),
          unit: String(r.unit || 'pcs').trim(),
          currentQty: Number(r.currentQty) || 0,
          purchaseCost: Number(r.purchaseCost) || 0,
          sellingPrice: Number(r.sellingPrice) || 0,
          supplier: String(r.supplier || '').trim(),
          targetCoverDays: 15,
          outOfStockCount: 0,
        });
        addedItems++;
      }
    }
  } else if (mode === 'sales') {
    for (const r of rows) {
      const name = String(r.itemName || '').trim();
      const qty = Number(r.qty);
      if (!name || !qty || qty <= 0) continue;

      let item = db.items.find((i) => i.name.toLowerCase() === name.toLowerCase());
      if (!item) {
        item = {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          category: 'Kirana',
          unit: 'pcs',
          currentQty: 0,
          purchaseCost: 0,
          sellingPrice: Number(r.salePrice) || 0,
          supplier: '',
          targetCoverDays: 15,
          outOfStockCount: 0,
        };
        db.items.push(item);
        addedItems++;
      }

      db.sales.push({
        id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        itemId: item.id,
        itemName: item.name,
        qty,
        salePrice: Number(r.salePrice ?? item.sellingPrice) || 0,
        date: r.date || today,
        note: 'Imported from spreadsheet',
      });
      addedSales++;
    }
  }

  writeDb(db);
  res.json({ ok: true, addedItems, updatedItems, addedSales });
});

app.post('/api/sample', (_req, res) => {
  const sample = createSampleData();
  writeDb(sample);
  res.json({ ok: true });
});

app.post('/api/reset', (_req, res) => {
  writeDb({ items: [], sales: [], adjustments: [] });
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`DukaanDost API running on http://localhost:${PORT}`);
});
