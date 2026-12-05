/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：包裹控制器 —— 分页列表 / 搜索 / 详情 / 首页概览
 */
const { wym_query } = require('../models/wym_db');

function wym_ok(res, msg, data) { res.json({ code: 0, msg, data }); }
function wym_fail(res, code, msg) { res.json({ code, msg, data: null }); }

// 分页列表：GET /api/packages/list?page=1&size=10&status=all
async function wym_list(req, res) {
  const wym_page = Math.max(1, parseInt(req.query.page) || 1);
  const wym_size = Math.min(50, Math.max(1, parseInt(req.query.size) || 10));
  const wym_status = req.query.status || 'all';

  let wym_where = '';
  const wym_params = [];
  if (wym_status && wym_status !== 'all') {
    wym_where = 'WHERE status = ?';
    wym_params.push(wym_status);
  }
  try {
    const [wym_total_rows] = await wym_query(`SELECT COUNT(*) AS total FROM wym_packages ${wym_where}`, wym_params);
    const [wym_rows] = await wym_query(
      `SELECT id, tracking_no, company, status, status_desc, phone_tail, station, signed_at, created_at
       FROM wym_packages ${wym_where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...wym_params, wym_size, (wym_page - 1) * wym_size]
    );
    wym_ok(res, 'ok', { total: wym_total_rows[0].total, page: wym_page, size: wym_size, list: wym_rows });
  } catch (wym_err) {
    console.error('wym: 包裹列表查询失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

// 关键词搜索：GET /api/packages/search?kw=中通&page=1
async function wym_search(req, res) {
  const wym_kw = (req.query.kw || '').trim();
  const wym_page = Math.max(1, parseInt(req.query.page) || 1);
  const wym_size = Math.min(50, Math.max(1, parseInt(req.query.size) || 10));
  if (!wym_kw) {
    return wym_fail(res, 1, '请输入搜索关键词');
  }
  const wym_like = `%${wym_kw}%`;
  try {
    const [wym_total_rows] = await wym_query(
      'SELECT COUNT(*) AS total FROM wym_packages WHERE tracking_no LIKE ? OR company LIKE ? OR status_desc LIKE ?',
      [wym_like, wym_like, wym_like]
    );
    const [wym_rows] = await wym_query(
      `SELECT id, tracking_no, company, status, status_desc, phone_tail, station, signed_at, created_at
       FROM wym_packages WHERE tracking_no LIKE ? OR company LIKE ? OR status_desc LIKE ?
       ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [wym_like, wym_like, wym_like, wym_size, (wym_page - 1) * wym_size]
    );
    wym_ok(res, 'ok', { total: wym_total_rows[0].total, page: wym_page, size: wym_size, kw: wym_kw, list: wym_rows });
  } catch (wym_err) {
    console.error('wym: 包裹搜索失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

// 详情：GET /api/packages/detail?id=1（详情内容多于列表：含用户名与同公司相关包裹）
async function wym_detail(req, res) {
  const wym_id = parseInt(req.query.id);
  if (!wym_id) {
    return wym_fail(res, 1, '缺少包裹 id 参数');
  }
  try {
    const [wym_rows] = await wym_query(
      `SELECT p.*, u.username FROM wym_packages p LEFT JOIN wym_users u ON p.user_id = u.id WHERE p.id = ?`,
      [wym_id]
    );
    if (wym_rows.length === 0) {
      return wym_fail(res, 2, '包裹不存在');
    }
    const [wym_related] = await wym_query(
      'SELECT id, tracking_no, company, status, created_at FROM wym_packages WHERE company = ? AND id != ? ORDER BY created_at DESC LIMIT 3',
      [wym_rows[0].company, wym_id]
    );
    // 物流轨迹（按状态生成节点）
    const wym_track = build_track(wym_rows[0]);
    wym_ok(res, 'ok', { ...wym_rows[0], related: wym_related, track: wym_track });
  } catch (wym_err) {
    console.error('wym: 包裹详情查询失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

// 根据包裹状态生成物流轨迹节点
function build_track(p) {
  const wym_nodes = [];
  wym_nodes.push({ time: fmt(p.created_at), text: '包裹已收入邻里驿站，等待转运' });
  if (p.status === 'transporting' || p.status === 'signed' || p.status === 'returned') {
    wym_nodes.unshift({ time: '', text: p.status_desc || '运输中' });
  }
  if (p.status === 'signed') {
    wym_nodes.unshift({ time: fmt(p.signed_at), text: '已签收 | 从邻里驿站取出' });
  }
  if (p.status === 'returned') {
    wym_nodes.unshift({ time: fmt(p.signed_at), text: '包裹已退回商家' });
  }
  if (p.status === 'pending') {
    wym_nodes.unshift({ time: fmt(p.created_at), text: '已到站，请凭取件码到驿站取件' });
  }
  return wym_nodes;
}

function fmt(d) {
  if (!d) return '';
  const dt = new Date(d);
  const pad = n => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

// 首页概览：GET /api/packages/overview —— 各状态数量与最近包裹
async function wym_overview(req, res) {
  try {
    const [wym_status_rows] = await wym_query(
      "SELECT status, COUNT(*) AS num FROM wym_packages GROUP BY status"
    );
    const [wym_transporting] = await wym_query(
      "SELECT COUNT(*) AS num FROM wym_packages WHERE status = 'transporting'"
    );
    const [wym_recent] = await wym_query(
      `SELECT id, tracking_no, company, status, status_desc, phone_tail, station, signed_at, created_at FROM wym_packages
       WHERE status = 'signed' ORDER BY signed_at DESC LIMIT 4`
    );
    const [wym_total] = await wym_query('SELECT COUNT(*) AS num FROM wym_packages');
    wym_ok(res, 'ok', {
      by_status: wym_status_rows,
      transporting_num: wym_transporting[0].num,
      signed_recent: wym_recent,
      total: wym_total[0].num
    });
  } catch (wym_err) {
    console.error('wym: 概览查询失败 =', wym_err.message);
    wym_fail(res, 500, '服务器错误');
  }
}

module.exports = { wym_list, wym_search, wym_detail, wym_overview };
