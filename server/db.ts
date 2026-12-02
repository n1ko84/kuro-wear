import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  ALL_SIZES,
  PRODUCTS,
  PROMO_CODES,
  type GarmentCategory,
  type GarmentColorway,
  type GarmentSize,
  type Product,
} from '../src/data/products';

export type OrderStatus = 'QUEUED' | 'PACKED' | 'SHIPPED' | 'DELIVERED';

export interface OrderLineItem {
  productId: string;
  sku: string;
  name: string;
  size: GarmentSize;
  colorwayId: string;
  colorwayName: string;
  imageUrl: string;
  unitPriceUsd: number;
  qty: number;
}

export interface OrderRecord {
  serialId: string;
  customerName: string;
  customerEmail: string;
  destination: string;
  currency: string;
  subtotalUsd: number;
  bundleDiscountUsd: number;
  promoCode: string | null;
  promoDiscountUsd: number;
  shippingUsd: number;
  totalUsd: number;
  status: OrderStatus;
  items: OrderLineItem[];
  createdAt: number;
}

export interface VipSubscriber {
  id: number;
  email: string;
  passCode: string;
  createdAt: number;
}

export interface StoreHealth {
  ok: true;
  db: 'sqlite';
  productCount: number;
  orderCount: number;
  vipCount: number;
  remainingEdition: number;
  totalEdition: number;
}

const FREE_SHIPPING_THRESHOLD_USD = 180;
const SHIPPING_FEE_USD = 18;

export class StoreDatabase {
  public readonly db: DatabaseSync;

