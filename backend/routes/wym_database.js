/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 数据库模块路由（RESTful，前缀 /api/db）
 */
const express = require('express');
const wym_router = express.Router();
const wym_dbController = require('../controllers/wym_databaseController');

// 测试数据库连接
wym_router.post('/connect', wym_dbController.wym_connect);

module.exports = wym_router;
