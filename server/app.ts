import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { StoreDatabase, type OrderStatus } from './db';

export interface AppBundle {
  app: express.Express;
  store: StoreDatabase;
}

export function createApp(options?: { dbPath?: string; adminPin?: string }): AppBundle {
  const store = new StoreDatabase(options?.dbPath);
  const adminPin = (options?.adminPin || process.env.ADMIN_PIN || 'KURO01').trim();
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const supplied = String(req.header('x-admin-pin') || '').trim();
    if (!supplied || supplied !== adminPin) {
      res.status(401).json({ error: 'Invalid Drop Admin PIN.' });
      return;
    }
    next();
  };

  // Public Storefront Endpoints
  app.get('/api/v1/health', (_req, res) => {
    res.json(store.getHealth());
  });

  app.get('/api/v1/products', (_req, res) => {
    res.json({ products: store.listProducts(), health: store.getHealth() });
  });

  app.post('/api/v1/products/:id/rate', (req, res) => {
    const score = Number(req.body?.score);
    if (!Number.isFinite(score) || score < 1 || score > 5) {
      res.status(400).json({ error: 'Score must be between 1 and 5.' });
      return;
    }
    const updated = store.rateProduct(String(req.params.id), score);
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  });

  app.post('/api/v1/orders', (req, res) => {
    try {
      const result = store.createOrder({
        customerName: String(req.body?.customerName ?? ''),
        customerEmail: String(req.body?.customerEmail ?? ''),
        destination: String(req.body?.destination ?? ''),
        currency: typeof req.body?.currency === 'string' ? req.body.currency : 'USD',
        promoCode: typeof req.body?.promoCode === 'string' ? req.body.promoCode : null,
        items: Array.isArray(req.body?.items) ? req.body.items : [],
      });
      res.status(201).json(result);
    } catch (err) {
      const e = err as Error & { statusCode?: number };
      res.status(e.statusCode || 500).json({ error: e.message || 'Order failed.' });
    }
  });

  app.get('/api/v1/orders', (req, res) => {
    const q = String(req.query.q ?? '').trim();
    if (!q) {
      res.status(400).json({ error: 'Provide a serial number (e.g. KW-26-XXXX) or email via ?q=' });
      return;
    }
    res.json({ orders: store.lookupOrders(q) });
  });

  app.post('/api/v1/vip', (req, res) => {
    try {
      const result = store.subscribeVip(String(req.body?.email ?? ''));
      res.status(result.alreadyJoined ? 200 : 201).json(result);
    } catch (err) {
      const e = err as Error & { statusCode?: number };
      res.status(e.statusCode || 500).json({ error: e.message || 'VIP signup failed.' });
    }
  });

  // Protected Drop Admin Console Endpoints
  app.get('/api/v1/admin/overview', requireAdmin, (_req, res) => {
    const orders = store.listAllOrders();
    const revenueUsd = orders.reduce((sum, o) => sum + o.totalUsd, 0);
    res.json({
      health: store.getHealth(),
      revenueUsd,
      products: store.listProducts(),
      orders,
      vips: store.listVipSubscribers(),
    });
  });

  app.patch('/api/v1/admin/products/:id', requireAdmin, (req, res) => {
    try {
      const updated = store.adminUpdateProduct(String(req.params.id), {
        price: req.body?.price,
        badge: req.body?.badge,
        sizes: req.body?.sizes,
      });
      if (!updated) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ product: updated, products: store.listProducts() });
    } catch (err) {
      const e = err as Error & { statusCode?: number };
      res.status(e.statusCode || 500).json({ error: e.message || 'Update failed.' });
    }
  });

  app.post('/api/v1/admin/products', requireAdmin, (req, res) => {
    try {
      const created = store.adminCreateProduct({
        name: String(req.body?.name ?? ''),
        jpName: typeof req.body?.jpName === 'string' ? req.body.jpName : undefined,
        category: req.body?.category || 'HOODIES',
        price: Number(req.body?.price),
        gsm: Number(req.body?.gsm),
        fabric: typeof req.body?.fabric === 'string' ? req.body.fabric : undefined,
        badge: typeof req.body?.badge === 'string' ? req.body.badge : undefined,
        imageUrl: typeof req.body?.imageUrl === 'string' ? req.body.imageUrl : undefined,
        stockPerSize: Number(req.body?.stockPerSize),
      });
      res.status(201).json({ product: created, products: store.listProducts() });
    } catch (err) {
      const e = err as Error & { statusCode?: number };
      res.status(e.statusCode || 500).json({ error: e.message || 'Create failed.' });
    }
  });

  app.patch('/api/v1/admin/orders/:serialId', requireAdmin, (req, res) => {
    try {
      const status = String(req.body?.status ?? '').toUpperCase() as OrderStatus;
      const updated = store.updateOrderStatus(String(req.params.serialId), status);
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      res.json({ order: updated });
    } catch (err) {
      const e = err as Error & { statusCode?: number };
      res.status(e.statusCode || 500).json({ error: e.message || 'Status update failed.' });
    }
  });

  // Production static asset serving when dist/ exists
  const distDir = resolve(process.cwd(), 'dist');
  if (existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(resolve(distDir, 'index.html'));
    });
  }

  return { app, store };
}
