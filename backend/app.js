/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 后端入口：Node.js + Express
 * - 所有接口以 /api/ 为前缀，端口固定 8305
 * - cors 中间件开放全部跨域（仅用于课程作业）
 * - express.static 托管 frontend/ 静态资源
 * - RESTful + MVC：routes/（路由）→ controllers/（控制器）→ models/（数据模型）
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const wym_app = express();
const wym_port = 8305;

// 中间件
wym_app.use(cors()); // 开放全部跨域，仅用于课程作业
wym_app.use(express.json());
wym_app.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
wym_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// /api 路由（后续按模块在此挂载 routes/ 下的路由文件）
const wym_apiRouter = express.Router();

// 健康检查接口
wym_apiRouter.get('/health', (req, res) => {
  res.json({ code: 0, msg: '服务正常运行', data: { time: new Date().toISOString() } });
});

wym_app.use('/api', wym_apiRouter);

// 数据库模块：/api/db
wym_app.use('/api/db', require('./routes/wym_database'));

// 启动服务
wym_app.listen(wym_port, () => {
  console.log(`邻里驿站后端已启动: http://localhost:${wym_port}`);
});
