// backend/routes/ai.js —— 功能一：基础 AI 聊天（多轮上下文 + 会话持久化 + 历史压缩）
const express = require('express');
const store = require('../lib/store');
const llm = require('../lib/llm');

const router = express.Router();
const SESSIONS_TABLE = 'sessions';
const TOKEN_BUDGET = 1800;        // 发送给模型的历史消息 Token 预算
const COMPRESS_THRESHOLD = 2600;  // 超过该值触发历史压缩

const CHAT_SYSTEM_PROMPT = [
  '你是"邻里驿站智能客服小驿"，服务于一个社区快递驿站小程序（模仿菜鸟裹裹）。',
  '职责：解答取件码、包裹存放、寄件下单、运费咨询、驿站营业时间、包裹丢损理赔等业务问题；也可以进行日常闲聊。',
  '约束：回答简洁友好，使用中文；涉及运费、时效等不确定信息时提醒用户以驿站前台公示为准；不编造用户的具体包裹信息。',
  '输出格式：支持 Markdown，重要步骤可用列表展示，代码类问题给出代码块。'
].join('\n');

function findSession(id) {
  const sessions = store.readTable(SESSIONS_TABLE, []);
  return { sessions, session: sessions.find(s => s.id === id) };
}

// 会话历史压缩：将预算外的早期消息摘要化
async function compressIfNeeded(session) {
  const total = llm.estimateMessagesTokens(session.messages);
  if (total <= COMPRESS_THRESHOLD) return;
  const keepCount = 6; // 最近 6 条保留原文
  const oldMsgs = session.messages.slice(0, Math.max(0, session.messages.length - keepCount));
  if (oldMsgs.length === 0) return;
  const dialogText = oldMsgs.map(m => (m.role === 'user' ? '用户' : '客服') + '：' + m.content).join('\n');
  const { content } = await llm.callLLM([
    { role: 'system', content: '你是对话摘要器。请将以下客服对话压缩为 150 字以内的要点摘要，保留用户诉求、包裹单号、承诺事项等关键信息，直接输出摘要正文。' },
    { role: 'user', content: dialogText.slice(0, 4000) }
  ], { temperature: 0.3, max_tokens: 300, tag: 'compress' });
  session.summary = (session.summary ? session.summary + '\n' : '') + content.trim();
  session.messages = session.messages.slice(-keepCount);
  session.compressedAt = new Date().toISOString();
  console.log('[压缩] 会话', session.id, '已压缩早期', oldMsgs.length, '条消息为摘要');
}

// ---------- 会话管理 ----------
router.get('/sessions', (req, res) => {
  const sessions = store.readTable(SESSIONS_TABLE, []);
  res.json({
    code: 0, msg: 'ok',
    data: sessions.map(s => ({
      id: s.id, title: s.title, createdAt: s.createdAt, updatedAt: s.updatedAt,
      messageCount: s.messages.length, hasSummary: !!s.summary
    }))
  });
});

router.post('/sessions', (req, res) => {
  const title = (req.body && req.body.title) || '新对话';
  const sessions = store.readTable(SESSIONS_TABLE, []);
  const session = {
    id: store.newId('sess'), title, summary: '', messages: [],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };
  sessions.unshift(session);
  store.writeTable(SESSIONS_TABLE, sessions);
  res.json({ code: 0, msg: 'ok', data: { id: session.id, title: session.title } });
});

router.put('/sessions/:id', (req, res) => {
  const { sessions, session } = findSession(req.params.id);
  if (!session) return res.json({ code: 4004, msg: '会话不存在', data: null });
  if (req.body && req.body.title) session.title = req.body.title;
  store.writeTable(SESSIONS_TABLE, sessions);
  res.json({ code: 0, msg: 'ok', data: { id: session.id, title: session.title } });
});

router.delete('/sessions/:id', (req, res) => {
  let sessions = store.readTable(SESSIONS_TABLE, []);
  sessions = sessions.filter(s => s.id !== req.params.id);
  store.writeTable(SESSIONS_TABLE, sessions);
  res.json({ code: 0, msg: 'ok', data: null });
});

