@echo off
REM ��������һ��  ѧ�ţ�24002120305
REM ʱ�䣺2026-12-04  ��ģ�ͣ�GLM-5.3-Flash
REM ˵����������˷��� Express �˿� 8305
title wym backend - port 8305
cd /d "%~dp0backend"
echo Starting wym backend at http://localhost:8305 ...
npm start
echo.
echo Server stopped.
pause
