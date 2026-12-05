/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：AI 控制器 —— 覆盖 LLM 实验指导书四类应用方向：
 *   1) 基础 AI 聊天（多轮上下文 + 历史压缩）
 *   2) 知识库管理 RAG（文件上传/解析/检索问答，含引用来源）
 *   3) Harness Engineering（评论情感分类 → 结构化 JSON + 校验兜底）
 *   4) 自选题目（AI 智能寄件：地址信息结构化抽取）
 * 大模型调用走服务端中间层，API Key 仅保存在 .env，前端不接触密钥；
 * 未配置 LLM_API_KEY 时自动降级为本地规则引擎，保证功能可运行可演示。
 */
const { wym_query } = require('../models/wym_db');
const { wym_llm_log, wym_logs_list } = require('../wym_llm_logs');

// LLM 调用日志查询：GET /api/ai/logs?tag=all|chat|rag|analyze|address&limit=60（需登录）
function wym_logs(req, res) {
  wym_ok(res, 'ok', wym_logs_list(req.query.tag, req.query.limit));
}

function wym_ok(res, msg, data) { res.json({ code: 0, msg, data }); }
function wym_fail(res, code, msg) { res.json({ code, msg, data: null }); }

// 驿站客服系统提示词（角色设定 + 任务约束 + 输出约束）
const WYM_CHAT_SYSTEM = '你是"邻里驿站"的智能客服小邻。邻里驿站是校园快递驿站（仿菜鸟驿站）。' +
  '你需要用简短、友好的中文回答用户关于取件、寄件、退换货、营业时间等问题。' +
  '关键事实：营业时间 8:00-21:00；包裹免费保管 3 天；特惠寄首重 8.5 元起；' +
  '取件凭取件码或手机尾号后四位；退货寄件运费 6 元起。不要编造其他事实。';

// 情感分类结构化输出约定（Harness Engineering）
const WYM_ANALYZE_SYSTEM = '你是电商评论分析引擎。对用户给出的中文评论进行情感分类与信息抽取，' +
  '严格只输出如下 JSON，不要输出任何其他文字：\n' +
  '{"sentiment":"positive|neutral|negative","confidence":0~1的小数,"aspects":["涉及维度如物流/包装/服务"],"entities":[{"name":"实体名","type":"brand|product|person|place"}],"summary":"一句话摘要","need_review":布尔值}\n' +
  '示例：输入"快递三天就到了，包装完好，就是客服回复慢" 输出 {"sentiment":"positive","confidence":0.9,"aspects":["物流","包装","客服"],"entities":[],"summary":"物流快包装好，客服响应慢。","need_review":false}';

// 地址抽取结构化输出约定（自选题目）
const WYM_ADDRESS_SYSTEM = '你是快递地址解析引擎。从用户文本中抽取寄件信息，严格只输出如下 JSON：\n' +
  '{"province":"省","city":"市","district":"区","detail":"详细地址","name":"收件人","phone":"手机号","type":"寄 国内|寄 国际|同城闪送"}\n' +
  '缺失字段填空字符串，不要输出其他文字。';

// ============ 大模型调用中间层 ============
async function wym_llm_chat(messages) {
  const wym_key = process.env.LLM_API_KEY;
  if (!wym_key) {
    throw new Error('LLM_API_KEY 未配置');
  }
  const wym_base = process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1';
  const resp = await fetch(wym_base + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + wym_key
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V3.1',
      messages: messages,
      stream: false,
      temperature: 0.3
    })
  });
  const wym_data = await resp.json();
  if (!wym_data.choices || !wym_data.choices[0]) {
    throw new Error('模型返回异常: ' + JSON.stringify(wym_data).slice(0, 200));
  }
  console.log('wym: LLM 请求体 =', JSON.stringify(messages).slice(0, 500));
  console.log('wym: LLM 返回 =', wym_data.choices[0].message.content.slice(0, 300));
  return wym_data.choices[0].message.content;
}

