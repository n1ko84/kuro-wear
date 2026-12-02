import { useEffect, useState } from 'react';
import { Heart, Search, X } from 'lucide-react';
import { formatPrice, type CurrencyCode } from '../data/currency';
import type { Product } from '../data/products';

interface SearchModalProps {
  open: boolean;
  initialTab: 'SEARCH' | 'WISHLIST';
  products: Product[];
  currency: CurrencyCode;
  wishlist: string[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export default function SearchModal({
  open,
  initialTab,
  products,
  currency,
  wishlist,
  onClose,
  onSelectProduct,
}: SearchModalProps) {
  const [tab, setTab] = useState<'SEARCH' | 'WISHLIST'>(initialTab);
  const [q, setQ] = useState('');

  useEffect(() => {
    setTab(initialTab);
    if (open) setQ('');
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const list =
    tab === 'WISHLIST'
      ? products.filter((p) => wishlist.includes(p.id))
      : products.filter((p) =>
          `${p.name} ${p.jpName} ${p.sku} ${p.category} ${p.fabric}`
            .toLowerCase()
            .includes(q.trim().toLowerCase()),
        );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search and wishlist"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog" style={{ maxWidth: 620 }}>
        <div
          style={{
            padding: '14px 16px',
            background: 'var(--manga-yellow)',
            color: '#000000',
            borderBottom: '3px solid #000000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`manga-btn ${tab === 'SEARCH' ? 'is-primary' : ''}`}
              style={{ padding: '6px 12px', fontSize: 11 }}
              onClick={() => setTab('SEARCH')}
            >
              <Search size={13} /> SEARCH DROP
            </button>
            <button
              type="button"
              className={`manga-btn ${tab === 'WISHLIST' ? 'is-primary' : ''}`}
              style={{ padding: '6px 12px', fontSize: 11 }}
              onClick={() => setTab('WISHLIST')}
            >
              <Heart size={13} /> SAVED ({wishlist.length})
            </button>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 32, height: 32 }}
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        {tab === 'SEARCH' && (
          <div style={{ padding: '14px 16px', borderBottom: '2px solid var(--panel-border)' }}>
            <input
              type="text"
              autoFocus
              className="manga-input"
              style={{ width: '100%' }}
              placeholder="Search hoodie, 520GSM, varsity, denim, KW-01..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        )}

        <div style={{ padding: 14, display: 'grid', gap: 10, maxHeight: '55vh', overflowY: 'auto' }}>
          {list.length === 0 ? (
            <div style={{ padding: '26px 12px', textAlign: 'center', color: 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
              {tab === 'WISHLIST' ? 'No garments saved yet — tap the heart icon on any piece.' : 'No matching garments found.'}
            </div>
          ) : (
            list.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectProduct(p);
                  onClose();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: 10,
                  textAlign: 'left',
                  background: 'var(--elevated)',
                  color: 'var(--fg)',
                  border: '2.5px solid var(--panel-border)',
                  boxShadow: '3px 3px 0 var(--panel-shadow)',
                  borderRadius: 3,
                  cursor: 'pointer',
                }}
              >
                <div className="bag-thumb" style={{ width: 58, height: 68, flexShrink: 0 }}>
                  <img
                    src={p.colorways[0].imageUrl}
                    alt={p.name}
                    className="studio-photo"
                    style={{ objectPosition: p.colorways[0].imageUrl.includes('lookbook-') ? 'center 12%' : 'center' }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{p.name}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
                    {p.sku} · {p.gsm}GSM · {p.category}
                  </div>
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 24 }}>{formatPrice(p.price, currency)}</div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
