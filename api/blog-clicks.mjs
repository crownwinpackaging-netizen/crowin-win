import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { readFile } from 'node:fs/promises';

const file = process.env.VERCEL_ENV === 'production' ? 'article-clicks.json' : 'article-clicks-preview.json';
const storage = { access: 'private' };
const allowedArticles = readFile('blog.html', 'utf8').then((html) => new Set(
  Array.from(html.matchAll(/<a class="cw-guide" href="\/?(blog-[a-z0-9-]+\.html)"/g),
    ([, path]) => '/' + path)
));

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
        return json({ clicks }, 200, { 'Vercel-CDN-Cache-Control': 's-maxage=10' });
      }

      const article = url.searchParams.get('article');
      if (!(await allowedArticles).has(article)) return json({ error: 'Unknown article' }, 400);
      await increment(article);
      return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
      console.error('Blog clicks:', error?.name ?? 'Unknown error');
      return json({ error: 'Click counts unavailable' }, 503);
    }
  },
};
