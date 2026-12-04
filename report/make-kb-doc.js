// 生成知识库测试文档：驿站知识库.docx（内容覆盖营业时间等常见问答）
const fs = require("fs");
const path = require("path");
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require("docx");

function zh(text, opts) {
  opts = opts || {};
  return new TextRun(Object.assign({
    text: text,
    font: { ascii: "Arial", hAnsi: "Arial", eastAsia: "Microsoft YaHei" }
  }, opts));
}
function p(text, opts) {
  return new Paragraph({
    children: [zh(text, opts)],
    spacing: { after: 120 }
  });
}
function h(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [zh(text, { bold: true, size: 28 })],
    spacing: { before: 200, after: 120 }
  });
}

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: { ascii: "Arial", hAnsi: "Arial", eastAsia: "Microsoft YaHei" }, size: 24 }
      }
    }
  },
  sections: [{
    properties: {
      page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }
    },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [zh("邻里驿站服务须知", { bold: true, size: 36 })],
        spacing: { after: 240 }
      }),
      h("一、营业时间"),
      p("邻里驿站营业时间为每天上午 8:00 到晚上 22:00，全年无休，节假日照常营业。"),
      p("午间不休息，营业时间内均可取件和寄件。每日取件高峰期为 18:00 至 20:00，高峰期取件可能需要短暂排队，建议错峰前往。"),
      h("二、取件须知"),
      p("包裹到达驿站后，系统会自动发送取件码到您的手机。取件时向工作人员出示取件码，或使用出库码在智能货柜自助取件。"),
      p("包裹免费保管 3 天，超过 3 天未取件将按每天 0.5 元收取保管费，累计不超过 5 元。"),
      h("三、寄件须知"),
      p("支持国内普通快递寄件，首重 1 公斤 8 元起，续重每公斤 2 元，具体价格以驿站前台公示为准。"),
      p("贵重物品、易碎物品请提前告知工作人员并保价。禁运物品（易燃易爆、液体电池类受限物品）不予收寄。"),
      h("四、丢损理赔"),
      p("如包裹出现丢失或破损，请在取件时当场拍照留证并联系驿站工作人员，24 小时内可发起理赔申请，3 个工作日内完成审核赔付。"),
      h("五、联系方式"),
      p("驿站服务电话：400-800-8325。服务监督与投诉可拨打上述电话或通过小程序在线客服反馈。")
    ]
  }]
});

Packer.toBuffer(doc).then(function (buf) {
  const out = path.join(__dirname, "驿站知识库.docx");
  fs.writeFileSync(out, buf);
  console.log("OK:", out, buf.length, "bytes");
});
