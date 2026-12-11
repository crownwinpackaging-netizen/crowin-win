import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { syncCollections } from './sync-collections.mjs';

const siteRoot = process.cwd();
syncCollections(siteRoot);
const baseUrl = 'https://www.cwpackingbox.com';
const excludedPages = new Set(['404.html', 'index.html', 'thank-you.html']);
const vercelConfig = JSON.parse(readFileSync(join(siteRoot, 'vercel.json'), 'utf8'));
for (const rule of vercelConfig.headers ?? []) {
  const pageName = rule.source.match(/^\/([\w-]+\.html)$/)?.[1];
  const blocksIndexing = rule.headers.some(({ key, value }) =>
    key.toLowerCase() === 'x-robots-tag' && /\bnoindex\b/i.test(value),
  );
  if (pageName && blocksIndexing) excludedPages.add(pageName);
}

const pages = readdirSync(siteRoot, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => entry.name)
  .filter((name) => !excludedPages.has(name))
  .filter((name) => !/\bnoindex\b/i.test(readFileSync(join(siteRoot, name), 'utf8').match(/<meta\b[^>]*\bname=["']robots["'][^>]*>/i)?.[0] ?? ''))
  .sort((a, b) => a.localeCompare(b));

const urls = [
  `${baseUrl}/`,
  ...pages.map((page) => `${baseUrl}/${page}`),
];

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((url) => `  <url><loc>${url}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

writeFileSync(join(siteRoot, 'sitemap.xml'), sitemap, 'utf8');
console.log(`Generated sitemap.xml with ${urls.length} URLs.`);
