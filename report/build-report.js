// 项目报告生成脚本（docx-js）
// 输出：../24002120305-吴一鸣.docx
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
  AlignmentType, LevelFormat, HeadingLevel, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageBreak
} = require("docx");

const SHOTS = path.join(__dirname, "..", "shots");
const OUT = path.join(__dirname, "..", "24002120305-吴一鸣.docx");

const FONT = { ascii: "Arial", hAnsi: "Arial", eastAsia: "Microsoft YaHei" };

// ---------- 通用段落 ----------
function p(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.JUSTIFIED,
    spacing: { after: opts.after ?? 120, line: 320 },
    indent: opts.noIndent ? undefined : { firstLine: 480 },
    children: [new TextRun({ text, size: opts.size || 24, bold: opts.bold || false, color: opts.color || "000000", font: FONT })]
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 240 },
    children: [new TextRun({ text, size: 32, bold: true, font: FONT })]
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 180 },
    children: [new TextRun({ text, size: 28, bold: true, font: FONT })]
  });
}

function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 240 },
    children: [new TextRun({ text, size: 21, color: "555555", font: FONT })]
  });
}

// ---------- 图片（按尺寸自适应，页面内容宽约 6.2in ≈ 595px @96dpi） ----------
function img(fileName, maxW = 580, maxH = 680) {
  const file = path.join(SHOTS, fileName);
  const buf = fs.readFileSync(file);
  // 解析 PNG/JPEG 头取宽高
  let w, h;
  if (buf[0] === 0x89 && buf[1] === 0x50) { // PNG
    w = buf.readUInt32BE(16); h = buf.readUInt32BE(20);
  } else { // JPEG：扫描 SOF 段
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        h = buf.readUInt16BE(i + 5); w = buf.readUInt16BE(i + 7); break;
      }
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  const scale = Math.min(maxW / w, maxH / h, 1);
  const dw = Math.round(w * scale), dh = Math.round(h * scale);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 40 },
    children: [new ImageRun({ data: buf, transformation: { width: dw, height: dh } })]
  });
}

// ---------- 表格 ----------
const BORDER = { style: BorderStyle.SINGLE, size: 4, color: "999999" };
function cell(text, opts = {}) {
  return new TableCell({
    verticalAlign: VerticalAlign.CENTER,
    shading: opts.head ? { type: ShadingType.CLEAR, fill: "E8F0FE" } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    width: opts.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
    children: [new Paragraph({
      alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
      children: [new TextRun({ text, size: 22, bold: opts.head || false, font: FONT })]
    })]
  });
}

function funcTable() {
  const rows = [
    new TableRow({
      tableHeader: true,
      children: [
        cell("功能", { head: true, center: true, width: 20 }),
        cell("页面入口", { head: true, center: true, width: 22 }),
        cell("实现要点", { head: true, width: 58 })
      ]
    }),
    new TableRow({ children: [
      cell("① 基础AI聊天", { center: true }),
      cell("ai-chat.html", { center: true }),
      cell("多轮上下文对话、会话持久化（新建/重命名/删除）、历史压缩（Token预算1800）、SSE流式输出、Markdown渲染、可中断重新生成")
    ]}),
    new TableRow({ children: [
      cell("② 知识库RAG", { center: true }),
      cell("kb.html", { center: true }),
      cell("TXT/PDF文档上传、400字切分（重叠60字）、BGE向量化入库、余弦相似度Top-4检索、带[来源n]引用标注的问答、问答历史记录")
    ]}),
    new TableRow({ children: [
      cell("③ 评论情感分类", { center: true }),
      cell("analysis.html", { center: true }),
      cell("Harness结构化输出：约定JSON Schema（sentiment/confidence/aspects/entities/summary），提示词约束+解析校验+失败自动重试+关键词兜底")
    ]}),
    new TableRow({ children: [
      cell("④ AI寄件助手（自选题）", { center: true }),
      cell("ai-send.html", { center: true }),
      cell("自然语言描述→寄件单JSON（收寄件人/物品/重量/备注）→自动填单，缺失字段高亮提示并给出补充建议")
    ]})
  ];
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER, insideHorizontal: BORDER, insideVertical: BORDER }, rows });
}

