# Waline 评论部署（Cloudflare Workers + D1）

读者不需要 GitHub 账号，填个昵称就能评论。数据存在你自己的 Cloudflare D1 数据库里。

全程免费，约 15 分钟。**和 GitHub Pages 互不影响**——一个托管页面，一个处理评论。

---

## 前置

- [ ] 一个 Cloudflare 账号（<https://dash.cloudflare.com/sign-up>，邮箱即可，不用绑卡）
- [ ] 一个 GitHub 账号（部署时要授权 Cloudflare 建一个仓库）

---

## 第 1 步 · 一键部署

打开官方部署文档：

<https://waline.js.org/guide/deploy/worker.html>

点页面上的 **Deploy to Cloudflare Workers** 按钮。

流程：

1. 登录 Cloudflare，授权它访问你的 GitHub
2. Cloudflare 会创建一个仓库，并**自动创建、绑定好一个 D1 数据库**（不用你手动建）
3. 部署页面会让你设置 `JWT_TOKEN` —— 这是管理后台的签名密钥
   - 用密码生成器生成，**至少 32 个字符**
   - 如果部署页没有输入框，部署完成后到 Worker 的 **Settings → Variables and Secrets** 里加一个 Secret，名字 `JWT_TOKEN`
4. 点部署，等一两分钟

完成后你会得到一个地址，形如：

```
https://waline.你的子域.workers.dev
```

**这个地址就是 `serverURL`**，记住它（注意：不带 `/ui/`）。

---

## 第 2 步 · 注册管理员

打开：

```
https://waline.你的子域.workers.dev/ui/
```

第一次进入会让你注册管理员账号（邮箱 + 密码）。**第一个注册的账号就是管理员**，注册完立刻关掉注册入口（后台 → 用户管理 → 关闭注册）。

---

## 第 3 步 · 填进站点配置

打开 `src/config.ts`：

```ts
comments: {
  provider: 'waline',
  waline: {
    serverURL: 'https://waline.你的子域.workers.dev',
  },
}
```

提交推送，等 GitHub Actions 部署完成，打开任意一篇文章，评论框就出现了。

---

## 第 4 步 · 防垃圾（重要）

匿名评论最大的问题就是机器人。三层一起开，基本不用管：

**1. 人机验证**

Waline 后台 → 设置 → 评论 → 开启 reCAPTCHA / hCaptcha / Turnstile 之一。推荐 **Turnstile**（Cloudflare 自家，免费，国内加载比 reCAPTCHA 快）。

在 Cloudflare 控制台 → Turnstile → 添加站点，拿到 Site Key 和 Secret Key，填进 Waline 后台对应位置。

**2. Akismet**

到 <https://akismet.com> 申请一个 key（个人非商业免费），填进 Waline 后台 → 设置 → 反垃圾。

**3. 先审后发**

Waline 后台 → 设置 → 评论 → 开启「评论需要审核」。前期先审几天，看看有没有漏网的，再决定要不要关掉。

---

## 第 5 步 · 可选：邮件通知

有人在你的文章下评论时收到邮件，在 Waline 后台 → 设置 → 邮件通知里配置 SMTP。

免费发信服务：Resend（每月 3000 封）、Brevo（每天 300 封）都够个人站用。也可以填你的 QQ 邮箱 SMTP。

---

## 第 6 步 · 可选：绑自己的域名

`*.workers.dev` 在国内访问不稳定，绑一个自己的域名会好一些：

1. Cloudflare 控制台 → Workers & Pages → 选中 Waline 这个 Worker
2. **Settings → Domains & Routes → Add custom domain**
3. 填 `waline.你的域名`，Cloudflare 会自动加解析、签证书
4. 把 `src/config.ts` 里的 `serverURL` 换成新域名

绑定后别忘了在 Waline 后台 → 设置 → 基础 → **域名白名单**里加上你的站点域名，否则会被跨域拦截。

---

## 检查清单

| 检查项 | 怎么验 |
| --- | --- |
| 服务活着 | 浏览器打开 `serverURL`，能看到 Waline 的欢迎信息 |
| 后台能进 | 打开 `serverURL/ui/`，能登录 |
| 前端接上了 | 文章页底部出现评论框，且控制台无报错 |
| 能发评论 | 发一条测试评论，在后台「评论管理」里能看到 |
| 数据存哪 | Cloudflare 控制台 → Workers & Pages → D1 → 你的数据库，可查表、可导出 |

---

## 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 评论框不出现 | `serverURL` 填错（多了 `/ui/` 或结尾斜杠） | 只填到 `workers.dev` 为止 |
| 控制台报 CORS | 后台配了域名白名单但没包含你的站点 | 后台 → 域名白名单，加上站点域名 |
| 后台登录 401 | `JWT_TOKEN` 没设或改过 | 重新设 Secret，再重新部署 |
| 部署后 500 | D1 没绑定成功 | Worker → Settings → Bindings，确认有名为 `DB` 的 D1 绑定 |
| 数据会丢吗 | D1 是持久化数据库 | 不会；但建议偶尔在控制台导出备份 |
| 想换回 Giscus | 改 `provider: 'giscus'` 并填 4 个参数 | 见 config.ts 里的注释 |

---

## 成本

- Workers 免费额度：**每天 10 万次请求**
- D1 免费额度：**5 GB 存储**

个人博客一辈子也用不完。只有一种情况会超：被恶意刷评论。所以第 4 步的防垃圾别省。
