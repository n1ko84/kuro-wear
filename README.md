# KURO:WEAR (クロウェア)

Japanese manga-inked heavyweight streetwear brand storefront & full-stack Express 5 + SQLite commerce platform.

## Highlights
- **Shonen Manga Design System & Sakuga VFX** — Bold ink panels, Ben-Day halftone screentones, radial action speedlines, spring-physics Sakuga Web Components, and live light (warm newsprint) / pitch-black OLED dark mode toggle with View Transitions.
- **Studio Garment & Model Photography** — 18 studio packshots and editorial model shots covering all colorway swatches across 8 serialized Issue #01 garments.
- **Interactive "BUILD YOUR FIT" Studio Mixer** — Mix & match Tops + Bottoms with live colorway previews, size pickers, randomizer, and automatic **10% Full-Fit Bundle** discounting in the bag.
- **2.4× Studio Fabric Magnifier Loupe** — Hover-zoom fabric inspection inside the Product Spec Modal alongside `STUDIO / ON MODEL` switching and `CM / IN` size charts.
- **Multi-Currency (`USD $ / JPY ¥ / EUR € / GBP £`) & Mobile Comic Drawer** — Live site-wide currency formatting and responsive navigation.
- **Express 5 + Node 22 Built-in SQLite (`node:sqlite`) Backend** — Atomic transactional checkout stock decrements, serial order receipt tracker (`#KW-26-XXXX`), persistent VIP Drop Pass signups (`KURO-VIP-XXXX`), ratings, and a PIN-guarded **Drop Admin Console** (`INVENTORY`, `ORDERS`, `VIP LIST`, `+ NEW DROP`).

## Quick Start
```bash
npm install
npm run dev
```
- **Storefront (Vite):** `http://localhost:5175`
- **API Server (Express + SQLite):** `http://127.0.0.1:4176`
- **Default Admin PIN:** `KURO01` (configure via `ADMIN_PIN` in `.env`, see `.env.example`)
- **Demo Promo Codes:** `KURO15` (15% off), `SHIBUYA10` (10% off), `MANGA20` (20% off)

## Scripts
```bash
npm run dev        # Start Express API (:4176) + Vite storefront (:5175)
npm run typecheck  # TypeScript strict check across src/, server/, tests/
npm test           # Run Vitest backend API & SQLite transaction tests
npm run build      # Production build into dist/
```
