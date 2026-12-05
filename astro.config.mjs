// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// ┌──────────────────────────────────────────────────────────────┐
// │ 站点地址和子路径会自动从 GitHub Actions 的环境变量推导，       │
// │ 你通常什么都不用改。                                           │
// │                                                               │
// │ 仓库叫「用户名.github.io」 → https://用户名.github.io/         │
// │ 仓库叫「personal-site」     → https://用户名.github.io/personal-site/ │
// │                                                               │
// │ 想覆盖（比如绑了自己的域名），在 .github/workflows/deploy.yml │
// │ 的 Build 步骤里加：                                            │
// │   env:                                                        │
// │     SITE_URL: https://你的域名                                 │
// │     BASE_PATH: /                                              │
// └──────────────────────────────────────────────────────────────┘

const [owner = '', repo = ''] = (process.env.GITHUB_REPOSITORY || '').split('/');

const isUserSite =
  Boolean(owner && repo) && repo.toLowerCase() === `${owner.toLowerCase()}.github.io`;

const SITE_URL =
  process.env.SITE_URL || (owner ? `https://${owner}.github.io` : 'https://yourname.github.io');

const BASE_PATH =
  process.env.BASE_PATH || (repo ? (isUserSite ? '/' : `/${repo}`) : '/');

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  integrations: [sitemap()],
  build: {
    // 输出 /posts/xxx/index.html，GitHub Pages 直接可用
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      wrap: true,
    },
  },
});
