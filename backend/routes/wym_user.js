/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：用户模块路由 —— 注册/登录/个人信息/退出/消息中心
 */
const express = require('express');
const wym_router = express.Router();
const { wym_auth } = require('../middlewares/wym_auth');
const wym_user = require('../controllers/wym_user');

wym_router.post('/register', wym_user.wym_register);
wym_router.post('/login', wym_user.wym_login);
wym_router.get('/profile', wym_auth, wym_user.wym_profile);
wym_router.post('/logout', wym_auth, wym_user.wym_logout);
wym_router.get('/messages', wym_auth, wym_user.wym_messages);

module.exports = wym_router;
