/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 统计控制器：仪表盘图表数据（全部来自数据库真实统计）
 */
const wym_db = require('../config/wym_db');

// GET /api/admin/stat/overview 仪表盘统计（需登录）
async function wym_overview(req, res) {
  try {
    const [counts] = await wym_db.query(
      `SELECT
         (SELECT COUNT(*) FROM wym_user) AS userCount,
         (SELECT COUNT(*) FROM wym_parcel) AS parcelCount,
         (SELECT COUNT(*) FROM wym_comment) AS commentCount,
         (SELECT COUNT(*) FROM wym_category) AS categoryCount`);
    // 各分类包裹数量（图表1：柱状图）
    const [categoryCounts] = await wym_db.query(
      `SELECT c.name, COUNT(p.id) AS count FROM wym_category c
       LEFT JOIN wym_parcel p ON p.category_id = c.id
       GROUP BY c.id, c.name ORDER BY c.sort ASC`);
    // 近 7 天入库包裹数（图表2：折线图）
    const [weekAdds] = await wym_db.query(
      `SELECT DATE_FORMAT(created_at, '%m-%d') AS day, COUNT(*) AS count
       FROM wym_parcel
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY day ORDER BY day ASC`);
    // 待取件/已取件（图表3：环形图用）
    const [statusCounts] = await wym_db.query(
      `SELECT status, COUNT(*) AS count FROM wym_parcel GROUP BY status`);
    res.json({
      code: 0,
      msg: 'ok',
      data: {
        userCount: counts[0].userCount,
        parcelCount: counts[0].parcelCount,
        commentCount: counts[0].commentCount,
        categoryCount: counts[0].categoryCount,
        categoryCounts,
        weekAdds,
        statusCounts
      }
    });
  } catch (err) {
    res.json({ code: 1, msg: '统计失败: ' + err.message, data: null });
  }
}

module.exports = { wym_overview };
