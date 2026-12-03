/** Exercise every real rendered route, without an API stub or fixture server. */

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import reference from '../lib/reference.json';

const origin = process.env.DESIGN_URL || 'http://localhost:4317';
for (const [name, data] of Object.entries(reference.pages)) {
  const source = await readFile(new URL(`../source/design/web/${name}.html`, import.meta.url));
  if (createHash('sha256').update(source).digest('hex') !== data.sourceHash)
    throw Error(`Source drift: ${name}`);
}
const routes = [
  '/',
  ...Object.keys(reference.pages).map((p) => `/${p}`),
  ...reference.screens.map((s) => `/prototype/${s.id}`),
];
for (const route of routes) {
  const response = await fetch(origin + route);
  const body = await response.text();
  if (!response.ok || body.includes('Build Error') || body.includes('Internal Server Error'))
    throw Error(`${route}: ${response.status}`);
  if (!body.includes('Design system pages')) throw Error(`${route}: missing shared navigation`);
  if (route.startsWith('/prototype/')) {
    const id = route.split('/').pop();
    const screen = reference.screens.find((s) => s.id === id);
    if (!screen) throw Error(`${route}: missing screen definition`);
    if (
      !body.includes(
        `aria-label="${screen.title.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"`,
      )
    )
      throw Error(`${route}: wrong screen`);
  }
  console.log(`PASS ${route}`);
}
const missing = await fetch(`${origin}/prototype/missing`);
if (missing.status !== 404) throw Error('Unknown screens must return 404');
console.log(`Verified ${routes.length} routes, source hashes, shared navigation and 404 behavior.`);
