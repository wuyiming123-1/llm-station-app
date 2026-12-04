/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * MySQL 连接池：凭据统一从 backend/.env 读取
 * （变量名：DB_USER / DB_PASSWORD / DB_HOST / DB_NAME）
 */
const mysql = require('mysql2/promise');

const wym_pool = mysql.createPool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = wym_pool;
