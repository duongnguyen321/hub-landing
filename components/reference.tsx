'use client';
import Link from 'next/link';
import { type CSSProperties, createElement, type ReactNode, useState, ViewTransition } from 'react';
import { referenceHref } from '../lib/navigation';
import reference from '../lib/reference.json';
import { useAppearance } from './appearance';
import {
  DemoChat,
  DemoGreeting,
  DemoLog,
  DemoOverlay,
  ScenarioList,
  Tee,
  TypedPrompt,
  useDemo,
} from './demo';
import { type DesignNode, Icon, reactStyle, svgNodes } from './icons';
import {
  LiveStats,
  PublicSiteProvider,
  SupportSection,
  WaitlistBadge,
  WaitlistForm,
} from './public-site';

export const screenList = reference.screens;
export const pageData = reference.pages;
const labelForIcon: Record<string, string> = {
  left: 'Back',
  plus: 'Add',
  stop: 'Stop task',
  eye: 'View device',
  more: 'More options',
  mic: 'Microphone',
  up: 'Send command',
  keyboard: 'Keyboard',
  clipboard: 'Clipboard',
  download: 'Download',
  hd: 'Stream quality',
  sparkles: 'Ask agent',
  power: 'End session',
  maximize: 'Fullscreen',
  refresh: 'Refresh',
};
function textOf(nodes: DesignNode[]): string {
  return nodes.map((n) => (typeof n === 'string' ? n : textOf(n.children))).join('');
}
function findIcon(n: DesignNode): string | undefined {
  if (typeof n === 'string') return;
  if (n.attrs['data-i']) return n.attrs['data-i'] || undefined;
  for (const c of n.children) {
    const r = findIcon(c);
    if (r) return r;
  }
}
function Qr() {
  let seed = 7;
  const cells = [];
  for (let r = 0; r < 21; r++)
    for (let c = 0; c < 21; c++) {
      let f = -1;
      for (const [fr, fc] of [
        [0, 0],
        [0, 14],
        [14, 0],
      ]) {
        const y = r - fr,
          x = c - fc;
        if (y >= 0 && y < 7 && x >= 0 && x < 7) {
          f =
            y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4)
              ? 1
              : 0;
          break;
        }
      }
      if (f === -1) seed = (seed * 16807) % 2147483647;
      const on = f === -1 ? seed / 2147483647 > 0.52 : f === 1;
      cells.push(<i key={`${r}-${c}`} className={on ? '' : 'o'} />);
    }
  return <>{cells}</>;
}
export function ReferenceNodes({
  nodes,
  page = '',
  onNavigate,
}: {
  nodes: DesignNode[];
  page?: string;
  onNavigate?: (id: string) => void;
}) {
  const appearance = useAppearance();
  const demo = useDemo(page === 'landing');
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [notice, setNotice] = useState('');
  function render(n: DesignNode, key: string): ReactNode {
    if (typeof n === 'string') return n;
    const a = n.attrs,
      cls = a.class || '',
      id = a.id;
    let tag = n.tag;
    const p: Record<string, unknown> = { key };
    if (tag === 'script') return null;
    if (page === 'landing') {
      if (id === 'support') return <SupportSection key={key} />;
      if (id === 'wl') return <WaitlistForm key={key} />;
      if (cls.split(' ').includes('stat-row')) return <LiveStats key={key} />;
      if (tag === 'section' && 'data-lifetime-offer' in a) return null;
      if (cls.includes('pill agent') && textOf(n.children).includes('Waitlist open'))
        return <WaitlistBadge key={key} />;
    }

    if (tag === 'i' && a['data-i'])
      return (
        <Icon
          key={key}
          name={a['data-i']}
          className={cls}
          style={a.style ? reactStyle(a.style) : undefined}
        />
      );
    if (tag === 'svg')
      return createElement(
        'svg',
        { key, ...a, className: cls, 'aria-hidden': true },
        svgNodes(n.children),
      );
    for (const [k, v] of Object.entries(a)) {
      if (k.startsWith('on')) continue;
      const mapped =
        (
          {
            class: 'className',
            for: 'htmlFor',
            tabindex: 'tabIndex',
            readonly: 'readOnly',
            autocomplete: 'autoComplete',
            maxlength: 'maxLength',
            colspan: 'colSpan',
            rowspan: 'rowSpan',
          } as Record<string, string>
        )[k] || k;
      if (k === 'style') p.style = reactStyle(v || '');
      else if (k === 'value') p.defaultValue = v;
      else if (k === 'checked') p.defaultChecked = true;
      else if (k === 'href') p.href = referenceHref(v || '#');
      else if (v === null) p[mapped] = k.startsWith('data-') ? '' : true;
      else p[mapped] = v;
    }
    let children: ReactNode = n.children.map((c, i) =>
      render(
        typeof c !== 'string' && (c.attrs.class || '').split(' ').includes('toggle')
          ? {
              ...c,
              attrs: {
                ...c.attrs,
                'aria-label': textOf(n.children).trim() || 'Toggle example setting',
              },
            }
          : c,
        `${key}.${i}`,
      ),
    );
    if (cls.split(' ').includes('slider')) {
      const initial = Number((a.style || '').match(/--v:\s*(\d+)/)?.[1] || 35);
      const value = Number(values[key] ?? initial);
      p.style = { ...(p.style as CSSProperties), '--v': `${value}%` };
      children = (
        <>
          {children}
          <input
            className="reference-slider-input"
            aria-label="Glass translucency"
            type="range"
            min="0"
            max="100"
            value={value}
            onChange={(e) => {
              setValues((v) => ({ ...v, [key]: e.target.value }));
              appearance.setTint(Number(e.target.value));
            }}
          />
        </>
      );
    }
    if (cls.split(' ').includes('field')) {
      const original = textOf(n.children).trim();
      const label = original.startsWith('https:')
        ? 'Base URL'
        : original.includes('••')
          ? 'API key'
          : 'Name';
      children = (
        <>
          {n.children
            .filter(
              (c) =>
                typeof c !== 'string' &&
                (c.tag === 'i' || (c.attrs.style || '').includes('margin-left')),
            )
            .map((c, i) => render(c, `${key}.icon${i}`))}
          <input
            aria-label={label}
            type={label === 'API key' ? 'password' : label === 'Base URL' ? 'url' : 'text'}
            defaultValue={label === 'API key' ? '' : original}
            placeholder={label === 'API key' ? original : undefined}
          />
        </>
      );
    }

    const theme = a['data-set-theme'],
      tier = a['data-set-tier'];
    if (theme || tier) {
      tag = 'button';
      p.type = 'button';
      const active = theme ? appearance.theme === theme : appearance.tier === tier;
      p.className = cls.replace(/\bon\b/g, '') + (active ? ' on' : '');
      p['aria-pressed'] = active;
      p.onClick = () => (theme ? appearance.setTheme(theme) : appearance.setTier(tier || 'full'));
    }
    if (a['data-set-accent']) {
      tag = 'button';
      p.type = 'button';
      p['aria-label'] = `Use ${a['data-set-accent']} accent`;
      p.onClick = () =>
        document.documentElement.style.setProperty('--accent', a['data-set-accent'] || '');
    }
    if (tag === 'input' && 'data-translucency' in a) {
      delete p.defaultValue;
      p.value = appearance.tint;
      p['aria-label'] = 'Glass translucency';
      p.style = { ...(p.style as CSSProperties), '--p': `${appearance.tint}%` };
      p.onChange = (e: React.ChangeEvent<HTMLInputElement>) =>
        appearance.setTint(Number(e.target.value));
    }
    if (cls.split(' ').includes('toggle')) {
      tag = 'button';
      p.type = 'button';
      p.role = 'switch';
      const checked =
        typeof values[key] === 'boolean' ? values[key] : cls.split(' ').includes('on');
      p['aria-checked'] = checked;
      p['aria-label'] =
        a['aria-label'] || 'Toggle ' + (page === 'components' ? 'example setting' : key);
      p.className = cls.replace(/\bon\b/g, '') + (checked ? ' on' : '');
      p.onClick = () => setValues((v) => ({ ...v, [key]: !checked }));
    }
    if (tag === 'span' && cls.split(' ').includes('chip') && cls.includes('press')) {
      tag = 'button';
      p.type = 'button';
    }
    if (cls.split(' ').includes('tab')) {
      tag = 'button';
      p.type = 'button';
      const groupKey = key.slice(0, key.lastIndexOf('.'));
      const label = textOf(n.children).trim();
      const active = values[groupKey] ? values[groupKey] === label : cls.split(' ').includes('on');
      p.className = cls.replace(/\bon\b/g, '') + (active ? ' on' : '');
      p['aria-current'] = active ? 'page' : undefined;
      p.onClick = () => setValues((v) => ({ ...v, [groupKey]: label }));
    }
    if (cls.split(' ').includes('seg') && !theme && !tier) {
      children = n.children.map((c, i) => {
        if (
          typeof c === 'string' ||
          c.tag !== 'span' ||
          c.attrs['data-set-theme'] ||
          c.attrs['data-set-tier']
        )
          return render(c, `${key}.${i}`);
        const content = textOf(c.children),
          isTheme = ['Light', 'Dark', 'Auto'].includes(content);
        const current = values[key];
        const active = isTheme
          ? appearance.theme === content.toLowerCase()
          : current
            ? current === content
            : (c.attrs.class || '').includes('on');
        return (
          <button
            key={`${key}.${textOf(c.children)}`}
            type="button"
            className={`${c.attrs.class || ''}`.replace(/\bon\b/g, '') + (active ? ' on' : '')}
            aria-pressed={active}
            onClick={() => {
              setValues((v) => ({ ...v, [key]: content }));
              if (isTheme) appearance.setTheme(content.toLowerCase());
            }}
          >
            {c.children.map((x, j) => render(x, `${key}.${i}.${j}`))}
          </button>
        );
      });
    }
    if (id === 'qr') {
      p['aria-label'] = 'Pairing code reference';
      children = <Qr />;
    }
    if (page === 'try' || page === 'landing') {
      if (id === 'scns') children = <ScenarioList demo={demo} />;
      if (id === 'screen')
        children = (
          <>
            <DemoGreeting />
            <div className="mt4">
              <DemoChat demo={demo} />
            </div>
          </>
        );
      if (id === 'chat') children = <DemoChat demo={demo} />;
      if (id === 'overlay') children = <DemoOverlay demo={demo} />;
      if (id === 'typed') {
        children =
          demo.phase === 'typing' ? (
            <>
              <TypedPrompt
                text={demo.scenario.text}
                speed={page === 'landing' ? 36 : 24}
                revision={demo.revision}
              />
            </>
          ) : demo.phase === 'running' ? (
            `${demo.scenario.steps[demo.step][0]}…`
          ) : (
            'Ask Hub to do anything…'
          );
        p.className = `input ${demo.phase === 'typing' ? 'filled' : ''}`;
      }
      if (id === 'lead')
        children = demo.running ? (
          <span className="orb sm" />
        ) : demo.phase === 'typing' && 'photo' in demo.scenario ? (
          <span className="attach">
            <span className="th">
              <Tee size={18} />
            </span>
            photo.jpg
          </span>
        ) : (
          <Icon name="mic" />
        );
      if (id === 'bar') p.className = cls + (demo.running ? ' running' : '');
      if (id === 'send') {
        p.onClick = () => (demo.running ? demo.cancel() : demo.start());
        p['aria-label'] = demo.running ? 'Stop demo' : 'Run selected scenario';
        children = <Icon name={demo.running ? 'stop' : 'up'} className="sm" />;
      }
      if (id === 'cr') children = demo.credits;
      if (id === 'log') children = <DemoLog demo={demo} />;
    }
    if (tag === 'button' && !p['aria-label'] && !textOf(n.children).trim()) {
      const icon = findIcon(n);
      p['aria-label'] = icon ? labelForIcon[icon] || icon : 'Open control';
    }
    if (tag === 'button') p.type = p.type || 'button';
    if (tag === 'form')
      p.onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setNotice('Design reference: your form has been validated. No information was submitted.');
      };
    if (a['data-go'] && onNavigate) {
      p.onClick = () => onNavigate(a['data-go'] || 'back');
      if (tag === 'div') {
        p.role = 'button';
        p.tabIndex = 0;
        p.onKeyDown = (e: React.KeyboardEvent) => {
          if (e.key === 'Enter') onNavigate(a['data-go'] || 'back');
        };
      }
    }
    if (tag === 'a' && String(p.href).startsWith('/')) {
      delete p.key;
      return (
        <Link
          key={key}
          {...(p as Omit<React.ComponentProps<typeof Link>, 'href'>)}
          href={String(p.href)}
        >
          {children}
        </Link>
      );
    }
    const voidTags = [
      'input',
      'img',
      'br',
      'hr',
      'source',
      'wbr',
      'area',
      'embed',
      'col',
      'link',
      'meta',
      'param',
      'track',
    ];
    return createElement(tag, p, voidTags.includes(tag) ? undefined : children);
  }
  return (
    <>
      {nodes.map((n, i) => render(n, String(i)))}
      {notice && (
        <div className="reference-notice glass thick" role="status">
          {notice}
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss">
            <Icon name="x" />
          </button>
        </div>
      )}
    </>
  );
}
export function ReferencePage({ name }: { name: keyof typeof pageData }) {
  const data = pageData[name];
  return (
    <>
      <style>{data.css}</style>
      <ViewTransition
        key={name}
        name="reference-page"
        default="none"
        share="page-fade"
        enter="page-fade"
      >
        <main className={`reference-page reference-${name}`}>
          <PublicSiteProvider enabled={name === 'landing'}>
            <ReferenceNodes nodes={data.nodes as DesignNode[]} page={name} />
          </PublicSiteProvider>
        </main>
      </ViewTransition>
    </>
  );
}
