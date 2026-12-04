// backend/lib/logger.js —— 统一日志：终端打印（取证）+ 落盘（/api/logs 页面回放）
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const LOG_FILE = path.join(DATA_DIR, 'logs.json');

function loadLogs() {
  try {
    return JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
  } catch (e) { return []; }
}

function saveLogs(logs) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(LOG_FILE, JSON.stringify(logs.slice(-200), null, 2));
  } catch (e) { /* 落盘失败不影响主流程 */ }
}

function log(type, tag, payload) {
  const entry = {
    id: Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    time: new Date().toLocaleString('zh-CN', { hour12: false }),
    type: type,           // request / response / error / info
    tag: tag,             // chat / rag / harness / ship / embed
    payload: payload
  };
  const line = '[' + entry.time + '] [' + type.toUpperCase() + '] [' + tag + '] ' + JSON.stringify(payload);
  if (type === 'error') console.error(line);
  else console.log(line);
  const logs = loadLogs();
  logs.push(entry);
  saveLogs(logs);
  return entry;
}

module.exports = { log, loadLogs };
