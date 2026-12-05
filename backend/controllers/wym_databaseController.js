/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 数据库控制器：测试 MySQL 连接
 */
const mysql = require('mysql2/promise');

// POST /api/db/connect 测试数据库连接
// 表单字段留空时，自动回退使用 backend/.env 中的默认凭据（凭据不落入前端代码）
async function wym_connect(req, res) {
  const wym_useEnv = !req.body.user && !req.body.password;
  const wym_user = req.body.user || process.env.DB_USER;
  const wym_password = req.body.password || process.env.DB_PASSWORD;
  const wym_host = req.body.host || process.env.DB_HOST || 'localhost';
  const wym_database = req.body.database || '';

  if (!wym_user || !wym_password) {
    return res.json({ code: 1, msg: '用户名和密码不能为空', data: null });
  }

  try {
    const wym_conn = await mysql.createConnection({
      host: wym_host,
      user: wym_user,
      password: wym_password,
      database: wym_database || undefined,
      connectTimeout: 5000,
      allowPublicKeyRetrieval: true // MySQL8 caching_sha2_password 认证需要（仅课程作业本地环境）
    });

    const [wym_verRows] = await wym_conn.query('SELECT VERSION() AS version');
    const [wym_dbRows] = await wym_conn.query('SHOW DATABASES');
    await wym_conn.end();

    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        host: wym_host,
        user: wym_user,
        database: wym_database || '(未指定)',
        version: wym_verRows[0].version,
        credentialsSource: wym_useEnv ? 'env' : 'input',
        databases: wym_dbRows.map(function (r) { return r.Database; })
      }
    });
  } catch (wym_err) {
    res.json({ code: 1, msg: '数据库连接失败: ' + wym_err.message, data: null });
  }
}

module.exports = { wym_connect };
