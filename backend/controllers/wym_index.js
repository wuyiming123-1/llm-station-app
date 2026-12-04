/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：控制器层示例 —— 健康检查
 */

// 统一 JSON 响应格式：{ code, msg, data }
function wym_health(req, res) {
  res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      name: 'wym-backend',
      time: new Date().toISOString()
    }
  });
}

module.exports = { wym_health };
