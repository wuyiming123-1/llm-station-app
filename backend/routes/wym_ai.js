/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：AI 模块路由 —— 聊天/会话管理/知识库RAG/情感分析/地址解析（需登录）
 */
const express = require('express');
const wym_router = express.Router();
const { wym_auth } = require('../middlewares/wym_auth');
const wym_ai = require('../controllers/wym_ai');

// 基础 AI 聊天与会话管理
wym_router.post('/chat', wym_auth, wym_ai.wym_chat);
wym_router.get('/sessions', wym_auth, wym_ai.wym_sessions);
wym_router.get('/messages', wym_auth, wym_ai.wym_session_messages);
wym_router.delete('/sessions/:id', wym_auth, wym_ai.wym_session_delete);

// 知识库 RAG
wym_router.post('/kb/upload', wym_auth, wym_ai.wym_kb_upload);
wym_router.get('/kb/list', wym_auth, wym_ai.wym_kb_list);
wym_router.delete('/kb/:id', wym_auth, wym_ai.wym_kb_delete);
wym_router.post('/kb/query', wym_auth, wym_ai.wym_kb_query);

// 结构化输出：情感分析 / 地址解析
wym_router.post('/analyze', wym_auth, wym_ai.wym_analyze);
wym_router.post('/address', wym_auth, wym_ai.wym_address);

// LLM 调用日志（终端取证）
wym_router.get('/logs', wym_auth, wym_ai.wym_logs);

module.exports = wym_router;
