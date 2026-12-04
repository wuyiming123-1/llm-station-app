/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 统计控制器：仪表盘图表数据（通过数据访问层，全部来自真实统计）
 */
const wym_store = require('../models/wym_store');

// GET /api/admin/stat/overview 仪表盘统计（需登录）
async function wym_overview(req, res) {
  try {
    const data = await wym_store.stats();
    res.json({ code: 0, msg: 'ok', data });
  } catch (err) {
    res.json({ code: 1, msg: '统计失败: ' + err.message, data: null });
  }
}

module.exports = { wym_overview };
