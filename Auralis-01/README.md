# AURALIS 01 — Flagship Product & E-Commerce Storefront

A luxury hardware product page built with React, TypeScript, and Vite—specifically engineered so you can **drop in your own real product photography in seconds**.

## How to Swap In Your Own Real Product Images

1. Replace the image files inside `public/images/product/`:
   - `hero-titanium.jpg` — Primary product colorway studio shot (`1:1` square, e.g., `2000×2000`)
   - `colorway-obsidian.jpg` — Second colorway studio shot (`1:1` square)
   - `colorway-bronze.jpg` — Third colorway studio shot (`1:1` square)
   - `detail-driver-macro.jpg` — Close-up craftsmanship / engineering detail (`16:9` widescreen)
   - `lifestyle-editorial.jpg` — In-context editorial lifestyle shot (`16:9` widescreen)
2. Edit product title, pricing, colorways, specs, and image paths in one file:
   - `src/data/productConfig.ts`
3. Tip: Click **"Image Blueprint"** in the storefront header or footer to overlay exact file paths and aspect ratios directly onto every image slot on the live page.

## Running Locally

```powershell
npm install
npm run dev
```
