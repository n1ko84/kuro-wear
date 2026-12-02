import type { GarmentCategory, GarmentSize, Product } from './products';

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

export interface AdminOverview {
  health: StoreHealth;
  revenueUsd: number;
  products: Product[];
  orders: OrderRecord[];
  vips: VipSubscriber[];
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function apiFetchCatalog(): Promise<{ products: Product[]; health: StoreHealth } | null> {
  try {
    const res = await fetch('/api/v1/products');
    if (!res.ok) return null;
    return (await res.json()) as { products: Product[]; health: StoreHealth };
  } catch {
    return null;
  }
}

export async function apiRateProduct(productId: string, score: number): Promise<Product | null> {
  try {
    const res = await fetch(`/api/v1/products/${encodeURIComponent(productId)}/rate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { product: Product };
    return data.product;
  } catch {
    return null;
  }
}

export async function apiCreateOrder(payload: {
  customerName: string;
  customerEmail: string;
  destination: string;
  currency: string;
  promoCode: string | null;
  items: Array<{ productId: string; size: GarmentSize; colorwayId: string; qty: number }>;
}): Promise<{ order: OrderRecord; products: Product[] }> {
  const res = await fetch('/api/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<{ order: OrderRecord; products: Product[] }>(res);
}

export async function apiLookupOrders(query: string): Promise<OrderRecord[]> {
  const res = await fetch(`/api/v1/orders?q=${encodeURIComponent(query)}`);
  const data = await parseJson<{ orders: OrderRecord[] }>(res);
  return data.orders;
}

export async function apiSubscribeVip(
  email: string,
): Promise<{ subscriber: VipSubscriber; alreadyJoined: boolean }> {
  const res = await fetch('/api/v1/vip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return parseJson<{ subscriber: VipSubscriber; alreadyJoined: boolean }>(res);
}

export async function apiAdminOverview(pin: string): Promise<AdminOverview> {
  const res = await fetch('/api/v1/admin/overview', {
    headers: { 'x-admin-pin': pin },
  });
  return parseJson<AdminOverview>(res);
}

export async function apiAdminUpdateProduct(
  pin: string,
  productId: string,
  patch: { price?: number; badge?: string | null; sizes?: Partial<Record<GarmentSize, number>> },
): Promise<{ product: Product; products: Product[] }> {
  const res = await fetch(`/api/v1/admin/products/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
    body: JSON.stringify(patch),
  });
  return parseJson<{ product: Product; products: Product[] }>(res);
}

export async function apiAdminCreateProduct(
  pin: string,
  payload: {
    name: string;
    jpName?: string;
    category: Exclude<GarmentCategory, 'ALL'>;
    price: number;
    gsm: number;
    fabric?: string;
    badge?: string;
    imageUrl?: string;
    stockPerSize?: number;
  },
): Promise<{ product: Product; products: Product[] }> {
  const res = await fetch('/api/v1/admin/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
    body: JSON.stringify(payload),
  });
  return parseJson<{ product: Product; products: Product[] }>(res);
}

export async function apiAdminUpdateOrderStatus(
  pin: string,
  serialId: string,
  status: OrderStatus,
): Promise<{ order: OrderRecord }> {
  const res = await fetch(`/api/v1/admin/orders/${encodeURIComponent(serialId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
    body: JSON.stringify({ status }),
  });
  return parseJson<{ order: OrderRecord }>(res);
}
