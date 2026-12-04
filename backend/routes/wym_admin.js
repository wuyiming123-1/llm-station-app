/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：管理后台路由 —— 全部接口需登录（wym_auth 拦截，未登录返回 401）
 */
const express = require('express');
const wym_router = express.Router();
const { wym_auth } = require('../middlewares/wym_auth');
const wym_admin = require('../controllers/wym_admin');

// 仪表盘统计
wym_router.get('/stats', wym_auth, wym_admin.wym_stats);

// 包裹实体
wym_router.get('/packages', wym_auth, wym_admin.wym_pkg_list);
wym_router.post('/packages', wym_auth, wym_admin.wym_pkg_add);
wym_router.put('/packages/:id', wym_auth, wym_admin.wym_pkg_update);
wym_router.delete('/packages/:id', wym_auth, wym_admin.wym_pkg_delete);

// 用户实体
wym_router.get('/users', wym_auth, wym_admin.wym_user_list);
wym_router.post('/users', wym_auth, wym_admin.wym_user_add);
wym_router.put('/users/:id', wym_auth, wym_admin.wym_user_update);
wym_router.delete('/users/:id', wym_auth, wym_admin.wym_user_delete);

// 订单实体
wym_router.get('/orders', wym_auth, wym_admin.wym_order_list);
wym_router.post('/orders', wym_auth, wym_admin.wym_order_add);
wym_router.put('/orders/:id', wym_auth, wym_admin.wym_order_update);
wym_router.delete('/orders/:id', wym_auth, wym_admin.wym_order_delete);

module.exports = wym_router;
