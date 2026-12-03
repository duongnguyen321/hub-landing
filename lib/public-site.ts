import type { PublicSettings } from './adapt-settings';

export type ReferenceSettings = Omit<PublicSettings, 'donate'> & {
  donate: PublicSettings['donate'] & { usdtBnbAddress: string | null };
};

export interface SiteData {
  settings: ReferenceSettings | null;
  stats: {
    waitlist: { open: boolean; confirmed: number };
    lifetime: { total: number; left: number } | null;
  } | null;
}
export const EMPTY_SITE: SiteData = { settings: null, stats: null };
