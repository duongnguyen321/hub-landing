import Script from 'next/script';
import type { Metadata, Viewport } from 'next';
import { faviconHref, pageMetadata, siteStructuredData, siteUrl } from '../lib/seo';
import { StructuredData } from '../components/structured-data';
import { AppearanceProvider } from '../components/appearance';
import { GlassDefs } from '../components/icons';
import { SiteNav } from '../components/navigation';
import { MotionRuntime } from '../components/motion';
import './glass.css';
import './site.css';
import './globals.css';
import './motion.css';
export const metadata: Metadata = {
  ...pageMetadata('landing'),
  metadataBase: new URL(siteUrl),
  title: { default: 'Hub · Your AI, on every device', template: 'Hub · %s' },
  applicationName: 'Hub',
  category: 'technology',
  icons: {
    icon: [
      { url: faviconHref, type: 'image/x-icon', sizes: '16x16 32x32 48x48' },
      { url: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { url: '/favicon-48.png', type: 'image/png', sizes: '48x48' },
    ],
    shortcut: faviconHref,
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/manifest.webmanifest',
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
};
export const viewport: Viewport = {
  width: 'device-width', initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f6fb' },
    { media: '(prefers-color-scheme: dark)', color: '#10131c' },
  ],
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-tier="full" suppressHydrationWarning>
      <body>
        <StructuredData data={siteStructuredData} />
        <a className="skip-link" href="#reference-content">
          Skip to content
        </a>
        <GlassDefs />
        <AppearanceProvider>
          <div id="reference-content">{children}</div>
          <SiteNav />
          <MotionRuntime />
        </AppearanceProvider>
        <Script id="microsoft-clarity" src="/clarity.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
