import { initSakugaTheme, type SakugaWordName } from '../components/SakugaControls';

export type SakugaRole =
  | 'brand'
  | 'nav'
  | 'theme'
  | 'bag'
  | 'product'
  | 'size'
  | 'swatch'
  | 'wish'
  | 'lookbook'
  | 'primary'
  | 'icon'
  | 'secondary';

interface SpringInstance {
  x: number;
  v: number;
  to: number;
  k: number;
  d: number;
  step: (dt: number) => number;
}

interface SakugaFXRuntime {
  paused: boolean;
  calm: boolean;
  Spring: new (x?: number, k?: number, d?: number) => SpringInstance;
  later: (ms: number, fn: () => void) => void;
  at: (el: Element, fx?: number, fy?: number) => { x: number; y: number; w: number; h: number };
  rnd: (a?: number, b?: number) => number;
  puff: (x: number, y: number, opts?: Record<string, unknown>) => void;
  burst: (x: number, y: number, opts?: Record<string, unknown>) => void;
  shards: (x: number, y: number, opts?: Record<string, unknown>) => void;
  ring: (x: number, y: number, opts?: Record<string, unknown>) => void;
  splash: (x: number, y: number, opts?: Record<string, unknown>) => void;
  slash: (x: number, y: number, opts?: Record<string, unknown>) => void;
  lines: (x: number, y: number, opts?: Record<string, unknown>) => void;
  ticks: (x: number, y: number, opts?: Record<string, unknown>) => void;
  donut: (x: number, y: number, opts?: Record<string, unknown>) => void;
  wob: (x: number, y: number, opts?: Record<string, unknown>) => void;
  kira: (x: number, y: number, opts?: Record<string, unknown>) => void;
  sfx: (name: SakugaWordName, x: number, y: number, opts?: Record<string, unknown>) => void;
  hollow: () => Record<string, unknown>;
  dotted: () => Record<string, unknown>;
}

interface ElementSpringState {
  sy: SpringInstance;
  pop: SpringInstance;
  tx: SpringInstance;
  rot: SpringInstance;
  wide: number;
}

const NATIVE_SAKUGA_SELECTOR =
  'sakuga-button,sakuga-tabs,sakuga-slider,sakuga-checkbox,sakuga-rating,sakuga-tooltip,sakuga-toggle,sakuga-toast,sakuga-progress,sakuga-radio';

const INTERACTIVE_SELECTOR = ['[data-sakuga]', 'button'].join(',');

const activeSprings = new Map<HTMLElement, ElementSpringState>();
let springRaf = 0;
let lastMs = 0;
let installed = false;

function getFx(): SakugaFXRuntime | null {
  if (typeof window === 'undefined') return null;
  initSakugaTheme();
  const fx = window.SakugaFX as unknown as SakugaFXRuntime | undefined;
  return fx && typeof fx.Spring === 'function' ? fx : null;
}

function canAnimate(fx: SakugaFXRuntime | null): fx is SakugaFXRuntime {
  return Boolean(fx && !fx.paused && !fx.calm);
}

function ensureSpringState(el: HTMLElement, fx: SakugaFXRuntime, wide = 0.4): ElementSpringState {
  let st = activeSprings.get(el);
  if (!st) {
    st = {
      sy: new fx.Spring(1, 520, 15),
      pop: new fx.Spring(1, 340, 13),
      tx: new fx.Spring(0, 440, 16),
      rot: new fx.Spring(0, 300, 11),
      wide,
    };
    activeSprings.set(el, st);
  } else {
    st.wide = wide;
  }
  if (!springRaf) {
    lastMs = performance.now();
    const step = (ms: number) => {
      const dt = Math.min(0.034, Math.max(0.001, (ms - lastMs) / 1000));
      lastMs = ms;
      for (const [node, s] of activeSprings) {
        if (!node.isConnected) {
          activeSprings.delete(node);
          continue;
        }
        const y = s.sy.step(dt);
        const p = s.pop.step(dt);
        const x = s.tx.step(dt);
        const r = s.rot.step(dt);
        const still =
          Math.abs(y - 1) < 0.0015 &&
          Math.abs(s.sy.v) < 0.015 &&
          Math.abs(p - 1) < 0.0015 &&
          Math.abs(s.pop.v) < 0.015 &&
          Math.abs(x) < 0.15 &&
          Math.abs(s.tx.v) < 0.4 &&
          Math.abs(r) < 0.04 &&
          Math.abs(s.rot.v) < 0.1;

        if (still) {
          node.style.scale = '';
          node.style.translate = '';
          node.style.rotate = '';
          activeSprings.delete(node);
        } else {
          const sx = (1 + (1 - y) * s.wide) * p;
          const sy = y * p;
          node.style.scale = `${sx.toFixed(4)} ${sy.toFixed(4)}`;
          node.style.translate = Math.abs(x) > 0.05 ? `${x.toFixed(2)}px 0px` : '';
          node.style.rotate = Math.abs(r) > 0.02 ? `${r.toFixed(2)}deg` : '';
        }
      }
      if (activeSprings.size > 0) springRaf = requestAnimationFrame(step);
      else springRaf = 0;
    };
    springRaf = requestAnimationFrame(step);
  }
  return st;
}

