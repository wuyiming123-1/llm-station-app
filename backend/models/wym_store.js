/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 数据访问层工厂：根据环境变量 WYM_DATA_SOURCE 选择数据源
 * - mysql（默认）：真实 MySQL 数据库（本地开发/课程演示）
 * - memory：内置内存测试数据（用于云端部署等无 MySQL 环境）
 */
let wym_store;
if ((process.env.WYM_DATA_SOURCE || 'mysql').toLowerCase() === 'memory') {
  wym_store = require('./wym_memory_store');
} else {
  wym_store = require('./wym_mysql_store');
}

module.exports = wym_store;
