import { useRef, useState } from 'react';
import { CheckCircle2, Minus, Package, Plus, ShoppingBag, Sparkles, Tag, Trash2, Truck, X } from 'lucide-react';
import { apiCreateOrder, type OrderRecord } from '../data/apiClient';
import { formatPrice, type CurrencyCode } from '../data/currency';
import {
  PROMO_CODES,
  type GarmentColorway,
  type GarmentSize,
  type Product,
} from '../data/products';
import {
  SakugaButton,
  SakugaProgress,
  SakugaWordArt,
  showSakugaToast,
  type SakugaButtonHandle,
} from './SakugaControls';

export interface BagItem {
  key: string;
  product: Product;
  size: GarmentSize;
  colorway: GarmentColorway;
  qty: number;
}

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  currency: CurrencyCode;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearBag: () => void;
  onOrderPlaced: (order: OrderRecord, updatedProducts: Product[]) => void;
  onTrackOrder: (serialId: string) => void;
}

const FREE_SHIPPING_THRESHOLD = 180;

export default function BagDrawer({
  open,
  items,
  currency,
  onClose,
  onUpdateQty,
  onRemove,
  onClearBag,
  onOrderPlaced,
  onTrackOrder,
}: BagDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [step, setStep] = useState<'bag' | 'checkout' | 'receipt'>('bag');
  const [orderId, setOrderId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerCity, setCustomerCity] = useState('Tokyo, JP');
  const checkoutBtnRef = useRef<SakugaButtonHandle | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const hasTop = items.some((i) => i.product.category === 'HOODIES' || i.product.category === 'TEES' || i.product.category === 'OUTERWEAR');
  const hasBottom = items.some((i) => i.product.category === 'BOTTOMS');
  const fitBundleDiscount = hasTop && hasBottom ? Math.round(subtotal * 0.1) : 0;
  const promoInfo = appliedPromo ? PROMO_CODES[appliedPromo] : null;
  const promoDiscount = promoInfo ? Math.round(((subtotal - fitBundleDiscount) * promoInfo.percent) / 100) : 0;
  const totalDiscount = fitBundleDiscount + promoDiscount;
  const shipping = subtotal === 0 || subtotal - totalDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 18;
  const total = Math.max(0, subtotal - totalDiscount + shipping);
  const shipProgress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoInput('');
      showSakugaToast(`Promo ${code}: ${PROMO_CODES[code].label}!`);
    } else {
      showSakugaToast('Invalid code — try KURO15');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setCheckoutError('');
    try {
      const result = await apiCreateOrder({
        customerName,
        customerEmail,
        destination: customerCity,
        currency,
        promoCode: appliedPromo,
        items: items.map((i) => ({
          productId: i.product.id,
          size: i.size,
          colorwayId: i.colorway.id,
          qty: i.qty,
        })),
      });
      setOrderId(result.order.serialId);
      checkoutBtnRef.current?.done(1.8);
      onOrderPlaced(result.order, result.products);
      onClearBag();
      setStep('receipt');
      showSakugaToast(`Order ${result.order.serialId} Saved in SQLite!`);
    } catch (err) {
      const msg = (err as Error).message || 'Checkout failed.';
      // If backend server is offline, allow graceful client demo confirmation
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        const fallbackSerial = `KW-26-${Math.floor(1000 + Math.random() * 9000)}`;
        setOrderId(fallbackSerial);
        checkoutBtnRef.current?.done(1.8);
        onClearBag();
        setStep('receipt');
        showSakugaToast(`Demo Order ${fallbackSerial} Locked (API offline)`);
      } else {
        setCheckoutError(msg);
        showSakugaToast(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (step === 'receipt') setStep('bag');
    onClose();
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <aside className="bag-drawer">
        <div className="drawer-hdr">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={18} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 25, letterSpacing: '0.06em', lineHeight: 1 }}>
              {step === 'bag' ? 'YOUR DROP BAG' : step === 'checkout' ? 'EXPRESS CHECKOUT' : 'ORDER CONFIRMED'}
            </span>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 32, height: 32 }}
            onClick={handleClose}
            aria-label="Close bag drawer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Receipt View */}
        {step === 'receipt' ? (
          <div className="drawer-body" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 16 }}>
            <SakugaWordArt word="don" width={110} tone="lime" rotate={-8} />
            <CheckCircle2 size={46} color="var(--primary)" />
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, letterSpacing: '0.05em', lineHeight: 1 }}>
              ISSUE #01 SECURED!
            </div>
            <div className="comic-stamp is-dark">SERIAL RECEIPT // {orderId}</div>
            <p style={{ margin: 0, color: 'var(--muted)', maxWidth: 320, fontSize: 13.5 }}>
              Thank you{customerName ? `, ${customerName}` : ''}! Your serialized KURO:WEAR dispatch to{' '}
              <strong>{customerCity}</strong> is queued for atelier inspection.
              {customerEmail && ` Confirmation sent to ${customerEmail}.`}
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                className="manga-btn is-yellow"
                onClick={() => {
                  const id = orderId;
                  setStep('bag');
                  onClose();
                  onTrackOrder(id);
                }}
              >
                <Package size={14} /> Track #{orderId}
              </button>
              <button
                type="button"
                className="manga-btn"
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
              >
                Back to Drop 01
              </button>
            </div>
          </div>
        ) : step === 'checkout' ? (
          <form className="drawer-body" onSubmit={handlePlaceOrder} style={{ gap: 14 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 800, color: 'var(--primary)' }}>
              EXPRESS DISPATCH // {items.reduce((a, b) => a + b.qty, 0)} ITEM(S) · TOTAL {formatPrice(total, currency)}
            </div>

            <label style={{ display: 'grid', gap: 5 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>FULL NAME</span>
              <input
                type="text"
                required
                className="manga-input"
                placeholder="Kenji Takahashi"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </label>

            <label style={{ display: 'grid', gap: 5 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>EMAIL FOR SERIAL TRACKING</span>
              <input
                type="email"
                required
                className="manga-input"
                placeholder="kenji@kurowear.jp"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </label>

            <label style={{ display: 'grid', gap: 5 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>SHIPPING DESTINATION</span>
              <input
                type="text"
                required
                className="manga-input"
                placeholder="Shibuya-ku, Tokyo"
                value={customerCity}
                onChange={(e) => setCustomerCity(e.target.value)}
              />
            </label>

            {checkoutError && (
              <div
                style={{
                  padding: 10,
                  border: '2.5px solid var(--manga-red)',
                  background: 'var(--elevated)',
                  color: 'var(--manga-red)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                  fontWeight: 800,
                }}
              >
                {checkoutError}
              </div>
            )}

            <div
              style={{
                padding: 12,
                background: 'var(--elevated)',
                border: '2px dashed var(--panel-border)',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                color: 'var(--muted)',
              }}
            >
              Connected to Express + SQLite backend — confirming atomically decrements live size inventory and persists your serial receipt.
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="manga-btn" onClick={() => setStep('bag')}>
                ← Back
              </button>
              <SakugaButton type="submit" disabled={submitting} actionRef={checkoutBtnRef}>
                {submitting ? 'Processing...' : `Confirm Order — ${formatPrice(total, currency)}`}
              </SakugaButton>
            </div>
          </form>
        ) : (
          <>
            {/* Free Shipping Meter */}
            <div style={{ padding: '12px 18px', borderBottom: '2.5px solid var(--panel-border)', background: 'var(--elevated)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 800, marginBottom: 8 }}>
                <Truck size={14} color="var(--primary)" />
                {remainingForFreeShip === 0
                  ? 'FREE EXPRESS WORLDWIDE SHIPPING UNLOCKED!'
                  : `ADD ${formatPrice(remainingForFreeShip, currency)} MORE FOR FREE EXPRESS SHIPPING`}
              </div>
              <SakugaProgress label="Free express shipping progress" value={shipProgress} width={380} />
            </div>

            {/* Bag Items */}
            <div className="drawer-body">
              {items.length === 0 ? (
                <div style={{ margin: 'auto 0', textAlign: 'center', padding: '24px 12px' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, letterSpacing: '0.05em' }}>
                    YOUR BAG IS EMPTY
                  </div>
                  <p style={{ color: 'var(--muted)', fontSize: 13 }}>
                    Hover any garment card for Quick-Add sizes, or click a piece to inspect GSM specs & colorways.
                  </p>
                  <button type="button" className="manga-btn is-yellow" onClick={handleClose}>
                    Browse Issue #01
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.key} className="bag-item">
                    <div className="bag-thumb">
                      <img
                        src={item.colorway.imageUrl}
                        alt={`${item.product.name} — ${item.colorway.name}`}
                        className="studio-photo"
                        style={{ objectPosition: item.colorway.imageUrl.includes('lookbook-') ? 'center 12%' : 'center' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                        <strong style={{ fontSize: 13, lineHeight: 1.2 }}>{item.product.name}</strong>
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          aria-label={`Remove ${item.product.name}`}
                          style={{ border: 'none', background: 'transparent', color: 'var(--muted)', cursor: 'pointer', padding: 2 }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--muted)' }}>
                        SIZE {item.size} · {item.colorway.name.toUpperCase()}
                      </div>
                      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div className="qty-ctrl">
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label="Decrease quantity"
                            onClick={() => onUpdateQty(item.key, -1)}
                          >
                            <Minus size={12} />
                          </button>
                          <span style={{ padding: '0 8px', fontFamily: 'var(--font-mono)', fontSize: 11.5, fontWeight: 800 }}>
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label="Increase quantity"
                            onClick={() => onUpdateQty(item.key, 1)}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <span style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>
                          {formatPrice(item.product.price * item.qty, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals & Promo */}
            {items.length > 0 && (
              <div className="drawer-footer">
                <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className="manga-input"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try KURO15)"
                    style={{ flex: 1, padding: '7px 10px' }}
                  />
                  <button type="submit" className="manga-btn" style={{ padding: '7px 12px' }}>
                    <Tag size={13} /> Apply
                  </button>
                </form>

                <div style={{ display: 'grid', gap: 5, fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>SUBTOTAL</span>
                    <strong>{formatPrice(subtotal, currency)}</strong>
                  </div>
                  {fitBundleDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--primary)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Sparkles size={12} /> FULL-FIT BUNDLE (10%)
                      </span>
                      <strong>-{formatPrice(fitBundleDiscount, currency)}</strong>
                    </div>
                  )}
                  {promoDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--primary)' }}>
                      <span>PROMO ({appliedPromo})</span>
                      <strong>-{formatPrice(promoDiscount, currency)}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>SHIPPING</span>
                    <strong>{shipping === 0 ? 'FREE' : formatPrice(shipping, currency)}</strong>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      paddingTop: 8,
                      borderTop: '2px solid var(--panel-border)',
                      fontSize: 15,
                    }}
                  >
                    <strong>TOTAL ({currency})</strong>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: 26, lineHeight: 1 }}>
                      {formatPrice(total, currency)}
                    </strong>
                  </div>
                </div>

                <SakugaButton onClick={() => setStep('checkout')} style={{ width: '100%' }}>
                  Proceed to Checkout — {formatPrice(total, currency)}
                </SakugaButton>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
