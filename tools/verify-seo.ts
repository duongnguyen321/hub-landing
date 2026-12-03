/** Check the actual production HTML, crawler metadata, icons, and discovery endpoints. */
import assert from 'node:assert/strict';
import reference from '../lib/reference.json';
import { absoluteUrl, pageNames } from '../lib/seo';

const origin = process.env.DESIGN_URL || 'http://localhost:4317';
const entities: Record<string, string> = { amp: '&', quot: '"', '#x27': "'", '#39': "'", lt: '<', gt: '>' };
const decode = (value: string) => value.replace(/&(amp|quot|#x27|#39|lt|gt);/g, (_, entity) => entities[entity] || '');
function head(html: string) {
  const meta = new Map<string, string>();
  const links = new Map<string, string[]>();
  for (const match of html.matchAll(/<(meta|link)\b([^>]+)>/g)) {
    const attrs = Object.fromEntries([...match[2].matchAll(/([\w:-]+)="([^"]*)"/g)].map((a) => [a[1], decode(a[2])]));
    if (match[1] === 'meta') meta.set(attrs.name || attrs.property, attrs.content);
    else if (attrs.rel) links.set(attrs.rel, [...(links.get(attrs.rel) || []), attrs.href]);
  }
  const titles = [...html.matchAll(/<title>(.*?)<\/title>/gs)].map((m) => decode(m[1]));
  const graphs = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap((m) => JSON.parse(m[1])['@graph'] || []);
  return { meta, links, titles, graphs };
}
const paths = ['/', ...pageNames.map((name) => `/${name}`), ...reference.screens.map((s) => `/prototype/${s.id}`)];
const descriptions = new Set<string>();
for (const path of paths) {
  const response = await fetch(origin + path);
  assert.equal(response.status, 200, path);
  assert.ok(!/noindex/i.test(response.headers.get('x-robots-tag') || ''), `${path}: conflicting HTTP robots header`);
  const html = await response.text();
  const { meta, links, titles, graphs } = head(html);
  assert.equal(titles.length, 1, `${path}: one page title`);
  assert.ok(!/mockup|Hub.*Hub/i.test(titles[0]), `${path}: clean title`);
  const description = meta.get('description') || '';
  assert.ok(description.length >= 60 && description.length <= 170, `${path}: useful description`);
  const state = path.startsWith('/prototype/');
  const canonical = absoluteUrl(path === '/landing' ? '/' : path);
  assert.deepEqual(links.get('canonical')?.map((url) => new URL(url).toString()), [canonical], `${path}: canonical URL`);
  assert.equal(new URL(meta.get('og:url') || '').toString(), canonical, `${path}: share URL`);
  for (const prefix of ['og', 'twitter']) {
    assert.equal(meta.get(`${prefix}:title`), titles[0], `${path}: ${prefix} title`);
    assert.equal(meta.get(`${prefix}:description`), description, `${path}: ${prefix} description`);
    assert.match(meta.get(`${prefix}:image`) || '', /^https:\/\//, `${path}: absolute preview image`);
    assert.ok(meta.get(`${prefix}:image:alt`), `${path}: descriptive preview alt text`);
  }
  assert.equal(meta.get('twitter:card'), 'summary_large_image');
  assert.match(meta.get('robots') || '', state ? /\bnoindex\b/ : /(?:^|,\s*)index(?:,|$)/);
  assert.match(meta.get('robots') || '', /\bfollow\b/);
  assert.match(meta.get('googlebot') || '', state ? /\bnoindex\b/ : /(?:^|,\s*)index(?:,|$)/);
  assert.ok((links.get('icon') || []).some((url) => url.includes('icon.svg')), `${path}: SVG favicon`);
  assert.ok((links.get('icon') || []).includes(`/favicon.ico?v=${reference.brandVersion}`), `${path}: versioned ICO fallback`);
  assert.ok(links.get('apple-touch-icon')?.length, `${path}: Apple icon`);
  assert.deepEqual(links.get('manifest'), ['/manifest.webmanifest']);
  assert.ok(graphs.some((item) => item['@type'] === 'WebSite' && item.name === 'Hub'), `${path}: site identity schema`);
  assert.ok(graphs.some((item) => item['@type'] === 'Organization' && item.logo?.url === absoluteUrl('/icons/icon-512.png')), `${path}: brand logo schema`);
  if (!state) {
    assert.ok(graphs.some((item) => item['@type'] === 'WebPage' && item.url === canonical && item.description === description), `${path}: page schema`);
    if (path !== '/landing') {
      assert.ok(!descriptions.has(description), `${path}: unique description`);
      descriptions.add(description);
    }
  }
  console.log(`PASS SEO ${path}`);
}
for (const path of ['/missing', '/prototype/missing']) {
  const response = await fetch(origin + path);
  assert.equal(response.status, 404, path);
  const info = head(await response.text());
  assert.ok((info.meta.get('robots') || '').includes('noindex'), `${path}: 404 excluded from search`);
  assert.ok(!info.links.has('canonical'), `${path}: 404 must not claim the homepage canonical`);
}
const robots = await fetch(`${origin}/robots.txt`);
assert.equal(robots.status, 200);
const rules = await robots.text();
assert.ok(rules.includes('Allow: /'));
assert.ok(!/^Disallow:\s*\/$/m.test(rules));
assert.ok(rules.includes(`Sitemap: ${absoluteUrl('/sitemap.xml')}`));
const sitemap = await fetch(`${origin}/sitemap.xml`);
assert.equal(sitemap.status, 200);
const urls = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => decode(m[1]));
assert.equal(urls.length, 9);
assert.equal(new Set(urls).size, urls.length);
assert.deepEqual(new Set(urls), new Set(pageNames.map((name) => absoluteUrl(reference.pages[name].canonicalPath))));
const manifestResponse = await fetch(`${origin}/manifest.webmanifest`);
assert.equal(manifestResponse.status, 200);
const manifest = await manifestResponse.json();
assert.equal(manifest.short_name, 'Hub');
assert.equal(manifest.start_url, '/');
for (const [path, size] of [['/favicon-48.png', 48], ['/apple-touch-icon.png', 180], ['/icons/icon-192.png', 192], ['/icons/icon-512.png', 512]] as const) {
  const response = await fetch(origin + path);
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get('content-type') || '', /image\/png/);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.readUInt32BE(16), size, `${path}: width`);
  assert.equal(bytes.readUInt32BE(20), size, `${path}: height`);
}
for (const image of new Set(pageNames.map((name) => reference.pages[name].image.url))) {
  const response = await fetch(origin + image);
  assert.equal(response.status, 200, image);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.readUInt32BE(16), 1200, `${image}: preview width`);
  assert.equal(bytes.readUInt32BE(20), 630, `${image}: preview height`);
}
const ico = await fetch(`${origin}/favicon.ico?v=${reference.brandVersion}`);
assert.equal(ico.status, 200);
const icoBytes = Buffer.from(await ico.arrayBuffer());
assert.equal(icoBytes.readUInt16LE(2), 1); assert.equal(icoBytes.readUInt16LE(4), 3);
const svg = await fetch(`${origin}/icon.svg`); assert.equal(svg.status, 200);
assert.ok((await svg.text()).includes('<title>Hub</title>'));
console.log(`Verified SEO on ${paths.length} pages, 404s, sitemap, robots, manifest, and every icon size.`);
