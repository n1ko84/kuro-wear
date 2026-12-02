import { useEffect, useState } from 'react';
import { Lock, Plus, RefreshCw, Shield, X } from 'lucide-react';
import {
  apiAdminCreateProduct,
  apiAdminOverview,
  apiAdminUpdateOrderStatus,
  apiAdminUpdateProduct,
  type AdminOverview,
  type OrderStatus,
} from '../data/apiClient';
import { formatPrice, type CurrencyCode } from '../data/currency';
import { ALL_SIZES, type GarmentCategory, type GarmentSize, type Product } from '../data/products';
import { SakugaButton, SakugaTabs, showSakugaToast } from './SakugaControls';

interface DropAdminModalProps {
  open: boolean;
  currency: CurrencyCode;
  onClose: () => void;
  onProductsSync: (products: Product[]) => void;
}

const STUDIO_IMAGE_PRESETS = [
  { label: '520GSM Pitch Hoodie', url: '/images/prod-hoodie.jpg' },
  { label: 'Sunburst Hoodie', url: '/images/prod-hoodie-sunburst.jpg' },
  { label: 'Vermilion Hoodie', url: '/images/prod-hoodie-vermilion.jpg' },
  { label: 'Speedline Chalk Tee', url: '/images/prod-tee.jpg' },
  { label: 'Speedline Pitch Tee', url: '/images/prod-tee-pitch.jpg' },
  { label: 'Melton Varsity', url: '/images/prod-varsity.jpg' },
  { label: 'Vermilion Bomber', url: '/images/prod-bomber.jpg' },
  { label: 'Halftone Cardigan', url: '/images/prod-cardigan.jpg' },
  { label: 'Parachute Cargo', url: '/images/prod-cargo.jpg' },
  { label: '15oz Selvedge Denim', url: '/images/prod-denim.jpg' },
];

