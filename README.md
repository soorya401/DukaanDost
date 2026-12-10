# DukaanDost — Small Shop Inventory & Sales Forecaster

A mobile-first inventory and sales forecasting web app built for **kirana and stationery shop owners** to spot items running low before they stock out—without complex setup.

## Features
- **Transparent Demand Forecasting**: Estimates days of stock remaining from recent sales history and explains reorder recommendations in plain language. Flags items with limited sales history instead of guessing.
- **Quick Daily Sales (Bulk Entry)**: Record multiple items sold in seconds using `+1`, `+5`, or exact quantities.
- **Stock & Item Management**: Track item name, current quantity, purchase cost, selling price, and supplier, plus **Delivery (+)**, **Damaged (-)**, and **Correction** stock adjustments.
- **Spreadsheet Import**: Upload `.csv`, `.xlsx`, or `.xls` files with a 5-row preview and column-matching dropdowns.
- **Profit & Margin Insights**: View today's profit, 30-day estimated profit, stock value (cost vs. retail), and highest-margin items.
- **Reports & CSV Export**: Best-selling, slow-moving, and frequently out-of-stock reports with downloadable Inventory and Sales CSVs.

## Quick Start
```bash
npm install
npm run build
node server/index.js
```
Open **http://localhost:3001** on your computer or phone.

## Data Storage
All shop data is saved in a single JSON file, `data/shop-data.json`, created automatically on first run. The `data/` folder is git-ignored, so no shop records are committed. The server runs locally and has no user login yet.

## Sample Data
On first run, the app creates a demo shop with sample items and sales history in `data/shop-data.json`. Open the app and the forecasts appear immediately. To start with an empty shop, call the reset endpoint (`POST /api/reset`).
