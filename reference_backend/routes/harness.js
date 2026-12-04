// backend/routes/harness.js —— 功能三：Harness Engineering 商业评论情感分类（自然语言 → 结构化 JSON）
// 先约定 JSON 结构（见指导书代码2），再实现提示词与解析校验，失败自动重试并兜底
const express = require('express');
const store = require('../lib/store');
const llm = require('../lib/llm');

const router = express.Router();

const RESULT_SCHEMA_PROMPT = [
  '你是电商评论分析引擎。请对输入的商业评论进行情感分类与实体抽取，只输出一个 JSON 对象，不要输出任何其他文字或 Markdown 代码块标记。',
  '',
  'JSON 字段结构约定如下：',
  '{',
  '  "sentiment": "positive | neutral | negative",   // 情感极性，三选一',
  '  "confidence": 0.93,                             // 置信度，0~1 的小数',
  '  "aspects": ["物流", "包装", "口味"],            // 评论涉及的维度，可为空数组',
  '  "entities": [{"name": "某某品牌", "type": "brand"}], // 抽取的实体，type ∈ brand/product/service/person',
  '  "summary": "一句话摘要，20字以内",',
  '  "need_review": false                            // confidence < 0.6 时为 true',
  '}',
  '',
  '少样本示例：',
  '输入："物流太慢了，等了一周才到，不过包装挺严实的。"',
  '输出：{"sentiment":"negative","confidence":0.88,"aspects":["物流","包装"],"entities":[],"summary":"物流慢但包装扎实","need_review":false}',
  '',
  '输入："味道不错，孩子很爱吃，就是盒子有点压坏了。"（先给出情感与维度）',
  '输出：{"sentiment":"positive","confidence":0.81,"aspects":["口味","包装"],"entities":[],"summary":"口味好评但包装破损","need_review":false}',
  '',
  '注意：输出必须是合法 JSON，所有字段齐全、类型正确；confidence 用 0~1 数字；need_review = confidence < 0.6。'
].join('\n');

const VALID_SENTIMENTS = ['positive', 'neutral', 'negative'];
const VALID_ENTITY_TYPES = ['brand', 'product', 'service', 'person'];

// 字段与类型校验
function validate(obj) {
  const errors = [];
  if (!obj || typeof obj !== 'object') return ['输出不是JSON对象'];
  if (!VALID_SENTIMENTS.includes(obj.sentiment)) errors.push('sentiment 非法: ' + obj.sentiment);
  if (typeof obj.confidence !== 'number' || obj.confidence < 0 || obj.confidence > 1) errors.push('confidence 非法');
  if (!Array.isArray(obj.aspects)) errors.push('aspects 不是数组');
  if (!Array.isArray(obj.entities)) errors.push('entities 不是数组');
  else obj.entities.forEach(e => { if (!e || !e.name || !VALID_ENTITY_TYPES.includes(e.type)) errors.push('entity 非法'); });
  if (typeof obj.summary !== 'string' || !obj.summary) errors.push('summary 缺失');
  if (typeof obj.need_review !== 'boolean') {
    if (errors.length === 0) obj.need_review = obj.confidence < 0.6; // 自动推导
    else errors.push('need_review 非布尔');
  }
  return errors;
}

function extractJson(text) {
  // 剥离可能的 ```json 包裹，并截取首个 { 到最后一个 }
  let t = String(text).trim().replace(/^```(json)?/i, '').replace(/```$/, '').trim();
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try { return JSON.parse(t.slice(start, end + 1)); } catch (e) { return null; }
}

function fallbackResult(text) {
  const negWords = ['太慢', '破损', '差评', '难吃', '失望', '垃圾', '退货', '骗'];
  const posWords = ['不错', '很好', '满意', '好评', '喜欢', '超值', '推荐', '好吃'];
  let score = 0;
  negWords.forEach(w => { if (text.includes(w)) score--; });
  posWords.forEach(w => { if (text.includes(w)) score++; });
  return {
    sentiment: score > 0 ? 'positive' : (score < 0 ? 'negative' : 'neutral'),
    confidence: 0.5,
    aspects: [],
    entities: [],
    summary: '模型输出异常，已启用关键词兜底分析',
    need_review: true
  };
}

router.post('/analyze', async (req, res) => {
  const text = String((req.body && req.body.text) || '').trim();
  if (!text) return res.json({ code: 4001, msg: '评论文本不能为空', data: null });
  if (text.length > 500) return res.json({ code: 4002, msg: '评论过长（上限500字）', data: null });

  let retries = 0;
  let result = null;
  let rawOutput = '';
  const traces = [];

  while (retries <= 1 && !result) { // 最多尝试 2 次
    const messages = [{ role: 'system', content: RESULT_SCHEMA_PROMPT }];
    if (retries > 0) {
      messages.push({ role: 'user', content: '上次输出：' + rawOutput.slice(0, 300) });
      messages.push({ role: 'assistant', content: '明白，我将重新严格按 JSON 约定输出。' });
    }
    messages.push({ role: 'user', content: '请分析以下评论：\n' + text });
    try {
      const { content } = await llm.callLLM(messages, { temperature: retries > 0 ? 0.1 : 0.2, max_tokens: 400, tag: 'harness' });
      rawOutput = content;
      traces.push({ attempt: retries + 1, raw: content.slice(0, 400) });
      const parsed = extractJson(content);
      const errors = parsed ? validate(parsed) : ['JSON 解析失败'];
      if (parsed && errors.length === 0) {
        result = parsed;
        result.reviewed_at = new Date().toLocaleString('zh-CN', { hour12: false });
        result.retries = retries;
        break;
      }
      console.log('[Harness] 第' + (retries + 1) + '次校验未通过：' + errors.join('；'));
      traces[traces.length - 1].errors = errors;
    } catch (e) {
      console.error('[Harness] 调用失败：', e.message);
      traces.push({ attempt: retries + 1, error: e.message });
    }
    retries++;
  }

  if (!result) {
    result = fallbackResult(text); // 兜底：关键词规则
    result.retries = retries;
    result.fallback = true;
  }

  const history = store.readTable('harness_history', []);
  const record = { id: store.newId('ha'), text, result, traces, time: new Date().toLocaleString('zh-CN', { hour12: false }) };
  history.unshift(record);
  store.writeTable('harness_history', history.slice(0, 20));

  res.json({ code: 0, msg: 'ok', data: record });
});

router.get('/history', (req, res) => {
  res.json({ code: 0, msg: 'ok', data: store.readTable('harness_history', []).slice(0, 10) });
});

module.exports = router;
