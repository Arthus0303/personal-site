<#
.SYNOPSIS
    把本项目初始化成 git 仓库并关联到你的 GitHub 仓库。

.DESCRIPTION
    依次完成：检查 git → 初始化仓库 → 提交 → 建 main 分支 → 设置 remote。
    不会自动 push（推送需要你登录 GitHub）。

.PARAMETER User
    你的 GitHub 用户名，例如 octocat。

.PARAMETER Repo
    GitHub 仓库名，默认 personal-site。
    如果你打算用「用户名.github.io」这种仓库，改成那个名字。

.PARAMETER Protocol
    https（默认）会在首次 push 时弹浏览器登录，最省事。
    ssh 需要你先配好密钥。

.EXAMPLE
    .\init-repo.ps1 -User octocat

.EXAMPLE
    .\init-repo.ps1 -User octocat -Repo octocat.github.io
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$User,

    [string]$Repo = 'personal-site',

    [ValidateSet('https', 'ssh')]
    [string]$Protocol = 'https'
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot

Write-Host "→ 项目目录：$projectRoot" -ForegroundColor DarkGray

# 1) 检查 git
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw @'
没有找到 git。

先安装 Git for Windows：
  https://git-scm.com/download/win
装完后关闭并重新打开 PowerShell，再跑一次本脚本。
'@
}

Push-Location $projectRoot
try {
    # 2) 初始化
    if (Test-Path '.git') {
        Write-Host '→ 已经是 git 仓库，跳过初始化' -ForegroundColor DarkGray
    } else {
        Write-Host '→ 初始化仓库…' -ForegroundColor Cyan
        git init | Out-Null
    }

    # 3) 提交者信息（没配过就设一个本地默认值）
    if (-not (git config user.email)) {
        Write-Host '→ 未配置 git 身份，使用 GitHub 默认邮箱' -ForegroundColor DarkGray
        git config user.name $User
        git config user.email "$User@users.noreply.github.com"
    }

    # 4) 暂存并提交
    Write-Host '→ 暂存文件…' -ForegroundColor Cyan
    git add -A

    if (git status --porcelain) {
        Write-Host '→ 提交…' -ForegroundColor Cyan
        git commit -m 'init: personal site' | Out-Null
    } else {
        Write-Host '→ 没有新改动，跳过提交' -ForegroundColor DarkGray
    }

    # 5) 主分支
    git branch -M main

    # 6) remote
    $url = if ($Protocol -eq 'ssh') {
        "git@github.com:$User/$Repo.git"
    } else {
        "https://github.com/$User/$Repo.git"
    }

    $existing = git remote get-url origin 2>$null
    if ($existing) {
        Write-Host "→ 更新 remote：$existing → $url" -ForegroundColor DarkGray
        git remote set-url origin $url
    } else {
        Write-Host "→ 添加 remote：$url" -ForegroundColor Cyan
        git remote add origin $url
    }

    # 7) 汇总
    $siteUrl = if ($Repo.ToLower() -eq "$($User.ToLower()).github.io") {
        "https://$User.github.io/"
    } else {
        "https://$User.github.io/$Repo/"
    }

    Write-Host ''
    Write-Host '✓ 本地准备完成' -ForegroundColor Green
    Write-Host "  仓库：$User/$Repo"
    Write-Host "  站点：$siteUrl"
    Write-Host ''
    Write-Host '接下来（顺序别乱）：' -ForegroundColor Yellow
    Write-Host '  1. 在 GitHub 上建一个同名仓库（Public，不要勾 README）'
    Write-Host '  2. 执行：git push -u origin main'
    if ($Protocol -eq 'https') {
        Write-Host '     （会弹出浏览器，登录 GitHub 授权即可）'
    }
    Write-Host '  3. 仓库 Settings → Pages → Source 选 GitHub Actions'
    Write-Host ''
}
finally {
    Pop-Location
}
