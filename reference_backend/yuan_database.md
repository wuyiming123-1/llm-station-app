# backend/yuan_database.md —— 数据层设计与测试数据

## 一、存储选型说明

本项目数据层采用 **JSON 文件轻量存储**（`backend/lib/store.js`），以文件为"表"，等价实现指导书中数据表的持久化职责。等价关系如下：

| 指导书数据表 | 本项目实现 | 文件 |
|---|---|---|
| 会话表 conversations | sessions.json 的数组元素 | backend/data/sessions.json |
| 消息表 messages | sessions[].messages 子数组 | backend/data/sessions.json |
| 知识库文档表 kb_documents | kb.json 数组元素（含向量） | backend/data/kb.json |
| 问答记录表 kb_qa_history | kb_history.json | backend/data/kb_history.json |
| 情感分析记录表 harness_history | harness_history.json | backend/data/harness_history.json |
| 寄件解析记录表 ship_history | ship_history.json | backend/data/ship_history.json |
| LLM调用日志表 llm_logs | logs.json | backend/data/logs.json |

选择理由：三级项目演示环境无需并发写入与多用户隔离，JSON 文件方案零依赖、可复查、可随源码复原，且与 MySQL 的"表-行"结构一一对应。

## 二、等价 MySQL 8.0 建表 SQL（设计文档，供迁移/复现）

```sql
CREATE DATABASE IF NOT EXISTS station_llm DEFAULT CHARSET utf8mb4;
USE station_llm;

-- 会话表
CREATE TABLE conversations (
  id           VARCHAR(40) PRIMARY KEY,       -- sess_xxx
  title        VARCHAR(64)  NOT NULL,
  summary      TEXT,                          -- 压缩后的历史摘要
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 消息表（与会话一对多）
CREATE TABLE messages (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  session_id    VARCHAR(40) NOT NULL,
  role          ENUM('user','assistant','system') NOT NULL,
  content       TEXT NOT NULL,
  send_time     VARCHAR(24),
  FOREIGN KEY (session_id) REFERENCES conversations(id)
);

-- 知识库文档表
CREATE TABLE kb_documents (
  id         VARCHAR(40) PRIMARY KEY,         -- kb_xxx
  name       VARCHAR(255) NOT NULL,
  size       INT NOT NULL,
  chunk_count INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 知识库片段表（含向量，二进制存储）
CREATE TABLE kb_chunks (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  doc_id      VARCHAR(40) NOT NULL,
  chunk_idx   INT NOT NULL,
  chunk_text  TEXT NOT NULL,
  embedding   JSON,                            -- MySQL 8.0 JSON 列存向量
  FOREIGN KEY (doc_id) REFERENCES kb_documents(id)
);

-- RAG 问答记录表
CREATE TABLE kb_qa_history (
  id          VARCHAR(40) PRIMARY KEY,
  question    VARCHAR(500) NOT NULL,
  answer      TEXT NOT NULL,
  sources     JSON,
  ask_time    VARCHAR(24)
);

-- 情感分析记录表
CREATE TABLE harness_history (
  id          VARCHAR(40) PRIMARY KEY,
  review_text VARCHAR(500) NOT NULL,
  result      JSON,                            -- sentiment/confidence/aspects/entities/summary/need_review
  traces      JSON,
  create_time VARCHAR(24)
);

-- AI 寄件解析记录表
CREATE TABLE ship_history (
  id          VARCHAR(40) PRIMARY KEY,
  raw_text    VARCHAR(500) NOT NULL,
  result      JSON,                            -- 寄件单结构化字段
  create_time VARCHAR(24)
);
```

## 三、测试数据（不少于 8 条）

以下测试数据已随功能演示写入对应 JSON 文件（他人运行项目并执行一次演示即可复现）：

```json
[
  { "表": "conversations", "id": "sess_mx0fji3yg0qp", "title": "接口自测", "messages": 2 },
  { "表": "messages",  "session_id": "sess_mx0fji3yg0qp", "role": "user",      "content": "你好，取件码是什么？一句话回答。" },
  { "表": "messages",  "session_id": "sess_mx0fji3yg0qp", "role": "assistant", "content": "取件码是取包裹时需要输入的一串数字和字母，用于验证您的身份。" },
  { "表": "kb_documents", "id": "kb_mx0fkg5lyn9q", "name": "驿站须知.txt", "chunk_count": 1 },
  { "表": "kb_chunks",    "doc_id": "kb_mx0fkg5lyn9q", "chunk_text": "邻里驿站取件须知：1.营业时间8:00-22:00 2.凭取件码取件 3.免费存放3天…", "embedding_dim": 1024 },
  { "表": "kb_qa_history", "id": "qa_mx0fkh2651c0", "question": "驿站几点开门？", "answer": "营业时间为每天 8:00-22:00。[来源1]" },
  { "表": "harness_history", "id": "ha_mx0fkfzqx3du", "review_text": "物流太慢了等了一周，不过包装挺好的，味道也不错。", "result": { "sentiment": "positive", "confidence": 0.85, "aspects": ["物流","包装","口味"] } },
  { "表": "ship_history",  "id": "sh_mx0fjmd3wtn3", "raw_text": "帮我寄一箱零食给我妈…", "result": { "receiver_name": "妈妈", "receiver_phone": "13912345678", "item_type": "食品", "weight_kg": 5 } }
]
```

## 变更记录
- 2026-11-28 初版：确定 JSON 轻量存储方案，完成 7 张等价表设计与 SQL，补入 8 条测试数据。
