/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：API 路由入口，RESTful 风格，统一挂载到 /api 前缀下
 */
const express = require('express');
const wym_router = express.Router();

const wym_index_controller = require('../controllers/wym_index');

// 健康检查接口，用于验证前后端联通
wym_router.get('/wym_health', wym_index_controller.wym_health);

// 各业务模块路由
wym_router.use('/user', require('./wym_user'));
wym_router.use('/packages', require('./wym_package'));
wym_router.use('/orders', require('./wym_order'));
wym_router.use('/admin', require('./wym_admin'));
wym_router.use('/ai', require('./wym_ai'));

module.exports = wym_router;
