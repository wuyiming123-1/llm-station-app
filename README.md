# README.md —— 邻里驿站 LLM 应用（三级项目）

> 学号：24002120305　姓名：吴一鸣　班级：电子商务24003班
> 课程：高级网页设计I · LLM应用设计

在《邻里驿站》全栈三级项目（模仿菜鸟裹裹的社区快递驿站 App）基础上，采用前后端分离架构接入大语言模型 API，实现 **四类 AI 功能**：

| 功能 | 页面 | 说明 |
|---|---|---|
| ① 基础 AI 聊天 | ai-chat.html | 多轮上下文、会话持久化、历史压缩（Token预算）、流式输出、Markdown渲染、可中断 |
| ② 知识库管理 RAG | kb.html | TXT/PDF 上传、解析切分、向量化入库、Top-4 检索、带引用来源问答 |
| ③ Harness 结构化输出 | analysis.html | 商业评论情感分类 → 约定 JSON 结构 → 提示词 + 解析校验 + 失败重试 + 关键词兜底 |
| ④ AI 寄件助手（自选题） | ai-send.html | 自然语言描述 → 寄件单 JSON → 自动填单，缺失字段高亮提示 |

另有 evidence.html 回放后端终端的 LLM 请求/响应日志（取证页）。

## 环境要求
- Node.js ≥ 24（需内置 fetch）
- 硅基流动（SiliconFlow）API Key（免费额度即可）

## 启动步骤
```bash
# 1. 配置密钥：编辑 backend/.env
#    LLM_API_KEY=你的Key
#    LLM_BASE_URL=https://api.siliconflow.cn/v1
#    LLM_MODEL=Qwen/Qwen2.5-7B-Instruct
#    LLM_EMBED_MODEL=BAAI/bge-large-zh-v1.5

# 2. 安装依赖并启动（端口固定 8325）
cd backend
npm install
npm start

# 3. 浏览器访问（前端由 express.static 托管，无需单独起服务）
http://localhost:8325/
```

## 使用流程
1. 登录页任意 11 位手机号 + 任意验证码登录；
2. 首页快捷区"AI智能客服"、消息页"邻里问问·AI"、我的页"我的客服" → AI 聊天；
3. 寄件页宫格"AI寄件" → AI 寄件助手；
4. 后台管理（首页"更多"）→ AI 智能工具：知识库 / 评论分析 / AI客服 / AI寄件 / LLM调用日志。

## 接口文档
见 [backend/yuan_interface.md](backend/yuan_interface.md)；数据层设计见 [backend/yuan_database.md](backend/yuan_database.md)。

## 安全说明
- API Key 仅保存在 `backend/.env`（已加入 .gitignore），前端代码与提交记录中不含密钥。
- 后端统一响应格式 `{code, msg, data}`，接口前缀 `/api/`，允许跨域。

## 提示词与工程记录
- 提示词记录：`yuanlei_prompt.md`（时间 | 提示词全文 | 大模型名称）
- 协作规范：`AGENTS.md`
