/**
 * The only file that knows the route and the shape of the public settings: a flat map of the
 * registry keys marked public (PLAN-1 R3 and table 2.1, which replace the PLAN-2 4.5 spellings).
 * The settings registry of the API is the authority for that contract: when it differs, change
 * this file and `e2e/fixtures.ts`, nothing else.
 */

/** Where the API serves the public settings. */
export const PUBLIC_SETTINGS_PATH = '/v1/public/settings';

/** What the site needs from the public settings. Every value that is absent or malformed is null. */
export interface PublicSettings {
  /** `site.heroBadge`: short text above the hero headline. */
  heroBadge: string | null;
  /** `waitlist.requireClickToConfirm`: false unless the API says true. */
  requireClickToConfirm: boolean;
  donate: {
    /** `donation.kofiUrl` */
    kofiUrl: string | null;
    /** `donation.buyMeACoffeeUrl` */
    bmcUrl: string | null;
    /** `donation.tonAddress` */
    tonAddress: string | null;
    /** `donation.usdtTonAddress` */
    usdtTonAddress: string | null;
    /** `donation.usdtTronAddress` */
    usdtTronAddress: string | null;
  };
  /**
   * `analytics.*`: null unless `analytics.provider` is `umami`, `analytics.siteId` is a UUID and
   * `analytics.scriptUrl` is usable.
   */
  analytics: { websiteId: string; scriptUrl: string } | null;
  /** `social.x` */
  socialX: string | null;
}

/**
 * TON user-friendly address: 36 bytes as 48 characters of base64url, the spelling wallets show,
 * or of standard base64. One alphabet per address; the address is kept as written.
 */
const TON_ADDRESS = /^(?:[A-Za-z0-9_-]{48}|[A-Za-z0-9+/]{48})$/;
/** TRON address: base58check, 34 characters, always starting with T. */
const TRON_ADDRESS = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;
/** Umami website ids are UUIDs. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Turns the API payload into `PublicSettings`. Accepts a flat map (`"donation.kofiUrl": "..."`) and
 * the same keys as nested objects. Never throws: unknown keys are ignored, a value that fails its
 * format is dropped, and a payload that is no object gives the empty settings.
 */
export function adaptSettings(raw: unknown): PublicSettings {
  const source = isRecord(raw) ? raw : {};
  const umami = read(source, 'analytics.provider') === 'umami';
  const websiteId = match(read(source, 'analytics.siteId'), UUID);
  const scriptUrl = webUrl(read(source, 'analytics.scriptUrl'));

  return {
    heroBadge: text(read(source, 'site.heroBadge')),
    requireClickToConfirm: read(source, 'waitlist.requireClickToConfirm') === true,
    donate: {
      kofiUrl: webUrl(read(source, 'donation.kofiUrl')),
      bmcUrl: webUrl(read(source, 'donation.buyMeACoffeeUrl')),
      tonAddress: match(read(source, 'donation.tonAddress'), TON_ADDRESS),
      usdtTonAddress: match(read(source, 'donation.usdtTonAddress'), TON_ADDRESS),
      usdtTronAddress: match(read(source, 'donation.usdtTronAddress'), TRON_ADDRESS),
    },
    analytics: umami && websiteId !== null && scriptUrl !== null ? { websiteId, scriptUrl } : null,
    socialX: webUrl(read(source, 'social.x')),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The value of a dotted key: the flat spelling first, then the path through nested objects. */
function read(source: Record<string, unknown>, key: string): unknown {
  if (Object.hasOwn(source, key)) return source[key];
  let node: unknown = source;
  for (const part of key.split('.')) {
    if (!isRecord(node) || !Object.hasOwn(node, part)) return undefined;
    node = node[part];
  }
  return node;
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

function match(value: unknown, format: RegExp): string | null {
  return typeof value === 'string' && format.test(value) ? value : null;
}

/** An absolute http or https URL in its normalised spelling; any other scheme is dropped. */
function webUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
}
