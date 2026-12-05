/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 分类控制器：分类列表（通过数据访问层，支持双数据源）
 */
const wym_store = require('../models/wym_store');

// GET /api/category/list 全部分类（按 sort 升序）
async function wym_categoryList(req, res) {
  try {
    const list = await wym_store.listCategories();
    res.json({ code: 0, msg: 'ok', data: { list } });
  } catch (err) {
    res.json({ code: 1, msg: '查询失败: ' + err.message, data: null });
  }
}

module.exports = { wym_categoryList };
