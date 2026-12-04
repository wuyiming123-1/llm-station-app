/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：登录鉴权中间件 —— 校验请求头 wym_token，未登录返回 401
 */
const { wym_query } = require('../models/wym_db');

async function wym_auth(req, res, next) {
  const wym_token = req.headers['wym_token'] || '';
  if (!wym_token) {
    return res.status(401).json({ code: 401, msg: '未登录，请先登录', data: null });
  }
  try {
    const [wym_rows] = await wym_query('SELECT id, username, phone, points, coupons FROM wym_users WHERE token = ?', [wym_token]);
    if (wym_rows.length === 0) {
      return res.status(401).json({ code: 401, msg: '登录状态已失效，请重新登录', data: null });
    }
    req.wym_user = wym_rows[0];
    next();
  } catch (wym_err) {
    console.error('wym: 鉴权失败 =', wym_err.message);
    res.status(500).json({ code: 500, msg: '服务器错误', data: null });
  }
}

module.exports = { wym_auth };
