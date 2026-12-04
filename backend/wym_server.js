/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：后端入口，Express + CORS + express.static 托管前端，端口 8305
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const wym_app = express();
const WYM_PORT = 8305;

// 开放全部跨域（仅用于课程作业）
wym_app.use(cors());

// 解析 JSON 请求体（知识库文件上传需要较大体积限制）
wym_app.use(express.json({ limit: '2mb' }));

// 托管前端静态资源目录
wym_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 挂载 API 路由（统一以 /api/ 为前缀）
const wym_api_router = require('./routes/wym_index');
wym_app.use('/api', wym_api_router);

wym_app.listen(WYM_PORT, () => {
  console.log(`wym server is running at http://localhost:${WYM_PORT}`);
});