function flashImpact(el: HTMLElement, fx: SakugaFXRuntime, ms = 125): void {
  el.classList.add('sakuga-impact-frame');
  fx.later(ms, () => el.classList.remove('sakuga-impact-frame'));
}

function classifyRole(el: HTMLElement): SakugaRole {
  const explicit = el.dataset.sakuga as SakugaRole | undefined;
  if (explicit) return explicit;
  const cl = el.classList;
  if (cl.contains('brand-wordmark')) return 'brand';
  if (cl.contains('nav-link-btn')) return 'nav';
  if (cl.contains('bag-trigger')) return 'bag';
  if (cl.contains('quick-size-btn') || cl.contains('size-pill')) return 'size';
  if (cl.contains('color-swatch')) return 'swatch';
  if (cl.contains('wish-btn')) return 'wish';
  if (cl.contains('manga-panel')) return 'lookbook';
  if (cl.contains('is-primary') || cl.contains('is-yellow')) return 'primary';
  if (cl.contains('icon-btn')) return 'icon';
  return 'secondary';
}

function isInsideNative(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return true;
  return Boolean(target.closest(NATIVE_SAKUGA_SELECTOR));
}

function playClick(el: HTMLElement, role: SakugaRole, fx: SakugaFXRuntime): void {
  const c = fx.at(el);
  const st = ensureSpringState(el, fx, 0.38);
  st.sy.to = 1;
  st.tx.to = 0;
  st.rot.to = 0;

  switch (role) {
    case 'brand':
      st.pop.x = 1.18;
      st.rot.x = -4;
      fx.burst(c.x, c.y, { r: 54, spikes: 13, life: 0.38 });
      fx.sfx('don', c.x + 12, c.y + 42, { size: 108, rot: -0.09, life: 0.8 });
      break;
    case 'theme':
      st.pop.x = 1.26;
      st.rot.x = -22;
      flashImpact(el, fx, 110);
      fx.burst(c.x, c.y, { r: 34, spikes: 11, life: 0.34 });
      fx.ring(c.x, c.y, { rx: 24, ry: 24, life: 0.4, w: 3 });
      fx.kira(c.x - 16, c.y - 16, { r: 10, life: 0.52 });
      fx.kira(c.x + 16, c.y - 12, { r: 8, life: 0.48 });
      fx.sfx('kachi', c.x + 8, c.y - 36, { size: 74, rot: -0.08, life: 0.65, ...fx.hollow() });
      break;
    case 'bag':
      st.pop.x = 1.18;
      st.rot.x = -4;
      fx.burst(c.x, c.y, { r: 42, spikes: 11, life: 0.34 });
      fx.ticks(c.x, c.y - c.h / 2 - 4, { dir: -Math.PI / 2, n: 4, r: 6, len: 13, life: 0.4 });
      break;
    case 'size':
      st.pop.x = 1.24;
      flashImpact(el, fx, 115);
      fx.burst(c.x, c.y, { r: 32, spikes: 9, life: 0.3 });
      fx.shards(c.x, c.y, { n: 5, speed: 160, size: 4.5, arc: 6.28, grav: 260, life: 0.6 });
      fx.sfx('pon', c.x + 8, c.y - 32, { size: 74, rot: 0.08, life: 0.65, ...fx.hollow() });
      break;
    case 'swatch':
      st.pop.x = 1.32;
      fx.ring(c.x, c.y, { rx: 16, ry: 16, life: 0.36, w: 2.5 });
      fx.kira(c.x + 10, c.y - 10, { r: 8.5, life: 0.46 });
      break;
    case 'wish':
      st.pop.x = 1.34;
      st.rot.x = -12;
      fx.kira(c.x, c.y - 12, { r: 12, life: 0.58 });
      fx.ticks(c.x, c.y - 8, { dir: -Math.PI / 2, n: 5, r: 8, len: 13, fan: 0.6, life: 0.42 });
      fx.sfx('pon', c.x + 12, c.y - 34, { size: 68, rot: 0.1, life: 0.62, ...fx.hollow() });
      break;
    case 'lookbook':
      st.pop.x = 1.04;
      fx.slash(c.x, c.y, { len: Math.min(180, c.w * 0.75), ang: -0.45, thick: 12, life: 0.38 });
      fx.sfx('shu', c.x + 14, c.y - 30, { size: 96, rot: -0.12, life: 0.72, ...fx.hollow() });
      break;
    case 'primary':
      st.pop.x = 1.18;
      st.rot.x = -3;
      flashImpact(el, fx, 130);
      fx.burst(c.x, c.y, { r: 48, spikes: 13, life: 0.35 });
      fx.shards(c.x, c.y, { n: 6, speed: 190, size: 5.5, arc: 6.28, grav: 280, life: 0.7 });
      fx.sfx('don', c.x + 8, c.y - c.h / 2 - 34, { size: 96, rot: -0.1, life: 0.75 });
      break;
    case 'nav':
      st.pop.x = 1.12;
      fx.ticks(c.x, c.y - c.h / 2 - 5, { dir: -Math.PI / 2, n: 3, r: 4, len: 11, life: 0.36 });
      break;
    case 'icon':
      st.pop.x = 1.22;
      st.rot.x = -8;
      fx.ring(c.x, c.y, { rx: 18, ry: 18, life: 0.34, w: 2.2 });
      break;
    default:
      st.pop.x = 1.1;
      fx.ticks(c.x + c.w / 2 - 6, c.y - c.h / 2 - 4, { dir: -0.95, n: 3, r: 4, len: 12, life: 0.38 });
      break;
  }
}

