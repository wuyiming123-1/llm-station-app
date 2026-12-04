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
const fs = require('fs');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const wym_app = express();
// 本地固定 8305；云端部署时消费平台注入的 PORT 环境变量
const wym_port = Number(process.env.PORT) || 8305;

// 中间件
wym_app.use(cors()); // 开放全部跨域，仅用于课程作业
wym_app.use(express.json());
wym_app.use(express.urlencoded({ extended: true }));

// 托管前端静态资源（本地为 ../frontend；云端构建产物中为同级 frontend/）
const wym_localFrontend = path.join(__dirname, '..', 'frontend');
const wym_frontendDir = fs.existsSync(wym_localFrontend)
  ? wym_localFrontend
  : path.join(__dirname, 'frontend');
wym_app.use(express.static(wym_frontendDir));

// /api 路由（后续按模块在此挂载 routes/ 下的路由文件）
const wym_apiRouter = express.Router();

// 健康检查接口
wym_apiRouter.get('/health', (req, res) => {
  res.json({ code: 0, msg: '服务正常运行', data: { time: new Date().toISOString() } });
});

wym_app.use('/api', wym_apiRouter);

// 用户模块：/api/user（注册、登录、个人信息）
wym_app.use('/api/user', require('./routes/wym_user'));
// 包裹与分类模块：/api/parcel、/api/category（列表、详情、搜索）
wym_app.use('/api/parcel', require('./routes/wym_parcel').wym_parcelRouter);
wym_app.use('/api/category', require('./routes/wym_parcel').wym_categoryRouter);
// 后台管理模块：/api/admin（三实体增删改查 + 仪表盘统计，统一鉴权）
wym_app.use('/api/admin', require('./routes/wym_admin'));
// AI 智能客服：/api/ai（调用大模型）
wym_app.use('/api/ai', require('./routes/wym_ai'));
// 数据库模块：/api/db
wym_app.use('/api/db', require('./routes/wym_database'));

// 启动服务（绑定 0.0.0.0，兼容云端容器健康检查）
wym_app.listen(wym_port, '0.0.0.0', () => {
  const wym_source = process.env.WYM_DATA_SOURCE === 'memory' ? 'memory' : 'mysql';
  console.log(`邻里驿站后端已启动: http://localhost:${wym_port}（数据源: ${wym_source}）`);
});
