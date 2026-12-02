import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Database,
  Flame,
  Heart,
  Layers,
  Menu,
  Moon,
  Package,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  apiFetchCatalog,
  apiSubscribeVip,
  type OrderRecord,
  type StoreHealth,
} from './data/apiClient';
import {
  CURRENCIES,
  CURRENCY_LIST,
  formatPrice,
  type CurrencyCode,
} from './data/currency';
import {
  LOOKBOOK_FRAMES,
  PRODUCTS,
  type GarmentCategory,
  type GarmentColorway,
  type GarmentSize,
  type Product,
} from './data/products';
import CatalogSection from './components/CatalogSection';
import FitBuilderSection from './components/FitBuilderSection';
import ProductModal from './components/ProductModal';
import BagDrawer, { type BagItem } from './components/BagDrawer';
import SearchModal from './components/SearchModal';
import OrderTrackerModal from './components/OrderTrackerModal';
import DropAdminModal from './components/DropAdminModal';
import {
  SakugaButton,
  SakugaProgress,
  SakugaToastHost,
  SakugaTooltip,
  SakugaWordArt,
  setSakugaThemeMode,
  showSakugaToast,
  type SakugaButtonHandle,
  type ThemeMode,
} from './components/SakugaControls';

const HERO_IDS = ['kw-001', 'kw-003', 'kw-005', 'kw-002'];

