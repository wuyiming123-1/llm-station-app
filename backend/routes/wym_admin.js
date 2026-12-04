/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 后台管理模块路由（前缀 /api/admin，全部需登录鉴权）
 */
const express = require('express');
const wym_router = express.Router();
const wym_adminController = require('../controllers/wym_adminController');
const wym_statController = require('../controllers/wym_statController');
const { wym_requireLogin } = require('../utils/wym_auth');

// 后台管理接口统一鉴权：未登录返回 401
wym_router.use(wym_requireLogin);

// 包裹管理
wym_router.get('/parcel/list', wym_adminController.wym_parcelList);
wym_router.post('/parcel/add', wym_adminController.wym_parcelAdd);
wym_router.put('/parcel/update', wym_adminController.wym_parcelUpdate);
wym_router.delete('/parcel/delete', wym_adminController.wym_parcelDelete);

// 分类管理
wym_router.get('/category/list', wym_adminController.wym_categoryList);
wym_router.post('/category/add', wym_adminController.wym_categoryAdd);
wym_router.put('/category/update', wym_adminController.wym_categoryUpdate);
wym_router.delete('/category/delete', wym_adminController.wym_categoryDelete);

// 用户管理
wym_router.get('/user/list', wym_adminController.wym_userList);
wym_router.post('/user/add', wym_adminController.wym_userAdd);
wym_router.put('/user/update', wym_adminController.wym_userUpdate);
wym_router.delete('/user/delete', wym_adminController.wym_userDelete);

// 仪表盘统计
wym_router.get('/stat/overview', wym_statController.wym_overview);

module.exports = wym_router;
