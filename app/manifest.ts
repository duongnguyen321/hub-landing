import type { MetadataRoute } from 'next';
import reference from '../lib/reference.json';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/', name: 'Hub · Your AI, on every device', short_name: 'Hub',
    description: reference.pages.landing.description,
    lang: 'en', start_url: '/', scope: '/', display: 'browser',
    background_color: '#f4f6fb', theme_color: '#3d7bff',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
