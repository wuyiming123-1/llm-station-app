// backend/routes/ship.js —— 功能四（自选题）：AI 寄件助手
// 业务场景：用户用一句自然语言描述寄什么、寄给谁，LLM 解析为结构化寄件单 JSON，
// 前端自动填充寄件表单并高亮缺失字段，降低手动填单成本。
const express = require('express');
const store = require('../lib/store');
const llm = require('../lib/llm');

const router = express.Router();

const SHIP_SCHEMA_PROMPT = [
  '你是"邻里驿站AI寄件助手"的解析引擎。用户会用一句自然语言描述寄件需求，请从中抽取信息，只输出一个 JSON 对象，不要输出其他文字。',
  '',
  'JSON 字段结构约定如下：',
  '{',
  '  "sender_name": "寄件人姓名，未提及为 null",',
  '  "sender_phone": "寄件人手机号，11位数字，未提及为 null",',
  '  "sender_address": "寄件地址，未提及为 null",',
  '  "receiver_name": "收件人姓名，未提及为 null",',
  '  "receiver_phone": "收件人手机号，11位数字，未提及为 null",',
  '  "receiver_address": "收件地址，未提及为 null",',
  '  "item_type": "物品类型，如 文件/食品/衣物/数码/日用品/其他",',
  '  "weight_kg": "估计重量，数字，单位kg，未提及为 null",',
  '  "remark": "备注，如易碎、加急等，没有则空字符串",',
  '  "missing": ["缺失的关键字段名列表，如 receiver_phone"],',
  '  "advice": "给用户的一句补充提示，30字以内"',
  '}',
  '',
  '少样本示例：',
  '输入："帮我寄一箱零食给我妈，她手机13912345678，地址是大连市沙河口区幸福小区3号楼，大概5公斤，零食怕压要写易碎。"',
  '输出：{"sender_name":null,"sender_phone":null,"sender_address":null,"receiver_name":"妈妈","receiver_phone":"13912345678","receiver_address":"大连市沙河口区幸福小区3号楼","item_type":"食品","weight_kg":5,"remark":"易碎","missing":["sender_name","sender_phone","sender_address"],"advice":"请补充寄件人姓名、电话与地址"}',
  '',
  '注意：1) 手机号必须是11位数字；2) 没有提到的信息一律填 null，不要编造；3) missing 列出所有为 null 的字段。'
].join('\n');

const FIELD_LABELS = {
  sender_name: '寄件人姓名', sender_phone: '寄件人电话', sender_address: '寄件地址',
  receiver_name: '收件人姓名', receiver_phone: '收件人电话', receiver_address: '收件地址',
  item_type: '物品类型', weight_kg: '重量(kg)', remark: '备注'
};

function extractJson(text) {
  let t = String(text).trim().replace(/^```(json)?/i, '').replace(/```$/, '').trim();
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try { return JSON.parse(t.slice(start, end + 1)); } catch (e) { return null; }
}

function validate(obj) {
  if (!obj || typeof obj !== 'object') return ['输出不是JSON对象'];
  const errors = [];
  const phoneFields = ['sender_phone', 'receiver_phone'];
  phoneFields.forEach(f => {
    if (obj[f] !== null && obj[f] !== undefined && !/^\d{11}$/.test(String(obj[f]))) errors.push(f + ' 不是11位手机号');
  });
  if (obj.weight_kg !== null && obj.weight_kg !== undefined && typeof obj.weight_kg !== 'number') errors.push('weight_kg 不是数字');
  if (!Array.isArray(obj.missing)) obj.missing = [];
  return errors;
}

router.post('/parse', async (req, res) => {
  const text = String((req.body && req.body.text) || '').trim();
  if (!text) return res.json({ code: 4001, msg: '寄件描述不能为空', data: null });

  const messages = [
    { role: 'system', content: SHIP_SCHEMA_PROMPT },
    { role: 'user', content: '请解析以下寄件需求：\n' + text }
  ];

  let result = null;
  try {
    const { content } = await llm.callLLM(messages, { temperature: 0.2, max_tokens: 500, tag: 'ship' });
    const parsed = extractJson(content);
    const errors = parsed ? validate(parsed) : ['JSON 解析失败'];
    if (parsed && errors.length === 0) {
      result = parsed;
    } else {
      // 一次纠错重试
      const retry = await llm.callLLM([
        ...messages,
        { role: 'assistant', content: content.slice(0, 500) },
        { role: 'user', content: '你的输出存在以下问题：' + errors.join('；') + '。请重新只输出合法 JSON。' }
      ], { temperature: 0.1, max_tokens: 500, tag: 'ship-retry' });
      const reparsed = extractJson(retry.content);
      result = reparsed && validate(reparsed).length === 0 ? reparsed : null;
    }
  } catch (e) {
    return res.json({ code: 5004, msg: '解析失败：' + e.message, data: null });
  }

  if (!result) return res.json({ code: 5005, msg: '模型未能输出合法寄件单，请换种描述方式', data: null });

  // 提示词后处理：重新核对缺失字段
  const nullFields = Object.keys(FIELD_LABELS).filter(k => result[k] === null || result[k] === '' || result[k] === undefined);
  result.missing = [...new Set([...(result.missing || []), ...nullFields])];

  const history = store.readTable('ship_history', []);
  const record = { id: store.newId('sh'), text, result, fieldLabels: FIELD_LABELS, time: new Date().toLocaleString('zh-CN', { hour12: false }) };
  history.unshift(record);
  store.writeTable('ship_history', history.slice(0, 20));

  res.json({ code: 0, msg: 'ok', data: record });
});

router.get('/history', (req, res) => {
  res.json({ code: 0, msg: 'ok', data: store.readTable('ship_history', []).slice(0, 10) });
});

module.exports = router;
