/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：MySQL 连接池封装，供各控制器统一使用
 */
const mysql = require('mysql2/promise');

const wym_pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'wym_db',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  // MySQL 8 caching_sha2_password 认证需要（本地课程作业环境）
  allowPublicKeyRetrieval: true
});

// 统一查询方法
function wym_query(sql, params) {
  return wym_pool.execute(sql, params || []);
}

module.exports = { wym_pool, wym_query };
