# 部署清单：从零到上线（GitHub Pages）

全程 0 元，不需要信用卡，大约 30 分钟。
按顺序做，每一步都有明确的完成标志。

> 打不开 GitHub？先看 [GITHUB-ACCESS.md](GITHUB-ACCESS.md)。

---

## 阶段 0 · 准备（2 分钟）

- [ ] 一个 GitHub 账号（<https://github.com>）
- [ ] 项目文件夹：`D:\personal-site`（放哪都行，下面以这个路径为例）
- [ ] 可选：装 Git（<https://git-scm.com/download/win>），不装也能做
- [ ] 可选：装 Node.js 22，只有想在本地预览时才需要

**先决定仓库叫什么**，这决定了站点地址：

| 仓库名 | 站点地址 | `BASE_PATH` |
| --- | --- | --- |
| `你的用户名.github.io` | `https://你的用户名.github.io/` | `/` |
| `personal-site`（或其它名字） | `https://你的用户名.github.io/personal-site/` | `/personal-site` |

两种都行。前者地址更短，后者更像一个普通项目。**下面以 `personal-site` 为例**，如果你选了前者，把 `/personal-site` 换成 `/` 即可。

---

## 阶段 1 · 建仓库并上传代码（8 分钟）

1. GitHub → 右上角 `+` → **New repository**
2. 填写：
   - Repository name: `personal-site`
   - 选 **Public**（必须公开：免费账号的 Pages 只支持公开仓库）
   - **不要**勾选 "Add a README file"
3. **Create repository**

**方式 A：网页上传（不用装任何东西）**

1. 点 **uploading an existing file**
2. 拖入 `src`、`public`、`tools`、`.github` 四个文件夹
3. 再拖这些根目录文件：
   `astro.config.mjs`、`package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`、
   `tsconfig.json`、`.gitignore`、`.nvmrc`、`README.md`、`DEPLOY.md`、
   `GITHUB-ACCESS.md`、`WALINE.md`
4. **Commit changes**

> ⚠️ 不要拖 `node_modules`、`dist`、`.astro`。
> 点开头的文件（`.gitignore`、`.nvmrc`、`.github`）默认隐藏，资源管理器要在「查看」里勾选「隐藏的项目」。

**方式 B：命令行（装了 Git 用这个，最省事）**

仓库建好后，在 `personal-site` 目录下执行一条命令：

```powershell
.\tools\init-repo.ps1 -User 你的GitHub用户名
```

它会检查 git、初始化仓库、提交、建好 `main` 分支、关联远程仓库，并打印出你将来的站点地址。

然后推送：

```powershell
git push -u origin main
```

首次推送会弹出浏览器，登录 GitHub 授权即可（Windows 的凭据管理器会记住）。

✅ **完成标志**：仓库首页能看到 `src`、`.github`、`package.json`。

---

## 阶段 2 · 开启 Pages 并等第一次部署（3 分钟）

**先开开关**——GitHub 不允许仓库里的 workflow 自己开启 Pages（权限限制），必须由人点一次：

1. 仓库 → **Settings** → 左侧 **Pages**
2. **Build and deployment** → **Source** 下拉框改成 **GitHub Actions**
   - 不要选 "Deploy from a branch"，那是给纯静态文件用的，跑不了 Astro 构建
   - 如果下方出现 "Static HTML / Configure" 的模板推荐，**不要点**，我们已经有自己的 workflow

**再等构建**：

3. 仓库 → **Actions** 标签
4. 看到 "Deploy to GitHub Pages" 在运行（没有的话，点 **Run workflow** → 选 `main`）
5. 等 1–2 分钟，状态变绿 ✓

> 顺序不能反：先推代码再开 Pages 的话，那一次构建会在 `configure-pages` 步骤失败。开完开关重新推一次（或点 Re-run all jobs）就好。

✅ **完成标志**：访问 `https://你的用户名.github.io/personal-site/` 能看到站点。

---

## 阶段 3 · 确认地址（1 分钟）

站点地址和子路径是**自动推导**的，通常什么都不用改：

| 仓库名 | 自动得到的地址 |
| --- | --- |
| `personal-site` | `https://你的用户名.github.io/personal-site/` |
| `你的用户名.github.io` | `https://你的用户名.github.io/` |

原理：构建时 `astro.config.mjs` 读取 GitHub Actions 注入的 `GITHUB_REPOSITORY`，自动算出 `SITE_URL` 和 `BASE_PATH`。所以仓库改名也不会错。

只有一种情况需要手动覆盖——**绑定了自己的域名**。在 `.github/workflows/deploy.yml` 的 Build 步骤里加：

```yaml
      - name: Build
        run: pnpm build
        env:
          SITE_URL: https://你的域名
          BASE_PATH: /
```

