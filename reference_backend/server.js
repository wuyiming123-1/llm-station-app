// backend/server.js —— 邻里驿站 LLM 应用 后端中间层入口
// 端口固定 8325（学号后三位）；express.static 托管前端；统一响应 { code, msg, data }
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { loadLogs } = require('./lib/logger');

const app = express();
const PORT = process.env.PORT || 8325;

app.use(cors());                       // 允许所有来源（指导书要求）
app.use(express.json({ limit: '10mb' }));

// 请求日志中间件
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') && req.method !== 'GET') {
    console.log('[HTTP]', req.method, req.path, JSON.stringify(req.body || {}).slice(0, 500));
  }
  next();
});

// API 路由（统一 /api 前缀）
app.use('/api/ai', require('./routes/ai'));
app.use('/api/kb', require('./routes/rag'));
app.use('/api', require('./routes/harness'));
app.use('/api/ship', require('./routes/ship'));

// 调试/取证：最近请求-响应日志（供 evidence.html 回放终端输出）
app.get('/api/logs', (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 100, 200);
  const tag = req.query.tag;
  let logs = loadLogs();
  if (tag) logs = logs.filter(l => l.tag === tag);
  res.json({ code: 0, msg: 'ok', data: logs.slice(-limit) });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 0, msg: 'ok', data: { port: PORT, model: process.env.LLM_MODEL, time: new Date().toLocaleString('zh-CN', { hour12: false }) } });
});

// 托管前端（原生 HTML/CSS/JS）
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
app.use(express.static(FRONTEND_DIR));
app.get('/', (req, res) => res.sendFile(path.join(FRONTEND_DIR, 'index.html')));

// 404 与统一错误处理
app.use((req, res) => res.status(404).json({ code: 4040, msg: '接口不存在: ' + req.path, data: null }));
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.json({ code: 5000, msg: err.message || '服务器内部错误', data: null });
});

app.listen(PORT, () => {
  console.log('==============================================');
  console.log('邻里驿站 LLM 应用后端已启动');
  console.log('端口: ' + PORT + '  模型: ' + (process.env.LLM_MODEL || '未配置'));
  console.log('前端: http://localhost:' + PORT + '/  (express.static 托管)');
  console.log('==============================================');
});
