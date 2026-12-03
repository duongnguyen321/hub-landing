import { adaptSettings } from './adapt-settings';
import { db } from './db';
import { EMPTY_SITE, type SiteData } from './public-site';

// Public donation destinations supplied for the landing page. Database values take priority.
const DONATION_DEFAULTS = {
  'donation.kofiUrl': 'https://ko-fi.com/donkeij',
  'donation.buyMeACoffeeUrl': 'https://www.buymeacoffee.com/donkeij',
  'donation.tonAddress': 'UQCfJNMAmxrnp90uRIGO4XC4TvkSIXOffvvnhj7wTFo8Xt1Z',
  'donation.usdtBnbAddress': '0xf7aE4F70e3bfbbF8DA75B22F93c13Fb2BE2aA89A',
};

function settingsFor(source: Record<string, unknown>) {
  const effective = { ...DONATION_DEFAULTS, ...source };
  const settingsData = adaptSettings(effective);
  const defaults = adaptSettings(DONATION_DEFAULTS);
  const usdtBnbAddress = effective['donation.usdtBnbAddress'];
  return {
    ...settingsData,
    donate: {
      ...settingsData.donate,
      kofiUrl: settingsData.donate.kofiUrl ?? defaults.donate.kofiUrl,
      bmcUrl: settingsData.donate.bmcUrl ?? defaults.donate.bmcUrl,
      tonAddress: settingsData.donate.tonAddress ?? defaults.donate.tonAddress,
      usdtBnbAddress:
        typeof usdtBnbAddress === 'string' && /^0x[0-9a-fA-F]{40}$/.test(usdtBnbAddress)
          ? usdtBnbAddress
          : DONATION_DEFAULTS['donation.usdtBnbAddress'],
    },
  };
}

export async function getSiteData(): Promise<SiteData> {
  try {
    const [settings, confirmed] = await Promise.all([
      db().siteSetting.findMany(),
      db().waitlistEntry.count({ where: { confirmedAt: { not: null } } }),
    ]);
    const source = Object.fromEntries(settings.map((s) => [s.key, s.value]));
    return {
      settings: settingsFor(source),
      stats: { waitlist: { open: source['waitlist.open'] !== false, confirmed }, lifetime: null },
    };
  } catch {
    return { ...EMPTY_SITE, settings: settingsFor({}) };
  }
}
