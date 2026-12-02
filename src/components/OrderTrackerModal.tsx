import { useEffect, useState } from 'react';
import { Package, Search, Truck, X } from 'lucide-react';
import { apiLookupOrders, type OrderRecord, type OrderStatus } from '../data/apiClient';
import { formatPrice, type CurrencyCode } from '../data/currency';
import { SakugaButton, showSakugaToast } from './SakugaControls';

interface OrderTrackerModalProps {
  open: boolean;
  initialQuery?: string;
  recentSerials: string[];
  currency: CurrencyCode;
  onClose: () => void;
}

const STAGES: OrderStatus[] = ['QUEUED', 'PACKED', 'SHIPPED', 'DELIVERED'];

export default function OrderTrackerModal({
  open,
  initialQuery = '',
  recentSerials,
  currency,
  onClose,
}: OrderTrackerModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const runLookup = async (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const found = await apiLookupOrders(clean);
      setOrders(found);
      if (found.length === 0) {
        showSakugaToast('No order matched that serial or email');
      }
    } catch (err) {
      setError((err as Error).message || 'Could not reach KURO:WEAR API.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    if (initialQuery) {
      setQuery(initialQuery);
      void runLookup(initialQuery);
    } else if (recentSerials[0]) {
      setQuery(recentSerials[0]);
      void runLookup(recentSerials[0]);
    }
  }, [open, initialQuery, recentSerials]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Order serial tracker"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog" style={{ maxWidth: 680 }}>
        <div className="drawer-hdr">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Package size={19} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 27, letterSpacing: '0.05em', lineHeight: 1 }}>
              MY ORDERS // SERIAL TRACKER
            </span>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 32, height: 32 }}
            onClick={onClose}
            aria-label="Close order tracker"
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 18, display: 'grid', gap: 14 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runLookup(query);
            }}
            style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
          >
            <input
              type="text"
              className="manga-input"
              style={{ flex: 1, minWidth: 220 }}
              placeholder="Enter serial (KW-26-XXXX) or email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <SakugaButton type="submit" compact disabled={loading}>
              <Search size={14} /> {loading ? 'Checking...' : 'Track Order'}
            </SakugaButton>
          </form>

          {recentSerials.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800, color: 'var(--muted)' }}>
                RECENT RECEIPTS:
              </span>
              {recentSerials.slice(0, 5).map((serial) => (
                <button
                  key={serial}
                  type="button"
                  className="manga-btn"
                  style={{ padding: '4px 9px', fontSize: 10.5 }}
                  onClick={() => {
                    setQuery(serial);
                    void runLookup(serial);
                  }}
                >
                  #{serial}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div style={{ padding: 12, border: '2.5px solid var(--manga-red)', background: 'var(--elevated)', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--manga-red)', fontWeight: 800 }}>
              {error}
            </div>
          )}

          {searched && !loading && !error && orders.length === 0 && (
            <div style={{ padding: '26px 14px', textAlign: 'center', background: 'var(--elevated)', border: '2.5px dashed var(--panel-border)', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
              No persisted SQLite order matched “{query}”. Place a checkout order first or check your serial code.
            </div>
          )}

          <div style={{ display: 'grid', gap: 14, maxHeight: '55vh', overflowY: 'auto' }}>
            {orders.map((order) => {
              const stageIdx = Math.max(0, STAGES.indexOf(order.status));
              return (
                <article
                  key={order.serialId}
                  style={{
                    padding: 14,
                    background: 'var(--elevated)',
                    border: '3px solid var(--panel-border)',
                    boxShadow: '4px 4px 0 var(--panel-shadow)',
                    borderRadius: 3,
                    display: 'grid',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <span className="comic-stamp is-dark">#{order.serialId}</span>
                      <span style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <span className={`comic-stamp ${order.status === 'DELIVERED' ? '' : 'is-red'}`}>
                      <Truck size={12} /> {order.status}
                    </span>
                  </div>

                  {/* Dispatch Stage Bar */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                    {STAGES.map((st, idx) => {
                      const reached = idx <= stageIdx;
                      return (
                        <div
                          key={st}
                          style={{
                            padding: '5px 4px',
                            textAlign: 'center',
                            borderRadius: 2,
                            border: '2px solid var(--panel-border)',
                            background: reached ? 'var(--manga-yellow)' : 'var(--card)',
                            color: reached ? '#000000' : 'var(--muted)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 9.5,
                            fontWeight: 800,
                          }}
                        >
                          {st}
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
                    RECIPIENT: <strong style={{ color: 'var(--fg)' }}>{order.customerName}</strong> ({order.customerEmail}) ·{' '}
                    <strong style={{ color: 'var(--fg)' }}>{order.destination}</strong>
                  </div>

                  <div style={{ display: 'grid', gap: 8 }}>
                    {order.items.map((item, i) => (
                      <div
                        key={`${item.productId}-${item.size}-${i}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: 8,
                          background: 'var(--card)',
                          border: '2px solid var(--panel-border)',
                        }}
                      >
                        <div className="bag-thumb" style={{ width: 48, height: 58, flexShrink: 0 }}>
                          <img src={item.imageUrl} alt={item.name} className="studio-photo" style={{ objectPosition: 'center' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 800, fontSize: 12.5 }}>{item.name}</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--muted)' }}>
                            SIZE {item.size} · {item.colorwayName.toUpperCase()} · QTY {item.qty}
                          </div>
                        </div>
                        <strong style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>
                          {formatPrice(item.unitPriceUsd * item.qty, currency)}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: 8,
                      borderTop: '2px dashed var(--border-subtle)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                    }}
                  >
                    <span style={{ color: 'var(--muted)' }}>
                      {order.bundleDiscountUsd > 0 ? `10% BUNDLE (-${formatPrice(order.bundleDiscountUsd, currency)}) · ` : ''}
                      {order.promoCode ? `${order.promoCode} (-${formatPrice(order.promoDiscountUsd, currency)}) · ` : ''}
                      SHIPPING: {order.shippingUsd === 0 ? 'FREE' : formatPrice(order.shippingUsd, currency)}
                    </span>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: 24 }}>
                      TOTAL {formatPrice(order.totalUsd, currency)}
                    </strong>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
