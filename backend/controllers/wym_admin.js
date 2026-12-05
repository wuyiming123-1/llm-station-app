/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：管理后台控制器 —— 三个实体（包裹/用户/寄件订单）的增删改查、搜索、分页与仪表盘统计
 * 全部接口需携带登录 token（由路由层 wym_auth 中间件统一拦截）
 */
const { wym_query } = require('../models/wym_db');

function wym_ok(res, msg, data) { res.json({ code: 0, msg, data }); }
function wym_fail(res, code, msg) { res.json({ code, msg, data: null }); }

// ============ 仪表盘统计：GET /api/admin/stats ============
async function wym_stats(req, res) {
  try {
    const [wym_pkg_status] = await wym_query(
      "SELECT status, COUNT(*) AS num FROM wym_packages GROUP BY status"
    );
    // 近 7 天每日新增包裹数
    const [wym_daily] = await wym_query(
      `SELECT DATE(created_at) AS day, COUNT(*) AS num FROM wym_packages
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY DATE(created_at) ORDER BY day`
    );
    const [wym_user_num] = await wym_query('SELECT COUNT(*) AS num FROM wym_users');
    const [wym_order_num] = await wym_query('SELECT COUNT(*) AS num FROM wym_orders');
    const [wym_revenue] = await wym_query(
      "SELECT IFNULL(SUM(price), 0) AS total FROM wym_orders WHERE status != 'cancelled'"
    );
    const [wym_order_type] = await wym_query(
      'SELECT type, COUNT(*) AS num FROM wym_orders GROUP BY type'
    );
    // 仪表盘四宫格：今日入库 / 今日出库 / 待取件 / 累计包裹
    const [wym_today_in] = await wym_query(
      'SELECT COUNT(*) AS num FROM wym_packages WHERE created_at >= CURDATE()'
    );
    const [wym_today_out] = await wym_query(
      "SELECT COUNT(*) AS num FROM wym_packages WHERE status = 'signed' AND signed_at >= CURDATE()"
    );
    const [wym_pending] = await wym_query(
      "SELECT COUNT(*) AS num FROM wym_packages WHERE status = 'pending'"
    );
    const [wym_pkg_total] = await wym_query('SELECT COUNT(*) AS num FROM wym_packages');
    const [wym_recent_pending] = await wym_query(
      "SELECT id, tracking_no, company, phone_tail, status, station FROM wym_packages WHERE status = 'pending' ORDER BY created_at DESC LIMIT 3"
    );
    wym_ok(res, 'ok', {
      pkg_status: wym_pkg_status,
      daily_packages: wym_daily,
      user_num: wym_user_num[0].num,
      order_num: wym_order_num[0].num,
      revenue: Number(wym_revenue[0].total),
      order_type: wym_order_type,
      today_in: wym_today_in[0].num,
      today_out: wym_today_out[0].num,
      pending_num: wym_pending[0].num,
      pkg_total: wym_pkg_total[0].num,
      recent_pending: wym_recent_pending
    });
  } catch (wym_err) {
    console.error('wym: 统计查询失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

// ============ 通用列表（搜索 + 分页）============
// GET /api/admin/packages?page=1&size=10&kw=xxx
async function wym_pkg_list(req, res) {
  await wym_entity_list(req, res, 'wym_packages',
    ['tracking_no', 'company', 'status_desc'],
    'id, tracking_no, company, status, status_desc, phone_tail, station, signed_at, created_at');
}

async function wym_user_list(req, res) {
  const wym_page = Math.max(1, parseInt(req.query.page) || 1);
  const wym_size = Math.min(50, Math.max(1, parseInt(req.query.size) || 10));
  const wym_kw = (req.query.kw || '').trim();
  try {
    const [wym_total_rows] = await wym_query('SELECT COUNT(*) AS total FROM wym_users');
    const [wym_rows] = await wym_query(
      `SELECT id, username, phone, points, coupons, created_at FROM wym_users
       ORDER BY id LIMIT ? OFFSET ?`, [wym_size, (wym_page - 1) * wym_size]);
    wym_ok(res, 'ok', { total: wym_total_rows[0].total, page: wym_page, size: wym_size, list: wym_rows });
  } catch (wym_err) {
    console.error('wym: 用户列表失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

async function wym_order_list(req, res) {
  await wym_entity_list(req, res, 'wym_orders',
    ['order_no', 'type', 'from_addr', 'to_addr'],
    'id, order_no, type, from_addr, to_addr, weight, price, status, created_at');
}

async function wym_entity_list(req, res, wym_table, wym_fields, wym_cols) {
  const wym_page = Math.max(1, parseInt(req.query.page) || 1);
  const wym_size = Math.min(50, Math.max(1, parseInt(req.query.size) || 10));
  const wym_kw = (req.query.kw || '').trim();
  let wym_where = '';
  const wym_params = [];
  if (wym_kw) {
    wym_where = 'WHERE ' + wym_fields.map(f => `${f} LIKE ?`).join(' OR ');
    wym_params.push(...wym_fields.map(() => `%${wym_kw}%`));
  }
  try {
    const [wym_total_rows] = await wym_query(`SELECT COUNT(*) AS total FROM ${wym_table} ${wym_where}`, wym_params);
    const [wym_rows] = await wym_query(
      `SELECT ${wym_cols} FROM ${wym_table} ${wym_where} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...wym_params, wym_size, (wym_page - 1) * wym_size]
    );
    wym_ok(res, 'ok', { total: wym_total_rows[0].total, page: wym_page, size: wym_size, list: wym_rows });
  } catch (wym_err) {
    console.error('wym: 后台列表失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

// ============ 包裹实体：新增 / 修改 / 删除 ============
async function wym_pkg_add(req, res) {
  const { user_id, tracking_no, company, status, status_desc, phone_tail } = req.body || {};
  if (!tracking_no || !company) {
    return wym_fail(res, 1, '运单号和快递公司不能为空');
  }
  try {
    const [wym_dup] = await wym_query('SELECT id FROM wym_packages WHERE tracking_no = ?', [tracking_no]);
    if (wym_dup.length > 0) return wym_fail(res, 2, '运单号已存在');
    await wym_query(
      'INSERT INTO wym_packages (user_id, tracking_no, company, status, status_desc, phone_tail) VALUES (?, ?, ?, ?, ?, ?)',
      [user_id || 1, tracking_no, company, status || 'transporting', status_desc || '', phone_tail || '']
    );
    wym_ok(res, '新增包裹成功', null);
  } catch (wym_err) { console.error('wym: 新增包裹失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

async function wym_pkg_update(req, res) {
  const wym_id = parseInt(req.params.id);
  const { company, status, status_desc, phone_tail, station } = req.body || {};
  if (!wym_id) return wym_fail(res, 1, '缺少 id');
  try {
    await wym_query(
      'UPDATE wym_packages SET company = ?, status = ?, status_desc = ?, phone_tail = ?, station = ? WHERE id = ?',
      [company || '中通快递', status || 'transporting', status_desc || '', phone_tail || '', station || '邻里驿站', wym_id]
    );
    wym_ok(res, '修改包裹成功', null);
  } catch (wym_err) { console.error('wym: 修改包裹失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

async function wym_pkg_delete(req, res) {
  await wym_entity_delete(req, res, 'wym_packages');
}

// ============ 用户实体：新增 / 修改 / 删除 ============
async function wym_user_add(req, res) {
  const { username, password, phone } = req.body || {};
  if (!username || !password || password.length < 6) {
    return wym_fail(res, 1, '用户名不能为空且密码不少于 6 位');
  }
  try {
    const [wym_dup] = await wym_query('SELECT id FROM wym_users WHERE username = ?', [username]);
    if (wym_dup.length > 0) return wym_fail(res, 2, '用户名已存在');
    await wym_query('INSERT INTO wym_users (username, password, phone) VALUES (?, SHA2(?, 256), ?)',
      [username, password, phone || '']);
    wym_ok(res, '新增用户成功', null);
  } catch (wym_err) { console.error('wym: 新增用户失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

async function wym_user_update(req, res) {
  const wym_id = parseInt(req.params.id);
  const { phone, points, coupons } = req.body || {};
  if (!wym_id) return wym_fail(res, 1, '缺少 id');
  try {
    await wym_query('UPDATE wym_users SET phone = ?, points = ?, coupons = ? WHERE id = ?',
      [phone || '', parseInt(points) || 0, parseInt(coupons) || 0, wym_id]);
    wym_ok(res, '修改用户成功', null);
  } catch (wym_err) { console.error('wym: 修改用户失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

async function wym_user_delete(req, res) {
  await wym_entity_delete(req, res, 'wym_users');
}

// ============ 订单实体：新增 / 修改 / 删除 ============
async function wym_order_add(req, res) {
  const { user_id, type, from_addr, to_addr, weight, price } = req.body || {};
  if (!from_addr || !to_addr) return wym_fail(res, 1, '寄件与收件地址不能为空');
  try {
    const wym_order_no = 'WY' + Date.now() + Math.floor(Math.random() * 900 + 100);
    await wym_query(
      'INSERT INTO wym_orders (user_id, order_no, type, from_addr, to_addr, weight, price) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [user_id || 1, wym_order_no, type || '特惠寄', from_addr, to_addr, parseFloat(weight) || 1, parseFloat(price) || 0]
    );
    wym_ok(res, '新增订单成功', { order_no: wym_order_no });
  } catch (wym_err) { console.error('wym: 新增订单失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

async function wym_order_update(req, res) {
  const wym_id = parseInt(req.params.id);
  const { type, status, price } = req.body || {};
  if (!wym_id) return wym_fail(res, 1, '缺少 id');
  try {
    await wym_query('UPDATE wym_orders SET type = ?, status = ?, price = ? WHERE id = ?',
      [type || '特惠寄', status || 'pending', parseFloat(price) || 0, wym_id]);
    wym_ok(res, '修改订单成功', null);
  } catch (wym_err) { console.error('wym: 修改订单失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

async function wym_order_delete(req, res) {
  await wym_entity_delete(req, res, 'wym_orders');
}

// 通用删除
async function wym_entity_delete(req, res, wym_table) {
  const wym_id = parseInt(req.params.id);
  if (!wym_id) return wym_fail(res, 1, '缺少 id');
  try {
    const [wym_result] = await wym_query(`DELETE FROM ${wym_table} WHERE id = ?`, [wym_id]);
    if (wym_result.affectedRows === 0) return wym_fail(res, 2, '记录不存在');
    wym_ok(res, '删除成功', null);
  } catch (wym_err) { console.error('wym: 删除失败 =', wym_err.message); wym_fail(res, 500, '服务器错误'); }
}

module.exports = {
  wym_stats,
  wym_pkg_list, wym_pkg_add, wym_pkg_update, wym_pkg_delete,
  wym_user_list, wym_user_add, wym_user_update, wym_user_delete,
  wym_order_list, wym_order_add, wym_order_update, wym_order_delete
};
