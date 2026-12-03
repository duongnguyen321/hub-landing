import type { Metadata } from 'next';
import reference from './reference.json';

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://hub.duonguyen.site').origin;
export const absoluteUrl = (path: string) => new URL(path, `${siteUrl}/`).toString();
export const faviconHref = `/favicon.ico?v=${reference.brandVersion}`;
export type PageName = keyof typeof reference.pages;
export const pageNames = Object.keys(reference.pages) as PageName[];

export function pageMetadata(name: PageName): Metadata {
  const page = reference.pages[name];
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical: absoluteUrl(page.canonicalPath) },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    openGraph: {
      type: 'website', siteName: 'Hub', locale: 'en_US',
      title: page.title, description: page.description,
      url: absoluteUrl(page.canonicalPath),
      images: [{ ...page.image, url: absoluteUrl(page.image.url) }],
    },
    twitter: {
      card: 'summary_large_image', title: page.title, description: page.description,
      images: [{ ...page.image, url: absoluteUrl(page.image.url) }],
    },
  };
}

export const missingPageMetadata: Metadata = {
  title: { absolute: 'Hub · Page not found' },
  description: 'This Hub page could not be found. Explore the product, try the demo, or join the waitlist.',
  alternates: { canonical: null },
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  openGraph: { title: 'Hub · Page not found', url: null },
  twitter: { title: 'Hub · Page not found' },
};

const demoDescriptions: Record<string, string> = {
  s01: 'Preview the Hub welcome screen and onboarding flow in an interactive browser demo.',
  s02: 'Preview how Hub guides Android phone control setup in an interactive screen demo.',
  s03: 'Explore the Hub home screen with task suggestions, devices, and a command bar in this interactive demo.',
  s04: 'Preview Hub task progress, planned steps, and the stop control in an interactive screen demo.',
  s05: 'See how Hub presents sensitive actions for approval, with clear details and a visible cancel option.',
  s06: 'Preview the Hub background-task experience, including progress updates and a stop control.',
  s07: 'Explore running, completed, and scheduled tasks in the Hub task-management screen demo.',
  s08: 'Explore paired devices and their connection states in the interactive Hub devices demo.',
  s09: 'Preview the Hub device-pairing flow with a QR code, a short code, and confirmation on both devices.',
  s10: 'Explore the Hub remote-control screen with a trackpad, keyboard, clipboard, and session controls.',
  s11: 'Preview Hub AI model settings, model roles, provider options, and credit usage in this screen demo.',
  s12: 'Preview the Hub flow for connecting your own AI provider in an interactive browser demo.',
  s13: 'Explore saved routines and task triggers in the Hub routine-management screen demo.',
  s14: 'Preview the Hub activity log and task history in an interactive browser demo.',
  s15: 'Explore Hub appearance options, glass materials, and safety settings in this interactive screen demo.',
  s16: 'Preview Hub plan details, AI credit usage, and account limits in an interactive screen demo.',
  s17: 'See how Hub presents plan limits and options for continuing a task in this interactive demo.',
  d01: 'Explore the Hub desktop workspace with connected devices, agent steps, and task controls.',
};
export function screenMetadata(id: string): Metadata {
  const screen = reference.screens.find((item) => item.id === id);
  if (!screen) return missingPageMetadata;
  const title = `Hub · ${screen.title.replace(/^[SD]\d+\s*·\s*/, '').replace(' (upsell)', '')}`;
  const description = demoDescriptions[id];
  const base = pageMetadata('prototype');
  return {
    ...base, title: { absolute: title }, description,
    alternates: { canonical: absoluteUrl(`/prototype/${id}`) },
    robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
    openGraph: { ...base.openGraph, title, description, url: absoluteUrl(`/prototype/${id}`) },
    twitter: { ...base.twitter, title, description },
  };
}

export const siteStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization', '@id': absoluteUrl('/#organization'), name: 'Hub', url: absoluteUrl('/'),
      logo: { '@type': 'ImageObject', url: absoluteUrl('/icons/icon-512.png'), width: 512, height: 512 },
      slogan: 'Your AI, on every device.',
    },
    {
      '@type': 'WebSite', '@id': absoluteUrl('/#website'), name: 'Hub', alternateName: 'Hub AI',
      url: absoluteUrl('/'), description: reference.pages.landing.description, inLanguage: 'en',
      publisher: { '@id': absoluteUrl('/#organization') },
    },
  ],
};
export function pageStructuredData(name: PageName) {
  const page = reference.pages[name];
  const url = absoluteUrl(page.canonicalPath);
  const items = [{ name: 'Hub', item: absoluteUrl('/') }];
  if (name !== 'landing') {
    if (['components', 'screens', 'tokens', 'rules', 'prototype'].includes(name))
      items.push({ name: 'Design overview', item: absoluteUrl('/index') });
    items.push({ name: page.title.replace(/^Hub · /, ''), item: url });
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': `${url}#webpage`, url, name: page.title,
        description: page.description, inLanguage: 'en',
        isPartOf: { '@id': absoluteUrl('/#website') },
        about: { '@id': absoluteUrl('/#organization') },
        primaryImageOfPage: { '@type': 'ImageObject', url: absoluteUrl(page.image.url), width: page.image.width, height: page.image.height },
        ...(items.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
      },
      ...(items.length > 1 ? [{
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, ...item })),
      }] : []),
    ],
  };
}
