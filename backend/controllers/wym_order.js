/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：寄件订单控制器 —— 创建订单 / 我的订单列表
 */
const { wym_query } = require('../models/wym_db');

function wym_ok(res, msg, data) { res.json({ code: 0, msg, data }); }
function wym_fail(res, code, msg) { res.json({ code, msg, data: null }); }

// 寄件类型与起步价
const WYM_TYPES = {
  '特惠寄': 8.5,
  '到站寄': 10,
  '寄大件': 45,
  '到柜寄': 6.5
};

// 创建寄件订单：POST /api/orders/create（需登录）{ type, from_addr, to_addr, weight }
async function wym_create(req, res) {
  const { type, from_addr, to_addr, weight } = req.body || {};
  if (!WYM_TYPES[type]) {
    return wym_fail(res, 1, '寄件类型不合法');
  }
  if (!from_addr || !to_addr) {
    return wym_fail(res, 2, '请填写寄件地址和收件地址');
  }
  const wym_weight = parseFloat(weight);
  if (!wym_weight || wym_weight <= 0 || wym_weight > 50) {
    return wym_fail(res, 3, '重量需在 0-50kg 之间');
  }
  try {
    const wym_order_no = 'WY' + Date.now() + Math.floor(Math.random() * 900 + 100);
    // 运费估算：起步价 + 续重
    const wym_price = (WYM_TYPES[type] + Math.max(0, Math.ceil(wym_weight - 1)) * 2).toFixed(2);
    await wym_query(
      'INSERT INTO wym_orders (user_id, order_no, type, from_addr, to_addr, weight, price) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.wym_user.id, wym_order_no, type, from_addr, to_addr, wym_weight, wym_price]
    );
    console.log('wym: 寄件订单创建 =', wym_order_no);
    wym_ok(res, '下单成功，快递员将尽快上门揽收', { order_no: wym_order_no, price: Number(wym_price) });
  } catch (wym_err) {
    console.error('wym: 订单创建失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

// 我的订单：GET /api/orders/list（需登录）
async function wym_list(req, res) {
  try {
    const [wym_rows] = await wym_query(
      `SELECT id, order_no, type, from_addr, to_addr, weight, price, status, created_at
       FROM wym_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
      [req.wym_user.id]
    );
    wym_ok(res, 'ok', { total: wym_rows.length, list: wym_rows });
  } catch (wym_err) {
    console.error('wym: 订单查询失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

module.exports = { wym_create, wym_list };