✅ **完成标志**：打开 `https://你的用户名.github.io/personal-site/sitemap-index.xml`，里面 `<loc>` 的地址是正确的。

---

## 阶段 4 · 换成你自己的信息（10 分钟）

改 `src/config.ts`：

```ts
title: '你的站名',
slogan: '一句话副标题',
description: '站点描述，给搜索引擎看的',
author: '你的名字',
```

顺手改 `src/pages/about.astro` 里的自我介绍。

✅ **完成标志**：首页标题、页脚署名都变成你的了。

---

## 阶段 5 · 写第一篇文章（5 分钟）

在 `src/content/posts/` 新建 `hello.md`：

```markdown
---
title: '第一篇文章'
description: '开站说明'
pubDate: 2026-12-02
tags: ['随笔']
---

正文从这里开始。支持 **加粗**、列表、引用、代码块和表格。
```

提交 → 等 Actions 跑完 → 访问 `/personal-site/posts/hello/`。

> 示例文章 `why-own-site.md`、`writing-system.md`、`notes-are-rewriting.md` 可以删掉或改写。

---

## 阶段 6 · 打开评论（15 分钟）

评论用 **Waline**：读者不用 GitHub 账号，填昵称就能评。

完整步骤见 **[WALINE.md](WALINE.md)**。做完之后，把服务地址填进 `src/config.ts`：

```ts
waline: {
  serverURL: 'https://waline.xxx.workers.dev',
}
```

✅ **完成标志**：文章底部出现评论框，发一条测试评论能在 Waline 后台看到。

---

## 阶段 7 · 可选：绑定自己的域名

**先说实话**：GitHub Pages 绑自定义域名，只改地址、不改线路——流量依然走 GitHub 的 CDN，国内访问速度**不会变快**。想要国内快，只有国内服务器 + 备案，那就不是零预算了。

所以这一步主要是为了"地址好看、可迁移"，不是为了加速。

1. 买域名（¥30–80/年）
2. 仓库 → **Settings** → **Pages** → **Custom domain**，填 `www.你的域名`（或裸域名）
3. 到域名注册商加解析：

| 类型 | 主机记录 | 记录值 |
| --- | --- | --- |
| CNAME | `www` | `你的用户名.github.io` |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

4. 回 Settings → Pages，勾选 **Enforce HTTPS**（证书签发要几分钟到几小时）
5. 在 `.github/workflows/deploy.yml` 的 Build 步骤加 `SITE_URL: https://你的域名` 和 `BASE_PATH: /`（见阶段 3）

> GitHub Pages 是境外服务，**不需要备案**。

---

## 日常写作流程

```
编辑 src/content/posts/xxx.md
        ↓
git add . && git commit -m "新文章" && git push
   （或网页上直接编辑、上传）
        ↓
GitHub Actions 自动构建（约 1 分钟）
        ↓
线上更新
```

发布频率不高的话，网页版 GitHub 完全够用：进 `src/content/posts/` → **Add file** → **Create new file**。

---

## 排错

| 现象 | 原因与处理 |
| --- | --- |
| 访问 404 | ① Pages 的 Source 没选 GitHub Actions ② Actions 里那条 workflow 失败了 ③ 手动覆盖过 `BASE_PATH` 但填错了 |
| Actions 在 `configure-pages` 步骤失败 | 仓库还没开 Pages。Settings → Pages → Source 选 GitHub Actions，再点 Re-run |
| Actions 报 `Resource not accessible by integration` | 同上，也是没开 Pages（`GITHUB_TOKEN` 无权自动创建） |
| 页面能开但没样式 | 同上；正常情况下 `BASE_PATH` 会自动推导，不需要手填 |
| 页面全是 404 链接 | 说明 `BASE_PATH` 与实际路径不一致，检查有没有在 `deploy.yml` 里手动覆盖 |
| Actions 报 `frozen-lockfile` | `pnpm-lock.yaml` 没上传，补上再推 |
| Actions 报 pnpm 版本不匹配 | workflow 里已固定 `11.28.5`，若改过版本，恢复即可 |
| Actions 成功但页面还是旧的 | 浏览器缓存；强制刷新，或等 1 分钟 CDN 生效 |
| 评论框不出现 | 见 [WALINE.md](WALINE.md) 的常见问题 |
| 自定义域名一直 Pending | DNS 还没生效，或没勾 Enforce HTTPS；等半小时再看 |
| 国内打开很慢 | `github.io` 在国内时通时不通，属预期内；见 GITHUB-ACCESS.md |

---

## 你实际拥有的东西

- 一个 `https://你的用户名.github.io/...` 的站点（可绑自己的域名）
- 文章是仓库里的 Markdown，随时能搬到任何地方
- 评论存在自己的 Cloudflare D1 数据库里，可导出
- 账单：0 元。公开仓库的 Actions 分钟数不限，Pages 带宽软限 100 GB/月，个人写作永远够用
