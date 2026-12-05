import type { APIContext } from 'astro';
import { withBase } from '../lib/url';

export function GET(context: APIContext) {
  const site = context.site ?? new URL('https://example.com');
  const sitemap = new URL(withBase('/sitemap-index.xml'), site).href;
  const body = `User-agent: *
Allow: /

Sitemap: ${sitemap}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
