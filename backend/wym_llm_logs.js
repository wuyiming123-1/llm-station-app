/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：LLM 调用日志 —— 内存环形缓冲（最多 300 条），
 *       记录每次大模型请求/响应（含降级模式），供前端「LLM调用日志（终端取证）」页面展示
 */
const WYM_LOGS = [];
const WYM_MAX = 300;

// tag: chat(聊天) / rag(知识库) / analyze(情感分析) / address(AI寄件)
// type: request / response
function wym_llm_log(tag, type, payload) {
  const wym_entry = {
    id: 'lg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    time: new Date().toLocaleString('zh-CN', { hour12: false }),
    type: type,
    tag: tag,
    payload: payload
  };
  WYM_LOGS.push(wym_entry);
  if (WYM_LOGS.length > WYM_MAX) WYM_LOGS.shift();
  console.log('wym: [LLM-' + type + '][' + tag + ']', JSON.stringify(payload).slice(0, 300));
}

// 查询：按 tag 过滤（全部时不过滤），返回最新在前
function wym_logs_list(tag, limit) {
  let wym_list = tag && tag !== 'all'
    ? WYM_LOGS.filter(l => l.tag === tag)
    : WYM_LOGS.slice();
  wym_list = wym_list.slice().reverse();
  const wym_n = Math.min(parseInt(limit) || 60, WYM_MAX);
  return { total: wym_list.length, list: wym_list.slice(0, wym_n) };
}

module.exports = { wym_llm_log, wym_logs_list };
