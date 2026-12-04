<!--
姓名：吴一鸣 | 学号：24002120305
时间：2026-12-04 | 大模型：GLM-5.3-FlashX
-->

# README.md —— 邻里驿站 LLM 应用（三级项目）

> 学号：24002120305　姓名：吴一鸣　班级：电子商务24003班
> 课程：高级网页设计I · LLM应用设计

在《邻里驿站》全栈三级项目（**自选题**，模仿菜鸟裹裹的社区快递驿站 App）基础上，采用前后端分离架构接入大语言模型 API，实现 **四类 AI 功能**：

| 功能 | 页面 | 说明 |
|---|---|---|
| ① 基础 AI 聊天 | ai-chat.html | 多轮上下文、会话持久化、历史压缩（Token预算）、流式输出、Markdown渲染、可中断 |
| ② 知识库管理 RAG | kb.html | TXT/PDF 上传、解析切分、向量化入库、Top-4 检索、带引用来源问答 |
| ③ Harness 结构化输出 | analysis.html | 商业评论情感分类 → 约定 JSON 结构 → 提示词 + 解析校验 + 失败重试 + 关键词兜底 |
| ④ AI 寄件助手（自选题） | ai-send.html | 自然语言描述 → 寄件单 JSON → 自动填单，缺失字段高亮提示 |

另有 evidence.html 回放后端终端的 LLM 请求/响应日志（取证页）。

## 项目结构

```
├── frontend/          # 前端（原生 HTML/CSS/JS，禁止第三方库与 CDN）
│   ├── css/  js/  fonts/  images/
│   └── index.html     # 首页（项目导航，canvas 背景动画）
├── backend/           # 后端（Node.js + Express，RESTful + MVC）
│   ├── app.js         # 入口，端口固定 8305，/api/ 前缀
│   ├── config/  routes/  controllers/  models/
│   ├── .env           # 数据库与密钥配置（不入库）
│   ├── wym_interface.md   # 接口文档（追加式）
│   └── wym_database.md    # 数据库重建 SQL 记录（追加式）
├── 网站前端源码/       # 模仿参考：原项目前端源码
└── 后端源码/           # 模仿参考：原项目后端源码
```

## 环境要求

- Node.js ≥ 18（需内置 fetch）
- MySQL 8.x（数据库与建表 SQL 见 `backend/wym_database.md`）
- 硅基流动（SiliconFlow）API Key（免费额度即可）

## 启动步骤

```bash
# 0. 切换 npm 国内镜像（首次）
npm config set registry https://registry.npmmirror.com

# 1. 安装依赖并启动（端口固定 8305）
cd backend
npm i express cors mysql2 dotenv
npm start

# 2. 浏览器访问（前端由 express.static 托管，无需单独起服务）
http://localhost:8305/
```

## 配置说明

- 数据库凭据：编辑 `backend/.env`（变量名 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`，该文件已加入 .gitignore）
- 大模型密钥：编辑 `backend/.env`
  - `LLM_API_KEY=你的Key`
  - `LLM_BASE_URL=https://api.siliconflow.cn/v1`
  - `LLM_MODEL=Qwen/Qwen2.5-7B-Instruct`
  - `LLM_EMBED_MODEL=BAAI/bge-large-zh-v1.5`

## 统一约定

- 后端统一 JSON 响应格式 `{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功
- 所有接口以 `/api/` 为前缀，`cors` 中间件开放全部跨域（仅用于课程作业）
- CSS 类名、JS 变量/函数名、数据库表及字段命名一律以 `wym_` 开头
- 前端把服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）

## 接口与数据库文档

- 接口文档：[backend/wym_interface.md](backend/wym_interface.md)
- 数据库重建 SQL：[backend/wym_database.md](backend/wym_database.md)

## 安全说明

- API Key 与数据库密码仅保存在 `backend/.env`（已加入 .gitignore），代码与提交记录中不含密钥。

## 提示词与工程记录

- 提示词记录：`wuyiming_prompt.md`（时间 | 提示词全文 | 大模型名称）
- 协作规范：`AGENTS.md`