export function installSakugaDirector(): void {
  if (installed || typeof window === 'undefined' || typeof document === 'undefined') return;
  installed = true;

  let pressedEl: HTMLElement | null = null;
  let lastHoverAt = 0;

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (isInsideNative(e.target)) return;
      const el = (e.target as Element).closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      if (!el || (el as HTMLButtonElement).disabled) return;
      const fx = getFx();
      if (!canAnimate(fx)) return;
      pressedEl = el;
      const st = ensureSpringState(el, fx, 0.36);
      st.sy.to = 0.82;
    },
    true,
  );

  for (const evt of ['pointerup', 'pointercancel'] as const) {
    window.addEventListener(
      evt,
      () => {
        if (pressedEl) {
          const st = activeSprings.get(pressedEl);
          if (st) {
            st.sy.to = 1;
            st.tx.to = 0;
            st.rot.to = 0;
          }
          pressedEl = null;
        }
      },
      true,
    );
  }

  document.addEventListener(
    'click',
    (e) => {
      if (isInsideNative(e.target)) return;
      const el = (e.target as Element).closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      if (!el || (el as HTMLButtonElement).disabled) return;
      const fx = getFx();
      if (!canAnimate(fx)) return;
      playClick(el, classifyRole(el), fx);
    },
    true,
  );

  document.addEventListener(
    'pointerenter',
    (e) => {
      if (e.pointerType !== 'mouse' || isInsideNative(e.target)) return;
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.classList.contains('product-card')) return;
      const now = performance.now();
      if (now - lastHoverAt < 95) return;
      lastHoverAt = now;
      const fx = getFx();
      if (!canAnimate(fx)) return;
      const tr = fx.at(target, 0.9, 0.12);
      fx.kira(tr.x, tr.y, { r: 8.5, life: 0.45 });
    },
    true,
  );
}
