# yuanlei_prompt.md —— AI 开发指令记录（时间 | 提示词全文 | 大模型名称）

2026-11-28 20:30 | 我要做一个"邻里驿站"LLM应用三级项目，基于已有的模仿菜鸟裹裹的8页面原生HTML站点，按实验指导书完成四类AI功能：基础AI聊天（多轮+历史压缩）、知识库RAG（文件上传+检索问答）、Harness评论情感分类JSON、AI寄件助手（自然语言解析寄件单）。后端Node.js+Express端口8325，密钥放.env（LLM_API_KEY/LLM_BASE_URL/LLM_MODEL），统一响应{code,msg,data}，接口前缀/api/，前端原生JS无框架，console.log输出请求响应，数据层用JSON文件轻量存储并在文档中给出等价MySQL建表SQL。 | GLM-5.3-Flash（Trae内置）

2026-11-28 20:45 | 编写后端：lib/llm.js封装chat/completions（流式SSE+非流式）与embeddings调用；routes/ai.js实现会话管理（增删改查）与/api/ai/chat，消息落库，历史消息按Token预算1800裁剪，超过2600自动调用模型压缩为摘要写回会话；routes/rag.js实现multer上传TXT/PDF（pdf-parse解析）、400字切分重叠60、BAAI/bge-large-zh-v1.5向量化、余弦Top-4检索、带[来源n]引用问答；routes/harness.js按指导书代码2的JSON结构实现评论情感分类，字段类型校验失败自动重试一次并关键词兜底；routes/ship.js实现寄件需求自然语言解析为寄件单JSON，手机号11位校验、缺失字段missing重算。 | GLM-5.3-Flash

2026-11-28 21:00 | 编写前端四个AI页面：ai-chat.html（会话抽屉、气泡、Enter发送Shift+Enter换行、流式打字、停止中断、Markdown渲染、控制台日志镜像抽屉）；kb.html（上传进度状态、文档列表删除、问答带引用来源、历史记录）；analysis.html（三个示例、情感徽章置信度进度条、维度标签、实体抽取、JSON高亮、重试/兜底提示）；ai-send.html（自然语言→自动填表、缺失字段黄色高亮、AI建议提示、提交校验）。公共脚本ai-common.js负责console.log镜像、fetch封装、Markdown渲染、JSON高亮。所有AI入口加入index.html（首页快捷区、消息页邻里问问、我的页我的客服、寄件页AI寄件、后台管理AI工具区）。 | GLM-5.3-Flash

2026-11-28 21:15 | 修复：harness路由挂载前缀（/api/analyze → /api）；multer中文文件名latin1乱码转UTF-8；补充evidence.html终端取证页回放/api/logs真实日志。 | GLM-5.3-Flash
2026-12-02 13:40 | 首页按菜鸟APP首页截图一比一复原：蓝色头部搜索栏+取包裹/寄包裹/同城闪送/出库码四图标、裹酱积分/万人团/欢乐赢红包/菜鸟回收/更多五宫格卡片、周三领8元券包横幅、查收5/寄退0+运输中/近日签收/全部包裹分组列表，底部五图标Tab栏不变，其余页面不变 | GLM-5.3-Flash
2026-12-02 14:00 | 发布GitHub Pages：根目录加index.html跳转frontend/index.html + .nojekyll | GLM-5.3-Flash
2026-12-02 17:10 | GitHub Pages在线版AI功能不可用+知识库不支持Word：1) ai-common.js增加浏览器直连模式（检测后端不可达→前端模拟全部API+直连硅基流动，Key弹窗输入存localStorage）；2) ai-chat.html直连SSE流式；3) kb.html支持.docx上传（前端DecompressionStream解析/后端zlib解析） | GLM-5.3-Flash
