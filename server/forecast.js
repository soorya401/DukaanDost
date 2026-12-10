/**
 * Transparent demand forecasting for small kirana & stationery shops.
 * Explains every recommendation in plain language and flags limited history.
 */

export function computeItemForecast(item, allSales, referenceDate = new Date()) {
  const itemSales = allSales.filter((s) => s.itemId === item.id);
  const todayStr = referenceDate.toISOString().slice(0, 10);

  const msPerDay = 24 * 60 * 60 * 1000;
  const refTime = new Date(todayStr + 'T23:59:59Z').getTime();

  let qtyLast14 = 0;
  let qtyLast30 = 0;
  let totalSold = 0;
  let earliestTime = refTime;
  const distinctDays = new Set();

  for (const s of itemSales) {
    const qty = Number(s.qty) || 0;
    totalSold += qty;
    distinctDays.add(s.date);
    const t = new Date(s.date + 'T12:00:00Z').getTime();
    if (t < earliestTime) earliestTime = t;
    const diffDays = (refTime - t) / msPerDay;
    if (diffDays >= 0 && diffDays <= 14) {
      qtyLast14 += qty;
    }
    if (diffDays >= 0 && diffDays <= 30) {
      qtyLast30 += qty;
    }
  }

  const historySpanDays = Math.max(1, Math.ceil((refTime - earliestTime) / msPerDay));
  const hasEnoughHistory = itemSales.length >= 2 && (distinctDays.size >= 3 || historySpanDays >= 5);

  const windowDays = Math.min(14, Math.max(7, historySpanDays));
  const dailyRate = hasEnoughHistory ? Number((qtyLast14 / windowDays).toFixed(2)) : 0;

  let daysLeft = null;
  if (item.currentQty <= 0) {
    daysLeft = 0;
  } else if (dailyRate > 0) {
    daysLeft = Math.floor(item.currentQty / dailyRate);
  }

  const targetCoverDays = Number(item.targetCoverDays) || 15;
  let suggestedReorderQty = 0;
  if (dailyRate > 0) {
    const needed = Math.ceil(dailyRate * targetCoverDays - item.currentQty);
    suggestedReorderQty = Math.max(0, needed);
  } else if (item.currentQty <= 5) {
    suggestedReorderQty = 10;
  }

  let status = 'healthy';
  if (item.currentQty <= 0) {
    status = 'out_of_stock';
  } else if (daysLeft !== null && daysLeft <= 3) {
    status = 'running_low';
  } else if (daysLeft !== null && daysLeft <= 10) {
    status = 'reorder_soon';
  } else if (!hasEnoughHistory && item.currentQty <= 5) {
    status = 'running_low';
  }

  let explanation = '';
  if (!hasEnoughHistory) {
    explanation = `Limited sales history (${itemSales.length} record${itemSales.length === 1 ? '' : 's'}). Log a few more days of sales for a reliable forecast.`;
  } else if (dailyRate === 0) {
    explanation = `No sales recorded in the last 14 days (${qtyLast30} sold in 30 days). Slow-moving item.`;
  } else if (item.currentQty <= 0) {
    explanation = `Out of stock! Recent sales rate is ${dailyRate}/${item.unit || 'unit'} per day. Consider reordering ${suggestedReorderQty || Math.ceil(dailyRate * targetCoverDays)}.`;
  } else {
    const daysText = daysLeft === 0 ? 'today' : daysLeft === 1 ? 'in 1 day' : `in ${daysLeft} days`;
    explanation = `About ${item.currentQty} left. At the recent sales rate (${dailyRate}/day), stock may run out ${daysText}.${suggestedReorderQty > 0 ? ` Consider reordering ${suggestedReorderQty}.` : ''}`;
  }

  return {
    itemId: item.id,
    dailyRate,
    qtyLast14,
    qtyLast30,
    totalSold,
    daysLeft,
    suggestedReorderQty,
    status,
    confidence: hasEnoughHistory ? 'good' : 'low',
    explanation,
  };
}
