@echo off
REM 姓名：吴一鸣 | 学号：24002120305
REM 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
REM 功能：启动邻里驿站后端服务（端口 8305），双击即可运行
chcp 65001 >nul
cd /d %~dp0backend

if not exist node_modules (
  echo 首次运行，正在安装依赖...
  call npm install
)

echo 正在启动后端: http://localhost:8305/
node app.js
pause
