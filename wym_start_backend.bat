@echo off
REM 姓名：吴一鸣  学号：24002120305
REM 时间：2026-12-04  大模型：GLM-5.3-Flash
REM 说明：启动后端服务 Express 端口 8305
title wym backend - port 8305
cd /d "%~dp0backend"
echo Starting wym backend at http://localhost:8305 ...
npm start
echo.
echo Server stopped.
pause
