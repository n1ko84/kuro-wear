import { useMemo, useState } from 'react';
import { Heart, Search, SlidersHorizontal } from 'lucide-react';
import { formatPrice, type CurrencyCode } from '../data/currency';
import {
  ALL_SIZES,
  type GarmentCategory,
  type GarmentColorway,
  type GarmentSize,
  type Product,
} from '../data/products';
import { SakugaCheckbox, SakugaTabs, SakugaWordArt } from './SakugaControls';

interface CatalogSectionProps {
  products: Product[];
  currency: CurrencyCode;
  activeCategory: GarmentCategory;
  onCategoryChange: (cat: GarmentCategory) => void;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product, colorwayId?: string) => void;
  onQuickAdd: (product: Product, size: GarmentSize, colorway: GarmentColorway) => void;
}

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'gsm-desc';

const CATEGORY_OPTIONS: Array<{ value: GarmentCategory; label: string }> = [
  { value: 'ALL', label: 'ALL' },
  { value: 'HOODIES', label: 'HOODIES' },
  { value: 'TEES', label: 'TEES' },
  { value: 'OUTERWEAR', label: 'OUTERWEAR' },
  { value: 'BOTTOMS', label: 'BOTTOMS' },
  { value: 'SETS', label: 'SETS' },
];

export default function CatalogSection({
  products,
  currency,
  activeCategory,
  onCategoryChange,
  wishlist,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
}: CatalogSectionProps) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [cardColorway, setCardColorway] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeCategory !== 'ALL' && p.category !== activeCategory) return false;
      if (inStockOnly && !p.inStock) return false;
      if (q && !`${p.name} ${p.jpName} ${p.sku} ${p.fabric} ${p.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'gsm-desc') return [...list].sort((a, b) => b.gsm - a.gsm);
    return list;
  }, [products, activeCategory, inStockOnly, query, sortBy]);

  return (
    <section id="catalog" aria-label="Drop 01 Catalog">
      <div className="section-hdr">
        <div>
          <div className="section-kicker">DROP 01 // SERIALIZED ARCHIVE</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <h2 className="section-title">HEAVYWEIGHT CAPSULE</h2>
            <SakugaWordArt word="gogo" width={72} tone="lime" rotate={-7} opacity={0.88} />
          </div>
          <div className="hud-underline">
            <i />
            <i />
            <i />
          </div>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, fontWeight: 800, color: 'var(--muted)' }}>
          SHOWING {filtered.length} OF {products.length} PIECES
        </div>
      </div>

      {/* Filter Bar */}
      <div className="catalog-toolbar">
        <SakugaTabs
          label="Garment category"
          options={CATEGORY_OPTIONS}
          value={activeCategory}
          onChange={(val) => onCategoryChange(val as GarmentCategory)}
        />

        <div className="catalog-toolbar-right">
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, color: 'var(--muted)', pointerEvents: 'none' }} />
            <input
              type="text"
              className="manga-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter SKU, fabric..."
              style={{ paddingLeft: 32, width: 190 }}
              aria-label="Filter garments"
            />
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <SlidersHorizontal size={14} color="var(--muted)" />
            <select
              className="manga-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort garments"
            >
              <option value="featured">SORT: FEATURED</option>
              <option value="price-asc">PRICE: LOW → HIGH</option>
              <option value="price-desc">PRICE: HIGH → LOW</option>
              <option value="gsm-desc">HEAVIEST GSM</option>
            </select>
          </div>

          <SakugaCheckbox checked={inStockOnly} onChange={setInStockOnly}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 800 }}>IN STOCK</span>
          </SakugaCheckbox>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div
          style={{
            padding: '44px 20px',
            textAlign: 'center',
            background: 'var(--card)',
            border: '3px solid var(--panel-border)',
            boxShadow: '6px 6px 0 var(--panel-shadow)',
          }}
        >
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 30 }}>NO GARMENTS MATCH THIS FILTER</div>
          <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
            Try clearing your search term or switching back to ALL categories.
          </p>
          <button
            type="button"
            className="manga-btn is-yellow"
            onClick={() => {
              onCategoryChange('ALL');
              setQuery('');
              setInStockOnly(false);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {filtered.map((product) => {
            const cwId = cardColorway[product.id] ?? product.colorways[0].id;
            const activeCw = product.colorways.find((c) => c.id === cwId) ?? product.colorways[0];
            const liked = wishlist.includes(product.id);

            const activeImg = activeCw.imageUrl || product.imageUrl || '';
            const isModelFrame = activeImg.includes('lookbook-');

            return (
              <article key={product.id} className="product-card">
                <div
                  className="product-stage"
                  onClick={() => onOpenProduct(product, activeCw.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenProduct(product, activeCw.id);
                    }
                  }}
                >
                  <div className="product-top-row">
                    <div className="product-badges">
                      <span className="prod-chip is-dark">{product.gsm}GSM</span>
                      {!product.inStock ? (
                        <span className="prod-chip is-red">SOLD OUT</span>
                      ) : activeCw.id !== product.colorways[0].id ? (
                        <span className="prod-chip is-yellow">{activeCw.name.toUpperCase()}</span>
                      ) : product.badge ? (
                        <span className={`prod-chip ${product.badge === 'HOT' || product.badge === 'LIMITED 100' ? 'is-red' : 'is-yellow'}`}>
                          {product.badge}
                        </span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      data-sakuga="wish"
                      className={`wish-btn ${liked ? 'is-liked' : ''}`}
                      aria-label={liked ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(product.id);
                      }}
                    >
                      <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <img
                    src={activeImg}
                    alt={`${product.name} — ${activeCw.name}`}
                    className="studio-photo"
                    style={{ objectPosition: isModelFrame ? 'center 12%' : 'center' }}
                    loading="lazy"
                  />

                  {/* Quick Add Size Hover Tray */}
                  <div
                    className="quick-size-tray"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="quick-size-label">
                      <span>QUICK ADD</span>
                      <span>{activeCw.name.toUpperCase()}</span>
                    </div>
                    <div className="quick-size-row">
                      {ALL_SIZES.map((sz) => {
                        const stock = product.sizes.find((s) => s.size === sz)?.stock ?? 0;
                        return (
                          <button
                            key={sz}
                            type="button"
                            data-sakuga="size"
                            className="quick-size-btn"
                            disabled={!product.inStock || stock === 0}
                            onClick={() => onQuickAdd(product, sz, activeCw)}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="product-body">
                  <div className="product-meta-top">
                    <span>{product.sku}</span>
                    <span>{product.remaining > 0 ? `${product.remaining} LEFT` : 'ARCHIVE'}</span>
                  </div>

                  <h3
                    className="product-title"
                    onClick={() => onOpenProduct(product, activeCw.id)}
                  >
                    {product.name}
                  </h3>
                  <div className="product-jp">{product.jpName}</div>

                  <div className="product-bottom-row">
                    <div className="swatch-row">
                      {product.colorways.map((cw) => (
                        <button
                          key={cw.id}
                          type="button"
                          data-sakuga="swatch"
                          className={`color-swatch ${cw.id === activeCw.id ? 'is-active' : ''}`}
                          style={{ background: cw.swatch }}
                          title={cw.name}
                          aria-label={`${product.name} in ${cw.name}`}
                          onClick={() => setCardColorway((prev) => ({ ...prev, [product.id]: cw.id }))}
                        />
                      ))}
                    </div>

                    <div className="product-price">{formatPrice(product.price, currency)}</div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
