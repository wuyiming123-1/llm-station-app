<!--
姓名：吴一鸣 | 学号：24002120305
时间：2026-12-04 | 大模型：GLM-5.3-FlashX
-->

# README.md —— 邻里驿站 LLM 应用（三级项目）

> 学号：24002120305　姓名：吴一鸣　班级：电子商务24003班
> 课程：高级网页设计I · LLM应用设计　　选题：自选题（模仿菜鸟裹裹社区快递驿站App）

- **在线演示（GitHub Pages）**：https://wuyiming123-1.github.io/llm-station-app/ （静态托管 + 前端演示模式，接口由内置数据模拟）
- **在线演示（全功能版）**：https://37nni51soq8z7gt0ams.traesite.cn （云端 Node.js 部署，内存数据源）
- **Git 仓库**：https://github.com/wuyiming123-1/llm-station-app

基于《邻里驿站》的**移动端网站**：前台 9 页 + 后台管理 1 页，Node.js + Express + MySQL 前后端分离，接入大模型实现 AI 智能客服。

## 前台页面（9 个）

| 页面 | 文件 | 说明 |
|---|---|---|
| 首页（一级） | index.html | 轮播图、分类宫格、推荐包裹、页面导航、canvas背景 |
| 列表页（二级） | list.html | tab分类筛选、卡片列表、分页 |
| 详情页（三级） | detail.html | **URL传参 ?id=** 按id加载、评论、相关推荐 |
| 搜索页 | search.html | 关键词搜索、高亮、搜索历史（localStorage）、防抖过滤 |
| 登录页 | login.html | 正则表单校验、token 登录态保持 |
| 注册页 | register.html | 正则校验、注册接口（用户名唯一性） |
| 个人中心 | profile.html | 用户信息、管理员入口、退出登录 |
| AI 智能客服 | ai.html | **LLM 多轮对话**（硅基流动，密钥在后端 .env） |
| 关于项目 | about.html | 项目说明、页面导航 |

后台管理（admin.html）：**仪表盘**（3 个纯 canvas 图表，数据来自统计接口）+ **包裹/分类/用户三实体增删改查**（含搜索、分页），未登录访问统一 401 拦截跳转。

另有 database.html：MySQL 连接测试工具页（凭据走 backend/.env）。

## JavaScript 效果（6 个）与动画（3 类）

1. 轮播图（首页，自动播放+指示点）　2. tab 选项卡（列表分类、后台面板）　3. 搜索过滤（防抖+关键词高亮）　4. 本地存储（搜索历史、token）　5. 表单校验（登录/注册正则）　6. 滚动监听（返回顶部）
动画：canvas 粒子背景（首页）、transition（卡片悬停/轮播切换）、animation（轮播指示点呼吸/消息淡入）。

## 项目结构

```
├── frontend/              # 前端（原生 HTML/CSS/JS，零第三方库、零 CDN）
│   ├── css/  js/  fonts/  images/
│   ├── index.html list.html detail.html search.html
│   ├── login.html register.html profile.html
│   ├── ai.html about.html admin.html database.html
├── backend/               # 后端（Node.js + Express，RESTful + MVC，端口 8305）
│   ├── app.js             # 入口，/api/ 前缀
│   ├── config/ routes/ controllers/ models/ utils/
│   ├── sql/wym_lnyz.sql   # 数据库完整重建脚本（含测试数据）
│   ├── .env               # 数据库与 LLM 密钥（不入库）
│   ├── wym_interface.md   # 接口文档（含请求/响应示例）
│   └── wym_database.md    # 数据库变更 SQL 记录
├── reference_frontend/    # 模仿参考：原项目前端源码
└── reference_backend/     # 模仿参考：原项目后端源码
```

## 环境要求

- Node.js ≥ 18　- MySQL 8.x　- 硅基流动 API Key（AI 客服用，免费额度即可）

## 本地运行步骤

```bash
# 0. 切换 npm 国内镜像（首次）
npm config set registry https://registry.npmmirror.com

# 1. 建库（二选一）
#    a. 命令行导入：mysql -u root -p < backend/sql/wym_lnyz.sql
#    b. 访问 http://localhost:8305/database.html 页面连接后按 wym_database.md 逐条执行

# 2. 安装依赖并启动（端口固定 8305）
cd backend
npm i express cors mysql2 dotenv
npm start        # 或双击根目录 start_backend.bat

# 3. 浏览器访问（前端由 express.static 托管）
http://localhost:8305/
```

## 配置（backend/.env，已加入 .gitignore）

| 变量 | 说明 |
|---|---|
| DB_USER / DB_PASSWORD / DB_HOST / DB_NAME | MySQL 连接 |
| TOKEN_SECRET | 登录 token 签名密钥 |
| LLM_API_KEY / LLM_BASE_URL / LLM_MODEL | 硅基流动大模型（不填则 AI 客服提示未配置） |

## 测试账号

| 角色 | 用户名 | 密码 |
|---|---|---|
| 管理员（可进后台） | wymadmin | admin123456 |
| 普通用户 | wuyiming | wym123456 |

## 接口与数据库文档

- 接口文档（22 个接口，含请求/响应示例）：[backend/wym_interface.md](backend/wym_interface.md)
- 数据库文档（建表+测试数据 SQL，可完整重建）：[backend/wym_database.md](backend/wym_database.md)、[backend/sql/wym_lnyz.sql](backend/sql/wym_lnyz.sql)

## 统一约定

- 统一 JSON 响应 `{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，401 未登录
- 所有接口 `/api/` 前缀，cors 全开放（仅课程作业）
- 类名/变量/函数/表名一律 `wym_` 前缀；文件头注释含姓名/学号/时间
- 图片、iconfont 字体全部本地（frontend/fonts/），禁止 CDN、禁止第三方库
- 前端接口数据与错误输出到浏览器控制台（console.log / console.error）

## 安全说明

- 数据库密码与 API Key 仅存 `backend/.env`（已 gitignore），密码 sha256 加盐存储，登录态使用 HMAC 签名 token。

## 提示词与工程记录

- 提示词记录：`wuyiming_prompt.md`（时间 | 提示词全文 | 大模型名称）
- 协作规范：`AGENTS.md`
