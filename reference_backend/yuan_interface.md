# backend/yuan_interface.md —— 接口清单（自动追加维护）

> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`，code=0 成功。
> 后端地址：`http://localhost:8325`，所有接口以 `/api/` 为前缀。

## 一、健康检查

### GET /api/health
- 请求参数：无
- 响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "port": "8325", "model": "Qwen/Qwen2.5-7B-Instruct", "time": "2026/11/28 21:11:48" } }
```

## 二、功能一：基础 AI 聊天（/api/ai）

### POST /api/ai/chat —— 发送消息（默认流式 SSE）
- 请求体：`{ "sessionId": "sess_xxx", "message": "你好", "stream": true }`
- stream=true 时返回 `text/event-stream`，逐块推送 `data: {"delta":"文本"}`，结束推送 `data: {"done":true}`
- stream=false 时返回：
```json
{ "code": 0, "msg": "ok", "data": { "reply": "取件码是取包裹时……", "sessionId": "sess_xxx" } }
```
- 内部逻辑：组装 system 提示词 + 历史摘要 + Token预算内近期消息（预算1800 token），超过2600 token 自动压缩早期历史为摘要并写回会话表。

### GET /api/ai/sessions —— 会话列表
```json
{ "code": 0, "msg": "ok", "data": [ { "id": "sess_xxx", "title": "新对话", "messageCount": 2, "hasSummary": false } ] }
```

### POST /api/ai/sessions —— 新建会话，请求体 `{ "title": "新对话" }`
### PUT /api/ai/sessions/:id —— 重命名，请求体 `{ "title": "新标题" }`
### DELETE /api/ai/sessions/:id —— 删除会话
### GET /api/ai/sessions/:id/messages —— 会话消息回放（含 summary 字段）

## 三、功能二：知识库 RAG（/api/kb）

### POST /api/kb/upload —— 知识库文件上传（multipart/form-data，字段名 file）
- 支持 TXT / MD / PDF，≤8MB；解析 → 400字切分（重叠60字）→ BAAI/bge-large-zh-v1.5 向量化 → 入库
- 响应：`{ "code": 0, "msg": "ok", "data": { "id": "kb_xxx", "name": "驿站须知.txt", "chunkCount": 1 } }`

### GET /api/kb/docs —— 文档列表
### DELETE /api/kb/docs/:id —— 删除文档
### POST /api/kb/ask —— 检索问答
- 请求体：`{ "question": "驿站几点营业？" }`
- 逻辑：问题向量化 → 全库余弦相似度 Top-4 → 拼装上下文提示词 → LLM生成带 [来源n] 标注的回答
- 响应：
```json
{ "code": 0, "msg": "ok", "data": {
    "answer": "营业时间为每天 8:00-22:00。[来源1]",
    "sources": [ { "doc": "驿站须知.txt", "score": 0.5967, "snippet": "邻里驿站取件须知…" } ],
    "qaId": "qa_xxx" } }
```
### GET /api/kb/history —— 最近问答记录

## 四、功能三：Harness 评论情感分类（/api/analyze）

### POST /api/analyze
- 请求体：`{ "text": "物流太慢了…不过包装挺好的" }`
- 返回 JSON 结构（先约定后实现）：
```json
{
  "sentiment": "positive|neutral|negative",
  "confidence": 0.85,
  "aspects": ["物流", "包装", "口味"],
  "entities": [{ "name": "某某品牌", "type": "brand" }],
  "summary": "一句话摘要",
  "need_review": false,
  "retries": 0,
  "fallback": false
}
```
- 校验规则：sentiment 枚举校验、confidence ∈ [0,1]、aspects/entities 为数组、实体 type 枚举校验；校验失败自动重试一次，仍失败启用关键词兜底并置 need_review=true。

### GET /api/analyze/history —— 分析记录

## 五、功能四：AI 寄件助手（/api/ship，自选题）

### POST /api/ship/parse —— 自然语言解析寄件单
- 请求体：`{ "text": "帮我寄一箱零食给我妈…" }`
- 响应 data.result：
```json
{
  "sender_name": null, "sender_phone": null, "sender_address": null,
  "receiver_name": "妈妈", "receiver_phone": "13912345678",
  "receiver_address": "大连市沙河口区幸福小区3号楼",
  "item_type": "食品", "weight_kg": 5, "remark": "易碎",
  "missing": ["sender_name", "sender_phone", "sender_address"],
  "advice": "请补充寄件人信息"
}
```
- 校验：手机号11位数字、weight_kg 数字类型、missing 字段重算；解析失败自动纠错重试一次。

### GET /api/ship/history —— 解析记录

## 六、取证与调试

### GET /api/logs —— 最近 LLM 请求/响应日志（evidence.html 回放终端输出）
- 查询参数：`limit`（默认100）、`tag`（chat/rag/harness/ship/embed）

## 变更记录
- 2026-11-28 初版：完成上述 14 个接口的设计与实现。

## 七、浏览器直连模式（GitHub Pages 纯静态部署）
- ai-common.js 检测 /api/health 不可达时自动切换直连模式：前端模拟全部 /api 接口，浏览器直接调用硅基流动 API（Key 由用户弹窗输入，仅存 localStorage）
- 会话/知识库/历史数据存 localStorage；聊天为 SSE 流式（ymDirectChatStream）；知识库上传支持 TXT/MD/DOCX（PDF 仅本地模式）
- 新增能力：知识库上传支持 Word 文档（.docx），后端用原生 ZIP+zlib 解析 word/document.xml，前端用 DecompressionStream 解析
