import {
  createElement,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';

export type ThemeMode = 'light' | 'dark';
export type SakugaWordName = 'don' | 'gogo' | 'kachi' | 'pon' | 'shu' | 'zuza';

export interface SakugaButtonHandle {
  done: (hold?: number) => void;
  impact: () => void;
}

interface SakugaFXGlobal {
  version: number;
  paused: boolean;
  P: {
    fill: string;
    shade: string;
    line: string;
    accent: string;
    ink: string;
    sfx: [string, string];
  };
  at: (el: Element, fx?: number, fy?: number) => { x: number; y: number; w: number; h: number };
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

declare global {
  interface Window {
    SakugaFX?: SakugaFXGlobal;
  }
}

type SakugaButtonEl = HTMLElement & {
  disabled: boolean;
  done: (hold?: number) => void;
  impact: () => void;
};

type SakugaTabsEl = HTMLElement & {
  selected: number;
  value: string;
};

type SakugaCheckboxEl = HTMLElement & {
  checked: boolean;
  disabled: boolean;
};

type SakugaRatingEl = HTMLElement & {
  value: number;
  disabled: boolean;
};

type SakugaToastEl = HTMLElement & {
  show: (text?: string) => void;
  hide: () => void;
  open: boolean;
};

type SakugaProgressEl = HTMLElement & {
  set: (n: number, instant?: boolean) => void;
  reset: () => void;
  value: number;
};

let appliedThemeMode: ThemeMode | null = null;

export function setSakugaThemeMode(mode: ThemeMode): void {
  if (typeof window === 'undefined') return;
  const fx = window.SakugaFX;
  if (!fx?.P) return;
  appliedThemeMode = mode;
  if (mode === 'dark') {
    fx.P.fill = '#faf6ec';
    fx.P.shade = '#141416';
    fx.P.line = '#F2C230';
    fx.P.accent = '#F24F13';
    fx.P.ink = '#000000';
    fx.P.sfx = ['#000000', '#F2C230'];
  } else {
    fx.P.fill = '#ffffff';
    fx.P.shade = '#27272a';
    fx.P.line = '#000000';
    fx.P.accent = '#F24F13';
    fx.P.ink = '#000000';
    fx.P.sfx = ['#000000', '#F2C230'];
  }
}

export function initSakugaTheme(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const desired: ThemeMode = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  if (appliedThemeMode === desired) return;
  setSakugaThemeMode(desired);
}

let activeToastEl: SakugaToastEl | null = null;
export function showSakugaToast(message: string): void {
  initSakugaTheme();
  activeToastEl?.show(message);
}

export function SakugaToastHost({ duration = 2.6 }: { duration?: number }) {
  const ref = useRef<SakugaToastEl | null>(null);

  useEffect(() => {
    initSakugaTheme();
    activeToastEl = ref.current;
    return () => {
      if (activeToastEl === ref.current) activeToastEl = null;
    };
  }, []);

  return createElement('sakuga-toast', {
    ref,
    duration: String(duration),
    className: 'ks-sakuga-toast-host',
  });
}

export function SakugaButton({
  children,
  variant = 'primary',
  compact = false,
  disabled = false,
  type = 'button',
  onClick,
  actionRef,
  className = '',
  style,
}: {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  compact?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit';
  onClick?: () => void;
  actionRef?: RefObject<SakugaButtonHandle | null>;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<SakugaButtonEl | null>(null);
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;

  useEffect(() => {
    initSakugaTheme();
    const el = ref.current;
    if (!el) return;
    if (actionRef) {
      actionRef.current = {
        done: (hold = 1.8) => el.done?.(hold),
        impact: () => el.impact?.(),
      };
    }
    const handleClick = () => {
      if (el.disabled) return;
      onClickRef.current?.();
    };
    el.addEventListener('click', handleClick);
    return () => {
      el.removeEventListener('click', handleClick);
      if (actionRef) actionRef.current = null;
    };
  }, [actionRef]);

  useEffect(() => {
    if (ref.current) ref.current.disabled = disabled;
  }, [disabled]);

  return createElement(
    'sakuga-button',
    {
      ref,
      variant: variant === 'secondary' ? 'secondary' : undefined,
      type,
      disabled: disabled ? '' : undefined,
      className: `ks-sk-btn ${compact ? 'is-compact' : ''} ${className}`.trim(),
      style,
    },
    children,
  );
}

export function SakugaTabs({
  label,
  options,
  value,
  onChange,
  compact = false,
  className = '',
}: {
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string, index: number) => void;
  compact?: boolean;
  className?: string;
}) {
  const ref = useRef<SakugaTabsEl | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const selectedIdx = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  useEffect(() => {
    initSakugaTheme();
    const el = ref.current;
    if (!el) return;
    const handleChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ index: number; value: string }>).detail;
      if (detail) onChangeRef.current(detail.value, detail.index);
    };
    el.addEventListener('change', handleChange);
    return () => el.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (el && el.selected !== selectedIdx) {
      el.selected = selectedIdx;
    }
  }, [selectedIdx]);

  return createElement(
    'sakuga-tabs',
    {
      ref,
      label,
      selected: String(selectedIdx),
      className: `ks-sk-tabs ${compact ? 'is-compact' : ''} ${className}`.trim(),
    },
    options.map((opt) =>
      createElement('option', { key: opt.value, value: opt.value }, opt.label),
    ),
  );
}

