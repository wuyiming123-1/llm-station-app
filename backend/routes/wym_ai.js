/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * AI 模块路由（前缀 /api/ai）
 */
const express = require('express');
const wym_router = express.Router();
const wym_aiController = require('../controllers/wym_aiController');

wym_router.post('/chat', wym_aiController.wym_chat);

module.exports = wym_router;
