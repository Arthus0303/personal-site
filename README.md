# 个人专栏站

一个可以写专栏、带评论、完全免费的静态网站。

- **代码** 放 GitHub，天然有版本历史和备份，随时能迁走
- **部署** 用 GitHub Pages（免费、无需信用卡，push 即发布）
- **评论** 用 Waline（部署在 Cloudflare Workers + D1，读者**不需要** GitHub 账号）

技术栈：Astro 5 + 手写 CSS。没有 UI 框架，没有客户端 JS 依赖，首屏只有一个 CSS 文件。

---

## 快速开始

| 我想… | 看这份 |
| --- | --- |
| 把站点跑上线 | [DEPLOY.md](DEPLOY.md) |
| 打开评论 | [WALINE.md](WALINE.md) |
| 解决 GitHub 打不开 | [GITHUB-ACCESS.md](GITHUB-ACCESS.md) |

---

## 目录结构

```
personal-site/
├── src/
│   ├── config.ts            ← 站点配置（站名、作者、导航、评论）
│   ├── data/
│   │   └── graph.json       ← 首页那张站点地图（节点 + 连线）
│   ├── content.config.ts    ← 内容集合的字段定义
│   ├── content/
│   │   ├── posts/           ← 文章，一篇一个 .md
│   │   └── columns/         ← 专栏，一个专栏一个 .md
│   ├── layouts/
│   │   └── BaseLayout.astro ← 页面外壳（head、SEO、主题）
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── PostCard.astro
│   │   ├── GraphView.astro   ← 首页的交互式地图（含无 JS 兜底目录）
│   │   └── Comments.astro    ← 评论区（Waline / Giscus 二选一）
│   ├── pages/               ← 路由，文件名即网址
│   │   ├── index.astro      首页（地图 + 专栏 + 最近文章）
│   │   ├── g/[id].astro     地图节点页
│   │   ├── admin/index.astro 可视化编辑器（不索引）
│   │   ├── posts/           文章列表 + 文章详情
│   │   ├── columns/         专栏列表 + 专栏详情
│   │   ├── tags/[tag].astro 标签页
│   │   ├── about.astro      关于页
│   │   ├── rss.xml.ts       RSS
│   │   └── robots.txt.ts
│   ├── lib/
│   │   ├── format.ts        ← 日期、阅读时长
│   │   ├── graph.ts         ← 地图数据的读写与遍历
│   │   └── url.ts           ← 站内链接统一加上 BASE_PATH
│   └── styles/
│       ├── global.css       ← 全站样式
│       └── graph.css        ← 地图与编辑器样式
├── public/                  ← 原样拷贝到输出根目录
│   ├── favicon.svg
│   └── .nojekyll            ← 告诉 GitHub Pages 不要用 Jekyll 处理
├── tools/
│   ├── init-repo.ps1            ← 一条命令初始化 git 并关联远程仓库
│   └── update-github-hosts.ps1  ← 自动更新 GitHub 的 hosts 记录
├── .github/workflows/
│   └── deploy.yml           ← push 后自动构建并发布到 Pages
├── astro.config.mjs         ← 站点地址、BASE_PATH、Sitemap
├── DEPLOY.md                ← 上线操作清单
├── WALINE.md                ← 评论部署
└── GITHUB-ACCESS.md         ← 本地稳定连 GitHub
```

---

## 站点路径（自动推导，不用手配）

GitHub Pages 的地址有两种形态，取决于仓库名：

| 仓库名 | 站点地址 |
| --- | --- |
| `你的用户名.github.io` | `https://你的用户名.github.io/` |
| `personal-site` 等任意名字 | `https://你的用户名.github.io/personal-site/` |

构建时 `astro.config.mjs` 会读取 GitHub Actions 注入的 `GITHUB_REPOSITORY`，**自动算出 `SITE_URL` 和 `BASE_PATH`**，仓库改名也不会错。

只有绑自定义域名时才需要覆盖，在 `.github/workflows/deploy.yml` 的 Build 步骤加 `SITE_URL` / `BASE_PATH` 两个环境变量即可。

代码里所有站内链接都经过 `src/lib/url.ts` 的 `withBase()` 处理，你不需要手动改任何组件。

---