  constructor(dbPath = process.env.KUROWEAR_DB_PATH || resolve(process.cwd(), 'server/data/kurowear.sqlite')) {
    if (dbPath !== ':memory:') {
      mkdirSync(dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.initSchema();
    this.seedIfEmpty();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        sku TEXT UNIQUE NOT NULL,
        issue TEXT NOT NULL,
        name TEXT NOT NULL,
        jp_name TEXT NOT NULL,
        category TEXT NOT NULL,
        silhouette TEXT NOT NULL,
        price INTEGER NOT NULL,
        gsm INTEGER NOT NULL,
        fabric TEXT NOT NULL,
        fit TEXT NOT NULL,
        badge TEXT,
        edition_size INTEGER NOT NULL,
        rating REAL NOT NULL DEFAULT 5,
        description TEXT NOT NULL,
        details_json TEXT NOT NULL,
        colorways_json TEXT NOT NULL,
        image_url TEXT,
        model_image_url TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS product_sizes (
        product_id TEXT NOT NULL,
        size TEXT NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (product_id, size),
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS orders (
        serial_id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        destination TEXT NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        subtotal_usd INTEGER NOT NULL,
        bundle_discount_usd INTEGER NOT NULL DEFAULT 0,
        promo_code TEXT,
        promo_discount_usd INTEGER NOT NULL DEFAULT 0,
        shipping_usd INTEGER NOT NULL DEFAULT 0,
        total_usd INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'QUEUED',
        items_json TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS vip_subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        pass_code TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS product_ratings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id TEXT NOT NULL,
        score INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      );
    `);
  }

  private seedIfEmpty(): void {
    const countRow = this.db.prepare('SELECT COUNT(*) AS cnt FROM products').get() as { cnt: number };
    if (countRow.cnt > 0) return;

    const insertProduct = this.db.prepare(`
      INSERT INTO products (
        id, sku, issue, name, jp_name, category, silhouette, price, gsm,
        fabric, fit, badge, edition_size, rating, description,
        details_json, colorways_json, image_url, model_image_url, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertSize = this.db.prepare(
      'INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)',
    );

    const now = Date.now();
    this.db.exec('BEGIN');
    try {
      PRODUCTS.forEach((p, idx) => {
        insertProduct.run(
          p.id,
          p.sku,
          p.issue,
          p.name,
          p.jpName,
          p.category,
          p.silhouette,
          p.price,
          p.gsm,
          p.fabric,
          p.fit,
          p.badge ?? null,
          p.editionSize,
          p.rating,
          p.description,
          JSON.stringify(p.details),
          JSON.stringify(p.colorways),
          p.imageUrl ?? null,
          p.modelImageUrl ?? null,
          idx,
          now,
        );
        for (const sz of ALL_SIZES) {
          const found = p.sizes.find((s) => s.size === sz);
          insertSize.run(p.id, sz, found?.stock ?? 0);
        }
      });
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  public listProducts(): Product[] {
    const rows = this.db
      .prepare('SELECT * FROM products ORDER BY sort_order ASC, created_at ASC')
      .all() as Array<Record<string, unknown>>;
    const sizeRows = this.db
      .prepare('SELECT product_id, size, stock FROM product_sizes')
      .all() as Array<{ product_id: string; size: GarmentSize; stock: number }>;

    const sizeMap = new Map<string, Map<GarmentSize, number>>();
    for (const sr of sizeRows) {
      let inner = sizeMap.get(sr.product_id);
      if (!inner) {
        inner = new Map();
        sizeMap.set(sr.product_id, inner);
      }
      inner.set(sr.size, sr.stock);
    }

    return rows.map((row) => {
      const id = String(row.id);
      const map = sizeMap.get(id);
      const sizes = ALL_SIZES.map((sz) => ({
        size: sz,
        stock: map?.get(sz) ?? 0,
      }));
      const remaining = sizes.reduce((acc, s) => acc + s.stock, 0);
      return {
        id,
        sku: String(row.sku),
        issue: String(row.issue),
        name: String(row.name),
        jpName: String(row.jp_name),
        category: row.category as Exclude<GarmentCategory, 'ALL'>,
        silhouette: row.silhouette as Product['silhouette'],
        price: Number(row.price),
        gsm: Number(row.gsm),
        fabric: String(row.fabric),
        fit: String(row.fit),
        badge: row.badge ? String(row.badge) : undefined,
        editionSize: Number(row.edition_size),
        remaining,
        inStock: remaining > 0,
        rating: Math.round(Number(row.rating) * 10) / 10,
        sizes,
        colorways: JSON.parse(String(row.colorways_json)) as GarmentColorway[],
        description: String(row.description),
        details: JSON.parse(String(row.details_json)) as string[],
        imageUrl: row.image_url ? String(row.image_url) : undefined,
        modelImageUrl: row.model_image_url ? String(row.model_image_url) : undefined,
      };
    });
  }

  public getProduct(id: string): Product | null {
    return this.listProducts().find((p) => p.id === id) ?? null;
  }

  public rateProduct(productId: string, score: number): Product | null {
    const cleanScore = Math.max(1, Math.min(5, Math.round(score)));
    const exists = this.db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
    if (!exists) return null;
    this.db
      .prepare('INSERT INTO product_ratings (product_id, score, created_at) VALUES (?, ?, ?)')
      .run(productId, cleanScore, Date.now());
    const avgRow = this.db
      .prepare('SELECT AVG(score) AS avg_score FROM product_ratings WHERE product_id = ?')
      .get(productId) as { avg_score: number };
    const nextRating = Math.round((avgRow.avg_score || cleanScore) * 10) / 10;
    this.db.prepare('UPDATE products SET rating = ? WHERE id = ?').run(nextRating, productId);
    return this.getProduct(productId);
  }

  public createOrder(input: {
    customerName: string;
    customerEmail: string;
    destination: string;
    currency?: string;
    promoCode?: string | null;
    items: Array<{ productId: string; size: GarmentSize; colorwayId: string; qty: number }>;
  }): { order: OrderRecord; products: Product[] } {
    if (!input.items || input.items.length === 0) {
      throw Object.assign(new Error('Cart cannot be empty.'), { statusCode: 400 });
    }
    const customerName = input.customerName.trim();
    const customerEmail = input.customerEmail.trim().toLowerCase();
    const destination = input.destination.trim();
    if (!customerName || !customerEmail.includes('@') || !destination) {
      throw Object.assign(new Error('Valid name, email, and destination are required.'), { statusCode: 400 });
    }

    const catalog = this.listProducts();
    const byId = new Map(catalog.map((p) => [p.id, p]));

    // Aggregate requested quantities per (productId, size) so duplicate lines validate cleanly
    const stockDemand = new Map<string, { productId: string; size: GarmentSize; qty: number; name: string }>();
    const resolvedItems: OrderLineItem[] = [];

    for (const req of input.items) {
      const qty = Math.floor(Number(req.qty));
      if (!Number.isFinite(qty) || qty < 1 || qty > 20) {
        throw Object.assign(new Error('Invalid item quantity.'), { statusCode: 400 });
      }
      if (!ALL_SIZES.includes(req.size)) {
        throw Object.assign(new Error(`Invalid garment size: ${req.size}`), { statusCode: 400 });
      }
      const product = byId.get(req.productId);
      if (!product) {
        throw Object.assign(new Error(`Unknown garment: ${req.productId}`), { statusCode: 404 });
      }
      const cw = product.colorways.find((c) => c.id === req.colorwayId) ?? product.colorways[0];
      const dKey = `${product.id}__${req.size}`;
      const existing = stockDemand.get(dKey);
      stockDemand.set(dKey, {
        productId: product.id,
        size: req.size,
        qty: (existing?.qty ?? 0) + qty,
        name: product.name,
      });

      resolvedItems.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        size: req.size,
        colorwayId: cw.id,
        colorwayName: cw.name,
        imageUrl: cw.imageUrl,
        unitPriceUsd: product.price,
        qty,
      });
    }

    const subtotalUsd = resolvedItems.reduce((sum, i) => sum + i.unitPriceUsd * i.qty, 0);
    const hasTop = resolvedItems.some((i) => {
      const cat = byId.get(i.productId)?.category;
      return cat === 'HOODIES' || cat === 'TEES' || cat === 'OUTERWEAR';
    });
    const hasBottom = resolvedItems.some((i) => byId.get(i.productId)?.category === 'BOTTOMS');
    const bundleDiscountUsd = hasTop && hasBottom ? Math.round(subtotalUsd * 0.1) : 0;

    const cleanPromo = input.promoCode ? input.promoCode.trim().toUpperCase() : null;
    const promoMeta = cleanPromo ? PROMO_CODES[cleanPromo] : undefined;
    const promoDiscountUsd = promoMeta
      ? Math.round(((subtotalUsd - bundleDiscountUsd) * promoMeta.percent) / 100)
      : 0;
    const appliedPromo = promoMeta ? cleanPromo : null;

    const discountedSubtotal = Math.max(0, subtotalUsd - bundleDiscountUsd - promoDiscountUsd);
    const shippingUsd = discountedSubtotal >= FREE_SHIPPING_THRESHOLD_USD ? 0 : SHIPPING_FEE_USD;
    const totalUsd = discountedSubtotal + shippingUsd;

    const serialId = `KW-26-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = Date.now();
    const currency = (input.currency || 'USD').toUpperCase().slice(0, 4);

    // Atomic inventory check & decrement transaction
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const checkStmt = this.db.prepare(
        'SELECT stock FROM product_sizes WHERE product_id = ? AND size = ?',
      );
      const decStmt = this.db.prepare(
        'UPDATE product_sizes SET stock = stock - ? WHERE product_id = ? AND size = ?',
      );

      for (const demand of stockDemand.values()) {
        const row = checkStmt.get(demand.productId, demand.size) as { stock: number } | undefined;
        const available = row?.stock ?? 0;
        if (available < demand.qty) {
          throw Object.assign(
            new Error(
              `Insufficient stock for ${demand.name} (Size ${demand.size}): requested ${demand.qty}, only ${available} left.`,
            ),
            { statusCode: 409 },
          );
        }
      }

      for (const demand of stockDemand.values()) {
        decStmt.run(demand.qty, demand.productId, demand.size);
      }

      this.db
        .prepare(
          `INSERT INTO orders (
            serial_id, customer_name, customer_email, destination, currency,
            subtotal_usd, bundle_discount_usd, promo_code, promo_discount_usd,
            shipping_usd, total_usd, status, items_json, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'QUEUED', ?, ?)`,
        )
        .run(
          serialId,
          customerName,
          customerEmail,
          destination,
          currency,
          subtotalUsd,
          bundleDiscountUsd,
          appliedPromo,
          promoDiscountUsd,
          shippingUsd,
          totalUsd,
          JSON.stringify(resolvedItems),
          now,
        );

      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }

    const order: OrderRecord = {
      serialId,
      customerName,
      customerEmail,
      destination,
      currency,
      subtotalUsd,
      bundleDiscountUsd,
      promoCode: appliedPromo,
      promoDiscountUsd,
      shippingUsd,
      totalUsd,
      status: 'QUEUED',
      items: resolvedItems,
      createdAt: now,
    };

    return { order, products: this.listProducts() };
  }

  private mapOrderRow(row: Record<string, unknown>): OrderRecord {
    return {
      serialId: String(row.serial_id),
      customerName: String(row.customer_name),
      customerEmail: String(row.customer_email),
      destination: String(row.destination),
      currency: String(row.currency),
      subtotalUsd: Number(row.subtotal_usd),
      bundleDiscountUsd: Number(row.bundle_discount_usd),
      promoCode: row.promo_code ? String(row.promo_code) : null,
      promoDiscountUsd: Number(row.promo_discount_usd),
      shippingUsd: Number(row.shipping_usd),
      totalUsd: Number(row.total_usd),
      status: row.status as OrderStatus,
      items: JSON.parse(String(row.items_json)) as OrderLineItem[],
      createdAt: Number(row.created_at),
    };
  }

  public lookupOrders(query: string): OrderRecord[] {
    const clean = query.trim();
    if (!clean) return [];
    const upper = clean.replace(/^#/, '').toUpperCase();
    const lower = clean.toLowerCase();
    const rows = this.db
      .prepare(
        `SELECT * FROM orders
         WHERE UPPER(serial_id) = ? OR LOWER(customer_email) = ?
         ORDER BY created_at DESC LIMIT 20`,
      )
      .all(upper, lower) as Array<Record<string, unknown>>;
    return rows.map((r) => this.mapOrderRow(r));
  }

  public listAllOrders(): OrderRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 50')
      .all() as Array<Record<string, unknown>>;
    return rows.map((r) => this.mapOrderRow(r));
  }

  public updateOrderStatus(serialId: string, status: OrderStatus): OrderRecord | null {
    const allowed: OrderStatus[] = ['QUEUED', 'PACKED', 'SHIPPED', 'DELIVERED'];
    if (!allowed.includes(status)) {
      throw Object.assign(new Error('Invalid order status.'), { statusCode: 400 });
    }
    const cleanId = serialId.replace(/^#/, '').toUpperCase();
    const res = this.db.prepare('UPDATE orders SET status = ? WHERE UPPER(serial_id) = ?').run(status, cleanId);
    if (res.changes === 0) return null;
    const row = this.db.prepare('SELECT * FROM orders WHERE UPPER(serial_id) = ?').get(cleanId) as
      | Record<string, unknown>
      | undefined;
    return row ? this.mapOrderRow(row) : null;
  }

  public subscribeVip(emailRaw: string): { subscriber: VipSubscriber; alreadyJoined: boolean } {
    const email = emailRaw.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      throw Object.assign(new Error('Enter a valid email address.'), { statusCode: 400 });
    }
    const existing = this.db
      .prepare('SELECT id, email, pass_code, created_at FROM vip_subscribers WHERE email = ?')
      .get(email) as { id: number; email: string; pass_code: string; created_at: number } | undefined;
    if (existing) {
      return {
        subscriber: {
          id: existing.id,
          email: existing.email,
          passCode: existing.pass_code,
          createdAt: existing.created_at,
        },
        alreadyJoined: true,
      };
    }

    const passCode = `KURO-VIP-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = Date.now();
    const info = this.db
      .prepare('INSERT INTO vip_subscribers (email, pass_code, created_at) VALUES (?, ?, ?)')
      .run(email, passCode, now);
    return {
      subscriber: {
        id: Number(info.lastInsertRowid),
        email,
        passCode,
        createdAt: now,
      },
      alreadyJoined: false,
    };
  }

  public listVipSubscribers(): VipSubscriber[] {
    const rows = this.db
      .prepare('SELECT id, email, pass_code, created_at FROM vip_subscribers ORDER BY created_at DESC LIMIT 100')
      .all() as Array<{ id: number; email: string; pass_code: string; created_at: number }>;
    return rows.map((r) => ({
      id: r.id,
      email: r.email,
      passCode: r.pass_code,
      createdAt: r.created_at,
    }));
  }

  public adminUpdateProduct(
    productId: string,
    patch: { price?: number; badge?: string | null; sizes?: Partial<Record<GarmentSize, number>> },
  ): Product | null {
    const exists = this.db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
    if (!exists) return null;

    this.db.exec('BEGIN');
    try {
      if (patch.price !== undefined) {
        const price = Math.max(10, Math.min(2500, Math.round(Number(patch.price))));
        this.db.prepare('UPDATE products SET price = ? WHERE id = ?').run(price, productId);
      }
      if (patch.badge !== undefined) {
        const badge = patch.badge && patch.badge.trim() ? patch.badge.trim().toUpperCase().slice(0, 18) : null;
        this.db.prepare('UPDATE products SET badge = ? WHERE id = ?').run(badge, productId);
      }
      if (patch.sizes) {
        const upsert = this.db.prepare(
          'INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?) ON CONFLICT(product_id, size) DO UPDATE SET stock = excluded.stock',
        );
        for (const sz of ALL_SIZES) {
          const val = patch.sizes[sz];
          if (val !== undefined) {
            upsert.run(productId, sz, Math.max(0, Math.min(999, Math.round(Number(val)))));
          }
        }
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }

    return this.getProduct(productId);
  }

  public adminCreateProduct(input: {
    name: string;
    jpName?: string;
    category: Exclude<GarmentCategory, 'ALL'>;
    price: number;
    gsm: number;
    fabric?: string;
    badge?: string;
    imageUrl?: string;
    stockPerSize?: number;
  }): Product {
    const name = input.name.trim().toUpperCase();
    if (!name) {
      throw Object.assign(new Error('Product name is required.'), { statusCode: 400 });
    }
    const id = `kw-${Date.now().toString(36)}`;
    const sku = `KW-02-${Math.floor(100 + Math.random() * 899)}`;
    const price = Math.max(10, Math.min(2500, Math.round(Number(input.price) || 120)));
    const gsm = Math.max(180, Math.min(900, Math.round(Number(input.gsm) || 420)));
    const perSize = Math.max(0, Math.min(200, Math.round(Number(input.stockPerSize) || 8)));
    const imageUrl = input.imageUrl?.trim() || '/images/prod-hoodie.jpg';
    const colorways: GarmentColorway[] = [
      {
        id: 'pitch',
        name: 'Pitch Ink',
        body: '#121215',
        trim: '#F2C230',
        accent: '#F24F13',
        ink: '#faf6ec',
        swatch: '#121215',
        imageUrl,
      },
    ];
    const details = [
      `${gsm}GSM heavyweight custom Japanese atelier cloth`,
      'Serialized Issue #02 woven collector hem seal',
      'Dispatched worldwide in reusable Tyvek comic sleeve',
    ];
    const maxSort = this.db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM products').get() as { m: number };
    const now = Date.now();

    this.db.exec('BEGIN');
    try {
      this.db
        .prepare(
          `INSERT INTO products (
            id, sku, issue, name, jp_name, category, silhouette, price, gsm,
            fabric, fit, badge, edition_size, rating, description,
            details_json, colorways_json, image_url, model_image_url, sort_order, created_at
          ) VALUES (?, ?, 'ISSUE #02', ?, ?, ?, 'hoodie', ?, ?, ?, 'Boxy Atelier Cut', ?, ?, 5, ?, ?, ?, ?, NULL, ?, ?)`,
        )
        .run(
          id,
          sku,
          name,
          (input.jpName || '限定ドロップ・アイテム').trim(),
          input.category,
          price,
          gsm,
          (input.fabric || `${gsm}GSM Custom Japanese Heavyweight Cloth`).trim(),
          (input.badge || 'NEW DROP').trim().toUpperCase(),
          Math.max(perSize * 5, 50),
          `Freshly launched from the KURO:WEAR Drop Console — ${gsm}GSM architectural streetwear piece crafted in small serialized runs.`,
          JSON.stringify(details),
          JSON.stringify(colorways),
          imageUrl,
          maxSort.m + 1,
          now,
        );

      const insSz = this.db.prepare('INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)');
      for (const sz of ALL_SIZES) {
        insSz.run(id, sz, perSize);
      }
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }

    return this.getProduct(id)!;
  }

  public getHealth(): StoreHealth {
    const products = this.listProducts();
    const orderCount = (this.db.prepare('SELECT COUNT(*) AS c FROM orders').get() as { c: number }).c;
    const vipCount = (this.db.prepare('SELECT COUNT(*) AS c FROM vip_subscribers').get() as { c: number }).c;
    const remainingEdition = products.reduce((s, p) => s + p.remaining, 0);
    const totalEdition = products.reduce((s, p) => s + p.editionSize, 0);
    return {
      ok: true,
      db: 'sqlite',
      productCount: products.length,
      orderCount,
      vipCount,
      remainingEdition,
      totalEdition,
    };
  }

  public close(): void {
    this.db.close();
  }
}
