'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  type KeyboardEvent,
  type MouseEvent,
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from 'react';
import { tabs, transitions } from '../lib/navigation';
import reference from '../lib/reference.json';
import { AppearanceControls } from './appearance';
import { type DesignNode, Icon } from './icons';
import { ReferenceNodes } from './reference';
export function Prototype({ initial = 's01' }: { initial?: string }) {
  const router = useRouter();
  const [screen, setScreen] = useState(initial),
    [hot, setHot] = useState(false),
    [scale, setScale] = useState(1),
    [notice, setNotice] = useState('');
  const history = useRef<string[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const active = reference.screens.find((s) => s.id === screen) || reference.screens[0];
  useEffect(() => {
    const read = () => {
      const value = location.hash.slice(1);
      if (reference.screens.some((s) => s.id === value)) setScreen(value);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const resize = () =>
      setScale(
        Math.max(
          0.1,
          Math.min(
            (el.clientWidth - 32) / (screen === 'd01' ? 1280 : 390),
            (el.clientHeight - 40) / (screen === 'd01' ? 800 : 844),
            1,
          ),
        ),
      );
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    return () => ro.disconnect();
  }, [screen]);
  const go = useCallback(
    (id: string) => {
      if (id === 'back') id = history.current.pop() || 's03';
      else if (id !== screen) history.current.push(screen);
      if (!reference.screens.some((s) => s.id === id)) return;
      startTransition(() => {
        setScreen(id);
        router.push(`/prototype/${id}`, { scroll: false });
      });
    },
    [screen, router],
  );
  useEffect(() => {
    setScreen(initial);
  }, [initial]);
  useEffect(() => {
    const keyboard = (e: globalThis.KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')) return;
      const i = reference.screens.findIndex((s) => s.id === screen);
      if (e.key === 'ArrowRight' && i < 17) {
        e.preventDefault();
        go(reference.screens[i + 1].id);
      }
      if (e.key === 'ArrowLeft' && i > 0) {
        e.preventDefault();
        go(reference.screens[i - 1].id);
      }
      if (e.key.toLowerCase() === 'h') setHot((v) => !v);
      if (e.key === 'Escape') setNotice('');
    };
    window.addEventListener('keydown', keyboard);
    return () => window.removeEventListener('keydown', keyboard);
  }, [screen, go]);
  function activate(target: HTMLElement) {
    if (target.closest('[data-go]')) return;
    const tab = target.closest('.tab,.side-i');
    if (tab) {
      const value = tabs[tab.textContent?.trim() || ''];
      if (value) {
        go(value);
        return;
      }
    }
    for (const [selector, to] of transitions[screen] || []) {
      if (target.closest(selector)) {
        go(to);
        return;
      }
    }
    if (target.closest('.toolbar .icon-btn:first-child')) {
      go('back');
      return;
    }
    if (target.closest('.toggle,.seg,input,textarea,select')) return;
    if (target.closest('.cmdbar .mic,.cmdbar .icon-btn')) {
      setNotice(
        'Voice input is shown in this design reference. Type a command or select a suggestion to explore the agent flow.',
      );
      return;
    }
    if (target.closest('.dock .icon-btn')) {
      const btn = target.closest('.icon-btn');
      const icon = btn?.getAttribute('aria-label');
      setNotice(`${icon || 'Remote control'} panel · design reference`);
      return;
    }
    if (target.closest('#qr,.code')) {
      setNotice('Pairing code: 730528. This is the reference pairing screen.');
      return;
    }
    if (screen === 's14' && target.closest('.toolbar .icon-btn:last-child')) {
      const blob = new Blob(
        [
          JSON.stringify(
            {
              source: 'Hub design reference',
              events: [
                'Sent photo to Lan on Zalo',
                'MacBook viewed this phone',
                'Bank app blocked',
                'Called Minh Anh on Telegram',
                'Paired Office PC',
              ],
            },
            null,
            2,
          ),
        ],
        { type: 'application/json' },
      );
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = 'hub-reference-activity.json';
      a.click();
      URL.revokeObjectURL(href);
      return;
    }
    if (screen === 's12' && target.closest('.btn')) {
      setNotice(
        'Provider settings are represented locally in this design reference. No API key was sent.',
      );
      return;
    }
    if (target.closest('button,.press,.chip,.row'))
      setNotice('Design reference control selected. Use the screen list to explore every state.');
  }
  return (
    <div className="prototype-shell">
      <style>{reference.pages.screens.css}</style>
      <aside className="prototype-routes glass thick">
        <h1>
          <span className="orb sm" />
          Prototype
        </h1>
        <nav aria-label="Screens">
          {reference.screens.map((s) => (
            <Link
              key={s.id}
              href={`/prototype/${s.id}`}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  go(s.id);
                }
              }}
              aria-current={s.id === active.id ? 'page' : undefined}
              className={`prototype-route ${s.id === active.id ? 'on' : ''}`}
            >
              <span>{s.id.toUpperCase()}</span>
              {s.title.replace(/^[SD]\d+ · /, '')}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="prototype-center">
        <label className="prototype-select">
          Screen
          <select aria-label="Choose screen" value={screen} onChange={(e) => go(e.target.value)}>
            {reference.screens.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <div className="prototype-stage aurora soft" ref={stage}>
          <div
            className={`prototype-scaled ${hot ? 'hot' : ''}`}
            style={{
              width: screen === 'd01' ? 1280 : 390,
              height: screen === 'd01' ? 800 : 844,
              transform: `translate(-50%, -50%) scale(${scale})`,
            }}
          >
            <ViewTransition
              key={screen}
              name="prototype-content"
              default="none"
              share="screen-swap"
              enter="screen-swap"
            >
              <section
                aria-label={active.title}
                className="prototype-screen"
                onClick={(e: MouseEvent<HTMLElement>) => activate(e.target as HTMLElement)}
                onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
                  if (
                    e.key === 'Enter' &&
                    !(e.target as HTMLElement).closest('button,a,input,select,textarea')
                  )
                    activate(e.target as HTMLElement);
                }}
              >
                <ReferenceNodes nodes={active.nodes as DesignNode[]} onNavigate={go} />
              </section>
            </ViewTransition>
          </div>
        </div>
        <div className="prototype-caption">
          <button
            type="button"
            className="icon-btn glass"
            aria-label="Previous screen"
            disabled={active.id === 's01'}
            onClick={() =>
              go(reference.screens[Math.max(0, reference.screens.indexOf(active) - 1)].id)
            }
          >
            <Icon name="left" />
          </button>
          <span>{active.title}</span>
          <button
            type="button"
            className="icon-btn glass"
            aria-label="Next screen"
            disabled={active.id === 'd01'}
            onClick={() =>
              go(reference.screens[Math.min(17, reference.screens.indexOf(active) + 1)].id)
            }
          >
            <Icon name="right" />
          </button>
        </div>
      </div>
      <aside className="prototype-info glass thick">
        <div className="t-cap fg3">CURRENT SCREEN</div>
        <h2>{active.title}</h2>
        <p className="t-sub fg2">{active.description}</p>
        <div className="card t-foot fg2">
          Tap buttons, tabs, chips and cards inside the phone to navigate.
          <br />
          <br />
          <kbd>←</kbd> <kbd>→</kbd> previous / next screen · <kbd>H</kbd> toggle hotspots
        </div>
        <button
          type="button"
          className="btn glass press"
          aria-pressed={hot}
          onClick={() => setHot((v) => !v)}
        >
          {hot ? 'Hide' : 'Show'} hotspots
        </button>
        <AppearanceControls />
        <Link className="btn glass" href="/screens">
          All screens
        </Link>
        <p className="t-cap fg2">
          Interactive design reference. Device actions, messages and payments are illustrative.
        </p>
      </aside>
      {notice && (
        <div className="reference-notice glass thick" role="status">
          {notice}
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss">
            <Icon name="x" />
          </button>
        </div>
      )}
    </div>
  );
}
