# 本地稳定连 GitHub

GitHub 在国内的可用性是三条链路叠加的结果，**先弄清卡在哪一层，再对症下药**，否则会一直在换 DNS 上打转。

| 层 | 表现 | 本地能解决吗 |
| --- | --- | --- |
| **DNS 污染** | `nslookup github.com` 返回 `127.0.0.1`、`0.0.0.0` 或明显不对的 IP | ✅ 能，用 DoH 或 hosts |
| **IP 阻断** | 域名解析正常，但 `Test-NetConnection github.com -Port 443` 失败 | ⚠️ 部分，换 IP / 换网络 |
| **SNI 阻断** | TCP 能连上，但 TLS 握手被重置（浏览器报 `ERR_CONNECTION_RESET`） | ❌ 不能，只能走代理 |

先跑这三条确认：

```powershell
nslookup github.com 223.5.5.5
Test-NetConnection github.com -Port 443
curl.exe -I -m 10 https://github.com
```

---

## 方案 A：系统级 DoH（解决 DNS 污染，最省事）

**Windows 11**

设置 → 网络和 Internet → Wi-Fi（或以太网）→ 硬件属性 → **DNS 服务器分配** → 编辑 → 手动 → 打开 IPv4：

| 项 | 值 |
| --- | --- |
| 首选 DNS | `223.5.5.5` |
| 备用 DNS | `119.29.29.29` |
| DNS over HTTPS | **开（自动模板）** |

保存后执行 `ipconfig /flushdns`。

**Windows 10 没有原生 DoH**，只能用下面的 hosts 方案，或装第三方 DoH 客户端（dnscrypt-proxy 之类）。

浏览器层面也可以单独开：Chrome / Edge → 设置 → 隐私和安全 → 安全 DNS → 自定义 `https://dns.alidns.com/dns-query`。

DoH 解决的是"域名被解析到错误 IP"，对 SNI 阻断无效。

---

## 方案 B：hosts 自动更新（脚本已备好）

hosts 的优先级高于 DNS，把正确 IP 写死就能绕开污染。麻烦在于 GitHub 的 IP 会变，手写一次过几天就失效。

`tools/update-github-hosts.ps1` 做三件事：

1. 从 GitHub520 项目拉最新 IP（走 jsDelivr 的国内 CDN，GitHub 打不开时也能取到）
2. 只替换它自己写入的区块，**不动你手写的其它记录**
3. 清理同一批域名的旧记录（hosts 里先出现的记录优先，旧记录会让新 IP 失效）

**用法**

```powershell
# 先看会写什么，不改文件
powershell -ExecutionPolicy Bypass -File .\tools\update-github-hosts.ps1 -DryRun

# 确认无误后，用管理员身份运行
powershell -ExecutionPolicy Bypass -File .\tools\update-github-hosts.ps1
```

脚本会先备份到 `hosts.bak`，然后刷新 DNS 缓存。

**设成每天自动跑**

用管理员 PowerShell 执行一次：

```powershell
$script = "D:\personal-site\tools\update-github-hosts.ps1"

$action  = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`""
$trigger = New-ScheduledTaskTrigger -Daily -At 9:00
$setting = New-ScheduledTaskSettingsSet -StartWhenAvailable

Register-ScheduledTask -TaskName "UpdateGitHubHosts" `
  -Action $action -Trigger $trigger -Settings $setting -RunLevel Highest
```

以后 IP 变了，第二天早上自动修复。

---

## 方案 C：Git 走 SSH 的 443 端口（解决 git 传输不稳）

GitHub 的 SSH 服务在 `ssh.github.com:443` 上另外开了一个入口。它和网页共用 443，但走的是不同的 TLS 通道，经常比 `github.com:443` 更稳。

**1. 生成密钥（已有可跳过）**

```powershell
ssh-keygen -t ed25519 -C "你的邮箱"
```

一路回车。然后把 `C:\Users\你\.ssh\id_ed25519.pub` 的内容贴到 <https://github.com/settings/keys>。

**2. 配置 `C:\Users\你\.ssh\config`**

```
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  ServerAliveInterval 30
  ServerAliveCountMax 3
```

`ServerAliveInterval` 很关键——它让长连接定期发心跳，避免推送大仓库时被中间设备掐断。

**3. 验证**

```powershell
ssh -T git@github.com
```

看到 `Hi 你的用户名! You've successfully authenticated` 就成功了（提示 `does not provide shell access` 是正常的）。

**4. 让所有 HTTPS 地址自动改走 SSH（可选但推荐）**

```powershell
git config --global url."ssh://git@ssh.github.com:443/".insteadOf "https://github.com/"
```

之后 `git clone https://github.com/xxx/yyy.git` 会自动走 SSH 443，不用记两套地址。

---

## 方案 D：给 git 配代理（已有代理时）

只对 GitHub 生效，不影响其它流量：

```powershell
git config --global http.https://github.com.proxy http://127.0.0.1:7890
```

取消：

```powershell
git config --global --unset http.https://github.com.proxy
```

端口换成你自己代理软件的本地端口。

---

## 方案 E：Cloudflare WARP（可选）

装 Cloudflare 的 WARP 客户端并开启，部分网络下能显著改善 GitHub 访问。它走 Cloudflare 的 Anycast 网络，对 DNS 污染和部分 IP 阻断有效。

缺点：可能与其它代理冲突；个别网络下 WARP 自己也被干扰。装之前先确认没有别的代理在跑。

---

## 推荐组合

| 你的情况 | 组合 |
| --- | --- |
| 只是偶尔打开网页版 GitHub | 方案 A（DoH）+ 方案 B（hosts 兜底） |
| 经常 clone / push | 上面两条 + **方案 C（SSH 443）** |
| 公司电脑、不能改系统设置 | 方案 C + 方案 D（仅 git 走代理） |
| 浏览器报 `ERR_CONNECTION_RESET`，DNS 怎么改都没用 | 属于 SNI 阻断，只有代理能解，别再折腾 DNS |

**日常最省心的组合是：系统 DoH + hosts 脚本计划任务 + Git 走 SSH 443。** 这三样配好，日常 push 基本无感。

---

## 验证清单

```powershell
# 1. 解析是否正确
nslookup github.com 223.5.5.5

# 2. 443 是否通
Test-NetConnection github.com -Port 443

# 3. SSH 通道是否通
ssh -T git@github.com

# 4. git 是否走对了通道
git config --global --get-regexp "url\..*insteadof"
```

---

## 不要做的事

- **不要用镜像站登录 GitHub**（kkgithub、ghproxy 之类）。多数只做只读加速，少数会经手你的请求，账号凭据有泄露风险；它们本身也经常挂。
- **不要把所有流量都塞进 hosts**。只处理 GitHub 相关域名，否则 IP 变更时会连累其它网站。
- **不要把 DNS 改成 `8.8.8.8` 就以为万事大吉**。国内访问 8.8.8.8 的 53 端口常年被干扰，需要用 DoH 才有意义。

---

## 如果以上都无效

说明你面对的是 SNI 层阻断或整段 IP 被封，本地手段基本到头了。这时候只有两条路：

1. 走合规的国际网络通道（公司/学校专线，或你已有的合规代理）
2. 换掉对 GitHub 的依赖——代码放 GitLab，部署用 Cloudflare 的 Direct Upload（`npx wrangler pages deploy dist`），评论用 Waline。这套组合完全不需要 GitHub

第 2 条我可以帮你改，说一声就行。
