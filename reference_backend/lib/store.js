// backend/lib/store.js —— 轻量 JSON 文件持久化（数据层，等价实现指导书中的数据表持久化）
// 表结构设计见 backend/yuan_database.md（含等价 MySQL 建表 SQL）
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

function readTable(name, defaultValue) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name + '.json'), 'utf8'));
  } catch (e) { return defaultValue; }
}

function writeTable(name, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, name + '.json'), JSON.stringify(value, null, 2));
}

function newId(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

module.exports = { readTable, writeTable, newId };
