// backend/routes/rag.js —— 功能二：知识库管理（RAG 文件上传 + 解析切分 + 向量检索 + 带引用问答）
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const store = require('../lib/store');
const llm = require('../lib/llm');

const router = express.Router();
const KB_TABLE = 'kb';
const TOP_K = 4;
const CHUNK_SIZE = 400;   // 切分字符数
const CHUNK_OVERLAP = 60; // 片段重叠

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = /\.(txt|md|pdf|docx)$/i.test(file.originalname);
    cb(ok ? null : new Error('仅支持 TXT / MD / DOCX(Word) / PDF 文件'), ok);
  }
});

const KB_SYSTEM_PROMPT = [
  '你是"邻里驿站知识库问答助手"。请只依据下面提供的【知识库片段】回答用户问题。',
  '要求：1) 答案必须来自知识库片段，不得编造；2) 引用时在句末标注 [来源n]（n 为片段编号）；',
  '3) 若知识库中没有相关内容，回答"知识库中暂无相关内容，建议咨询驿站前台"。4) 用中文简洁回答，支持 Markdown。'
].join('\n');

function splitText(text) {
  const clean = String(text).replace(/\r/g, '').replace(/\n{3,}/g, '\n\n');
  const chunks = [];
  let i = 0;
  while (i < clean.length) {
    chunks.push(clean.slice(i, i + CHUNK_SIZE));
    i += CHUNK_SIZE - CHUNK_OVERLAP;
  }
  return chunks.map(t => t.trim()).filter(t => t.length > 10);
}

// 解析 .docx（Word）：原生 ZIP 解析 + zlib.inflateRawSync 解压 word/document.xml，无第三方依赖
function docxText(buffer) {
  let eocd = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('ZIP 结构未找到（不是有效的 docx）');
  const count = buffer.readUInt16LE(eocd + 10);
  let p = buffer.readUInt32LE(eocd + 16);
  for (let e = 0; e < count; e++) {
    if (buffer.readUInt32LE(p) !== 0x02014b50) break;
    const method = buffer.readUInt16LE(p + 10);
    const csize = buffer.readUInt32LE(p + 20);
    const nlen = buffer.readUInt16LE(p + 28);
    const elen = buffer.readUInt16LE(p + 30);
    const clen = buffer.readUInt16LE(p + 32);
    const lho = buffer.readUInt32LE(p + 42);
    const name = buffer.slice(p + 46, p + 46 + nlen).toString('utf8');
    if (name === 'word/document.xml') {
      const n2 = buffer.readUInt16LE(lho + 26);
      const e2 = buffer.readUInt16LE(lho + 28);
      const start = lho + 30 + n2 + e2;
      const data = buffer.slice(start, start + csize);
      const xml = method === 0 ? data.toString('utf8') : zlib.inflateRawSync(data).toString('utf8');
      return xml
        .replace(/<w:tab[^>]*\/>/g, '\t')
        .replace(/<w:br[^>]*\/>/g, '\n')
        .replace(/<\/w:p>/g, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }
    p += 46 + nlen + elen + clen;
  }
  throw new Error('未找到 word/document.xml');
}

async function extractText(file) {
  if (/\.pdf$/i.test(file.originalname)) {
    const pdfParse = require('pdf-parse');
    const pdf = await pdfParse(file.buffer);
    return pdf.text || '';
  }
  if (/\.docx$/i.test(file.originalname)) {
    return docxText(file.buffer);
  }
  return file.buffer.toString('utf8');
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

// ---------- 知识库文档 ----------
router.get('/docs', (req, res) => {
  const docs = store.readTable(KB_TABLE, []);
  res.json({
    code: 0, msg: 'ok',
    data: docs.map(d => ({ id: d.id, name: d.name, size: d.size, chunkCount: d.chunks.length, createdAt: d.createdAt }))
  });
});

router.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.json({ code: 4001, msg: '未收到文件', data: null });
  try {
    const text = await extractText(req.file);
    if (!text || text.trim().length < 10) {
      return res.json({ code: 4002, msg: '文件内容过少或无法解析', data: null });
    }
    const chunks = splitText(text);
    if (chunks.length === 0) return res.json({ code: 4002, msg: '切分后无有效片段', data: null });
    // 向量化（分批，每批 16 条）
    const embeddings = [];
    for (let i = 0; i < chunks.length; i += 16) {
      const vs = await llm.embed(chunks.slice(i, i + 16));
      embeddings.push(...vs);
    }
    const docs = store.readTable(KB_TABLE, []);
    // multer 在部分环境下以 latin1 解码文件名，需转回 UTF-8
    const fileName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
    const doc = {
      id: store.newId('kb'),
      name: fileName,
      size: req.file.size,
      chunks: chunks.map((t, i) => ({ text: t, embedding: embeddings[i] })),
      createdAt: new Date().toISOString()
    };
    docs.unshift(doc);
    store.writeTable(KB_TABLE, docs);
    console.log('[RAG] 文档入库成功：' + doc.name + '，切分 ' + chunks.length + ' 片段');
    res.json({ code: 0, msg: 'ok', data: { id: doc.id, name: doc.name, chunkCount: chunks.length } });
  } catch (e) {
    console.error('[RAG] 上传解析失败：', e.message);
    res.json({ code: 5002, msg: '解析/向量化失败：' + e.message, data: null });
  }
});

