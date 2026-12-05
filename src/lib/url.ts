/**
 * GitHub Pages 的项目仓库会把站点放在子路径下（例如 /personal-site/），
 * 所有站内链接都必须带上这个前缀，否则会 404。
 *
 * BASE_URL 来自 astro.config.mjs 里的 base，形如 '/' 或 '/personal-site/'。
 */
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

export function withBase(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${p}`;
}
