# 邻里驿站（仿菜鸟驿站）

- 姓名：吴一鸣
- 学号：24002120305

## 项目简介

「邻里驿站」是一个仿菜鸟驿站的校园快递驿站全栈项目（移动端网站）。
前台 1:1 复刻菜鸟驿站五个核心页面（首页/发现/寄件券/消息/我的），
后台实现包裹、用户、寄件订单三实体的增删改查与数据仪表盘，
并接入大模型能力（AI 客服、知识库问答 RAG、评论情感分析、AI 智能寄件）。

## 技术架构

- 前端：原生 HTML5 / CSS3 / JavaScript（ES5+），iconfont 字体图标 + 内联 SVG，无任何 CDN
- 后端：Node.js + Express（RESTful + MVC），所有接口以 /api/ 为前缀，端口 8305
- 数据库：MySQL 8.0（wym_users / wym_packages / wym_orders / wym_messages / wym_ai_sessions / wym_ai_messages / wym_kb_docs 七张表）
- AI：Express 中间层代理调用大模型 API（硅基流动），API Key 仅存于 backend/.env，未配置密钥时自动降级为本地规则引擎

## 本地运行步骤

1. 导入数据库：修改 backend/.env 中数据库配置后执行 `node backend/scripts/wym_init_db.js`
2. 安装依赖：`cd backend && npm i`
3. 启动服务：双击根目录 `wym_start_backend.bat`（或 `cd backend && npm start`）
4. 访问：浏览器打开 http://localhost:8305
5. 测试账号：wuyiming / wuyiming510

## 页面清单（前台 13 页 + 后台 1 页）

首页 index、发现 discover、寄件券 send、消息 message、我的 profile、
包裹列表 list、包裹详情 package_detail（URL 传参）、登录 login、注册 register、
AI 客服 ai_chat、知识库问答 ai_kb、评论分析 ai_review、AI 智能寄件 ai_address、后台管理 admin

## 项目规则

见根目录 AGENTS.md（wym_ 前缀命名约定、目录约定、记录文件约定）。
