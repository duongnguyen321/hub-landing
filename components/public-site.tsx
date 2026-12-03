'use client';
import {
  createContext,
  type ReactNode,
  useActionState,
  useContext,
  useEffect,
  useId,
  useState,
} from 'react';
import { type JoinState, joinWaitlist, loadSite } from '../app/actions';
import { EMPTY_SITE, type SiteData } from '../lib/public-site';
import { Icon } from './icons';
import { formatWaitlistCount } from '../lib/format';

const SiteContext = createContext({ data: EMPTY_SITE, loading: true, retry: () => {} });
export function PublicSiteProvider({
  children,
  enabled = true,
}: {
  children: ReactNode;
  enabled?: boolean;
}) {
  const [data, setData] = useState<SiteData>(EMPTY_SITE),
    [loading, setLoading] = useState(true),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled || attempt < 0) return;
    let active = true;
    setLoading(true);
    loadSite()
      .then((body) => {
        if (active) setData(body);
      })
      .catch(() => {
        if (active) setData(EMPTY_SITE);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt, enabled]);
  return (
    <SiteContext.Provider value={{ data, loading, retry: () => setAttempt((v) => v + 1) }}>
      {children}
    </SiteContext.Provider>
  );
}
export function LiveStats() {
  const { data } = useContext(SiteContext);
  return (
    <div className="stat-row">
      {data.stats && (
        <>
          <div className="stat">
            <b
              className="tnum"
              title={data.stats.waitlist.confirmed.toLocaleString('en-US')}
              aria-label={data.stats.waitlist.confirmed.toLocaleString('en-US')}
            >
              {formatWaitlistCount(data.stats.waitlist.confirmed)}
            </b>
            <span>on the waitlist</span>
          </div>
          {data.stats.lifetime && (
            <div className="stat">
              <b className="tnum">{data.stats.lifetime.left.toLocaleString('en-US')}</b>
              <span>Lifetime seats left</span>
            </div>
          )}
        </>
      )}
      <div className="stat">
        <b>5</b>
        <span>platforms</span>
      </div>
    </div>
  );
}
export function WaitlistBadge() {
  const { data } = useContext(SiteContext);
  return (
    <span className="pill agent">
      <span className="dot busy" />
      {data.stats?.waitlist.open ? 'Waitlist open' : 'Hub · in development'}
    </span>
  );
}
export function WaitlistForm() {
  const { data, loading, retry } = useContext(SiteContext);
  const id = useId();
  const [result, formAction, pending] = useActionState(joinWaitlist, {
    status: 'idle',
  } as JoinState);
  const state = result.status;
  const error: Record<string, string> = {
    invalid: 'Enter a valid email address.',
    closed: 'The waitlist is closed for now. Please check back later.',
    rate_limited: 'Too many requests. Please try again in a few minutes.',
    email_failed: 'Your email was saved, but we could not send the thank-you email yet.',
    unavailable: 'We could not submit your email. Please try again.',
  };
  if (state === 'sent')
    return (
      <div className="form-msg mt4" role="status">
        <b>Thanks for joining Hub.</b> We saved your email and sent a thank-you message.
      </div>
    );
  if (loading)
    return (
      <p className="t-sub fg2" role="status">
        Checking waitlist availability…
      </p>
    );
  if (!data.stats)
    return (
      <div className="form-msg">
        <p>Signups are unavailable right now. Please check back shortly.</p>
        <button type="button" className="btn glass press" onClick={retry}>
          Try again
        </button>
      </div>
    );
  if (!data.stats.waitlist.open || state === 'closed')
    return (
      <p className="form-msg" role="status">
        The waitlist is closed for now. Please check back later.
      </p>
    );
  return (
    <>
      <form id="wl" action={formAction} aria-busy={pending}>
        <label className="field-label" htmlFor={`${id}-email`}>Email</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          maxLength={254}
          placeholder="you@email.com"
          autoComplete="email"
        />
        <div hidden aria-hidden="true">
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>
        {error[state] && (
          <p role="alert" className="form-msg">
            {error[state]}
          </p>
        )}
        <button type="submit" className="btn lg glass tint press" disabled={pending}>
          {pending ? 'Submitting…' : 'Submit email'}
        </button>
        <div className="t-foot fg2">
          We’ll save your email and send a thank-you message.
        </div>
      </form>
    </>
  );
}
export function SupportSection() {
  const { data, loading, retry } = useContext(SiteContext);
  const [message, setMessage] = useState('');
  const donation = data.settings?.donate;
  const links = [
    { label: 'Ko-fi', href: donation?.kofiUrl },
    { label: 'Buy me a coffee', href: donation?.bmcUrl },
  ].filter((x) => x.href);
  const addresses = [
    { label: 'TON', network: 'TON', address: donation?.tonAddress },
    {
      label: 'USDT on BNB',
      network: 'BNB Smart Chain (BEP-20)',
      address: donation?.usdtBnbAddress,
    },
    { label: 'USDT on TON', network: 'TON', address: donation?.usdtTonAddress },
    { label: 'USDT on TRON', network: 'TRON (TRC-20)', address: donation?.usdtTronAddress },
  ].filter((x) => x.address);
  return (
    <section id="support" className="section tight">
      <div className="container" style={{ maxWidth: 820 }}>
        <div className="glass thick" style={{ borderRadius: 34, padding: 28 }}>
          <div className="row-flex" style={{ gap: 14 }}>
            <div className="orb" />
            <div>
              <div className="eyebrow">Support</div>
              <h2 className="t-title2">Help build Hub faster.</h2>
            </div>
          </div>
          <p className="t-sub fg2 mt3">Donations pay for test devices, servers and GPU time.</p>
          {loading ? (
            <p role="status">Loading support options…</p>
          ) : links.length + addresses.length === 0 ? (
            <div>
              <p className="t-sub fg2">
                Support options are unavailable right now. Please check back later.
              </p>
              <button type="button" className="btn glass press" onClick={retry}>
                Refresh options
              </button>
            </div>
          ) : (
            <>
              <div className="row-flex wrap mt3" style={{ gap: 10 }}>
                {links.map((l) => (
                  <a
                    className="btn glass tint press"
                    key={l.label}
                    href={l.href || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {l.label}
                    <Icon name="right" className="sm" />
                  </a>
                ))}
              </div>
              <div className="support-addresses">
                {addresses.map((a) => (
                  <div className="card" key={a.label}>
                    <strong>{a.label}</strong>
                    <p className="t-foot fg2">Network: {a.network}</p>
                    <code>{a.address}</code>
                    <button
                      className="btn glass press"
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(a.address || '');
                          setMessage(`${a.label} address copied.`);
                        } catch {
                          setMessage('Select the address to copy it.');
                        }
                      }}
                    >
                      <Icon name="copy" className="sm" />
                      Copy address
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          <p role="status" className="t-foot fg2">
            {message}
          </p>
        </div>
      </div>
    </section>
  );
}
