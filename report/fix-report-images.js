// 修复报告docx中的截图：替换坏图 + 同步修正显示尺寸（只改截图，不动文字）
// 用法：node fix-report-images.js
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const SRC = String.raw`c:\Users\18121\.trae-cn\attachments\c89b8e55-9028-4389-87ef-a416ced8859c_0a398a32-e421-4411-8028-e1bc943bd9a1_24002120305-吴一鸣.docx`;
const OUT = String.raw`d:\web前端设计\wymck\111\llm-station-app\24002120305-吴一鸣.docx`;
const SHOT = String.raw`c:\Users\18121\AppData\Local\Temp\trae\screenshots`;

// rId -> [mediaFile, 新截图路径]
const map = {
  rId5:  ["image2.jpeg", path.join(SHOT, "screenshot_home_top.jpg")],          // 图2 首页
  rId6:  ["image3.jpeg", path.join(SHOT, "screenshot_home_scrolled_B.jpg")],   // 图3 快捷功能入口
  rId7:  ["image4.jpeg", path.join(SHOT, "screenshot_admin.jpg")],             // 图4 后台管理
  rId8:  ["image5.png",  path.join(SHOT, "screenshot_view1_first_qa.jpg")],    // 图5a 聊天
  rId9:  ["image6.png",  path.join(SHOT, "screenshot_view2_second_qa.jpg")],   // 图5b 聊天
  rId10: ["image7.jpeg", path.join(SHOT, "01_knowledge_qa.jpg")],              // 图6 RAG
  rId11: ["image8.jpeg", path.join(SHOT, "02_analysis_result.jpg")],           // 图7 情感
  rId12: ["image9.jpeg", path.join(SHOT, "03_ai_send_form.jpg")],              // 图8 填单
  rId14: ["image11.jpeg", path.join(SHOT, "rag_request_final.jpg")],           // 图10 终端请求
};

// 读取图片像素尺寸（jpeg SOF / png IHDR）
function dims(file) {
  const b = fs.readFileSync(file);
  if (b[0] === 0x89 && b[1] === 0x50) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  let i = 2;
  while (i < b.length - 8) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)
      return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error("dims fail " + file);
}

fs.copyFileSync(SRC, OUT);

// 1) 准备临时媒体文件（png 需要转换格式）
const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "media-"));
const prepared = {}; // mediaFile -> {file, w, h}
for (const [rid, [media, src]] of Object.entries(map)) {
  const [w, h] = dims(src);
  let file = src;
  if (media.endsWith(".png")) {
    file = path.join(tmp, media);
    execSync(`powershell -NoProfile -Command "Add-Type -AssemblyName System.Drawing; $i=[System.Drawing.Image]::FromFile('${src.replace(/'/g, "''")}'); $i.Save('${file.replace(/'/g, "''")}',[System.Drawing.Imaging.ImageFormat]::Png); $i.Dispose()"`);
  }
  prepared[rid] = { media, file, w, h };
  console.log(`${rid} <- ${path.basename(src)} ${w}x${h}`);
}

// 2) 用 PowerShell 完成 zip 内替换 + document.xml extent 修正
const psLines = [];
psLines.push(`
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open('${OUT.replace(/'/g, "''")}', 'Update')
$doc = $zip.GetEntry('word/document.xml')
$sr = New-Object System.IO.StreamReader($doc.Open(), [Text.Encoding]::UTF8)
$xml = $sr.ReadToEnd(); $sr.Close()
`);

for (const [rid, it] of Object.entries(prepared)) {
  const CX = Math.round(6.04 * 914400); // 统一 6.04in 宽
  const CY = Math.round(CX * it.h / it.w);
  // 找到包含该 rId 的 drawing 块，替换其中的 wp:extent 与 a:ext
  psLines.push(`
$idx = $xml.IndexOf('r:embed="${rid}"')
if ($idx -lt 0) { throw 'rId ${rid} not found' }
$s = $xml.LastIndexOf('<w:drawing', $idx)
$e = $xml.IndexOf('</w:drawing>', $idx) + '</w:drawing>'.Length
$block = $xml.Substring($s, $e - $s)
$block = [regex]::Replace($block, '<wp:extent cx="\\d+" cy="\\d+"/>', '<wp:extent cx="${CX}" cy="${CY}"/>')
$block = [regex]::Replace($block, '<a:ext cx="\\d+" cy="\\d+"/>', '<a:ext cx="${CX}" cy="${CY}"/>')
$xml = $xml.Substring(0, $s) + $block + $xml.Substring($e)
`);
}
psLines.push(`
$doc.Delete()
$ne = $zip.CreateEntry('word/document.xml')
$sw = New-Object System.IO.StreamWriter($ne.Open(), (New-Object Text.UTF8Encoding($false)))
$sw.Write($xml); $sw.Close()
`);

for (const it of Object.values(prepared)) {
  psLines.push(`
$old = $zip.GetEntry('word/media/${it.media}')
if ($old) { $old.Delete() }
$me = $zip.CreateEntry('word/media/${it.media}')
$fs = [IO.File]::OpenRead('${it.file.replace(/'/g, "''")}')
$fs.CopyTo($me.Open()); $fs.Close()
`);
}
psLines.push(`$zip.Dispose(); Write-Host 'PATCH OK'`);

const psFile = path.join(tmp, "patch.ps1");
fs.writeFileSync(psFile, "\ufeff" + psLines.join("\n"), "utf8");
execSync(`powershell -NoProfile -ExecutionPolicy Bypass -File "${psFile}"`, { stdio: "inherit" });
fs.rmSync(tmp, { recursive: true, force: true });
console.log("DONE:", OUT, fs.statSync(OUT).size, "bytes");
