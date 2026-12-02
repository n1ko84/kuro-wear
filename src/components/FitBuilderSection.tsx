import { useMemo, useRef, useState } from 'react';
import { Dices, Layers, ShoppingBag, Sparkles } from 'lucide-react';
import { formatPrice, type CurrencyCode } from '../data/currency';
import type { GarmentColorway, GarmentSize, Product } from '../data/products';
import {
  SakugaButton,
  SakugaWordArt,
  showSakugaToast,
  type SakugaButtonHandle,
} from './SakugaControls';

interface FitBuilderSectionProps {
  products: Product[];
  currency: CurrencyCode;
  onOpenProduct: (product: Product, colorwayId?: string) => void;
  onAddFitBundle: (
    top: { product: Product; size: GarmentSize; colorway: GarmentColorway },
    bottom: { product: Product; size: GarmentSize; colorway: GarmentColorway },
  ) => void;
}

export default function FitBuilderSection({
  products,
  currency,
  onOpenProduct,
  onAddFitBundle,
}: FitBuilderSectionProps) {
  const tops = useMemo(
    () => products.filter((p) => p.category === 'HOODIES' || p.category === 'TEES' || p.category === 'OUTERWEAR'),
    [products],
  );
  const bottoms = useMemo(
    () => products.filter((p) => p.category === 'BOTTOMS'),
    [products],
  );

  const [topId, setTopId] = useState(tops[0]?.id ?? 'kw-001');
  const [topCwIdx, setTopCwIdx] = useState(0);
  const [topSize, setTopSize] = useState<GarmentSize>('M');

  const [bottomId, setBottomId] = useState(bottoms[0]?.id ?? 'kw-004');
  const [bottomCwIdx, setBottomCwIdx] = useState(0);
  const [bottomSize, setBottomSize] = useState<GarmentSize>('M');

  const bundleBtnRef = useRef<SakugaButtonHandle | null>(null);

  const activeTop = tops.find((p) => p.id === topId) ?? tops[0];
  const activeBottom = bottoms.find((p) => p.id === bottomId) ?? bottoms[0];

  const topCw = activeTop.colorways[topCwIdx] ?? activeTop.colorways[0];
  const bottomCw = activeBottom.colorways[bottomCwIdx] ?? activeBottom.colorways[0];

  const rawTotalUsd = activeTop.price + activeBottom.price;
  const discountUsd = Math.round(rawTotalUsd * 0.1);
  const bundleUsd = rawTotalUsd - discountUsd;
  const combinedGsm = activeTop.gsm + activeBottom.gsm;

  const selectTop = (p: Product) => {
    setTopId(p.id);
    setTopCwIdx(0);
    const avail = p.sizes.find((s) => s.size === topSize && s.stock > 0)?.size
      ?? p.sizes.find((s) => s.stock > 0)?.size
      ?? 'M';
    setTopSize(avail);
  };

  const selectBottom = (p: Product) => {
    setBottomId(p.id);
    setBottomCwIdx(0);
    const avail = p.sizes.find((s) => s.size === bottomSize && s.stock > 0)?.size
      ?? p.sizes.find((s) => s.stock > 0)?.size
      ?? 'M';
    setBottomSize(avail);
  };

  const randomizeFit = () => {
    const nextTop = tops[Math.floor(Math.random() * tops.length)];
    const nextBottom = bottoms[Math.floor(Math.random() * bottoms.length)];
    const nextTopCw = Math.floor(Math.random() * nextTop.colorways.length);
    const nextBottomCw = Math.floor(Math.random() * nextBottom.colorways.length);
    setTopId(nextTop.id);
    setTopCwIdx(nextTopCw);
    setBottomId(nextBottom.id);
    setBottomCwIdx(nextBottomCw);
    const tAvail = nextTop.sizes.find((s) => s.stock > 0)?.size ?? 'M';
    const bAvail = nextBottom.sizes.find((s) => s.stock > 0)?.size ?? 'M';
    setTopSize(tAvail);
    setBottomSize(bAvail);
    showSakugaToast(`Rolled ${nextTop.colorways[nextTopCw].name} + ${nextBottom.colorways[nextBottomCw].name}!`);
  };

  return (
    <section id="fit-builder" aria-label="Build Your Fit Studio Mixer">
      <div className="section-hdr">
        <div>
          <div className="section-kicker">STUDIO MIXER // 10% FULL-FIT BUNDLE</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <h2 className="section-title">BUILD YOUR FIT</h2>
            <SakugaWordArt word="pon" width={72} tone="lime" rotate={-7} opacity={0.9} />
          </div>
          <div className="hud-underline">
            <i />
            <i />
            <i />
          </div>
        </div>

        <button type="button" data-sakuga="primary" className="manga-btn is-yellow" onClick={randomizeFit}>
          <Dices size={15} /> Randomize Fit
        </button>
      </div>

      <div className="fit-builder">
        {/* Left: Live Split Studio Photography Panels */}
        <div className="fit-canvas-col">
          {/* Top Panel */}
          <div className="fit-panel-slot">
            <div
              className="fit-panel-photo-wrap"
              role="button"
              tabIndex={0}
              onClick={() => onOpenProduct(activeTop, topCw.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenProduct(activeTop, topCw.id);
                }
              }}
            >
              <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 3, display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                <span className="prod-chip is-dark">TOP // {activeTop.gsm}GSM</span>
                <span className="prod-chip is-yellow">{topCw.name.toUpperCase()}</span>
              </div>
              <div style={{ position: 'absolute', bottom: 10, right: 10, zIndex: 3 }}>
                <SakugaWordArt word="shu" width={64} tone="lime" rotate={-9} opacity={0.9} />
              </div>
              <img
                src={topCw.imageUrl}
                alt={`${activeTop.name} — ${topCw.name}`}
                className="studio-photo"
                style={{ position: 'absolute', inset: 0, objectPosition: 'center' }}
              />
            </div>

            <div className="fit-panel-caption">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: 13.5, lineHeight: 1.2 }}>{activeTop.name}</strong>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, lineHeight: 1 }}>
                  {formatPrice(activeTop.price, currency)}
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>SIZE {topSize} · {activeTop.sku}</span>
                <span style={{ color: 'var(--primary)', fontWeight: 800 }}>CLICK TO INSPECT</span>
              </div>
            </div>
          </div>

          {/* Bottom Panel */}
          <div className="fit-panel-slot">
            <div
              className="fit-panel-photo-wrap"
              role="button"
              tabIndex={0}
              onClick={() => onOpenProduct(activeBottom, bottomCw.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenProduct(activeBottom, bottomCw.id);
                }
              }}
            >
              <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 3, display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                <span className="prod-chip is-dark">BOTTOM // {activeBottom.gsm}GSM</span>
                <span className="prod-chip is-yellow">{bottomCw.name.toUpperCase()}</span>
              </div>
              <div style={{ position: 'absolute', bottom: 10, right: 10, zIndex: 3 }}>
                <SakugaWordArt word="kachi" width={64} tone="lime" rotate={-8} opacity={0.9} />
              </div>
              <img
                src={bottomCw.imageUrl}
                alt={`${activeBottom.name} — ${bottomCw.name}`}
                className="studio-photo"
                style={{ position: 'absolute', inset: 0, objectPosition: 'center' }}
              />
            </div>

            <div className="fit-panel-caption">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: 13.5, lineHeight: 1.2 }}>{activeBottom.name}</strong>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, lineHeight: 1 }}>
                  {formatPrice(activeBottom.price, currency)}
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>SIZE {bottomSize} · {activeBottom.sku}</span>
                <span style={{ color: 'var(--primary)', fontWeight: 800 }}>CLICK TO INSPECT</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Controls & Bundle Checkout */}
        <div className="fit-controls-col">
          {/* Top Layer Selector */}
          <div className="fit-slot-box">
            <div className="fit-slot-hdr">
              <span>01 // SELECT TOP LAYER</span>
              <span style={{ color: 'var(--primary)' }}>{topCw.name.toUpperCase()}</span>
            </div>

            <div className="fit-picker-strip">
              {tops.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-sakuga="swatch"
                  className={`fit-mini-card ${p.id === activeTop.id ? 'is-active' : ''}`}
                  onClick={() => selectTop(p)}
                >
                  <img src={p.colorways[0].imageUrl} alt={p.name} loading="lazy" />
                  <span className="fit-mini-lbl">{p.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <div className="swatch-row">
                {activeTop.colorways.map((cw, idx) => (
                  <button
                    key={cw.id}
                    type="button"
                    data-sakuga="swatch"
                    className={`color-swatch ${idx === topCwIdx ? 'is-active' : ''}`}
                    style={{ background: cw.swatch }}
                    title={cw.name}
                    aria-label={`Top colorway ${cw.name}`}
                    onClick={() => setTopCwIdx(idx)}
                  />
                ))}
              </div>

              <div style={{ display: 'flex', gap: 5 }}>
                {activeTop.sizes.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    data-sakuga="size"
                    disabled={s.stock === 0}
                    className={`size-pill ${topSize === s.size ? 'is-active' : ''}`}
                    style={{ padding: '4px 8px', fontSize: 10.5 }}
                    onClick={() => setTopSize(s.size)}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Layer Selector */}
          <div className="fit-slot-box">
            <div className="fit-slot-hdr">
              <span>02 // SELECT BOTTOM LAYER</span>
              <span style={{ color: 'var(--primary)' }}>{bottomCw.name.toUpperCase()}</span>
            </div>

            <div className="fit-picker-strip">
              {bottoms.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-sakuga="swatch"
                  className={`fit-mini-card ${p.id === activeBottom.id ? 'is-active' : ''}`}
                  onClick={() => selectBottom(p)}
                >
                  <img src={p.colorways[0].imageUrl} alt={p.name} loading="lazy" />
                  <span className="fit-mini-lbl">{p.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <div className="swatch-row">
                {activeBottom.colorways.map((cw, idx) => (
                  <button
                    key={cw.id}
                    type="button"
                    data-sakuga="swatch"
                    className={`color-swatch ${idx === bottomCwIdx ? 'is-active' : ''}`}
                    style={{ background: cw.swatch }}
                    title={cw.name}
                    aria-label={`Bottom colorway ${cw.name}`}
                    onClick={() => setBottomCwIdx(idx)}
                  />
                ))}
              </div>

              <div style={{ display: 'flex', gap: 5 }}>
                {activeBottom.sizes.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    data-sakuga="size"
                    disabled={s.stock === 0}
                    className={`size-pill ${bottomSize === s.size ? 'is-active' : ''}`}
                    style={{ padding: '4px 8px', fontSize: 10.5 }}
                    onClick={() => setBottomSize(s.size)}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Full-Fit Bundle Price & One-Click Add */}
          <div className="fit-bundle-summary">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <span className="comic-stamp is-dark">
                <Layers size={12} /> {combinedGsm} GSM COMBINED
              </span>
              <span className="comic-stamp is-red">
                <Sparkles size={12} /> SAVE 10% ({formatPrice(discountUsd, currency)})
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 800 }}>
                  2-PIECE FULL-FIT BUNDLE
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.85 }}>
                  Auto-applies 10% off in your Bag!
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, textDecoration: 'line-through', opacity: 0.7, marginRight: 8 }}>
                  {formatPrice(rawTotalUsd, currency)}
                </span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 36, lineHeight: 1 }}>
                  {formatPrice(bundleUsd, currency)}
                </span>
              </div>
            </div>

            <SakugaButton
              actionRef={bundleBtnRef}
              style={{ width: '100%' }}
              onClick={() => {
                onAddFitBundle(
                  { product: activeTop, size: topSize, colorway: topCw },
                  { product: activeBottom, size: bottomSize, colorway: bottomCw },
                );
                bundleBtnRef.current?.done(1.6);
              }}
            >
              <ShoppingBag size={16} /> Add Full Fit to Bag — {formatPrice(bundleUsd, currency)}
            </SakugaButton>
          </div>
        </div>
      </div>
    </section>
  );
}
