/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：数据库连接测试控制器
 */
const mysql = require('mysql2/promise');

// 测试 MySQL 连接：POST /api/wym_db_connect
// 请求体：{ username, password }，主机与库名取自 .env
async function wym_db_connect(req, res) {
  const wym_username = (req.body && req.body.username || '').trim();
  const wym_password = req.body && req.body.password;

  if (!wym_username || wym_password === undefined || wym_password === '') {
    return res.json({ code: 1, msg: '请输入用户名和密码', data: null });
  }

  try {
    const wym_conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: wym_username,
      password: wym_password,
      allowPublicKeyRetrieval: true
    });
    const [wym_rows] = await wym_conn.query('SELECT VERSION() AS version');
    await wym_conn.end();
    console.log('wym: 数据库连接成功, 用户 =', wym_username);
    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: { user: wym_username, version: wym_rows[0].version }
    });
  } catch (wym_err) {
    console.error('wym: 数据库连接失败 =', wym_err.message);
    res.json({
      code: 2,
      msg: '数据库连接失败：' + wym_err.message,
      data: null
    });
  }
}

module.exports = { wym_db_connect };
