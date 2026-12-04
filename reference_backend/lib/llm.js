// backend/lib/llm.js —— 大模型调用封装（chat/completions + embeddings）
// API Key 仅保存在服务端 .env，前端永远接触不到密钥
const logger = require('./logger');

const BASE_URL = process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1';
const MODEL = process.env.LLM_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
const EMBED_MODEL = process.env.LLM_EMBED_MODEL || 'BAAI/bge-large-zh-v1.5';

function headers() {
  return {
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + process.env.LLM_API_KEY
  };
}

// 粗略 Token 估算：中文约 1 字 ≈ 1 token，英文 4 字符 ≈ 1 token
function estimateTokens(text) {
  if (!text) return 0;
  let zh = 0, other = 0;
  for (const ch of text) { /[\u4e00-\u9fa5]/.test(ch) ? zh++ : other++; }
  return Math.ceil(zh * 1.0 + other / 4);
}

function estimateMessagesTokens(messages) {
  return (messages || []).reduce((sum, m) => sum + estimateTokens(m.content) + 4, 0);
}

// 非流式调用
async function callLLM(messages, options) {
  const opts = options || {};
  const body = {
    model: opts.model || MODEL,
    messages: messages,
    stream: false,
    temperature: typeof opts.temperature === 'number' ? opts.temperature : 0.7,
    max_tokens: opts.max_tokens || 1024
  };
  const tag = opts.tag || 'chat';
  logger.log('request', tag, { url: BASE_URL + '/chat/completions', model: body.model, messages: messages });
  const started = Date.now();
  const resp = await fetch(BASE_URL + '/chat/completions', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body)
  });
  if (!resp.ok) {
    const errText = await resp.text();
    logger.log('error', tag, { status: resp.status, body: errText });
    throw new Error('LLM HTTP ' + resp.status + ': ' + errText.slice(0, 300));
  }
  const data = await resp.json();
  const content = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  logger.log('response', tag, { costMs: Date.now() - started, usage: data.usage, content: content });
  return { content, usage: data.usage };
}

// 流式调用：onDelta(chunk) 逐块回调；返回完整文本
async function callLLMStream(messages, onDelta, options) {
  const opts = options || {};
  const body = {
    model: opts.model || MODEL,
    messages: messages,
    stream: true,
    temperature: typeof opts.temperature === 'number' ? opts.temperature : 0.7,
    max_tokens: opts.max_tokens || 1024
  };
  const tag = opts.tag || 'chat-stream';
  logger.log('request', tag, { url: BASE_URL + '/chat/completions', model: body.model, messages: messages, stream: true });
  const started = Date.now();
  const resp = await fetch(BASE_URL + '/chat/completions', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body)
  });
  if (!resp.ok) {
    const errText = await resp.text();
    logger.log('error', tag, { status: resp.status, body: errText });
    throw new Error('LLM HTTP ' + resp.status + ': ' + errText.slice(0, 300));
  }
  let full = '';
  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      const t = line.trim();
      if (!t.startsWith('data:')) continue;
      const payload = t.slice(5).trim();
      if (payload === '[DONE]') continue;
      try {
        const json = JSON.parse(payload);
        const delta = json.choices && json.choices[0] && json.choices[0].delta && json.choices[0].delta.content || '';
        if (delta) { full += delta; onDelta(delta); }
      } catch (e) { /* 忽略不完整分片 */ }
    }
  }
  logger.log('response', tag, { costMs: Date.now() - started, content: full, stream: true });
  return full;
}

// 向量化（RAG 用）
async function embed(texts) {
  const tag = 'embed';
  logger.log('request', tag, { url: BASE_URL + '/embeddings', model: EMBED_MODEL, count: texts.length, preview: texts.map(t => String(t).slice(0, 50)) });
  const resp = await fetch(BASE_URL + '/embeddings', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ model: EMBED_MODEL, input: texts })
  });
  if (!resp.ok) {
    const errText = await resp.text();
    logger.log('error', tag, { status: resp.status, body: errText });
    throw new Error('Embedding HTTP ' + resp.status + ': ' + errText.slice(0, 300));
  }
  const data = await resp.json();
  const vectors = data.data.map(d => d.embedding);
  logger.log('response', tag, { dim: vectors[0] ? vectors[0].length : 0, count: vectors.length });
  return vectors;
}

module.exports = { callLLM, callLLMStream, embed, estimateTokens, estimateMessagesTokens };
