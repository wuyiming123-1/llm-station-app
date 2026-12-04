/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 包裹控制器：分页列表 / 详情(URL传id) / 关键词搜索（通过数据访问层，支持双数据源）
 */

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
  try {
    const data = await require('../models/wym_store').listParcels({ categoryId, offset, limit: size });
    res.json({ code: 0, msg: 'ok', data: { total: data.total, page, size, list: data.list } });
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
    const store = require('../models/wym_store');
    const parcel = await store.parcelById(id);
    if (!parcel) {
      return res.json({ code: 1, msg: '包裹不存在', data: null });
    }
    // 浏览量 +1
    await store.incrementViews(id);
    parcel.views += 1;
    const comments = await store.parcelComments(id);
    const related = await store.relatedParcels(parcel.category_id, id);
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
  try {
    const data = await require('../models/wym_store').searchParcels(kw, { offset, limit: size });
    res.json({ code: 0, msg: 'ok', data: { total: data.total, page, size, kw, list: data.list } });
  } catch (err) {
    res.json({ code: 1, msg: '搜索失败: ' + err.message, data: null });
  }
}

module.exports = { wym_list, wym_detail, wym_search };