## 站点地图（首页那张图）

首页的树完全由 `src/data/graph.json` 决定，和文章内容是分离的：**删一个节点不会删掉文章**。

```json
{
  "nodes": [
    { "id": "writing", "label": "写作这件事", "type": "column", "slug": "writing" }
  ],
  "edges": [
    { "id": "e1", "source": "root", "target": "writing" }
  ]
}
```

| 字段 | 说明 |
| --- | --- |
| `id` | 唯一标识，同时是节点页地址 `/g/<id>/` |
| `label` | 图上显示的文字 |
| `type` | `root` / `column` / `post` / `note`，决定节点的大小和样式 |
| `slug` | 可选，指向真实文章或专栏；有它节点页会出现"阅读全文" |
| `position` | 可选，拖拽后的坐标；没有就用自动布局 |
| `edges` | `source` → `target`，可以有环 |

三种改法：

| 方式 | 适合 |
| --- | --- |
| 打开 `/admin/` 用可视化编辑器 | 拖节点、连线、改名，点保存直接提交到仓库 |
| 直接编辑 `graph.json` | 批量调整、脚本生成 |
| 改完双击 `推送.cmd` | 和写文章一样 |

`/admin/` 第一次使用需要一枚 GitHub **Fine-grained token**（只授权本仓库的 Contents 读写），页面里有说明。令牌只存在本机浏览器，不会进仓库。

---

## 写一篇文章

在 `src/content/posts/` 新建一个 `.md` 文件，文件名就是网址：

```
src/content/posts/my-first-post.md  →  /posts/my-first-post/
```

开头必须有 frontmatter：

```yaml
---
title: '文章标题'
description: '一句话摘要，会出现在列表页、RSS 和搜索结果里'
pubDate: 2026-12-02
column: 'writing'          # 可选，填 columns/ 下的文件名，文章就归入该专栏
tags: ['方法', '笔记']      # 可选
draft: false               # 改成 true 就不发布
---
```

正文就是普通 Markdown：标题、列表、引用、表格、代码块、图片都支持。

## 新建一个专栏

在 `src/content/columns/` 新建 `.md`：

```yaml
---
title: '专栏名'
description: '这个专栏写什么'
order: 3          # 数字越小越靠前
---
```

然后让文章的 `column` 等于这个文件名（不含 `.md`）。

---

## 改站点信息

| 想改什么 | 改哪里 |
| --- | --- |
| 站名、作者、副标题、导航、社交链接 | `src/config.ts` |
| 站点地址与路径 | 一般不用改（自动推导）；绑自定义域名时在 `.github/workflows/deploy.yml` 里覆盖 |
| 评论服务地址 | `src/config.ts` 的 `comments.waline.serverURL` |
| 关于页正文 | `src/pages/about.astro` |
| 配色、字体、间距 | `src/styles/global.css` 顶部的 CSS 变量 |
| 网站图标 | `public/favicon.svg` |

---

## 评论系统

默认 **Waline**：读者填昵称即可评论，数据存在你自己的 Cloudflare D1 里。部署见 [WALINE.md](WALINE.md)。

想换回 **Giscus**（零后端，但读者必须用 GitHub 账号登录）：

1. 仓库 Settings → 勾选 **Discussions**
2. 装 <https://github.com/apps/giscus>，授权这个仓库
3. 在 <https://giscus.app/zh-CN> 拿到 `repo` / `repoId` / `category` / `categoryId`
4. 填进 `src/config.ts`，把 `provider` 改成 `'giscus'`

两种都支持深浅色跟随。

---

## 本地预览（可选）

需要 Node.js 22 和 pnpm：

```bash
pnpm install
pnpm dev          # http://localhost:4321
pnpm build        # 构建到 dist/
pnpm preview      # 预览构建结果
```

不装 Node 也能用：写作时只改 `.md`，传到 GitHub 后 Actions 会自动构建。

> 本仓库的 `pnpm-workspace.yaml` 里设了 `nodeLinker: hoisted` 和 `ignoreScripts: true`，
> 这是为了在 Windows 和 CI 上都能稳定安装。别随手删掉。

---

## 部署

见 [DEPLOY.md](DEPLOY.md)，全程免费，约 30 分钟。