export default function DropAdminModal({
  open,
  currency,
  onClose,
  onProductsSync,
}: DropAdminModalProps) {
  const [pin, setPin] = useState('KURO01');
  const [unlockedPin, setUnlockedPin] = useState<string | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<'INVENTORY' | 'ORDERS' | 'VIP' | 'NEW'>('INVENTORY');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // New drop form state
  const [newName, setNewName] = useState('');
  const [newJp, setNewJp] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<GarmentCategory, 'ALL'>>('HOODIES');
  const [newPrice, setNewPrice] = useState(165);
  const [newGsm, setNewGsm] = useState(540);
  const [newStock, setNewStock] = useState(10);
  const [newImage, setNewImage] = useState('/images/prod-hoodie-vermilion.jpg');

  const loadOverview = async (activePin: string) => {
    setLoading(true);
    setError('');
    try {
      const data = await apiAdminOverview(activePin);
      setOverview(data);
      setUnlockedPin(activePin);
      onProductsSync(data.products);
    } catch (err) {
      setError((err as Error).message || 'Could not unlock Drop Admin.');
      setUnlockedPin(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    if (unlockedPin) void loadOverview(unlockedPin);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const adjustSizeStock = async (product: Product, size: GarmentSize, delta: number) => {
    if (!unlockedPin) return;
    const current = product.sizes.find((s) => s.size === size)?.stock ?? 0;
    const next = Math.max(0, current + delta);
    try {
      const res = await apiAdminUpdateProduct(unlockedPin, product.id, { sizes: { [size]: next } });
      onProductsSync(res.products);
      setOverview((prev) => (prev ? { ...prev, products: res.products } : prev));
    } catch (err) {
      showSakugaToast((err as Error).message);
    }
  };

  const adjustPrice = async (product: Product, delta: number) => {
    if (!unlockedPin) return;
    const nextPrice = Math.max(20, product.price + delta);
    try {
      const res = await apiAdminUpdateProduct(unlockedPin, product.id, { price: nextPrice });
      onProductsSync(res.products);
      setOverview((prev) => (prev ? { ...prev, products: res.products } : prev));
      showSakugaToast(`${product.sku} price -> $${nextPrice}`);
    } catch (err) {
      showSakugaToast((err as Error).message);
    }
  };

  const changeOrderStatus = async (serialId: string, status: OrderStatus) => {
    if (!unlockedPin) return;
    try {
      const res = await apiAdminUpdateOrderStatus(unlockedPin, serialId, status);
      setOverview((prev) =>
        prev
          ? { ...prev, orders: prev.orders.map((o) => (o.serialId === serialId ? res.order : o)) }
          : prev,
      );
      showSakugaToast(`#${serialId} -> ${status}`);
    } catch (err) {
      showSakugaToast((err as Error).message);
    }
  };

  const handleCreateDrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockedPin || !newName.trim()) return;
    try {
      const res = await apiAdminCreateProduct(unlockedPin, {
        name: newName,
        jpName: newJp || undefined,
        category: newCategory,
        price: newPrice,
        gsm: newGsm,
        stockPerSize: newStock,
        imageUrl: newImage,
      });
      onProductsSync(res.products);
      setOverview((prev) => (prev ? { ...prev, products: res.products } : prev));
      setNewName('');
      setNewJp('');
      setTab('INVENTORY');
      showSakugaToast(`Launched ${res.product.sku} into live catalog!`);
    } catch (err) {
      showSakugaToast((err as Error).message);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Drop Admin Console"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog" style={{ maxWidth: 920 }}>
        <div className="drawer-hdr">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={19} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 27, letterSpacing: '0.05em', lineHeight: 1 }}>
              DROP ADMIN // SQLITE CONSOLE
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {unlockedPin && (
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32 }}
                onClick={() => void loadOverview(unlockedPin)}
                aria-label="Refresh admin data"
              >
                <RefreshCw size={14} />
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              style={{ width: 32, height: 32 }}
              onClick={onClose}
              aria-label="Close admin console"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {!unlockedPin || !overview ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadOverview(pin);
            }}
            style={{ padding: 28, display: 'grid', gap: 14, maxWidth: 420, margin: '0 auto', textAlign: 'center' }}
          >
            <Lock size={32} style={{ margin: '0 auto', color: 'var(--primary)' }} />
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, letterSpacing: '0.05em' }}>
              ENTER ATELIER ADMIN PIN
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
              Default local PIN: <strong>KURO01</strong> (override via <code>ADMIN_PIN</code> env var)
            </div>
            <input
              type="password"
              className="manga-input"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="ADMIN PIN"
              style={{ textAlign: 'center', letterSpacing: '0.18em' }}
            />
            {error && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--manga-red)', fontWeight: 800 }}>
                {error}
              </div>
            )}
            <SakugaButton type="submit" disabled={loading}>
              {loading ? 'Unlocking...' : 'Unlock Drop Console'}
            </SakugaButton>
          </form>
        ) : (
          <div style={{ padding: 18, display: 'grid', gap: 16 }}>
            {/* Live KPI Strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
              <div className="hero-spec-cell">
                <div className="hero-spec-val">{formatPrice(overview.revenueUsd, currency)}</div>
                <div className="hero-spec-lbl">SQLite Revenue</div>
              </div>
              <div className="hero-spec-cell">
                <div className="hero-spec-val">{overview.orders.length}</div>
                <div className="hero-spec-lbl">Orders Logged</div>
              </div>
              <div className="hero-spec-cell">
                <div className="hero-spec-val">{overview.vips.length}</div>
                <div className="hero-spec-lbl">VIP Passes</div>
              </div>
              <div className="hero-spec-cell">
                <div className="hero-spec-val">{overview.health.remainingEdition}</div>
                <div className="hero-spec-lbl">Units Remaining</div>
              </div>
            </div>

            <SakugaTabs
              label="Admin console section"
              value={tab}
              options={[
                { value: 'INVENTORY', label: `INVENTORY (${overview.products.length})` },
                { value: 'ORDERS', label: `ORDERS (${overview.orders.length})` },
                { value: 'VIP', label: `VIP LIST (${overview.vips.length})` },
                { value: 'NEW', label: '+ NEW DROP' },
              ]}
              onChange={(v) => setTab(v as typeof tab)}
            />

            {/* INVENTORY TAB */}
            {tab === 'INVENTORY' && (
              <div style={{ display: 'grid', gap: 10, maxHeight: '48vh', overflowY: 'auto' }}>
                {overview.products.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      padding: 12,
                      background: 'var(--elevated)',
                      border: '2.5px solid var(--panel-border)',
                      display: 'grid',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <strong style={{ fontSize: 13.5 }}>{p.name}</strong>
                        <span style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--muted)' }}>
                          {p.sku} · {p.remaining} LEFT
                        </span>
                      </div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <button type="button" className="manga-btn" style={{ padding: '3px 8px', fontSize: 10.5 }} onClick={() => void adjustPrice(p, -10)}>
                          -$10
                        </button>
                        <strong style={{ fontFamily: 'var(--font-display)', fontSize: 22, minWidth: 64, textAlign: 'center' }}>
                          {formatPrice(p.price, currency)}
                        </strong>
                        <button type="button" className="manga-btn" style={{ padding: '3px 8px', fontSize: 10.5 }} onClick={() => void adjustPrice(p, 10)}>
                          +$10
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {ALL_SIZES.map((sz) => {
                        const qty = p.sizes.find((s) => s.size === sz)?.stock ?? 0;
                        return (
                          <div
                            key={sz}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '3px 6px',
                              background: 'var(--card)',
                              border: '2px solid var(--panel-border)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: 10.5,
                              fontWeight: 800,
                            }}
                          >
                            <span>{sz}:</span>
                            <button type="button" className="qty-btn" style={{ width: 20, height: 20 }} onClick={() => void adjustSizeStock(p, sz, -1)}>
                              -
                            </button>
                            <span style={{ minWidth: 18, textAlign: 'center', color: qty === 0 ? 'var(--manga-red)' : 'var(--fg)' }}>
                              {qty}
                            </span>
                            <button type="button" className="qty-btn" style={{ width: 20, height: 20 }} onClick={() => void adjustSizeStock(p, sz, 1)}>
                              +
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ORDERS TAB */}
            {tab === 'ORDERS' && (
              <div style={{ display: 'grid', gap: 10, maxHeight: '48vh', overflowY: 'auto' }}>
                {overview.orders.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
                    No orders placed yet — complete a checkout from the Bag Drawer to inspect live SQLite orders here.
                  </div>
                ) : (
                  overview.orders.map((o) => (
                    <div
                      key={o.serialId}
                      style={{
                        padding: 12,
                        background: 'var(--elevated)',
                        border: '2.5px solid var(--panel-border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 800 }}>
                          #{o.serialId} · {o.customerName} ({o.customerEmail})
                        </div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--muted)' }}>
                          {o.items.reduce((a, b) => a + b.qty, 0)} item(s) · {o.destination} · {formatPrice(o.totalUsd, currency)}
                        </div>
                      </div>
                      <select
                        className="manga-select"
                        value={o.status}
                        onChange={(e) => void changeOrderStatus(o.serialId, e.target.value as OrderStatus)}
                      >
                        <option value="QUEUED">QUEUED</option>
                        <option value="PACKED">PACKED</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="DELIVERED">DELIVERED</option>
                      </select>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* VIP LIST TAB */}
            {tab === 'VIP' && (
              <div style={{ display: 'grid', gap: 8, maxHeight: '48vh', overflowY: 'auto' }}>
                {overview.vips.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
                    No VIP Drop Pass signups yet.
                  </div>
                ) : (
                  overview.vips.map((v) => (
                    <div
                      key={v.id}
                      style={{
                        padding: '10px 12px',
                        background: 'var(--elevated)',
                        border: '2px solid var(--panel-border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11.5,
                      }}
                    >
                      <strong>{v.email}</strong>
                      <span className="comic-stamp">{v.passCode}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* NEW DROP TAB */}
            {tab === 'NEW' && (
              <form onSubmit={handleCreateDrop} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <label style={{ display: 'grid', gap: 4 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>GARMENT NAME</span>
                  <input
                    type="text"
                    required
                    className="manga-input"
                    placeholder="SHINJUKU 560GSM ZIP HOODIE"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </label>
                <label style={{ display: 'grid', gap: 4 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>JAPANESE SUBTITLE</span>
                  <input
                    type="text"
                    className="manga-input"
                    placeholder="新宿ジップフーディー"
                    value={newJp}
                    onChange={(e) => setNewJp(e.target.value)}
                  />
                </label>
                <label style={{ display: 'grid', gap: 4 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>CATEGORY</span>
                  <select className="manga-select" value={newCategory} onChange={(e) => setNewCategory(e.target.value as Exclude<GarmentCategory, 'ALL'>)}>
                    <option value="HOODIES">HOODIES</option>
                    <option value="TEES">TEES</option>
                    <option value="OUTERWEAR">OUTERWEAR</option>
                    <option value="BOTTOMS">BOTTOMS</option>
                    <option value="SETS">SETS</option>
                  </select>
                </label>
                <label style={{ display: 'grid', gap: 4 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>STUDIO PHOTO</span>
                  <select className="manga-select" value={newImage} onChange={(e) => setNewImage(e.target.value)}>
                    {STUDIO_IMAGE_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={{ display: 'grid', gap: 4 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>PRICE (USD)</span>
                  <input type="number" min={20} max={2500} className="manga-input" value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value))} />
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <label style={{ display: 'grid', gap: 4 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>GSM WEIGHT</span>
                    <input type="number" min={180} max={900} className="manga-input" value={newGsm} onChange={(e) => setNewGsm(Number(e.target.value))} />
                  </label>
                  <label style={{ display: 'grid', gap: 4 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>STOCK / SIZE</span>
                    <input type="number" min={1} max={100} className="manga-input" value={newStock} onChange={(e) => setNewStock(Number(e.target.value))} />
                  </label>
                </div>
                <div style={{ gridColumn: '1 / -1', marginTop: 4 }}>
                  <SakugaButton type="submit">
                    <Plus size={15} /> Launch Garment Into Live SQLite Catalog
                  </SakugaButton>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
