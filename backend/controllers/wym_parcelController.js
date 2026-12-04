/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 包裹控制器：分页列表 / 详情(URL传id) / 关键词搜索 / 分类列表
 */
const wym_db = require('../config/wym_db');

// 统一的分页参数解析
function wym_parsePage(query) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const size = Math.min(50, Math.max(1, parseInt(query.size) || 6));
  return { page, size, offset: (page - 1) * size };
}

// GET /api/parcel/list?categoryId=&page=&size= 包裹分页列表
async function wym_list(req, res) {
  const { page, size, offset } = wym_parsePage(req.query);
  const categoryId = parseInt(req.query.categoryId) || 0;
  const where = categoryId > 0 ? 'WHERE p.category_id = ' + categoryId : '';
  try {
    const [totalRows] = await wym_db.query(`SELECT COUNT(*) AS total FROM wym_parcel p ${where}`);
    const [list] = await wym_db.query(
      `SELECT p.id, p.title, p.sender, p.pickup_code, p.weight, p.price, p.status,
              p.image, p.views, p.created_at, c.name AS category_name
       FROM wym_parcel p LEFT JOIN wym_category c ON p.category_id = c.id
       ${where} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [size, offset]
    );
    res.json({ code: 0, msg: 'ok', data: { total: totalRows[0].total, page, size, list } });
  } catch (err) {
    res.json({ code: 1, msg: '查询失败: ' + err.message, data: null });
  }
}

// GET /api/parcel/detail?id=1 包裹详情（含评论与相关推荐）
async function wym_detail(req, res) {
  const id = parseInt(req.query.id);
  if (!id) {
    return res.json({ code: 1, msg: '缺少参数 id', data: null });
  }
  try {
    const [rows] = await wym_db.query(
      `SELECT p.*, c.name AS category_name FROM wym_parcel p
       LEFT JOIN wym_category c ON p.category_id = c.id WHERE p.id = ?`,
      [id]
    );
    if (rows.length === 0) {
      return res.json({ code: 1, msg: '包裹不存在', data: null });
    }
    // 浏览量 +1
    await wym_db.query('UPDATE wym_parcel SET views = views + 1 WHERE id = ?', [id]);
    const parcel = rows[0];
    parcel.views += 1;
    // 评论列表（含用户昵称）
    const [comments] = await wym_db.query(
      `SELECT m.id, m.content, m.rating, m.created_at, u.nickname
       FROM wym_comment m LEFT JOIN wym_user u ON m.user_id = u.id
       WHERE m.parcel_id = ? ORDER BY m.created_at DESC`,
      [id]
    );
    // 相关推荐：同分类其他包裹
    const [related] = await wym_db.query(
      `SELECT id, title, image, price FROM wym_parcel
       WHERE category_id = ? AND id != ? ORDER BY views DESC LIMIT 4`,
      [parcel.category_id, id]
    );
    res.json({ code: 0, msg: 'ok', data: { parcel, comments, related } });
  } catch (err) {
    res.json({ code: 1, msg: '查询失败: ' + err.message, data: null });
  }
}

// GET /api/parcel/search?kw=xxx&page=1&size=6 关键词搜索（标题/描述/寄件人）
async function wym_search(req, res) {
  const { page, size, offset } = wym_parsePage(req.query);
  const kw = (req.query.kw || '').trim();
  if (!kw) {
    return res.json({ code: 1, msg: '请输入搜索关键词', data: null });
  }
  const like = '%' + kw + '%';
  try {
    const [totalRows] = await wym_db.query(
      `SELECT COUNT(*) AS total FROM wym_parcel
       WHERE title LIKE ? OR description LIKE ? OR sender LIKE ?`,
      [like, like, like]
    );
    const [list] = await wym_db.query(
      `SELECT p.id, p.title, p.sender, p.pickup_code, p.price, p.status,
              p.image, p.views, p.created_at, c.name AS category_name
       FROM wym_parcel p LEFT JOIN wym_category c ON p.category_id = c.id
       WHERE p.title LIKE ? OR p.description LIKE ? OR p.sender LIKE ?
       ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [like, like, like, size, offset]
    );
    res.json({ code: 0, msg: 'ok', data: { total: totalRows[0].total, page, size, kw, list } });
  } catch (err) {
    res.json({ code: 1, msg: '搜索失败: ' + err.message, data: null });
  }
}

module.exports = { wym_list, wym_detail, wym_search };
