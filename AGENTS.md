# AGENTS.md —— 项目协作规范（邻里驿站 LLM 应用）

## 项目信息
- 学号：24002120305 姓名：吴一鸣 班级：电子商务24003班
- 课程：高级网页设计I（52001CC0DM） 实验名称：LLM应用设计
- 后端端口固定为 8325（学号后三位）

## 目录约定
```
llm-station-app/
├── frontend/          # 前端（原生 HTML/CSS/JS，禁止第三方框架与CDN）
│   ├── index.html     # 邻里驿站主应用（8个路由页）
│   ├── ai-chat.html   # 功能一：AI智能客服（多轮对话）
│   ├── kb.html        # 功能二：知识库RAG（上传/检索问答）
│   ├── analysis.html  # 功能三：Harness评论情感分类
│   ├── ai-send.html   # 功能四：AI寄件助手（自选题）
│   ├── evidence.html  # LLM调用日志终端取证页
│   ├── css/ js/       # 公共样式与脚本
│   └── images/        # 站点图片资源
├── backend/
│   ├── server.js      # Express入口（端口8325，静态托管frontend）
│   ├── routes/        # ai.js / rag.js / harness.js / ship.js
│   ├── lib/           # llm.js（LLM封装）/ logger.js / store.js
│   ├── data/          # JSON数据文件（会话/知识库/历史/日志）
│   └── .env           # 密钥与配置（禁止提交、禁止写入本文件）
├── shots/             # 运行截图（报告取证）
└── report/            # 报告生成脚本与产出
```

## 硬性规则
1. 前端只使用原生 HTML/CSS/JavaScript，不引入任何第三方框架和 CDN 链接。
2. 所有后端接口以 `/api/` 为前缀，统一响应格式 `{ "code": 0, "msg": "提示信息", "data": {} }`，code=0 表示成功。
3. API Key 只能保存在 `backend/.env`，变量名为 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`；`.env` 必须加入 `.gitignore`；凭据不得出现在代码与本文件中。
4. 前端所有请求与响应的数据必须输出到浏览器控制台（console.log / console.error）。
5. 后端将发给 LLM 的请求体与响应体打印到终端（lib/logger.js），同时落盘供 evidence.html 回放取证。
6. 新建页面必须在 frontend/index.html 追加超链接入口，任意页面之间跳转不超过两次点击。
7. 数据层采用 JSON 文件轻量存储（等价实现数据表持久化），表结构设计见 backend/yuan_database.md。
8. 每次向 AI 发出开发指令后，向项目根目录 yuanlei_prompt.md 追加：时间 | 提示词全文 | 大模型名称。
9. 接口与数据结构每次变更，追加到 backend/yuan_interface.md 与 backend/yuan_database.md。

## 命名约定
- 主应用内新增 DOM/函数沿用 `wuyiming_` 前缀；AI 功能页使用 `ym_` 前缀。
