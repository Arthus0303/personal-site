@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "GIT="
where git >nul 2>nul
if not errorlevel 1 set "GIT=git"
if not defined GIT (
  if exist "%LOCALAPPDATA%\Programs\PortableGit\cmd\git.exe" (
    set "GIT=%LOCALAPPDATA%\Programs\PortableGit\cmd\git.exe"
  )
)
if not defined GIT (
  echo.
  echo   [错误] 找不到 git，请把这句话发给助手。
  pause
  exit /b 1
)

echo.
echo   ============================================
echo     发布到个人网站
echo   ============================================
echo.

echo   [1/3] 收集改动...
call "%GIT%" add -A

call "%GIT%" diff --cached --quiet
if errorlevel 1 (
  echo   [2/3] 提交...
  call "%GIT%" commit -m "更新内容 %date% %time%" >nul
) else (
  echo   [2/3] 没有新改动，跳过提交
)

echo   [3/3] 推送到 GitHub...
echo.
call "%GIT%" push -u origin main
echo.

if errorlevel 1 (
  echo   --------------------------------------------
  echo   [失败] 请把上面的错误信息截图发给助手。
  echo   --------------------------------------------
) else (
  echo   --------------------------------------------
  echo   [成功] 已上传，大约 1-2 分钟后网站自动更新
  echo.
  echo   https://arthus0303.github.io/personal-site/
  echo   --------------------------------------------
)
echo.
echo   按任意键关闭窗口...
pause >nul