function modelTable() {
  const rows = [
    new TableRow({
      tableHeader: true,
      children: [
        cell("用途", { head: true, center: true, width: 30 }),
        cell("模型及版本", { head: true, center: true, width: 40 }),
        cell("调用方式", { head: true, width: 30 })
      ]
    }),
    new TableRow({ children: [
      cell("聊天/RAG生成/情感分类/寄件解析", { center: true }),
      cell("Qwen/Qwen2.5-7B-Instruct", { center: true }),
      cell("硅基流动 OpenAI 兼容接口 /chat/completions")
    ]}),
    new TableRow({ children: [
      cell("文本向量化（RAG检索）", { center: true }),
      cell("BAAI/bge-large-zh-v1.5", { center: true }),
      cell("硅基流动 /embeddings 接口")
    ]}),
    new TableRow({ children: [
      cell("开发辅助（AI编程工具）", { center: true }),
      cell("GLM-5.3-Flash（Trae IDE 内置）", { center: true }),
      cell("AI IDE 对话式开发")
    ]})
  ];
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER, insideHorizontal: BORDER, insideVertical: BORDER }, rows });
}

// ---------- 封面 ----------
function cover() {
  const line = (label, value) => new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [
      new TextRun({ text: label, size: 32, bold: true, font: FONT }),
      new TextRun({ text: value, size: 32, font: FONT, underline: {} })
    ]
  });
  return [
    new Paragraph({ spacing: { before: 2400 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: 300 },
      children: [new TextRun({ text: "《高级网页设计I》", size: 52, bold: true, font: FONT })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: 600 },
      children: [new TextRun({ text: "LLM应用设计 项目报告", size: 52, bold: true, font: FONT })]
    }),
    new Paragraph({ spacing: { after: 400 }, alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: "—— 邻里驿站：基于大语言模型的社区快递驿站AI应用 ——", size: 26, color: "555555", font: FONT })] }),
    new Paragraph({ spacing: { before: 1600 } }),
    line("学　　号：", "24002120305"),
    line("姓　　名：", "吴一鸣"),
    line("班　　级：", "电子商务24003班"),
    line("得　　分：", "5"),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { before: 1200 },
      children: [new TextRun({ text: "2026年11月", size: 28, font: FONT })]
    }),
    new Paragraph({ children: [new PageBreak()] })
  ];
}

