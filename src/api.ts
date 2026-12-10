import { Item, ShopState } from './types';

const BASE = '/api';

export async function fetchState(): Promise<ShopState> {
  const res = await fetch(`${BASE}/state`);
  if (!res.ok) throw new Error('Failed to load shop data');
  return res.json();
}

export async function saveItem(item: Partial<Item>): Promise<{ item: Item }> {
  const res = await fetch(`${BASE}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  if (!res.ok) throw new Error('Failed to save item');
  return res.json();
}

export async function deleteItem(id: string): Promise<void> {
  const res = await fetch(`${BASE}/items/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete item');
}

export async function recordBulkSales(
  entries: { itemId: string; qty: number; date: string; note?: string }[]
): Promise<void> {
  const res = await fetch(`${BASE}/sales/bulk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ entries }),
  });
  if (!res.ok) throw new Error('Failed to record sales');
}

export async function recordAdjustment(payload: {
  itemId: string;
  type: 'delivery' | 'damaged' | 'correction';
  qtyChange: number;
  date: string;
  note?: string;
}): Promise<void> {
  const res = await fetch(`${BASE}/adjustments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to record adjustment');
}

export async function importRows(mode: 'inventory' | 'sales', rows: Record<string, unknown>[]) {
  const res = await fetch(`${BASE}/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, rows }),
  });
  if (!res.ok) throw new Error('Failed to import rows');
  return res.json();
}

export async function loadSampleData(): Promise<void> {
  const res = await fetch(`${BASE}/sample`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to load sample data');
}

export async function resetAllData(): Promise<void> {
  const res = await fetch(`${BASE}/reset`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to reset data');
}
