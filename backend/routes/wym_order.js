/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：寄件订单路由 —— 创建/我的订单（需登录）
 */
const express = require('express');
const wym_router = express.Router();
const { wym_auth } = require('../middlewares/wym_auth');
const wym_order = require('../controllers/wym_order');

wym_router.post('/create', wym_auth, wym_order.wym_create);
wym_router.get('/list', wym_auth, wym_order.wym_list);

module.exports = wym_router;
