'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAppearance } from './appearance';
import { Icon } from './icons';

const designPages = [
  ['/index', 'Design overview', 'Principles and reference pages'],
  ['/prototype', 'Prototype', 'Explore all 18 screen states'],
  ['/screens', 'Screens', 'All phone and desktop layouts'],
  ['/components', 'Components', 'Shared controls and states'],
  ['/tokens', 'Tokens', 'Colors, sizes and materials'],
  ['/rules', 'Design rules', 'Layout, accessibility and motion'],
];
export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const appearance = useAppearance();
  const design = designPages.some(([path]) =>
    pathname === path || pathname.startsWith(`${path}/`),
  );
  useEffect(() => {
    if (pathname) setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const dismiss = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    if (open) {
      document.addEventListener('pointerdown', dismiss);
      document.addEventListener('keydown', key);
    }
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  return (
    <div className="reference-navigation" ref={wrapper}>
      <nav className="glass float reference-nav" aria-label="Design system pages">
        {[
          ['/', 'Home'],
          ['/overview', 'Product tour'],
          ['/try', 'Try it'],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={
              pathname === href || (href === '/' && pathname === '/landing') ? 'page' : undefined
            }
            transitionTypes={['page-navigation']}
          >
            {label}
          </Link>
        ))}
        <button
          type="button"
          ref={trigger}
          className={design ? 'current' : ''}
          aria-expanded={open}
          aria-controls="design-submenu"
          onClick={() => setOpen((v) => !v)}
        >
          Design
          <Icon name="down" className="sm" />
        </button>
        <span className="nav-divider" />
        <button
          type="button"
          className="nav-theme"
          aria-label={appearance.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={() => appearance.setTheme(appearance.theme === 'dark' ? 'light' : 'dark')}
        >
          <Icon key={appearance.theme} name={appearance.theme === 'dark' ? 'sun' : 'moon'} className="sm" />
        </button>
      </nav>
      {open && (
        <nav
          className="design-submenu glass thick"
          id="design-submenu"
          aria-label="Design references"
        >
          {designPages.map(([href, label, description]) => (
            <Link
              key={href}
              href={href}
              aria-current={
                pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined
              }
              onClick={() => setOpen(false)}
            >
              <span>
                {label}
                <small>{description}</small>
              </span>
              <Icon name="right" className="sm" />
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
