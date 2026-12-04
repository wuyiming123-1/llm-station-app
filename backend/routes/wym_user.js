/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 用户模块路由（前缀 /api/user）
 */
const express = require('express');
const wym_router = express.Router();
const wym_userController = require('../controllers/wym_userController');
const { wym_requireLogin } = require('../utils/wym_auth');

wym_router.post('/register', wym_userController.wym_register);
wym_router.post('/login', wym_userController.wym_login);
wym_router.get('/profile', wym_requireLogin, wym_userController.wym_profile);

module.exports = wym_router;
