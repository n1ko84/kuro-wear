import { useEffect, useRef, useState } from 'react';
import { Check, Heart, Ruler, ShieldCheck, ShoppingBag, X, ZoomIn, ZoomOut } from 'lucide-react';
import { apiRateProduct } from '../data/apiClient';
import { formatPrice, type CurrencyCode } from '../data/currency';
import {
  SIZE_MEASUREMENTS_CM,
  type GarmentColorway,
  type GarmentSize,
  type Product,
} from '../data/products';
import {
  SakugaButton,
  SakugaRating,
  SakugaTabs,
  SakugaWordArt,
  showSakugaToast,
  type SakugaButtonHandle,
} from './SakugaControls';

interface ProductModalProps {
  product: Product | null;
  initialColorwayId?: string;
  currency: CurrencyCode;
  wishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product, size: GarmentSize, colorway: GarmentColorway) => void;
  onProductRated?: (updated: Product) => void;
}

export default function ProductModal({
  product,
  initialColorwayId,
  currency,
  wishlisted,
  onClose,
  onToggleWishlist,
  onAddToBag,
  onProductRated,
}: ProductModalProps) {
  const [colorIdx, setColorIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'studio' | 'model'>('studio');
  const [selectedSize, setSelectedSize] = useState<GarmentSize>('M');
  const [unit, setUnit] = useState<'CM' | 'IN'>('CM');
  const [showChart, setShowChart] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [loupeEnabled, setLoupeEnabled] = useState(true);
  const [loupe, setLoupe] = useState<{
    active: boolean;
    x: number;
    y: number;
    bgX: number;
    bgY: number;
    bgW: number;
    bgH: number;
  }>({ active: false, x: 0, y: 0, bgX: 0, bgY: 0, bgW: 0, bgH: 0 });
  const addBtnRef = useRef<SakugaButtonHandle | null>(null);
  const artColRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!product) return;
    const matched = initialColorwayId
      ? product.colorways.findIndex((c) => c.id === initialColorwayId)
      : 0;
    setColorIdx(matched >= 0 ? matched : 0);
    setViewMode('studio');
    const firstAvail = product.sizes.find((s) => s.stock > 0)?.size ?? 'M';
    setSelectedSize(firstAvail);
    setUserRating(product.rating);
    setShowChart(false);
  }, [product, initialColorwayId]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeColor = product.colorways[colorIdx] ?? product.colorways[0];
  const sizeObj = product.sizes.find((s) => s.size === selectedSize);
  const canAdd = product.inStock && (sizeObj?.stock ?? 0) > 0;
  const formatMeasure = (cm: number) => (unit === 'CM' ? `${cm}` : `${(cm / 2.54).toFixed(1)}`);

  const displaySrc =
    viewMode === 'model' && colorIdx === 0 && product.modelImageUrl
      ? product.modelImageUrl
      : activeColor.imageUrl;
  const isModelShot = displaySrc.includes('lookbook-');

  const handleLoupeMove = (clientX: number, clientY: number) => {
    if (!loupeEnabled || !artColRef.current || !imgRef.current) return;
    const rect = artColRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      setLoupe((prev) => (prev.active ? { ...prev, active: false } : prev));
      return;
    }
    const natW = imgRef.current.naturalWidth || 896;
    const natH = imgRef.current.naturalHeight || 1200;
    const coverScale = Math.max(rect.width / natW, rect.height / natH);
    const renderedW = natW * coverScale;
    const renderedH = natH * coverScale;
    const offsetX = (rect.width - renderedW) * 0.5;
    const offsetY = (rect.height - renderedH) * (isModelShot ? 0.12 : 0.5);

    const zoom = 2.4;
    const lensHalf = 93;
    const imgX = x - offsetX;
    const imgY = y - offsetY;
    setLoupe({
      active: true,
      x,
      y,
      bgW: renderedW * zoom,
      bgH: renderedH * zoom,
      bgX: -(imgX * zoom - lensHalf),
      bgY: -(imgY * zoom - lensHalf),
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog">
        <div className="pdp-grid">
          {/* Left Garment Studio Photo Spec Panel + 2.4x Fabric Magnifier Loupe */}
          <div
            ref={artColRef}
            className={`pdp-art-col ${loupeEnabled ? 'is-loupe-on' : ''}`}
            onMouseMove={(e) => handleLoupeMove(e.clientX, e.clientY)}
            onMouseLeave={() => setLoupe((prev) => ({ ...prev, active: false }))}
          >
            <div style={{ position: 'absolute', top: 14, left: 14, zIndex: 4, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="prod-chip is-dark">{product.sku}</span>
              <span className="prod-chip is-yellow">{product.gsm} GSM</span>
              {product.badge && <span className="prod-chip is-red">{product.badge}</span>}
            </div>

            <button
              type="button"
              data-sakuga="swatch"
              className={`loupe-toggle-btn ${loupeEnabled ? 'is-active' : ''}`}
              onClick={() => {
                setLoupeEnabled((v) => !v);
                setLoupe((prev) => ({ ...prev, active: false }));
              }}
              aria-pressed={loupeEnabled}
              title="Toggle 2.4x Studio Fabric Magnifier"
            >
              {loupeEnabled ? <ZoomIn size={13} /> : <ZoomOut size={13} />}
              <span>{loupeEnabled ? '2.4× LOUPE ON' : 'LOUPE OFF'}</span>
            </button>

            {loupeEnabled && !loupe.active && (
              <div className="loupe-hint">HOVER TO INSPECT {product.gsm}GSM FABRIC WEAVE</div>
            )}

            {product.modelImageUrl && colorIdx === 0 && (
              <div style={{ position: 'absolute', bottom: 14, left: 14, zIndex: 4 }}>
                <SakugaTabs
                  label="Product photography angle"
                  compact
                  value={viewMode}
                  options={[
                    { value: 'studio', label: 'STUDIO' },
                    { value: 'model', label: 'ON MODEL' },
                  ]}
                  onChange={(v) => setViewMode(v as 'studio' | 'model')}
                />
              </div>
            )}

            <div style={{ position: 'absolute', bottom: 14, right: 14, zIndex: 4 }}>
              <SakugaWordArt word="don" width={78} tone="lime" rotate={-9} opacity={0.88} />
            </div>

            <img
              ref={imgRef}
              src={displaySrc}
              alt={`${product.name} — ${activeColor.name}`}
              className="studio-photo"
              style={{
                position: 'absolute',
                inset: 0,
                objectPosition: isModelShot ? 'center 12%' : 'center',
              }}
            />

            {loupeEnabled && loupe.active && (
              <div
                className="loupe-lens"
                aria-hidden="true"
                style={{
                  left: loupe.x,
                  top: loupe.y,
                  backgroundImage: `url(${displaySrc})`,
                  backgroundSize: `${loupe.bgW}px ${loupe.bgH}px`,
                  backgroundPosition: `${loupe.bgX}px ${loupe.bgY}px`,
                }}
              />
            )}
          </div>

          {/* Right Spec & Add-To-Bag Panel */}
          <div className="pdp-info-col">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 800, color: 'var(--primary)' }}>
                  {product.issue} // {product.jpName}
                </div>
                <h2
                  style={{
                    margin: '4px 0 0',
                    fontFamily: 'var(--font-display)',
                    fontSize: 34,
                    letterSpacing: '0.04em',
                    lineHeight: 1.02,
                  }}
                >
                  {product.name}
                </h2>
              </div>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close product detail">
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 38, lineHeight: 1, color: 'var(--fg)' }}>
                {formatPrice(product.price, currency)}
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)', marginLeft: 8 }}>
                  {currency} · {product.remaining > 0 ? `${product.remaining}/${product.editionSize} LEFT` : 'ARCHIVED SOLD OUT'}
                </span>
              </div>
              <SakugaRating
                label="Rate fit & craft"
                value={Math.round(userRating)}
                onChange={(v) => {
                  setUserRating(v);
                  void apiRateProduct(product.id, v).then((updated) => {
                    if (updated) onProductRated?.(updated);
                  });
                  showSakugaToast(`Rated ${v}/5 ★ (Saved)`);
                }}
              />
            </div>

            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.55 }}>
              {product.description}
            </p>

            {/* Colorway Picker */}
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 800, marginBottom: 8 }}>
                COLORWAY: <span style={{ color: 'var(--primary)' }}>{activeColor.name.toUpperCase()}</span>
              </div>
              <div className="swatch-row">
                {product.colorways.map((cw, idx) => (
                  <button
                    key={cw.id}
                    type="button"
                    data-sakuga="swatch"
                    className={`color-swatch ${idx === colorIdx ? 'is-active' : ''}`}
                    style={{ background: cw.swatch, width: 28, height: 28 }}
                    title={cw.name}
                    aria-label={`Select colorway ${cw.name}`}
                    onClick={() => {
                      setColorIdx(idx);
                      setViewMode('studio');
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Size Picker + Chart Toggle */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 800 }}>
                  SELECT SIZE ({product.fit})
                </span>
                <button
                  type="button"
                  className="manga-btn"
                  style={{ padding: '4px 9px', fontSize: 10.5 }}
                  onClick={() => setShowChart((v) => !v)}
                >
                  <Ruler size={12} /> {showChart ? 'Hide Size Spec' : 'Size Chart'}
                </button>
              </div>
              <div className="size-grid">
                {product.sizes.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    data-sakuga="size"
                    disabled={s.stock === 0}
                    className={`size-pill ${selectedSize === s.size ? 'is-active' : ''}`}
                    onClick={() => setSelectedSize(s.size)}
                  >
                    {s.size}
                  </button>
                ))}
              </div>

              {showChart && (
                <div style={{ marginTop: 12, padding: 10, background: 'var(--elevated)', border: '2px solid var(--panel-border)', borderRadius: 3 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>GARMENT MEASUREMENTS</span>
                    <SakugaTabs
                      label="Measurement unit"
                      compact
                      value={unit}
                      options={[
                        { value: 'CM', label: 'CM' },
                        { value: 'IN', label: 'IN' },
                      ]}
                      onChange={(val) => setUnit(val as 'CM' | 'IN')}
                    />
                  </div>
                  <table className="spec-table">
                    <thead>
                      <tr>
                        <th>SIZE</th>
                        <th>CHEST ({unit})</th>
                        <th>LENGTH ({unit})</th>
                        <th>SHOULDER ({unit})</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(Object.keys(SIZE_MEASUREMENTS_CM) as GarmentSize[]).map((sz) => (
                        <tr key={sz} style={{ fontWeight: sz === selectedSize ? 800 : 500 }}>
                          <td>{sz}</td>
                          <td>{formatMeasure(SIZE_MEASUREMENTS_CM[sz].chest)}</td>
                          <td>{formatMeasure(SIZE_MEASUREMENTS_CM[sz].length)}</td>
                          <td>{formatMeasure(SIZE_MEASUREMENTS_CM[sz].shoulder)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Primary Add to Bag + Wishlist Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <SakugaButton
                actionRef={addBtnRef}
                disabled={!canAdd}
                onClick={() => {
                  if (!canAdd) return;
                  onAddToBag(product, selectedSize, activeColor);
                  addBtnRef.current?.done(1.4);
                }}
              >
                <ShoppingBag size={16} />
                {canAdd ? `Add to Bag — ${formatPrice(product.price, currency)}` : 'Sold Out (Archive)'}
              </SakugaButton>

              <button
                type="button"
                data-sakuga="wish"
                className={`manga-btn ${wishlisted ? 'is-primary' : ''}`}
                onClick={() => onToggleWishlist(product.id)}
              >
                <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
                {wishlisted ? 'Saved' : 'Save'}
              </button>
            </div>

            {/* Craft Specs List */}
            <div style={{ borderTop: '2px dashed var(--border-subtle)', paddingTop: 12 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800, color: 'var(--muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={14} color="var(--primary)" /> ATELIER CONSTRUCTION // {product.fabric}
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 4, fontSize: 12.5, color: 'var(--muted)' }}>
                {product.details.map((line) => (
                  <li key={line}>
                    <Check size={12} style={{ display: 'inline', marginRight: 5, color: 'var(--primary)' }} />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