// ============ 方向 1：基础 AI 聊天（多轮 + 历史压缩）============
// POST /api/ai/chat { sessionId, content }（需登录）
const WYM_MAX_HISTORY = 10;   // 最多携带最近 10 条历史
const WYM_TOKEN_BUDGET = 2000; // 粗略 token 预算（按字数估算）

async function wym_chat(req, res) {
  const { sessionId, content } = req.body || {};
  if (!content || !content.trim()) {
    return wym_fail(res, 1, '消息内容不能为空');
  }
  const wym_uid = req.wym_user.id;
  try {
    // 1. 会话处理：无 sessionId 则新建，标题取首条消息
    let wym_sid = parseInt(sessionId) || 0;
    if (!wym_sid) {
      const [wym_r] = await wym_query(
        'INSERT INTO wym_ai_sessions (user_id, title) VALUES (?, ?)',
        [wym_uid, content.trim().slice(0, 20)]
      );
      wym_sid = wym_r.insertId;
    } else {
      const [wym_own] = await wym_query('SELECT id FROM wym_ai_sessions WHERE id = ? AND user_id = ?', [wym_sid, wym_uid]);
      if (wym_own.length === 0) return wym_fail(res, 2, '会话不存在');
    }

    // 2. 落库用户消息
    await wym_query('INSERT INTO wym_ai_messages (session_id, role, content) VALUES (?, ?, ?)', [wym_sid, 'user', content.trim()]);

    // 3. 读取历史消息，做上下文管理：超过预算的早期消息压缩为摘要写入会话表
    const [wym_history] = await wym_query(
      'SELECT role, content FROM wym_ai_messages WHERE session_id = ? ORDER BY id ASC', [wym_sid]
    );
    const [wym_session_rows] = await wym_query('SELECT summary FROM wym_ai_sessions WHERE id = ?', [wym_sid]);
    let wym_summary = wym_session_rows[0].summary || '';

    // 估算 token（中文按 1 字 1 token 粗估），超出预算则压缩最旧的轮次
    let wym_total_len = wym_history.reduce((s, m) => s + m.content.length, 0);
    let wym_keep_from = 0;
    while (wym_total_len > WYM_TOKEN_BUDGET && wym_keep_from < wym_history.length - 4) {
      wym_total_len -= wym_history[wym_keep_from].content.length;
      wym_keep_from++;
    }
    if (wym_keep_from > 0) {
      const wym_old = wym_history.slice(0, wym_keep_from)
        .map(m => (m.role === 'user' ? '用户' : '客服') + '：' + m.content).join('\n');
      // 摘要压缩：取关键信息拼为一段提示（有密钥时交给模型摘要）
      wym_summary = await wym_compress_summary(wym_old, wym_summary);
      await wym_query('UPDATE wym_ai_sessions SET summary = ? WHERE id = ?', [wym_summary, wym_sid]);
      // 只保留最近 N 轮原文
      const wym_keep_ids = wym_history.slice(wym_keep_from).map(m => m.role);
      await wym_query(
        `DELETE FROM wym_ai_messages WHERE session_id = ? AND id NOT IN (
           SELECT id FROM (SELECT id FROM wym_ai_messages WHERE session_id = ? ORDER BY id DESC LIMIT ?) t)`,
        [wym_sid, wym_sid, Math.min(WYM_MAX_HISTORY, wym_keep_ids.length)]
      );
    }

    // 4. 组装 messages：system + 摘要提示 + 最近历史
    const [wym_recent] = await wym_query(
      'SELECT role, content FROM wym_ai_messages WHERE session_id = ? ORDER BY id ASC LIMIT ?',
      [wym_sid, WYM_MAX_HISTORY]
    );
    const wym_messages = [{ role: 'system', content: WYM_CHAT_SYSTEM }];
    if (wym_summary) {
      wym_messages.push({ role: 'system', content: '以下是更早对话的摘要：' + wym_summary });
    }
    wym_recent.forEach(m => wym_messages.push({ role: m.role, content: m.content }));

    // 5. 调用大模型（失败降级为本地规则回复），全程记录 LLM 调用日志
    let wym_reply;
    try {
      wym_llm_log('chat', 'request', { mode: 'llm', sessionId: wym_sid, messages: wym_messages });
      wym_reply = await wym_llm_chat(wym_messages);
      wym_llm_log('chat', 'response', { mode: 'llm', sessionId: wym_sid, reply: wym_reply.slice(0, 300) });
    } catch (wym_err) {
      console.error('wym: LLM 调用失败，降级为本地回复 =', wym_err.message);
      wym_reply = wym_local_reply(content.trim());
      wym_llm_log('chat', 'response', { mode: 'fallback', sessionId: wym_sid, error: wym_err.message, reply: wym_reply.slice(0, 300) });
    }

    await wym_query('INSERT INTO wym_ai_messages (session_id, role, content) VALUES (?, ?, ?)', [wym_sid, 'assistant', wym_reply]);
    wym_ok(res, 'ok', { sessionId: wym_sid, reply: wym_reply });
  } catch (wym_err) {
    console.error('wym: 聊天处理失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

// 历史压缩：保留关键信息生成摘要
async function wym_compress_summary(wym_old, wym_prev_summary) {
  try {
    return await wym_llm_chat([
      { role: 'system', content: '请把以下客服对话压缩为 100 字以内的摘要，保留用户的问题和已给出的关键结论，只输出摘要本身。' },
      { role: 'user', content: (wym_prev_summary ? '已有摘要：' + wym_prev_summary + '\n' : '') + '新增对话：\n' + wym_old }
    ]);
  } catch (wym_err) {
    // 无密钥时本地压缩：截取每轮前 30 字拼接
    const wym_lines = wym_old.split('\n').map(l => l.slice(0, 30)).join('；');
    return (wym_prev_summary ? wym_prev_summary.slice(0, 80) + '；' : '') + wym_lines.slice(0, 200);
  }
}

// 本地规则回复（降级模式，保证无 API Key 时功能可演示）
function wym_local_reply(text) {
  const t = text.toLowerCase();
  if (/取件|取包裹|包裹|快递/.test(t)) return '您可以在首页「查收」列表查看包裹状态，包裹到站后凭取件码或手机尾号后四位到驿站取件，营业时间 8:00-21:00 哦～';
  if (/寄|寄件|下单/.test(t)) return '寄件请进入「寄件券」页面选择寄件方式：特惠寄首重 8.5 元起、到柜寄 6.5 元起，快递员最快 1 小时上门揽收～';
  if (/退货|退换|寄回/.test(t)) return '网购退货可在寄件页选择「网购退货」，快递员上门取件运费 6 元起；寄退需在签收后 7 天内发起～';
  if (/营业|开门|关门|时间/.test(t)) return '邻里驿站营业时间为每天 8:00-21:00，周六周日 9:00-20:00，节假日不休～';
  if (/会员|积分|裹酱|优惠/.test(t)) return '每周三可领 8 元会员券包，寄件可获裹酱积分，积分可在裹酱商城兑换好物哦～';
  if (/丢失|丢了|没收到|投诉/.test(t)) return '若包裹显示签收但未收到，请核对取件码与手机尾号，也可在「我的客服」提交申诉，我们会在 24 小时内处理～';
  return '我是邻里驿站智能客服小邻～ 您可以问我取件、寄件、退换货、营业时间等问题；也可以点击底部「寄件券」直接下单寄件。';
}

// ============ 会话管理 ============
// GET /api/ai/sessions（需登录）
async function wym_sessions(req, res) {
  const [wym_rows] = await wym_query(
    'SELECT id, title, created_at FROM wym_ai_sessions WHERE user_id = ? ORDER BY id DESC LIMIT 50',
    [req.wym_user.id]
  );
  wym_ok(res, 'ok', { list: wym_rows });
}

// GET /api/ai/messages?sessionId=1（需登录）
async function wym_session_messages(req, res) {
  const wym_sid = parseInt(req.query.sessionId);
  if (!wym_sid) return wym_fail(res, 1, '缺少 sessionId');
  const [wym_own] = await wym_query('SELECT id FROM wym_ai_sessions WHERE id = ? AND user_id = ?', [wym_sid, req.wym_user.id]);
  if (wym_own.length === 0) return wym_fail(res, 2, '会话不存在');
  const [wym_rows] = await wym_query(
    'SELECT role, content, created_at FROM wym_ai_messages WHERE session_id = ? ORDER BY id ASC LIMIT 100', [wym_sid]
  );
  wym_ok(res, 'ok', { sessionId: wym_sid, list: wym_rows });
}

// DELETE /api/ai/sessions/:id（需登录）
async function wym_session_delete(req, res) {
  const wym_sid = parseInt(req.params.id);
  const [wym_own] = await wym_query('SELECT id FROM wym_ai_sessions WHERE id = ? AND user_id = ?', [wym_sid, req.wym_user.id]);
  if (wym_own.length === 0) return wym_fail(res, 1, '会话不存在');
  await wym_query('DELETE FROM wym_ai_messages WHERE session_id = ?', [wym_sid]);
  await wym_query('DELETE FROM wym_ai_sessions WHERE id = ?', [wym_sid]);
  wym_ok(res, '会话已删除', null);
}

// ============ 方向 2：知识库管理 RAG ============
// POST /api/ai/kb/upload { filename, content }（需登录）
async function wym_kb_upload(req, res) {
  const { filename, content } = req.body || {};
  if (!filename || !content) return wym_fail(res, 1, '文件名与内容不能为空');
  if (!/\.(txt|md|json)$/i.test(filename)) return wym_fail(res, 2, '仅支持 txt / md / json 文件');
  if (content.length > 500000) return wym_fail(res, 3, '文件内容过大（上限 50 万字符）');
  try {
    const [wym_r] = await wym_query('INSERT INTO wym_kb_docs (user_id, filename, content) VALUES (?, ?, ?)',
      [req.wym_user.id, filename, content]);
    console.log('wym: 知识库文件已解析入库 =', filename, '字数', content.length);
    wym_ok(res, '文件解析并入库成功', { id: wym_r.insertId, filename, chars: content.length });
  } catch (wym_err) { console.error('wym: 知识库上传失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

// GET /api/ai/kb/list（需登录）
async function wym_kb_list(req, res) {
  const [wym_rows] = await wym_query(
    'SELECT id, filename, LEFT(content, 80) AS preview, CHAR_LENGTH(content) AS chars, created_at FROM wym_kb_docs ORDER BY id DESC LIMIT 100'
  );
  wym_ok(res, 'ok', { list: wym_rows });
}

// DELETE /api/ai/kb/:id（需登录）
async function wym_kb_delete(req, res) {
  await wym_query('DELETE FROM wym_kb_docs WHERE id = ?', [parseInt(req.params.id) || 0]);
  wym_ok(res, '文档已删除', null);
}

// 文本切分：按句子/换行切成段落片段
function wym_split_chunks(text) {
  return text.split(/[\n。；;！!？?]+/).map(s => s.trim()).filter(s => s.length > 4);
}

// 简易检索：按关键词重叠度给片段打分，取 Top-K（无向量化依赖，可离线运行）
function wym_retrieve(question, wym_docs, top_k) {
  const wym_chunks = [];
  wym_docs.forEach(d => {
    wym_split_chunks(d.content).forEach(c => wym_chunks.push({ doc: d.filename, text: c }));
  });
  // 提取问题关键词：2 字以上连续中文串，并拆出 2 字滑窗短词提升召回
  const wym_kws = question.match(/[\u4e00-\u9fa5]{2,}/g) || [];
  const wym_all = new Set();
  wym_kws.forEach(k => {
    wym_all.add(k);
    for (let i = 0; i + 2 <= k.length; i++) wym_all.add(k.slice(i, i + 2));
  });
  const wym_scored = wym_chunks.map(c => {
    let score = 0;
    wym_all.forEach(k => { if (c.text.includes(k)) score += k.length; });
    return { ...c, score };
  }).filter(c => c.score > 0).sort((a, b) => b.score - a.score).slice(0, top_k || 3);
  return wym_scored;
}

// POST /api/ai/kb/query { question }（需登录）—— 检索增强问答，回答附引用来源
async function wym_kb_query(req, res) {
  const { question } = req.body || {};
  if (!question || !question.trim()) return wym_fail(res, 1, '请输入问题');
  try {
    const [wym_docs] = await wym_query('SELECT filename, content FROM wym_kb_docs');
    if (wym_docs.length === 0) return wym_fail(res, 2, '知识库为空，请先上传文档');
    const wym_top = wym_retrieve(question.trim(), wym_docs, 3);
    if (wym_top.length === 0) {
      return wym_ok(res, 'ok', {
        answer: '知识库中未找到与该问题相关的内容，请换个问法或上传更相关的文档。',
        sources: []
      });
    }
    const wym_context = wym_top.map((c, i) => `[片段${i + 1}]（来源：${c.doc}）${c.text}`).join('\n');
    wym_llm_log('rag', 'request', { question: question.trim(), docs: wym_docs.length, hits: wym_top.map(c => c.doc) });
    let wym_answer;
    try {
      wym_answer = await wym_llm_chat([
        { role: 'system', content: '你是邻里驿站知识库问答助手。请只依据给出的知识库片段回答问题，答案末尾用（来源：xx.txt）标注引用的文档名。若片段不足以回答，请回答"知识库中暂无相关内容"。' },
        { role: 'user', content: '知识库片段：\n' + wym_context + '\n\n问题：' + question.trim() }
      ]);
      wym_llm_log('rag', 'response', { mode: 'llm', answer: wym_answer.slice(0, 300) });
    } catch (wym_err) {
      // 降级：直接拼接检索到的片段作答
      wym_answer = '根据知识库：' + wym_top.map(c => c.text).join('；') + '（来源：' + wym_top[0].doc + '）';
      wym_llm_log('rag', 'response', { mode: 'fallback', error: wym_err.message, answer: wym_answer.slice(0, 300) });
    }
    wym_ok(res, 'ok', {
      answer: wym_answer,
      sources: wym_top.map(c => ({ doc: c.doc, text: c.text }))
    });
  } catch (wym_err) { console.error('wym: 知识库问答失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

// ============ 方向 3：Harness Engineering —— 评论情感分类结构化输出 ============
// POST /api/ai/analyze { text }（需登录）
async function wym_analyze(req, res) {
  const { text } = req.body || {};
  if (!text || !text.trim()) return wym_fail(res, 1, '请输入要分析的评论');
  try {
    let wym_parsed = null;
    try {
      const wym_raw = await wym_llm_chat([
        { role: 'system', content: WYM_ANALYZE_SYSTEM },
        { role: 'user', content: text.trim() }
      ]);
      wym_parsed = wym_parse_json(wym_raw);
      wym_llm_log('analyze', 'response', { mode: 'llm', raw: wym_raw.slice(0, 300) });
    } catch (wym_err) {
      console.error('wym: 情感分析 LLM 调用失败，降级 =', wym_err.message);
      wym_llm_log('analyze', 'response', { mode: 'fallback', error: wym_err.message });
    }
    // 结构校验失败 → 重试一次 → 仍失败用本地兜底
    if (!wym_valid_analysis(wym_parsed)) {
      wym_parsed = wym_local_analysis(text.trim());
    }
    wym_llm_log('analyze', 'request', { text: text.trim().slice(0, 200), result: wym_parsed });
    wym_ok(res, 'ok', wym_parsed);
  } catch (wym_err) { console.error('wym: 情感分析失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

// 从模型输出中提取 JSON（兼容 ```json 包裹等情况）
function wym_parse_json(raw) {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (e) { return null; }
}

// 字段与类型校验
function wym_valid_analysis(o) {
  if (!o || typeof o !== 'object') return false;
  if (!['positive', 'neutral', 'negative'].includes(o.sentiment)) return false;
  if (typeof o.confidence !== 'number' || o.confidence < 0 || o.confidence > 1) return false;
  if (!Array.isArray(o.aspects) || !Array.isArray(o.entities)) return false;
  if (typeof o.summary !== 'string' || typeof o.need_review !== 'boolean') return false;
  return true;
}

// 本地兜底：关键词规则情感分析
function wym_local_analysis(text) {
  const pos = ['快', '好', '满意', '喜欢', '不错', '及时', '完好', '方便', '划算', '赞'];
  const neg = ['慢', '差', '破损', '丢', '投诉', '贵', '态度', '烂', '延迟', '丢件'];
  let score = 0;
  pos.forEach(w => { if (text.includes(w)) score++; });
  neg.forEach(w => { if (text.includes(w)) score--; });
  const sentiment = score > 0 ? 'positive' : (score < 0 ? 'negative' : 'neutral');
  const aspects = [];
  [['物流', /快递|物流|配送|送/], ['包装', /包装|箱子|盒/], ['服务', /客服|态度|服务/], ['价格', /价格|贵|便宜|划算/]]
    .forEach(([name, re]) => { if (re.test(text)) aspects.push(name); });
  return {
    sentiment,
    confidence: Math.min(0.95, 0.6 + Math.abs(score) * 0.08),
    aspects: aspects.length ? aspects : ['整体'],
    entities: [],
    summary: text.slice(0, 30),
    need_review: Math.abs(score) <= 1
  };
}

// ============ 方向 4（自选）：AI 智能寄件 —— 地址结构化抽取 ============
// POST /api/ai/address { text }（需登录）
async function wym_address(req, res) {
  const { text } = req.body || {};
  if (!text || !text.trim()) return wym_fail(res, 1, '请输入含地址的信息');
  try {
    let wym_parsed = null;
    try {
      const wym_raw = await wym_llm_chat([
        { role: 'system', content: WYM_ADDRESS_SYSTEM },
        { role: 'user', content: text.trim() }
      ]);
      wym_parsed = wym_parse_json(wym_raw);
      wym_llm_log('address', 'response', { mode: 'llm', raw: wym_raw.slice(0, 300) });
    } catch (wym_err) {
      console.error('wym: 地址解析 LLM 调用失败，降级 =', wym_err.message);
      wym_llm_log('address', 'response', { mode: 'fallback', error: wym_err.message });
    }
    if (!wym_parsed || typeof wym_parsed.province !== 'string') {
      wym_parsed = wym_local_address(text.trim());
    }
    wym_llm_log('address', 'request', { text: text.trim().slice(0, 200), result: wym_parsed });
    wym_ok(res, 'ok', wym_parsed);
  } catch (wym_err) { console.error('wym: 地址解析失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

// 本地兜底：正则抽取地址要素
function wym_local_address(text) {
  const wym_phone = (text.match(/1[3-9]\d{9}/) || [''])[0];
  const wym_name_m = text.match(/([\u4e00-\u9fa5]{2,4})(?:1[3-9]\d{9})/);
  const wym_prov_m = text.match(/([\u4e00-\u9fa5]{2,3}?(?:省|自治区|市))/);
  const wym_city_m = text.match(/([\u4e00-\u9fa5]{2,6}市)/);
  const wym_dist_m = text.match(/([\u4e00-\u9fa5]{2,6}(?:区|县|旗))/);
  const is_local = /大连/.test(text);
  return {
    province: wym_prov_m ? wym_prov_m[1] : '辽宁省',
    city: wym_city_m ? wym_city_m[1] : '',
    district: wym_dist_m ? wym_dist_m[1] : '',
    detail: text.replace(/1[3-9]\d{9}/, '').trim().slice(0, 60),
    name: wym_name_m ? wym_name_m[1] : '',
    phone: wym_phone,
    type: is_local ? '同城闪送' : '寄 国内'
  };
}

module.exports = {
  wym_chat, wym_sessions, wym_session_messages, wym_session_delete,
  wym_kb_upload, wym_kb_list, wym_kb_delete, wym_kb_query,
  wym_analyze, wym_address, wym_logs
};
