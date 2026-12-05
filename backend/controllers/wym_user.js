/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：用户控制器 —— 注册 / 登录 / 个人信息 / 消息中心
 */
const crypto = require('crypto');
const { wym_query } = require('../models/wym_db');

function wym_sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function wym_ok(res, msg, data) { res.json({ code: 0, msg, data }); }
function wym_fail(res, code, msg) { res.json({ code, msg, data: null }); }

// 生成登录令牌：用户名 + 时间戳 + 盐 做 SHA-256
function wym_make_token(username) {
  return crypto.createHash('sha256').update(username + Date.now() + 'wym_salt_24002120305').digest('hex');
}

// 注册：POST /api/user/register { username, password, phone }
async function wym_register(req, res) {
  const { username, password, phone } = req.body || {};
  // 极简规则：2-20 位字母 / 数字 / 下划线 / 中文
  if (!username || !/^[a-zA-Z0-9_\u4e00-\u9fa5]{2,20}$/.test(username)) {
    return wym_fail(res, 1, '用户名需 2-20 位字母 / 数字 / 下划线 / 中文');
  }
  if (!password || password.length < 6) {
    return wym_fail(res, 2, '密码长度不能少于 6 位');
  }
  if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
    return wym_fail(res, 3, '手机号格式不正确');
  }
  try {
    const [wym_exists] = await wym_query('SELECT id FROM wym_users WHERE username = ?', [username]);
    if (wym_exists.length > 0) {
      return wym_fail(res, 4, '用户名已被注册');
    }
    const wym_token = wym_make_token(username);
    await wym_query(
      'INSERT INTO wym_users (username, password, phone, token) VALUES (?, ?, ?, ?)',
      [username, wym_sha256(password), phone || '', wym_token]
    );
    const [wym_rows] = await wym_query('SELECT id, username, phone, points, coupons, token FROM wym_users WHERE username = ?', [username]);
    console.log('wym: 注册成功 =', username);
    wym_ok(res, '注册成功', wym_rows[0]);
  } catch (wym_err) {
    console.error('wym: 注册失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

// 登录：POST /api/user/login { username, password }
async function wym_login(req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return wym_fail(res, 1, '请输入用户名和密码');
  }
  try {
    const [wym_rows] = await wym_query('SELECT * FROM wym_users WHERE username = ?', [username]);
    let u;
    if (wym_rows.length === 0) {
      // 极简演示模式：账号不存在时自动注册并登录（课程作业演示用）
      await wym_query(
        'INSERT INTO wym_users (username, password, phone, points, coupons) VALUES (?, ?, \'\', 0, 0)',
        [username, wym_sha256(password)]
      );
      const [wym_new] = await wym_query('SELECT * FROM wym_users WHERE username = ?', [username]);
      u = wym_new[0];
      console.log('wym: 新用户自动注册并登录 =', username);
    } else {
      u = wym_rows[0];
    }
    const wym_token = wym_make_token(u.username);
    await wym_query('UPDATE wym_users SET token = ? WHERE id = ?', [wym_token, u.id]);
    console.log('wym: 登录成功 =', u.username);
    wym_ok(res, '登录成功', { id: u.id, username: u.username, phone: u.phone, points: u.points, coupons: u.coupons, token: wym_token });
  } catch (wym_err) {
    console.error('wym: 登录失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

// 个人信息：GET /api/user/profile（需登录）
async function wym_profile(req, res) {
  wym_ok(res, 'ok', {
    id: req.wym_user.id,
    username: req.wym_user.username,
    phone: req.wym_user.phone,
    points: req.wym_user.points,
    coupons: req.wym_user.coupons
  });
}

// 退出登录：POST /api/user/logout（需登录）
async function wym_logout(req, res) {
  await wym_query('UPDATE wym_users SET token = ? WHERE id = ?', ['', req.wym_user.id]);
  wym_ok(res, '已退出登录', null);
}

// 消息中心列表：GET /api/user/messages（需登录）
async function wym_messages(req, res) {
  try {
    const [wym_rows] = await wym_query(
      'SELECT id, category, icon, title, summary, created_at FROM wym_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [req.wym_user.id]
    );
    wym_ok(res, 'ok', { total: wym_rows.length, list: wym_rows });
  } catch (wym_err) {
    console.error('wym: 消息查询失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

module.exports = { wym_register, wym_login, wym_profile, wym_logout, wym_messages };
