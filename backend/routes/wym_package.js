/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：包裹模块路由 —— 列表/搜索/详情/概览
 */
const express = require('express');
const wym_router = express.Router();
const wym_package = require('../controllers/wym_package');

wym_router.get('/list', wym_package.wym_list);
wym_router.get('/search', wym_package.wym_search);
wym_router.get('/detail', wym_package.wym_detail);
wym_router.get('/overview', wym_package.wym_overview);

module.exports = wym_router;
