/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：LLM 调用日志页逻辑 —— 鉴权拦截、按方向筛选、终端 JSON 着色渲染、刷新
 */
(function () {
  // 鉴权拦截：未登录直接跳登录页
  if (!wym_get_token()) {
    console.error('wym: 日志页未登录，跳转登录页');
    location.href = 'login.html?from=' + encodeURIComponent('llm_logs.html');
    return;
  }

  const WYM_TAG_CN = { chat: '聊天', rag: 'RAG', analyze: '情感分析', address: 'AI寄件' };
  let wym_tag = 'all';

  // JSON 语法着色（key/字符串/数字/布尔）
  function wym_hl_json(json_str) {
    return json_str
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"([^"]+)":/g, '<span class="wym_t_key">"$1"</span>:')
      .replace(/: "([^"]*)"/g, ': <span class="wym_t_str">"$1"</span>')
      .replace(/: (-?\d+\.?\d*)/g, ': <span class="wym_t_num">$1</span>')
      .replace(/: (true|false|null)/g, ': <span class="wym_t_bool">$1</span>')
      .replace(/"mode": "fallback"/g, '<span class="wym_t_key">"mode"</span>: <span class="wym_t_mode_fb">"fallback"</span>')
      .replace(/"mode": "llm"/g, '<span class="wym_t_key">"mode"</span>: <span class="wym_t_mode_llm">"llm"</span>');
  }

  function wym_render(logs) {
    const body = document.getElementById('wym_terminal_body');
    if (!logs.length) {
      body.innerHTML = '<span class="wym_llmlog_empty">暂无调用日志 —— 去「AI客服 / 知识库 / 评论分析 / AI寄件」发起一次调用，即可在此看到终端取证记录</span>';
      return;
    }
    body.innerHTML = logs.map(function (l) {
      const label = l.type === 'request' ? 'REQUEST ' : 'RESPONSE';
      const label_cls = l.type === 'request' ? 'wym_t_req' : 'wym_t_resp';
      const tag = WYM_TAG_CN[l.tag] || l.tag;
      return '[<span class="wym_t_time">' + l.time + '</span>] [<span class="' + label_cls + '">' + label + '</span>] [<span class="wym_t_tag">' + tag + '</span>] ' +
        wym_hl_json(JSON.stringify(l.payload, null, 2));
    }).join('\n\n');
  }

  async function wym_load() {
    const res = await wym_api('/ai/logs?tag=' + wym_tag + '&limit=60');
    if (res.code === 401) return;
    if (res.code !== 0) {
      console.error('wym: 日志加载失败', res);
      document.getElementById('wym_terminal_body').textContent = '日志加载失败：' + res.msg;
      return;
    }
    console.log('wym: LLM 日志 =', res.data);
    wym_render(res.data.list);
  }

  // 筛选切换
  document.getElementById('wym_llmlog_tags').addEventListener('click', function (e) {
    if (!e.target.dataset.tag) return;
    document.querySelectorAll('.wym_llmlog_tag').forEach(t => t.classList.remove('wym_active'));
    e.target.classList.add('wym_active');
    wym_tag = e.target.dataset.tag;
    wym_load();
  });

  document.getElementById('wym_llmlog_refresh').addEventListener('click', wym_load);

  wym_load();
})();
