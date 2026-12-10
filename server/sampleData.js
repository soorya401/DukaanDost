export function createSampleData() {
  const today = new Date();
  const fmt = (daysAgo) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().slice(0, 10);
  };

  const items = [
    {
      id: 'item-1',
      name: 'A4 Notebook (200 pages)',
      category: 'Stationery',
      unit: 'pcs',
      currentQty: 8,
      purchaseCost: 35,
      sellingPrice: 50,
      supplier: 'Vidya Paper Mart',
      targetCoverDays: 15,
      outOfStockCount: 2,
    },
    {
      id: 'item-2',
      name: 'Blue Ball Pen',
      category: 'Stationery',
      unit: 'pcs',
      currentQty: 14,
      purchaseCost: 6,
      sellingPrice: 10,
      supplier: 'Vidya Paper Mart',
      targetCoverDays: 15,
      outOfStockCount: 3,
    },
    {
      id: 'item-3',
      name: 'Toor Dal (1 kg)',
      category: 'Kirana',
      unit: 'pack',
      currentQty: 6,
      purchaseCost: 135,
      sellingPrice: 160,
      supplier: 'Mahalaxmi Wholesale',
      targetCoverDays: 14,
      outOfStockCount: 1,
    },
    {
      id: 'item-4',
      name: 'Sunflower Oil (1 L)',
      category: 'Kirana',
      unit: 'pouch',
      currentQty: 18,
      purchaseCost: 118,
      sellingPrice: 138,
      supplier: 'Mahalaxmi Wholesale',
      targetCoverDays: 15,
      outOfStockCount: 0,
    },
    {
      id: 'item-5',
      name: 'Parle-G Biscuit (₹10)',
      category: 'Snacks',
      unit: 'pack',
      currentQty: 45,
      purchaseCost: 8,
      sellingPrice: 10,
      supplier: 'Shree Agencies',
      targetCoverDays: 15,
      outOfStockCount: 1,
    },
    {
      id: 'item-6',
      name: 'Geometry Box',
      category: 'Stationery',
      unit: 'pcs',
      currentQty: 12,
      purchaseCost: 85,
      sellingPrice: 120,
      supplier: 'Vidya Paper Mart',
      targetCoverDays: 20,
      outOfStockCount: 0,
    },
    {
      id: 'item-7',
      name: 'Bath Soap (100g)',
      category: 'Personal Care',
      unit: 'pcs',
      currentQty: 3,
      purchaseCost: 26,
      sellingPrice: 35,
      supplier: 'Shree Agencies',
      targetCoverDays: 15,
      outOfStockCount: 2,
    },
    {
      id: 'item-8',
      name: 'A4 Copier Paper Ream',
      category: 'Stationery',
      unit: 'ream',
      currentQty: 4,
      purchaseCost: 210,
      sellingPrice: 260,
      supplier: 'Vidya Paper Mart',
      targetCoverDays: 15,
      outOfStockCount: 0,
    },
  ];

  const sales = [
    // A4 Notebook: ~1.6/day -> 8 left = 5 days
    { id: 's-1', itemId: 'item-1', itemName: 'A4 Notebook (200 pages)', qty: 3, salePrice: 50, date: fmt(12), note: '' },
    { id: 's-2', itemId: 'item-1', itemName: 'A4 Notebook (200 pages)', qty: 4, salePrice: 50, date: fmt(9), note: '' },
    { id: 's-3', itemId: 'item-1', itemName: 'A4 Notebook (200 pages)', qty: 5, salePrice: 50, date: fmt(6), note: '' },
    { id: 's-4', itemId: 'item-1', itemName: 'A4 Notebook (200 pages)', qty: 4, salePrice: 50, date: fmt(3), note: '' },
    { id: 's-5', itemId: 'item-1', itemName: 'A4 Notebook (200 pages)', qty: 6, salePrice: 50, date: fmt(1), note: '' },

    // Blue Ball Pen: ~4.5/day -> 14 left = 3 days (running low)
    { id: 's-6', itemId: 'item-2', itemName: 'Blue Ball Pen', qty: 12, salePrice: 10, date: fmt(13), note: '' },
    { id: 's-7', itemId: 'item-2', itemName: 'Blue Ball Pen', qty: 15, salePrice: 10, date: fmt(10), note: '' },
    { id: 's-8', itemId: 'item-2', itemName: 'Blue Ball Pen', qty: 14, salePrice: 10, date: fmt(6), note: '' },
    { id: 's-9', itemId: 'item-2', itemName: 'Blue Ball Pen', qty: 12, salePrice: 10, date: fmt(2), note: '' },
    { id: 's-10', itemId: 'item-2', itemName: 'Blue Ball Pen', qty: 10, salePrice: 10, date: fmt(0), note: '' },

    // Toor Dal: ~1.2/day -> 6 left = 5 days (reorder soon)
    { id: 's-11', itemId: 'item-3', itemName: 'Toor Dal (1 kg)', qty: 4, salePrice: 160, date: fmt(11), note: '' },
    { id: 's-12', itemId: 'item-3', itemName: 'Toor Dal (1 kg)', qty: 5, salePrice: 160, date: fmt(7), note: '' },
    { id: 's-13', itemId: 'item-3', itemName: 'Toor Dal (1 kg)', qty: 4, salePrice: 160, date: fmt(3), note: '' },
    { id: 's-14', itemId: 'item-3', itemName: 'Toor Dal (1 kg)', qty: 4, salePrice: 160, date: fmt(1), note: '' },

    // Sunflower Oil: ~1.1/day -> 18 left = 16 days (healthy)
    { id: 's-15', itemId: 'item-4', itemName: 'Sunflower Oil (1 L)', qty: 5, salePrice: 138, date: fmt(12), note: '' },
    { id: 's-16', itemId: 'item-4', itemName: 'Sunflower Oil (1 L)', qty: 5, salePrice: 138, date: fmt(6), note: '' },
    { id: 's-17', itemId: 'item-4', itemName: 'Sunflower Oil (1 L)', qty: 5, salePrice: 138, date: fmt(2), note: '' },

    // Parle-G: ~3.5/day -> 45 left = 12 days (healthy & selling well)
    { id: 's-18', itemId: 'item-5', itemName: 'Parle-G Biscuit (₹10)', qty: 15, salePrice: 10, date: fmt(11), note: '' },
    { id: 's-19', itemId: 'item-5', itemName: 'Parle-G Biscuit (₹10)', qty: 18, salePrice: 10, date: fmt(5), note: '' },
    { id: 's-20', itemId: 'item-5', itemName: 'Parle-G Biscuit (₹10)', qty: 16, salePrice: 10, date: fmt(1), note: '' },

    // Bath Soap: ~1.1/day -> 3 left = 2 days (running low)
    { id: 's-21', itemId: 'item-7', itemName: 'Bath Soap (100g)', qty: 5, salePrice: 35, date: fmt(10), note: '' },
    { id: 's-22', itemId: 'item-7', itemName: 'Bath Soap (100g)', qty: 5, salePrice: 35, date: fmt(5), note: '' },
    { id: 's-23', itemId: 'item-7', itemName: 'Bath Soap (100g)', qty: 5, salePrice: 35, date: fmt(1), note: '' },

    // A4 Copier Paper Ream: limited history (1 record)
    { id: 's-24', itemId: 'item-8', itemName: 'A4 Copier Paper Ream', qty: 1, salePrice: 260, date: fmt(2), note: '' },
  ];

  const adjustments = [
    {
      id: 'adj-1',
      itemId: 'item-5',
      itemName: 'Parle-G Biscuit (₹10)',
      type: 'delivery',
      qtyChange: 50,
      date: fmt(4),
      note: 'Weekly delivery from Shree Agencies',
    },
    {
      id: 'adj-2',
      itemId: 'item-1',
      itemName: 'A4 Notebook (200 pages)',
      type: 'damaged',
      qtyChange: -2,
      date: fmt(5),
      note: 'Water damage on 2 covers',
    },
  ];

  return { items, sales, adjustments };
}