export function SakugaCheckbox({
  checked,
  disabled = false,
  onChange,
  children,
  className = '',
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  children?: ReactNode;
  className?: string;
}) {
  const ref = useRef<SakugaCheckboxEl | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    initSakugaTheme();
    const el = ref.current;
    if (!el) return;
    const handleChange = () => onChangeRef.current(el.checked);
    el.addEventListener('change', handleChange);
    return () => el.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.checked !== checked) el.checked = checked;
    el.disabled = disabled;
  }, [checked, disabled]);

  return createElement(
    'sakuga-checkbox',
    {
      ref,
      checked: checked ? '' : undefined,
      disabled: disabled ? '' : undefined,
      className: `ks-sk-checkbox ${className}`.trim(),
    },
    children,
  );
}

export function SakugaRating({
  label,
  value,
  onChange,
  className = '',
}: {
  label: string;
  value: number;
  onChange: (score: number) => void;
  className?: string;
}) {
  const ref = useRef<SakugaRatingEl | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    initSakugaTheme();
    const el = ref.current;
    if (!el) return;
    const handleChange = () => onChangeRef.current(el.value);
    el.addEventListener('change', handleChange);
    return () => el.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (el && el.value !== value) {
      el.value = value;
    }
  }, [value]);

  return createElement('sakuga-rating', {
    ref,
    label,
    value: String(value),
    className: `ks-sk-rating ${className}`.trim(),
  });
}

export function SakugaTooltip({
  text,
  label = 'Info',
  children = '?',
  className = '',
}: {
  text: string;
  label?: string;
  children?: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    initSakugaTheme();
  }, []);

  return createElement(
    'sakuga-tooltip',
    {
      text,
      label,
      className: `ks-sk-tooltip ${className}`.trim(),
    },
    children,
  );
}

export function SakugaProgress({
  label = 'Progress',
  value,
  width = 320,
  className = '',
}: {
  label?: string;
  value: number;
  width?: number;
  className?: string;
}) {
  const ref = useRef<SakugaProgressEl | null>(null);

  useEffect(() => {
    initSakugaTheme();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.set !== 'function') return;
    if (value <= 0) el.reset?.();
    else el.set(Math.max(0, Math.min(1, value)));
  }, [value]);

  return createElement('sakuga-progress', {
    ref,
    label,
    className: `ks-sk-progress ${className}`.trim(),
    style: { '--sk-progress-width': `${width}px` } as CSSProperties,
  });
}

export function SakugaWordArt({
  word,
  width = 84,
  tone = 'lime',
  rotate = -7,
  opacity = 0.9,
  className = '',
  style,
}: {
  word: SakugaWordName;
  width?: number;
  tone?: 'lime' | 'ink';
  rotate?: number;
  opacity?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const src = `/sakuga-vfx/art/words/${word}.webp`;
  const aspectRatios: Record<SakugaWordName, number> = {
    don: 520 / 297,
    gogo: 520 / 288,
    kachi: 520 / 295,
    pon: 520 / 297,
    shu: 520 / 266,
    zuza: 520 / 287,
  };
  const height = Math.round(width / aspectRatios[word]);

  return (
    <span
      aria-hidden="true"
      className={`ks-word-art is-${tone} ${className}`.trim()}
      style={{
        width,
        height,
        opacity,
        transform: `rotate(${rotate}deg)`,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        ...style,
      }}
    />
  );
}
