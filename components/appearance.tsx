'use client';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

type Appearance = {
  theme: string;
  tier: string;
  tint: number;
  setTheme: (v: string) => void;
  setTier: (v: string) => void;
  setTint: (v: number) => void;
};
const Context = createContext<Appearance | null>(null);
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState('light'),
    [tier, setTier] = useState('full'),
    [tint, setTint] = useState(35);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('hub-design-appearance') || 'null');
      if (saved) {
        if (['light', 'dark', 'auto'].includes(saved.theme)) setTheme(saved.theme);
        if (['full', 'lite', 'solid'].includes(saved.tier)) setTier(saved.tier);
        if (Number.isFinite(saved.tint)) setTint(Math.min(100, Math.max(0, saved.tint)));
      }
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('can-refract', /Chrome\//.test(navigator.userAgent));
    const media = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      document.documentElement.dataset.theme =
        theme === 'auto' ? (media.matches ? 'dark' : 'light') : theme;
      document.documentElement.dataset.tier = tier;
      document.documentElement.style.setProperty('--t', String(tint / 100));
    };
    apply();
    media.addEventListener('change', apply);
    try {
      localStorage.setItem('hub-design-appearance', JSON.stringify({ theme, tier, tint }));
    } catch {}
    return () => media.removeEventListener('change', apply);
  }, [theme, tier, tint]);
  return (
    <Context.Provider value={{ theme, tier, tint, setTheme, setTier, setTint }}>
      {children}
    </Context.Provider>
  );
}
export function useAppearance() {
  const v = useContext(Context);
  if (!v) throw Error('AppearanceProvider missing');
  return v;
}
export function AppearanceControls() {
  const a = useAppearance();
  return (
    <div className="reference-appearance">
      <div className="seg glass">
        {['light', 'dark'].map((v) => (
          <button
            type="button"
            key={v}
            className={a.theme === v ? 'on' : ''}
            onClick={() => a.setTheme(v)}
            aria-pressed={a.theme === v}
          >
            {v === 'light' ? 'Light' : 'Dark'}
          </button>
        ))}
      </div>
      <div className="seg glass">
        {['full', 'lite', 'solid'].map((v) => (
          <button
            type="button"
            key={v}
            className={a.tier === v ? 'on' : ''}
            onClick={() => a.setTier(v)}
            aria-pressed={a.tier === v}
          >
            {v[0].toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>
      <label className="t-foot fg2">
        Clear ↔ Tinted
        <input
          aria-label="Glass translucency"
          className="glass-range"
          type="range"
          min="0"
          max="100"
          value={a.tint}
          onChange={(e) => a.setTint(Number(e.target.value))}
        />
      </label>
    </div>
  );
}