router.get('/sessions/:id/messages', (req, res) => {
  const { session } = findSession(req.params.id);
  if (!session) return res.json({ code: 4004, msg: '会话不存在', data: null });
  res.json({
    code: 0, msg: 'ok',
    data: { id: session.id, title: session.title, summary: session.summary, messages: session.messages }
  });
});

// ---------- 聊天（流式 SSE）----------
router.post('/chat', async (req, res) => {
  const { sessionId, message, stream } = req.body || {};
  if (!message || !String(message).trim()) {
    return res.json({ code: 4001, msg: '消息不能为空', data: null });
  }
  if (String(message).length > 2000) {
    return res.json({ code: 4002, msg: '消息过长（上限2000字）', data: null });
  }
  const { sessions, session } = findSession(sessionId);
  if (!session) return res.json({ code: 4004, msg: '会话不存在', data: null });

  // 首条消息作为会话标题
  if (session.messages.length === 0) session.title = String(message).slice(0, 12);

  const userMsg = { role: 'user', content: String(message), time: new Date().toLocaleString('zh-CN', { hour12: false }) };
  session.messages.push(userMsg);
  session.updatedAt = new Date().toISOString();

  // 组装 messages：system + 历史摘要 + Token 预算内的近期消息
  const history = session.messages.slice(0, -1);
  const budgetMsgs = [];
  let used = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    const t = llm.estimateTokens(history[i].content) + 4;
    if (used + t > TOKEN_BUDGET) break;
    budgetMsgs.unshift(history[i]);
    used += t;
  }
  const llmMessages = [{ role: 'system', content: CHAT_SYSTEM_PROMPT }];
  if (session.summary) llmMessages.push({ role: 'system', content: '此前对话的要点摘要（已压缩）：\n' + session.summary });
  llmMessages.push(...budgetMsgs.map(m => ({ role: m.role, content: m.content })));
  llmMessages.push({ role: 'user', content: userMsg.content });

  const wantStream = stream !== false; // 默认流式

  const persist = (assistantText) => {
    const { sessions: ss, session: sess } = findSession(session.id);
    if (!sess) return;
    sess.messages.push({ role: 'assistant', content: assistantText, time: new Date().toLocaleString('zh-CN', { hour12: false }) });
    sess.updatedAt = new Date().toISOString();
    store.writeTable(SESSIONS_TABLE, ss);
    // 异步压缩，不阻塞响应
    compressIfNeeded(sess).then(() => {
      const cur = store.readTable(SESSIONS_TABLE, []);
      const target = cur.find(s => s.id === sess.id);
      if (target) { target.summary = sess.summary; target.messages = sess.messages; target.compressedAt = sess.compressedAt; store.writeTable(SESSIONS_TABLE, cur); }
    }).catch(e => console.error('[压缩失败]', e.message));
  };

  if (!wantStream) {
    try {
      const { content } = await llm.callLLM(llmMessages, { tag: 'chat' });
      persist(content);
      return res.json({ code: 0, msg: 'ok', data: { reply: content, sessionId: session.id } });
    } catch (e) {
      return res.json({ code: 5001, msg: '大模型调用失败：' + e.message, data: null });
    }
  }

  // SSE 流式
  res.set({ 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'Access-Control-Allow-Origin': '*' });
  res.flushHeaders();
  let full = '';
  let closed = false;
  // 注意：req 的 close 在请求体读完即触发，须监听 res 的 close（连接断开/响应结束）
  res.on('close', () => { closed = true; });
  const send = (obj) => { if (!closed) res.write('data: ' + JSON.stringify(obj) + '\n\n'); };
  send({ delta: '', sessionId: session.id });
  try {
    await llm.callLLMStream(llmMessages, (delta) => { full += delta; send({ delta }); }, { tag: 'chat' });
    persist(full);
    send({ done: true, sessionId: session.id });
    res.end();
  } catch (e) {
    if (full) persist(full);
    send({ error: '大模型调用失败：' + e.message });
    res.end();
  }
});

module.exports = router;