const MARQUEE_ITEMS = [
  'ISSUE #01 // SHIBUYA INK CAPSULE LIVE',
  '520GSM WAKAYAMA LOOPBACK FLEECE',
  'USE CODE KURO15 FOR 15% OFF DROP 01',
  'FREE EXPRESS SHIPPING OVER $180',
  'NUMBERED SERIALIZED EDITIONS — ZERO RESTOCKS',
];

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const domTheme = document.documentElement.dataset.theme;
      if (domTheme === 'dark' || domTheme === 'light') return domTheme;
      const saved = localStorage.getItem('kurowear_theme_v1');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [storeHealth, setStoreHealth] = useState<StoreHealth | null>(null);
  const [activeCategory, setActiveCategory] = useState<GarmentCategory>('ALL');
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem('kurowear_currency_v1') as CurrencyCode | null;
      return saved && CURRENCIES[saved] ? saved : 'USD';
    } catch {
      return 'USD';
    }
  });
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroShotMode, setHeroShotMode] = useState<'model' | 'studio'>('model');
  const [selectedProduct, setSelectedProduct] = useState<{ product: Product; colorwayId?: string } | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [trackerModal, setTrackerModal] = useState<{ open: boolean; query: string }>({ open: false, query: '' });
  const [adminOpen, setAdminOpen] = useState(false);
  const [searchModal, setSearchModal] = useState<{ open: boolean; tab: 'SEARCH' | 'WISHLIST' }>({
    open: false,
    tab: 'SEARCH',
  });
  const [vipEmail, setVipEmail] = useState('');
  const [vipPassCode, setVipPassCode] = useState<string | null>(null);
  const vipBtnRef = useRef<SakugaButtonHandle | null>(null);

  const [recentSerials, setRecentSerials] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('kurowear_orders_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('kurowear_wishlist_v1');
      return raw ? (JSON.parse(raw) as string[]) : ['kw-001', 'kw-003'];
    } catch {
      return ['kw-001', 'kw-003'];
    }
  });

  const [bag, setBag] = useState<BagItem[]>(() => {
    try {
      const raw = localStorage.getItem('kurowear_bag_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Array<{ productId: string; size: GarmentSize; colorwayId: string; qty: number }>;
      return parsed
        .map((row) => {
          const product = PRODUCTS.find((p) => p.id === row.productId);
          if (!product) return null;
          const colorway = product.colorways.find((c) => c.id === row.colorwayId) ?? product.colorways[0];
          return {
            key: `${product.id}__${row.size}__${colorway.id}`,
            product,
            size: row.size,
            colorway,
            qty: Math.max(1, row.qty),
          };
        })
        .filter((x): x is BagItem => Boolean(x));
    } catch {
      return [];
    }
  });

  // Hydrate live catalog + SQLite inventory telemetry on mount
  useEffect(() => {
    let alive = true;
    void apiFetchCatalog().then((res) => {
      if (!alive || !res) return;
      setProducts(res.products);
      setStoreHealth(res.health);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('kurowear_orders_v1', JSON.stringify(recentSerials));
    } catch {
      // ignore
    }
  }, [recentSerials]);

  // Persist theme & sync Sakuga VFX canvas palette live
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    setSakugaThemeMode(theme);
    try {
      localStorage.setItem('kurowear_theme_v1', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('kurowear_currency_v1', currency);
    } catch {
      // ignore
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem('kurowear_wishlist_v1', JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      const compact = bag.map((item) => ({
        productId: item.product.id,
        size: item.size,
        colorwayId: item.colorway.id,
        qty: item.qty,
      }));
      localStorage.setItem('kurowear_bag_v1', JSON.stringify(compact));
    } catch {
      // ignore
    }
  }, [bag]);

  // Keyboard shortcut Cmd+K / Ctrl+K for quick search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModal((prev) => ({ open: !prev.open, tab: 'SEARCH' }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
      setSakugaThemeMode(next);
      setTheme(next);
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    if (doc.startViewTransition) {
      document.documentElement.classList.add('kw-theme-fade');
      const vt = doc.startViewTransition(apply);
      vt.finished.finally(() => document.documentElement.classList.remove('kw-theme-fade'));
    } else {
      apply();
    }
    showSakugaToast(next === 'dark' ? 'Pitch-Black Dark Mode' : 'Newsprint White Mode');
  }, [theme]);

  const heroProducts = useMemo(
    () => HERO_IDS.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p)),
    [products],
  );
  const activeHero = heroProducts[heroIdx] ?? products[0];

  const totalBagCount = bag.reduce((sum, item) => sum + item.qty, 0);

  const dropTotals = useMemo(() => {
    const edition = products.reduce((s, p) => s + p.editionSize, 0);
    const left = products.reduce((s, p) => s + p.remaining, 0);
    return { edition, left, claimedFrac: edition > 0 ? (edition - left) / edition : 0 };
  }, [products]);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const prod = products.find((p) => p.id === productId);
        showSakugaToast(
          exists ? `Removed ${prod?.sku ?? 'item'} from Saved` : `Saved ${prod?.sku ?? 'item'} to Archive`,
        );
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [products],
  );

  const handleOrderPlaced = useCallback((order: OrderRecord, updatedProducts: Product[]) => {
    setProducts(updatedProducts);
    setRecentSerials((prev) => [order.serialId, ...prev.filter((s) => s !== order.serialId)].slice(0, 10));
    setStoreHealth((prev) =>
      prev
        ? {
            ...prev,
            orderCount: prev.orderCount + 1,
            remainingEdition: updatedProducts.reduce((s, p) => s + p.remaining, 0),
          }
        : prev,
    );
  }, []);

  const handleProductRated = useCallback((updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setSelectedProduct((prev) => (prev && prev.product.id === updated.id ? { ...prev, product: updated } : prev));
  }, []);

  const handleAddToBag = useCallback(
    (product: Product, size: GarmentSize, colorway: GarmentColorway) => {
      const key = `${product.id}__${size}__${colorway.id}`;
      setBag((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + 1 } : item));
        }
        return [{ key, product, size, colorway, qty: 1 }, ...prev];
      });
      showSakugaToast(`Added ${product.name.split(' ')[0]} (${size}) to Bag!`);
    },
    [],
  );

  const handleAddFitBundle = useCallback(
    (
      top: { product: Product; size: GarmentSize; colorway: GarmentColorway },
      bottom: { product: Product; size: GarmentSize; colorway: GarmentColorway },
    ) => {
      setBag((prev) => {
        const next = [...prev];
        for (const entry of [top, bottom]) {
          const key = `${entry.product.id}__${entry.size}__${entry.colorway.id}`;
          const idx = next.findIndex((i) => i.key === key);
          if (idx >= 0) {
            next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
          } else {
            next.unshift({
              key,
              product: entry.product,
              size: entry.size,
              colorway: entry.colorway,
              qty: 1,
            });
          }
        }
        return next;
      });
      setBagOpen(true);
      showSakugaToast('Full Fit Added — 10% Bundle Unlocked!');
    },
    [],
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  }, []);

  const handleRemoveBag = useCallback((key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
    showSakugaToast('Removed item from Bag');
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Caution-Tape Drop Marquee */}
      <div className="drop-marquee" aria-label="Drop announcements">
        <div className="drop-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((msg, idx) => (
            <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 28 }}>
              <span>
                {msg.includes('$180')
                  ? `FREE EXPRESS SHIPPING OVER ${formatPrice(180, currency)}`
                  : msg}
              </span>
              <span className="marquee-sep" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      {/* Sticky Manga Brand Header */}
      <header className="store-hdr">
        <div className="store-hdr-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={18} />
            </button>

            <button
              type="button"
              className="brand-wordmark"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <span className="w-accent">KURO:</span>
              <span>WEAR</span>
              <span className="w-jp">クロウェア</span>
            </button>
          </div>

          <nav className="store-nav" aria-label="Primary sections">
            <button type="button" className="nav-link-btn" onClick={() => scrollTo('hero')}>
              ISSUE #01
            </button>
            <button type="button" className="nav-link-btn" onClick={() => scrollTo('catalog')}>
              CAPSULE
            </button>
            <button type="button" className="nav-link-btn" onClick={() => scrollTo('fit-builder')}>
              BUILD FIT
            </button>
            <button type="button" className="nav-link-btn" onClick={() => scrollTo('lookbook')}>
              LOOKBOOK
            </button>
            <button type="button" className="nav-link-btn" onClick={() => scrollTo('atelier')}>
              ATELIER
            </button>
          </nav>

          <div className="hdr-actions">
            <select
              className="currency-select hdr-currency-desktop"
              value={currency}
              aria-label="Select store currency"
              onChange={(e) => {
                const next = e.target.value as CurrencyCode;
                setCurrency(next);
                showSakugaToast(`Currency: ${CURRENCIES[next].label}`);
              }}
            >
              {CURRENCY_LIST.map((code) => (
                <option key={code} value={code}>
                  {CURRENCIES[code].label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="icon-btn"
              title="Track Order by Serial"
              aria-label="Track order"
              onClick={() => setTrackerModal({ open: true, query: recentSerials[0] ?? '' })}
            >
              <Package size={17} />
            </button>

            <button
              type="button"
              className="icon-btn"
              title="Quick Search (⌘K)"
              aria-label="Search garments"
              onClick={() => setSearchModal({ open: true, tab: 'SEARCH' })}
            >
              <Search size={17} />
            </button>

            <button
              type="button"
              data-sakuga="wish"
              className={`icon-btn ${wishlist.length > 0 ? 'is-on' : ''}`}
              title="Saved Archive"
              aria-label="Open saved wishlist"
              onClick={() => setSearchModal({ open: true, tab: 'WISHLIST' })}
            >
              <Heart size={17} fill={wishlist.length > 0 ? 'currentColor' : 'none'} />
              {wishlist.length > 0 && <span className="badge-float">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              data-sakuga="theme"
              className={`icon-btn ${theme === 'dark' ? 'is-on' : ''}`}
              title={theme === 'dark' ? 'Switch to Newsprint White Mode' : 'Switch to Pitch-Black Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-pressed={theme === 'dark'}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              type="button"
              className="bag-trigger"
              onClick={() => setBagOpen(true)}
              aria-label={`Open shopping bag (${totalBagCount} items)`}
            >
              <ShoppingBag size={16} />
              <span>BAG</span>
              <span className="badge-count">{totalBagCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="store-container">
        {/* 1. HERO: ISSUE #01 MANGA COMIC SPREAD */}
        <section id="hero" className="hero-spread" aria-label="Issue 01 Shibuya Ink Hero">
          <div className="hero-copy-col">
            <div className="hero-issue-strip">
              <span className="comic-stamp">
                <Flame size={13} /> ISSUE #01 // FW26 DROP
              </span>
              <span className="comic-stamp is-red">SERIALIZED RUN</span>
              <span className="comic-stamp is-dark">TOKYO ATELIER</span>
              <SakugaTooltip
                text="Every KURO:WEAR garment is numbered inside the hem seal. Use code KURO15 in your bag for 15% off."
                label="Drop serial policy"
              />
            </div>

            <div>
              <h1 className="hero-headline">
                INKED IN SHIBUYA.
                <br />
                <span className="accent-line">HEAVYWEIGHT ARMOR.</span>
              </h1>
            </div>

            <div className="hero-caption-box">
              <strong>KURO:WEAR (クロウェア)</strong> fuses 520GSM Wakayama loopback fleece, Ben-Day halftone jacquard knits, and Okayama 15oz selvedge into bold, manga-inked silhouettes built to last decades.
            </div>

            <div className="hero-cta-row">
              <SakugaButton onClick={() => scrollTo('catalog')}>
                Shop Capsule 01 <ArrowRight size={16} />
              </SakugaButton>
              <SakugaButton variant="secondary" onClick={() => scrollTo('lookbook')}>
                Read Lookbook Spread
              </SakugaButton>
            </div>

            <div className="hero-specs-strip">
              <div className="hero-spec-cell">
                <div className="hero-spec-val">520 GSM</div>
                <div className="hero-spec-lbl">Wakayama Loopback</div>
              </div>
              <div className="hero-spec-cell">
                <div className="hero-spec-val">{products.length} PIECES</div>
                <div className="hero-spec-lbl">Numbered Capsule</div>
              </div>
              <div className="hero-spec-cell">
                <div className="hero-spec-val">{Math.round(dropTotals.claimedFrac * 100)}%</div>
                <div className="hero-spec-lbl">Edition Claimed</div>
              </div>
            </div>
          </div>

          {/* Interactive Hero Garment Panel Switcher */}
          <div className="hero-art-col">
            <div
              className="hero-main-panel"
              role="button"
              tabIndex={0}
              onClick={() => setSelectedProduct({ product: activeHero })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedProduct({ product: activeHero });
                }
              }}
            >
              <div className="hero-panel-badge-tl">
                <span className="prod-chip is-dark">{activeHero.sku}</span>
                <span className="prod-chip is-yellow">{activeHero.gsm}GSM</span>
                <span className="prod-chip is-red">{formatPrice(activeHero.price, currency)}</span>
              </div>

              <div className="hero-panel-sfx">
                <SakugaWordArt word="don" width={88} tone="lime" rotate={-8} opacity={0.95} />
              </div>

              {activeHero.modelImageUrl && (
                <button
                  type="button"
                  data-sakuga="swatch"
                  className="hero-mode-pill"
                  onClick={(e) => {
                    e.stopPropagation();
                    setHeroShotMode((m) => (m === 'model' ? 'studio' : 'model'));
                  }}
                >
                  {heroShotMode === 'model' ? 'VIEW PACKSHOT' : 'VIEW ON MODEL'}
                </button>
              )}

              <img
                src={
                  activeHero.modelImageUrl && heroShotMode === 'model'
                    ? activeHero.modelImageUrl
                    : activeHero.colorways[0].imageUrl
                }
                alt={activeHero.name}
                className="studio-photo"
                style={{
                  position: 'absolute',
                  inset: 0,
                  objectPosition: activeHero.modelImageUrl && heroShotMode === 'model' ? 'center 12%' : 'center',
                }}
              />

              <div className="hero-panel-footer">
                <span>
                  {activeHero.name} · {activeHero.remaining} LEFT
                </span>
                <span style={{ color: 'var(--manga-yellow)' }}>INSPECT SPEC →</span>
              </div>
            </div>

            <div className="hero-thumbs" role="tablist" aria-label="Featured hero pieces">
              {heroProducts.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  data-sakuga="swatch"
                  role="tab"
                  aria-selected={idx === heroIdx}
                  className={`hero-thumb-btn ${idx === heroIdx ? 'is-active' : ''}`}
                  onClick={() => setHeroIdx(idx)}
                >
                  <span>0{idx + 1}</span>
                  <span>{p.category}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE CAPSULE CATALOG */}
        <CatalogSection
          products={products}
          currency={currency}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          wishlist={wishlist}
          onToggleWishlist={handleToggleWishlist}
          onOpenProduct={(product, colorwayId) => setSelectedProduct({ product, colorwayId })}
          onQuickAdd={handleAddToBag}
        />

        {/* 2.5 INTERACTIVE "BUILD YOUR FIT" STUDIO MIXER */}
        <FitBuilderSection
          products={products}
          currency={currency}
          onOpenProduct={(product, colorwayId) => setSelectedProduct({ product, colorwayId })}
          onAddFitBundle={handleAddFitBundle}
        />

        {/* 3. MANGA COMIC-STRIP LOOKBOOK SPREAD */}
        <section id="lookbook" aria-label="Editorial Manga Lookbook">
          <div className="section-hdr">
            <div>
              <div className="section-kicker">EDITORIAL SPREAD // SHIBUYA FW26</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <h2 className="section-title">ISSUE #01 LOOKBOOK</h2>
                <SakugaWordArt word="shu" width={76} tone="lime" rotate={-6} />
              </div>
              <div className="hud-underline">
                <i />
                <i />
                <i />
              </div>
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, fontWeight: 800, color: 'var(--muted)' }}>
              CLICK ANY PANEL TO SHOP THE FEATURED GARMENT
            </span>
          </div>

          <div className="lookbook-spread">
            {LOOKBOOK_FRAMES.map((frame) => {
              const targetProduct = products.find((p) => p.id === frame.featuredProductId) ?? products[0];
              return (
                <article
                  key={frame.id}
                  data-sakuga="lookbook"
                  className={`manga-panel ${frame.layout === 'tall' ? 'is-tall' : frame.layout === 'wide' ? 'is-wide' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedProduct({ product: targetProduct })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedProduct({ product: targetProduct });
                    }
                  }}
                >
                  <div className="panel-art-box" style={{ minHeight: frame.layout === 'normal' ? 340 : 300 }}>
                    <div
                      className={`panel-narration ${frame.narrationYellow ? 'is-yellow' : ''} ${frame.id === 'lb-02' ? 'is-bottom' : ''}`}
                    >
                      <div style={{ fontSize: 9.5, opacity: 0.78 }}>{frame.sceneNo}</div>
                      <div>{frame.caption}</div>
                    </div>

                    <div style={{ position: 'absolute', bottom: 10, right: 10, zIndex: 3 }}>
                      <SakugaWordArt word={frame.sfx} width={78} tone="lime" rotate={-10} />
                    </div>

                    {frame.imageUrl && frame.secondaryImageUrl ? (
                      <div className="diptych-split">
                        <div className="diptych-cell">
                          <img src={frame.imageUrl} alt={frame.title} className="studio-photo" style={{ objectPosition: 'center' }} loading="lazy" />
                        </div>
                        <div className="diptych-cell">
                          <img src={frame.secondaryImageUrl} alt={frame.subtitle} className="studio-photo" style={{ objectPosition: 'center' }} loading="lazy" />
                        </div>
                      </div>
                    ) : (
                      <img
                        src={frame.imageUrl ?? '/images/lookbook-01.jpg'}
                        alt={frame.title}
                        className="studio-photo"
                        style={{
                          position: 'absolute',
                          inset: 0,
                          objectPosition: frame.id === 'lb-02' ? 'center 6%' : frame.id === 'lb-01' ? 'center 12%' : 'center',
                        }}
                        loading="lazy"
                      />
                    )}
                  </div>

                  <div className="panel-footer-strip">
                    <div>
                      <div className="panel-footer-title">{frame.title}</div>
                      <div className="panel-footer-sub">{frame.subtitle}</div>
                    </div>
                    <span className="comic-stamp">SHOP →</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. BRAND MANIFESTO & ATELIER CRAFT (THE INK CODE) */}
        <section id="atelier" aria-label="Brand Atelier and Construction">
          <div className="section-hdr">
            <div>
              <div className="section-kicker">MANUFACTURING MANIFESTO</div>
              <h2 className="section-title">THE INK CODE // ATELIER</h2>
              <div className="hud-underline">
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>

          <div className="atelier-grid">
            <div className="atelier-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <span className="comic-stamp is-dark">
                  <Layers size={13} /> HEAVYWEIGHT STANDARDS
                </span>
                <SakugaWordArt word="kachi" width={68} tone="ink" rotate={-5} opacity={0.8} />
              </div>

              <h3 style={{ margin: '14px 0 6px', fontFamily: 'var(--font-display)', fontSize: 32, letterSpacing: '0.04em', lineHeight: 1.05 }}>
                CUT LIKE ARCHITECTURAL PAPER. DYED IN DEEPEST CARBON INK.
              </h3>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
                We reject disposable fast-fashion blanks. Every KURO:WEAR silhouette starts from custom Japanese mill fabrics—Wakayama French terry, Okayama shuttle-loom denim, and 5-gauge jacquard cotton—engineered to hold crisp comic-book geometry wash after wash.
              </p>

              <div className="pillar-list">
                <div className="pillar-item">
                  <div className="pillar-num">01</div>
                  <h3>520GSM Loopback</h3>
                  <p>Knitted slow on vintage loopwheel frames for rigid drape and zero pilling.</p>
                </div>
                <div className="pillar-item">
                  <div className="pillar-num">02</div>
                  <h3>Puff &amp; Halftone Ink</h3>
                  <p>High-density 3-pass plastisol screens mixed to crack authentically with wear.</p>
                </div>
                <div className="pillar-item">
                  <div className="pillar-num">03</div>
                  <h3>Serialized Issue Runs</h3>
                  <p>Once an Issue # sells out, the graphic plates are vaulted forever.</p>
                </div>
                <div className="pillar-item">
                  <div className="pillar-num">04</div>
                  <h3>Carbon-Neutral Express</h3>
                  <p>Shipped worldwide in reusable Tyvek manga comic collector sleeves.</p>
                </div>
              </div>
            </div>

            <div className="atelier-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="comic-stamp is-red">LIVE DROP TELEMETRY</span>
                  <span className="comic-stamp is-dark">
                    <Database size={12} /> {storeHealth ? `SQLITE LIVE · ${storeHealth.orderCount} ORDERS` : 'LOCAL MODE'}
                  </span>
                </div>
                <h3 style={{ margin: '14px 0 8px', fontFamily: 'var(--font-display)', fontSize: 30, letterSpacing: '0.04em' }}>
                  ISSUE #01 EDITION ALLOCATION
                </h3>
                <p style={{ margin: '0 0 16px', color: 'var(--muted)', fontSize: 13.5 }}>
                  Only <strong>{dropTotals.left}</strong> serialized garments remain out of{' '}
                  <strong>{dropTotals.edition}</strong> produced for Shibuya FW26.
                </p>

                <SakugaProgress label="Issue #01 claimed percentage" value={dropTotals.claimedFrac} width={380} />

                <div style={{ marginTop: 18, display: 'grid', gap: 8 }}>
                  {products.slice(0, 4).map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        background: 'var(--elevated)',
                        border: '2px solid var(--panel-border)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                      }}
                    >
                      <strong>{p.sku} · {p.name.slice(0, 22)}</strong>
                      <span style={{ color: p.remaining <= 15 ? 'var(--primary)' : 'var(--muted)', fontWeight: 800 }}>
                        {p.remaining}/{p.editionSize} LEFT
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', paddingTop: 10, borderTop: '2px dashed var(--border-subtle)' }}>
                <button
                  type="button"
                  className="manga-btn"
                  style={{ padding: '7px 12px', fontSize: 11 }}
                  onClick={() => setAdminOpen(true)}
                >
                  <Shield size={13} /> Drop Admin
                </button>
                <button
                  type="button"
                  className="manga-btn is-yellow"
                  style={{ padding: '7px 12px', fontSize: 11 }}
                  onClick={() => {
                    navigator.clipboard?.writeText('KURO15').catch(() => {});
                    showSakugaToast('Copied promo code KURO15!');
                  }}
                >
                  <Sparkles size={13} /> Copy KURO15
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 5. VIP DROP PASS NEWSLETTER BANNER */}
        <section id="vip" className="vip-banner" aria-label="Early access drop pass">
          <div>
            <div className="comic-stamp is-dark" style={{ marginBottom: 10 }}>
              ISSUE #02 EARLY ACCESS
            </div>
            <h2 className="vip-title">CLAIM YOUR VIP INK PASS</h2>
            <p style={{ margin: 0, fontSize: 14.5, fontWeight: 600 }}>
              Get 30-minute private lock-screen passwords before public drops, archive restock pings, and member-only colorway votes.
            </p>
          </div>

          <form
            className="vip-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!vipEmail.trim()) return;
              try {
                const res = await apiSubscribeVip(vipEmail.trim());
                setVipPassCode(res.subscriber.passCode);
                setVipEmail('');
                vipBtnRef.current?.done(1.8);
                showSakugaToast(
                  res.alreadyJoined
                    ? `Welcome back! Pass: ${res.subscriber.passCode}`
                    : `VIP Pass Saved: ${res.subscriber.passCode}`,
                );
              } catch {
                setVipPassCode('KURO-VIP-0001');
                setVipEmail('');
                vipBtnRef.current?.done(1.8);
                showSakugaToast('VIP Pass Issued! Code: KURO15');
              }
            }}
          >
            <input
              type="email"
              required
              className="manga-input"
              placeholder="enter@your-email.com"
              value={vipEmail}
              onChange={(e) => setVipEmail(e.target.value)}
              aria-label="Email for VIP drop pass"
            />
            <SakugaButton type="submit" actionRef={vipBtnRef}>
              {vipPassCode ? `${vipPassCode} ✦` : 'Join Drop List'}
            </SakugaButton>
          </form>
        </section>
      </main>

      {/* Brand Footer */}
      <footer className="store-footer">
        <div className="store-footer-inner">
          <div>
            <div className="brand-wordmark" style={{ fontSize: 26, marginBottom: 10 }}>
              <span className="w-accent">KURO:</span>
              <span>WEAR</span>
              <span className="w-jp">クロウェア</span>
            </div>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 12.5, maxWidth: 320 }}>
              Japanese manga-inked heavyweight streetwear. Built with bold newsprint &amp; pitch-black contrast and interactive Sakuga VFX.
            </p>
          </div>

          <div>
            <h3 className="footer-col-title">CAPSULE 01</h3>
            <div className="footer-links">
              <button type="button" onClick={() => { setActiveCategory('HOODIES'); scrollTo('catalog'); }}>520GSM Hoodies &amp; Knits</button>
              <button type="button" onClick={() => { setActiveCategory('TEES'); scrollTo('catalog'); }}>310GSM Graphic Tees</button>
              <button type="button" onClick={() => { setActiveCategory('OUTERWEAR'); scrollTo('catalog'); }}>Varsity &amp; Tech Shells</button>
              <button type="button" onClick={() => { setActiveCategory('BOTTOMS'); scrollTo('catalog'); }}>Cargos &amp; 15oz Denim</button>
            </div>
          </div>

          <div>
            <h3 className="footer-col-title">BRAND</h3>
            <div className="footer-links">
              <button type="button" onClick={() => scrollTo('fit-builder')}>Build Your Fit (10% Off)</button>
              <button type="button" onClick={() => scrollTo('lookbook')}>Issue #01 Lookbook</button>
              <button type="button" onClick={() => scrollTo('atelier')}>The Ink Code Atelier</button>
              <button type="button" onClick={() => setSearchModal({ open: true, tab: 'WISHLIST' })}>Saved Archive ({wishlist.length})</button>
              <button type="button" onClick={() => setBagOpen(true)}>Shopping Bag ({totalBagCount})</button>
            </div>
          </div>

          <div>
            <h3 className="footer-col-title">CLIENT CARE</h3>
            <div className="footer-links">
              <button type="button" onClick={() => setTrackerModal({ open: true, query: recentSerials[0] ?? '' })}>
                Track Order / Serial Receipt
              </button>
              <button type="button" onClick={() => setAdminOpen(true)}>
                Drop Admin Console (PIN: KURO01)
              </button>
              <span>Free Express Shipping {formatPrice(180, currency)}+</span>
              <span>Active Promo: KURO15 (15% OFF)</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Slide-Out Comic Nav Drawer */}
      {mobileMenuOpen && (
        <div
          className="drawer-backdrop"
          style={{ justifyContent: 'flex-start' }}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <nav className="mobile-nav-drawer">
            <div className="drawer-hdr">
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 26, letterSpacing: '0.06em' }}>
                KURO:WEAR MENU
              </span>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32 }}
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close mobile menu"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mobile-nav-list">
              {[
                { id: 'hero', label: 'ISSUE #01' },
                { id: 'catalog', label: 'HEAVYWEIGHT CAPSULE' },
                { id: 'fit-builder', label: 'BUILD YOUR FIT' },
                { id: 'lookbook', label: 'EDITORIAL LOOKBOOK' },
                { id: 'atelier', label: 'THE INK CODE' },
                { id: 'vip', label: 'VIP DROP PASS' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="mobile-nav-item"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    scrollTo(item.id);
                  }}
                >
                  <span>{item.label}</span>
                  <ArrowRight size={18} />
                </button>
              ))}
              <button
                type="button"
                className="mobile-nav-item"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setTrackerModal({ open: true, query: recentSerials[0] ?? '' });
                }}
              >
                <span>TRACK MY ORDER</span>
                <Package size={18} />
              </button>
              <button
                type="button"
                className="mobile-nav-item"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAdminOpen(true);
                }}
              >
                <span>DROP ADMIN</span>
                <Shield size={18} />
              </button>
            </div>

            <div style={{ marginTop: 'auto', padding: 16, borderTop: '3px solid var(--panel-border)', display: 'grid', gap: 10 }}>
              <label style={{ display: 'grid', gap: 6 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800, color: 'var(--muted)' }}>
                  STORE CURRENCY
                </span>
                <select
                  className="manga-select"
                  value={currency}
                  onChange={(e) => {
                    const next = e.target.value as CurrencyCode;
                    setCurrency(next);
                    showSakugaToast(`Currency: ${CURRENCIES[next].label}`);
                  }}
                >
                  {CURRENCY_LIST.map((code) => (
                    <option key={code} value={code}>
                      {CURRENCIES[code].label}
                    </option>
                  ))}
                </select>
              </label>

              <button type="button" data-sakuga="theme" className="manga-btn is-yellow" onClick={toggleTheme}>
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                {theme === 'dark' ? 'Switch to White Mode' : 'Switch to Pitch-Black Mode'}
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Modals & Drawers */}
      <ProductModal
        product={selectedProduct?.product ?? null}
        initialColorwayId={selectedProduct?.colorwayId}
        currency={currency}
        wishlisted={selectedProduct ? wishlist.includes(selectedProduct.product.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToBag={handleAddToBag}
        onProductRated={handleProductRated}
      />

      <BagDrawer
        open={bagOpen}
        items={bag}
        currency={currency}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveBag}
        onClearBag={() => setBag([])}
        onOrderPlaced={handleOrderPlaced}
        onTrackOrder={(serialId) => setTrackerModal({ open: true, query: serialId })}
      />

      <SearchModal
        open={searchModal.open}
        initialTab={searchModal.tab}
        products={products}
        currency={currency}
        wishlist={wishlist}
        onClose={() => setSearchModal((s) => ({ ...s, open: false }))}
        onSelectProduct={(p) => setSelectedProduct({ product: p })}
      />

      <OrderTrackerModal
        open={trackerModal.open}
        initialQuery={trackerModal.query}
        recentSerials={recentSerials}
        currency={currency}
        onClose={() => setTrackerModal((s) => ({ ...s, open: false }))}
      />

      <DropAdminModal
        open={adminOpen}
        currency={currency}
        onClose={() => setAdminOpen(false)}
        onProductsSync={(next) => setProducts(next)}
      />

      <SakugaToastHost />
    </>
  );
}
