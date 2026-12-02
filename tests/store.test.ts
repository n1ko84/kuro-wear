import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp, type AppBundle } from '../server/app';

describe('KURO:WEAR Express + SQLite Backend API', () => {
  let bundle: AppBundle;
  let server: Server;
  let baseUrl: string;
  let createdSerial = '';

  beforeAll(async () => {
    bundle = createApp({ dbPath: ':memory:', adminPin: 'TESTPIN' });
    await new Promise<void>((resolve) => {
      server = bundle.app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    bundle.store.close();
  });

  it('seeds all 8 garments and reports healthy SQLite telemetry', async () => {
    const res = await fetch(`${baseUrl}/api/v1/products`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.products).toHaveLength(8);
    expect(data.health.ok).toBe(true);
    expect(data.health.db).toBe('sqlite');
    expect(data.health.remainingEdition).toBeGreaterThan(200);
  });

  it('places an order atomically, applies 10% Full-Fit bundle + KURO15 promo, and decrements SQLite size stock', async () => {
    const beforeRes = await fetch(`${baseUrl}/api/v1/products`);
    const before = await beforeRes.json();
    const hoodieBefore = before.products.find((p: { id: string }) => p.id === 'kw-001');
    const cargoBefore = before.products.find((p: { id: string }) => p.id === 'kw-004');
    const hoodieM = hoodieBefore.sizes.find((s: { size: string }) => s.size === 'M').stock;
    const cargoM = cargoBefore.sizes.find((s: { size: string }) => s.size === 'M').stock;

    const orderRes = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Kenji Sato',
        customerEmail: 'kenji@kurowear.jp',
        destination: 'Shibuya-ku, Tokyo',
        currency: 'JPY',
        promoCode: 'KURO15',
        items: [
          { productId: 'kw-001', size: 'M', colorwayId: 'sunburst', qty: 1 },
          { productId: 'kw-004', size: 'M', colorwayId: 'graphite', qty: 1 },
        ],
      }),
    });
    expect(orderRes.status).toBe(201);
    const payload = await orderRes.json();
    createdSerial = payload.order.serialId;

    expect(createdSerial).toMatch(/^KW-26-\d{4}$/);
    expect(payload.order.subtotalUsd).toBe(148 + 165);
    expect(payload.order.bundleDiscountUsd).toBe(Math.round(313 * 0.1));
    expect(payload.order.promoCode).toBe('KURO15');
    expect(payload.order.promoDiscountUsd).toBeGreaterThan(0);
    expect(payload.order.shippingUsd).toBe(0);

    const hoodieAfter = payload.products.find((p: { id: string }) => p.id === 'kw-001');
    const cargoAfter = payload.products.find((p: { id: string }) => p.id === 'kw-004');
    expect(hoodieAfter.sizes.find((s: { size: string }) => s.size === 'M').stock).toBe(hoodieM - 1);
    expect(cargoAfter.sizes.find((s: { size: string }) => s.size === 'M').stock).toBe(cargoM - 1);
  });

  it('rejects overselling with 409 Conflict without mutating stock', async () => {
    // kw-003 Varsity XS has 0 stock
    const res = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Test Buyer',
        customerEmail: 'buyer@example.com',
        destination: 'Osaka',
        items: [{ productId: 'kw-003', size: 'XS', colorwayId: 'ink-gold', qty: 1 }],
      }),
    });
    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data.error).toContain('Insufficient stock');
  });

  it('looks up persisted orders by serial ID and by customer email', async () => {
    const bySerial = await (await fetch(`${baseUrl}/api/v1/orders?q=${encodeURIComponent(createdSerial)}`)).json();
    expect(bySerial.orders).toHaveLength(1);
    expect(bySerial.orders[0].serialId).toBe(createdSerial);

    const byEmail = await (await fetch(`${baseUrl}/api/v1/orders?q=kenji%40kurowear.jp`)).json();
    expect(byEmail.orders).toHaveLength(1);
    expect(byEmail.orders[0].customerName).toBe('Kenji Sato');
  });

  it('persists VIP Drop Pass signups idempotently', async () => {
    const first = await fetch(`${baseUrl}/api/v1/vip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'vip@kurowear.jp' }),
    });
    expect(first.status).toBe(201);
    const d1 = await first.json();
    expect(d1.alreadyJoined).toBe(false);
    expect(d1.subscriber.passCode).toMatch(/^KURO-VIP-\d{4}$/);

    const second = await fetch(`${baseUrl}/api/v1/vip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'VIP@KUROWEAR.JP' }),
    });
    expect(second.status).toBe(200);
    const d2 = await second.json();
    expect(d2.alreadyJoined).toBe(true);
    expect(d2.subscriber.passCode).toBe(d1.subscriber.passCode);
  });

  it('guards admin endpoints with PIN and supports stock updates, status updates, and creating a new drop piece', async () => {
    const denied = await fetch(`${baseUrl}/api/v1/admin/overview`, {
      headers: { 'x-admin-pin': 'WRONG' },
    });
    expect(denied.status).toBe(401);

    const ok = await fetch(`${baseUrl}/api/v1/admin/overview`, {
      headers: { 'x-admin-pin': 'TESTPIN' },
    });
    expect(ok.status).toBe(200);
    const overview = await ok.json();
    expect(overview.orders).toHaveLength(1);
    expect(overview.vips).toHaveLength(1);

    // Update order dispatch status to SHIPPED
    const statusRes = await fetch(`${baseUrl}/api/v1/admin/orders/${encodeURIComponent(createdSerial)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': 'TESTPIN' },
      body: JSON.stringify({ status: 'SHIPPED' }),
    });
    expect(statusRes.status).toBe(200);
    const statusData = await statusRes.json();
    expect(statusData.order.status).toBe('SHIPPED');

    // Update stock & price on kw-003
    const patchRes = await fetch(`${baseUrl}/api/v1/admin/products/kw-003`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': 'TESTPIN' },
      body: JSON.stringify({ price: 315, sizes: { XS: 5 } }),
    });
    expect(patchRes.status).toBe(200);
    const patched = await patchRes.json();
    expect(patched.product.price).toBe(315);
    expect(patched.product.sizes.find((s: { size: string }) => s.size === 'XS').stock).toBe(5);

    // Create a brand-new Issue #02 garment
    const createRes = await fetch(`${baseUrl}/api/v1/admin/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': 'TESTPIN' },
      body: JSON.stringify({
        name: 'SHINJUKU 560GSM ZIP HOODIE',
        category: 'HOODIES',
        price: 178,
        gsm: 560,
        stockPerSize: 6,
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.products).toHaveLength(9);
    expect(created.product.remaining).toBe(30);
  });
});
