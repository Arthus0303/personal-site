/**
 * 站点配置：改这一个文件就能把整站变成你的。
 * 所有带 TODO 的地方都需要你填。
 */
export const SITE = {
  // ── 基本信息 ──────────────────────────────────────────────
  title: 'anchor', // 站名，显示在顶部导航和浏览器标题
  slogan: '在这里，把想法写清楚。', // 首页副标题，一句话
  description: '一个用于写长文和专栏的个人网站。', // 用于 SEO / RSS 的站点描述
  author: 'anchor', // 署名，显示在页脚和关于页
  email: '', // TODO: 可选，留空则不显示
  startYear: 2026, // 页脚版权起始年份

  // ── 社交链接（留空则不显示） ───────────────────────────────
  social: {
    github: '', // 例如 'https://github.com/yourname'
    x: '', // 例如 'https://x.com/yourname'
    rss: '/rss.xml',
  },

  // ── 导航 ─────────────────────────────────────────────────
  nav: [
    { label: '专栏', href: '/columns/' },
    { label: '文章', href: '/posts/' },
    { label: '关于', href: '/about/' },
  ],

  // ── 评论系统 ──────────────────────────────────────────────
  // provider 可选：'giscus' | 'waline' | 'none'
  comments: {
    provider: 'waline',

    // 方案一：Giscus（零后端，但读者必须用 GitHub 账号登录；本项目已改用 Waline）
    // 配置步骤见 DEPLOY.md 第 6 步，填完下面 4 个值即可生效。
    giscus: {
      repo: '', // 例如 'yourname/personal-site'
      repoId: '', // 例如 'R_kgDOLxxxxxx'
      category: 'Announcements', // Discussions 里的分类名
      categoryId: '', // 例如 'DIC_kwDOLxxxxxx'
      mapping: 'pathname',
      reactionsEnabled: '1',
      inputPosition: 'bottom',
    },

    // 方案二：Waline（读者可匿名评论，需要额外部署一个 Workers 服务）
    // 部署完成后，把 provider 改成 'waline'，并填入服务地址。
    waline: {
      serverURL: '', // 例如 'https://waline.yourname.workers.dev'
    },
  },
} as const;

export type NavItem = (typeof SITE.nav)[number];