router.delete('/docs/:id', (req, res) => {
  let docs = store.readTable(KB_TABLE, []);
  docs = docs.filter(d => d.id !== req.params.id);
  store.writeTable(KB_TABLE, docs);
  res.json({ code: 0, msg: 'ok', data: null });
});

// ---------- 检索问答 ----------
router.post('/ask', async (req, res) => {
  const question = String((req.body && req.body.question) || '').trim();
  if (!question) return res.json({ code: 4001, msg: '问题不能为空', data: null });
  const docs = store.readTable(KB_TABLE, []);
  if (docs.length === 0) return res.json({ code: 4005, msg: '知识库为空，请先上传文档', data: null });
  try {
    // 1. 问题向量化
    const [qVec] = await llm.embed([question]);
    // 2. 全库余弦相似度检索 Top-K
    const candidates = [];
    docs.forEach(d => d.chunks.forEach((c, idx) => {
      candidates.push({ docId: d.id, docName: d.name, chunkIdx: idx, text: c.text, score: cosine(qVec, c.embedding) });
    }));
    candidates.sort((a, b) => b.score - a.score);
    const top = candidates.slice(0, TOP_K);
    // 3. 拼装上下文提示词
    const context = top.map((c, i) => '【片段' + (i + 1) + '｜来源:' + c.docName + '｜相似度:' + c.score.toFixed(3) + '】\n' + c.text).join('\n\n');
    const messages = [
      { role: 'system', content: KB_SYSTEM_PROMPT },
      { role: 'user', content: '知识库片段：\n' + context + '\n\n用户问题：' + question }
    ];
    const { content } = await llm.callLLM(messages, { temperature: 0.3, tag: 'rag' });
    // 4. 记录问答历史（供页面回放与取证）
    const history = store.readTable('kb_history', []);
    history.unshift({
      id: store.newId('qa'), question,
      answer: content,
      sources: top.map(c => ({ doc: c.docName, score: Number(c.score.toFixed(4)), snippet: c.text.slice(0, 120) })),
      time: new Date().toLocaleString('zh-CN', { hour12: false })
    });
    store.writeTable('kb_history', history.slice(0, 20));
    res.json({
      code: 0, msg: 'ok',
      data: { answer: content, sources: history[0].sources, qaId: history[0].id }
    });
  } catch (e) {
    res.json({ code: 5003, msg: '检索问答失败：' + e.message, data: null });
  }
});

router.get('/history', (req, res) => {
  res.json({ code: 0, msg: 'ok', data: store.readTable('kb_history', []).slice(0, 10) });
});

module.exports = router;
