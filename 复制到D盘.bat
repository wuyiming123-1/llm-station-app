@echo off
echo ==========================================
echo  复制结业大作业到 D:\结业大作业
echo  需要管理员权限，请在弹窗中点"是"
echo ==========================================
net session >nul 2>&1
if %errorlevel% neq 0 (
    powershell -Command "Start-Process '%~f0' -Verb RunAs"
    exit /b
)
icacls "D:\结业大作业" /grant "Users:(OI)(CI)M" >nul 2>&1
robocopy "%~dp0" "D:\结业大作业" /E /NFL /NDL /NJH /NJS
if %errorlevel% lss 8 (
    echo.
    echo 复制完成！文件已放在 D:\结业大作业
    explorer "D:\结业大作业"
) else (
    echo 复制出错，请截图反馈
)
pause