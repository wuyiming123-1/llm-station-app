/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 包裹与分类模块路由（前缀 /api/parcel、/api/category）
 */
const express = require('express');
const wym_parcelRouter = express.Router();
const wym_categoryRouter = express.Router();
const wym_parcelController = require('../controllers/wym_parcelController');
const wym_categoryController = require('../controllers/wym_categoryController');

// 包裹：列表 / 详情 / 搜索
wym_parcelRouter.get('/list', wym_parcelController.wym_list);
wym_parcelRouter.get('/detail', wym_parcelController.wym_detail);
wym_parcelRouter.get('/search', wym_parcelController.wym_search);

// 分类：列表
wym_categoryRouter.get('/list', wym_categoryController.wym_categoryList);

module.exports = { wym_parcelRouter, wym_categoryRouter };