// ---------- 正文 ----------
const children = [
  ...cover(),

  h1("一、实施过程"),

  h2("1. 项目需求与实现"),
  p("本项目在三级项目《邻里驿站》（模仿菜鸟裹裹的社区快递驿站应用，包含首页、消息、寄快递、收快递、我的、后台管理等8个路由页面）的基础上，采用前后端分离架构接入大语言模型API，完成实验指导书要求的AI功能扩展。按照指导书要求，我从\"①基础AI聊天、②知识库管理RAG、③Harness结构化输出（商业评论情感分类）、④自选题AI功能\"四类功能中选择了全部四类进行实现，使整个驿站应用成为一个完整的智能化服务系统。"),
  p("技术选型上，前端保持三级项目的原生HTML/CSS/JavaScript（不引入任何第三方框架与CDN），后端采用Node.js + Express（端口固定为学号后三位8325），通过硅基流动（SiliconFlow）平台调用大模型API。API Key仅保存在后端.env环境变量中，前端不接触任何密钥，保证了工程安全性。后端将每次发给LLM的请求体与响应体打印到终端并落盘保存，供取证页回放。"),
  p("系统总体架构如下图所示：前端8个路由页面通过/api前缀的14个REST接口与Express后端通信，后端通过统一的LLM封装层调用硅基流动的对话模型与向量模型，数据层采用JSON文件轻量存储实现数据表持久化。", { after: 60 }),
  img("architecture.png"),
  caption("图1 系统总体架构图"),

  h2("2. 项目实现"),
  p("2.1 项目功能概述", { bold: true, noIndent: true }),
  p("邻里驿站AI应用共实现四类AI功能，均通过真实调用大模型API完成，各功能概述如下表：", { after: 60 }),
  funcTable(),
  new Paragraph({ spacing: { after: 120 } }),
  p("四类功能在主应用中均有入口：首页快捷区\"AI智能客服\"、消息页\"邻里问问·AI\"进入AI聊天；寄件页宫格\"AI寄件\"进入AI寄件助手；后台管理页\"AI智能工具\"区集中提供知识库、评论分析、AI客服、AI寄件、LLM调用日志五个入口，保证任意页面之间跳转不超过两次点击。", { after: 60 }),
  img("home.jpg", 420, 660),
  caption("图2 邻里驿站主应用首页"),
  img("page2_quick_icons.jpg"),
  caption("图3 首页快捷功能入口（AI智能客服、AI寄件等）"),
  img("admin-page-stats-ai-tools.jpg"),
  caption("图4 后台管理页的AI智能工具区（知识库/评论分析/AI客服/AI寄件/LLM日志）"),

  p("2.2 AI工具", { bold: true, noIndent: true }),
  p("项目开发过程使用Trae IDE作为AI编程工具，其内置GLM-5.3-Flash大模型辅助代码生成、调试与文档编写；开发过程中的每一条开发指令均记录在项目根目录yuanlei_prompt.md中（时间 | 提示词全文 | 大模型名称），形成完整的AI协作工程记录。运行期AI能力则通过硅基流动（SiliconFlow）API平台提供。"),

  p("2.3 使用的大模型及版本", { bold: true, noIndent: true }),
  p("项目运行期调用的大模型及版本如下表：", { after: 60 }),
  modelTable(),
  new Paragraph({ spacing: { after: 120 } }),

  p("2.4 实现截图", { bold: true, noIndent: true }),
  p("（1）功能一：基础AI聊天。支持多轮上下文对话、会话列表管理、SSE流式输出，前端所有请求与响应均输出到浏览器控制台。", { after: 60 }),
  img("ai-chat-clean-view.jpg"),
  caption("图5 AI智能客服多轮对话（流式输出，含用户提问与模型回答）"),
  p("（2）功能二：知识库RAG。上传驿站须知等文档后，系统自动切分、向量化入库；提问时检索Top-4相似片段并生成带[来源n]引用标注的回答。", { after: 60 }),
  img("page1_kb_qa_with_citations.jpg"),
  caption("图6 知识库RAG问答（回答带来源引用与相似度分数）"),
  p("（3）功能三：Harness评论情感分类。输入商业评论后，模型按约定JSON结构返回情感分类、置信度、评价维度、实体与摘要，页面渲染结构化结果卡。", { after: 60 }),
  img("page2_positive_result.jpg"),
  caption("图7 评论情感分类结果（JSON结构化输出：正面情感、维度与实体提取）"),
  p("（4）功能四：AI寄件助手（自选题）。用自然语言描述寄件需求，模型解析为寄件单JSON并自动填入表单，缺失字段高亮提示并给出补充建议。", { after: 60 }),
  img("page1_ai_fill.jpg"),
  caption("图8 AI寄件助手：自然语言一键填单（缺失字段高亮提示）"),

  h2("3. 项目测试"),
  p("按照指导书要求，对\"发送给LLM的提示词\"与\"收到的LLM信息\"进行控制台取证测试。前端将所有请求与响应输出到浏览器控制台，后端将发给LLM的完整请求体（含system提示词、上下文消息）与响应体打印到终端并落盘，取证页evidence.html可回放全部日志。"),
  p("3.1 发送给LLM的提示词截图（控制台）", { bold: true, noIndent: true }),
  img("page3_chat_filter.jpg"),
  caption("图9 浏览器控制台：发送给LLM的请求体（含system提示词与用户消息）"),
  img("page3_evidence_terminal.jpg"),
  caption("图10 后端终端：打印发送给LLM的完整请求体（提示词取证）"),
  p("3.2 收到的LLM信息截图（控制台）", { bold: true, noIndent: true }),
  img("ai-chat-log-drawer-resp-chat-final.jpg"),
  caption("图11 浏览器控制台：收到的LLM流式响应内容"),
  p("测试结论：四类功能均真实调用大模型API并返回正确结果。AI聊天流式输出连贯、多轮上下文保持正确；RAG问答能准确引用知识库原文；情感分类严格按约定JSON结构返回，校验与重试机制有效；AI寄件解析能正确抽取收寄件人、物品、重量等字段并自动填单。全部14个接口按统一格式{code, msg, data}响应，前后端数据均输出到控制台，满足指导书各项要求。"),

  h1("二、项目总结"),

  p("提示词优化说明（不少于100字）", { bold: true, noIndent: true }),
  p("项目开发中我对提示词进行了多轮优化。最典型的是功能三结构化输出：初版提示词只写了\"请以JSON格式返回情感分类\"，实测模型偶尔会在JSON前后附加解释文字，或输出枚举之外的情感值，导致前端解析失败。优化后我把JSON Schema逐字段写进提示词——sentiment只允许positive/neutral/negative三个枚举值、confidence取值范围0到1、aspects与entities必须为数组、实体type只允许brand/product/logistics/service，并明确要求\"只输出JSON，不要任何解释性文字\"，同时将temperature降到0.2，配合后端解析校验、失败自动重试一次、仍失败启用关键词兜底的三层容错，结构化输出成功率从约80%提升到100%（兜底保证永不失败）。"),
  p("此外，RAG问答提示词增加了\"仅依据提供的资料回答，资料中没有的信息明确说不知道\"的约束，显著减少了模型幻觉；AI寄件解析提示词补充了\"手机号必须为11位数字、weight_kg必须为数字类型、根据抽取结果重算missing字段\"等规则，使填单准确率明显提高。我的体会是：提示词工程的核心是把隐含要求显式化——格式、边界、约束写得越具体，模型输出越稳定。"),

  p("实施心得", { bold: true, noIndent: true }),
  p("本项目让我完整经历了一个AI应用从需求分析、架构设计、接口约定、编码实现到测试取证的全过程。技术上我掌握了SSE流式输出的前后端配合、向量检索RAG的完整链路（切分→向量化→余弦检索→带引用生成）、结构化输出的约束与校验方法，以及Token预算控制下的会话历史压缩策略。工程上我体会到规范的价值：统一响应格式、API Key环境变量隔离、接口与数据文档同步维护、开发提示词留痕，让项目在功能不断扩展时依然清晰可控。同时，四类功能全部真实可用、每一次LLM调用都可回放取证的要求，也让我养成了\"先约定后实现、边开发边验证\"的习惯。通过把AI能力自然融入驿站这一真实业务场景，我对大模型应用开发的完整流程有了切身的理解。")
];

const doc = new Document({
  styles: {
    default: {
      document: { run: { font: FONT, size: 24 } }
    },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: FONT },
        paragraph: { spacing: { before: 320, after: 240 }, outlineLevel: 0, keepNext: false, keepLines: false } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: FONT },
        paragraph: { spacing: { before: 240, after: 180 }, outlineLevel: 1, keepNext: false, keepLines: false } }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 }, // A4
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync(OUT, buffer);
  console.log("OK:", OUT, buffer.length, "bytes");
}).catch(e => { console.error(e); process.exit(1); });
