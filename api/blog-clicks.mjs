import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { readFile } from 'node:fs/promises';

const file = process.env.VERCEL_ENV === 'production' ? 'article-clicks.json' : 'article-clicks-preview.json';
const storage = { access: 'private' };
// GA4 property 555639934, Views by page path on cwpackingbox.com and www.cwpackingbox.com.
// 2025-01-01 through 2026-12-09 (China time); card clicks started counting on 2026-12-10.
const historicalViews = {
  "/blog-choose-cosmetic-display-boxes.html": 2,
  "/blog-one-gift-box-insert-two-product-sizes.html": 4,
  "/blog-approve-collapsible-magnetic-gift-box-sample.html": 4,
  "/blog-perfume-box-insert-single-bottle.html": 2,
  "/blog-custom-cosmetic-boxes-folding-carton-vs-rigid.html": 1,
  "/blog-custom-mailer-box-printing-inside-outside.html": 1,
  "/blog-gift-bag-sizes-for-gift-boxes.html": 3,
  "/blog-embossing-vs-debossing-gift-boxes.html": 2,
  "/blog-pr-gift-box-design.html": 1,
  "/blog-perfume-discovery-set-packaging.html": 4,
  "/blog-gift-box-shipping-outer-carton.html": 1,
  "/blog-approve-physical-packaging-sample.html": 4,
  "/blog-protective-insert-for-delicate-products.html": 2,
  "/blog-foldable-vs-fixed-magnetic-box.html": 5,
  "/blog-accurate-custom-gift-box-quote.html": 6,
  "/blog-compare-packaging-quantity-tiers.html": 3,
  "/blog-beauty-packaging-after-unboxing.html": 9,
  "/blog-first-run-custom-packaging-guide.html": 3,
  "/blog-packaging-brand-system.html": 1,
  "/blog-is-premium-packaging-worth-it.html": 7,
  "/blog-custom-cosmetic-box-cost.html": 2,
  "/blog-foldable-boxes-shipping-cost.html": 5,
  "/blog-choose-gift-box-structure.html": 2,
  "/blog-packaging-brief-checklist.html": 3,
  "/blog-custom-box-inserts-guide.html": 11,
  // Case studies went live with counting on 2026-12-11. GA4 history covers December 9–10.
  "/case-study-spa-paper-gift-bags.html": 1,
  "/case-study-burgundy-jewelry-gift-bags.html": 2
};
const listingFiles = ['blog.html', 'packaging-solution-case-studies.html'];

async function loadAllowedArticles() {
  const pages = await Promise.all(listingFiles.map((path) => readFile(path, 'utf8')));
  return new Set(pages.flatMap((html) => Array.from(
    html.matchAll(/<a class="cw-guide" href="\/?((?:blog|case-study)-[a-z0-9-]+\.html)"/g),
    ([, path]) => '/' + path,
  )));
}

let allowedArticles;

function getAllowedArticles() {
  allowedArticles ??= loadAllowedArticles().catch((error) => {
    allowedArticles = undefined;
    throw error;
  });
  return allowedArticles;
}

async function readClicks() {
  const result = await get(file, { ...storage, useCache: false });
  if (!result) return { clicks: {}, etag: null };
  return {
    clicks: await new Response(result.stream).json(),
    etag: result.blob.etag,
  };
}

async function increment(article) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const { clicks, etag } = await readClicks();
    clicks[article] = (clicks[article] ?? 0) + 1;
    try {
      await put(file, JSON.stringify(clicks), {
        ...storage,
        contentType: 'application/json',
        allowOverwrite: etag !== null,
        ...(etag ? { ifMatch: etag } : {}),
      });
      return;
    } catch (error) {
      // A writer can win either the initial creation or a later update.
      const collision = error instanceof BlobPreconditionFailedError ||
        (!etag && /blob already exists/i.test(error?.message ?? ''));
      if (!collision) throw error;
      await new Promise((resolve) => setTimeout(resolve, 12 * (attempt + 1) + Math.random() * 20));
    }
  }
  throw new Error('Article click update was busy');
}

function json(data, status, headers = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const origin = request.headers.get('origin');
    if (request.method !== 'GET' && request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST' });
    }
    if (request.method === 'POST' && origin !== url.origin) {
      return json({ error: 'Invalid origin' }, 403);
    }
    if (request.method === 'GET' && url.search) return json({ error: 'Invalid query' }, 400);

    try {
      if (request.method === 'GET') {
        const { clicks } = await readClicks();
        const totals = Object.fromEntries(Array.from(await getAllowedArticles(), (path) => [
          path, (historicalViews[path] ?? 0) + (clicks[path] ?? 0),
        ]));
        return json({ clicks: totals }, 200, { 'Vercel-CDN-Cache-Control': 's-maxage=10' });
      }

      const article = url.searchParams.get('article');
      if (!(await getAllowedArticles()).has(article)) return json({ error: 'Unknown article' }, 400);
      await increment(article);
      return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
      console.error('Blog clicks:', error?.name ?? 'Unknown error');
      return json({ error: 'Click counts unavailable' }, 503);
    }
  },
};
