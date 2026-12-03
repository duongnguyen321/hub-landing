import type { MetadataRoute } from 'next';
import reference from '../lib/reference.json';
import { absoluteUrl, pageNames } from '../lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return pageNames.map((name) => ({
    url: absoluteUrl(reference.pages[name].canonicalPath),
    images: [absoluteUrl(reference.pages[name].image.url)],
  }));
}
