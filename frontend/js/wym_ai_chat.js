/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：AI 客服逻辑 —— 多轮对话、会话列表/切换/删除、加载状态
 */
(function () {
  let wym_session_id = 0;
  const wym_area = document.getElementById('wym_chat_area');
  const wym_input = document.getElementById('wym_chat_input');
  const wym_send_btn = document.getElementById('wym_chat_send');

  // 滚动到底部
  function wym_scroll_bottom() {
    wym_area.scrollTop = wym_area.scrollHeight;
  }

  // 添加一条消息气泡
  function wym_add_bubble(role, text, wym_loading) {
    const div = document.createElement('div');
    div.className = 'wym_chat_msg' + (role === 'user' ? ' wym_msg_me' : '');
    div.innerHTML = '<div class="wym_msg_avatar ' + (role === 'user' ? 'wym_me">🙂' : 'wym_bot">🤖') + '</div>' +
      '<div class="wym_chat_bubble">' +
      (wym_loading ? '<span class="wym_chat_loading"><i></i><i></i><i></i></span>' : text) +
      '</div>';
    wym_area.appendChild(div);
    wym_scroll_bottom();
    return div;
  }

  // ============ 发送消息 ============
  async function wym_send() {
    const text = wym_input.value.trim();
    if (!text) return;
    wym_input.value = '';
    wym_add_bubble('user', text);

    const wym_loading_bubble = wym_add_bubble('assistant', '', true);
    wym_send_btn.disabled = true;

    const wym_res = await wym_api('/ai/chat', {
      method: 'POST',
      body: { sessionId: wym_session_id, content: text }
    });

    wym_loading_bubble.remove();
    wym_send_btn.disabled = false;

    if (wym_res.code === 0) {
      wym_session_id = wym_res.data.sessionId;
      wym_add_bubble('assistant', wym_res.data.reply);
    } else if (wym_res.code !== 401) {
      console.error('wym: AI 回复失败', wym_res);
      wym_add_bubble('assistant', '抱歉，客服开小差了：' + wym_res.msg);
    }
  }

  // Enter 发送 / Shift+Enter 换行
  wym_input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      wym_send();
    }
  });
  wym_send_btn.addEventListener('click', wym_send);

  // ============ 会话管理 ============
  const wym_drawer = document.getElementById('wym_session_drawer');

  document.getElementById('wym_session_btn').addEventListener('click', async function () {
    wym_drawer.classList.add('wym_show');
    const wym_res = await wym_api('/ai/sessions');
    if (wym_res.code === 0) {
      document.getElementById('wym_session_list').innerHTML =
        wym_res.data.list.map(function (s) {
          return '<div class="wym_session_item' + (s.id === wym_session_id ? ' wym_session_active' : '') +
            '" data-id="' + s.id + '"><span>' + s.title + '</span><span class="wym_session_del" data-del="' + s.id + '">删除</span></div>';
        }).join('') || '<div class="wym_empty">暂无历史会话</div>';
    }
  });

  wym_drawer.addEventListener('click', async function (e) {
    if (e.target === wym_drawer) { wym_drawer.classList.remove('wym_show'); return; }
    // 删除会话
    if (e.target.dataset.del) {
      await wym_api('/ai/sessions/' + e.target.dataset.del, { method: 'DELETE' });
      if (parseInt(e.target.dataset.del) === wym_session_id) wym_session_id = 0;
      document.getElementById('wym_session_btn').click(); // 刷新列表
      return;
    }
    // 切换会话：加载历史消息回放
    const item = e.target.closest('.wym_session_item');
    if (item) {
      wym_session_id = parseInt(item.dataset.id);
      wym_drawer.classList.remove('wym_show');
      const wym_res = await wym_api('/ai/messages?sessionId=' + wym_session_id);
      if (wym_res.code === 0) {
        wym_area.innerHTML = '';
        wym_res.data.list.forEach(function (m) {
          wym_add_bubble(m.role === 'user' ? 'user' : 'assistant', m.content);
        });
        if (wym_res.data.list.length === 0) {
          wym_add_bubble('assistant', '这是一个新会话，向小邻提问吧～');
        }
      }
    }
  });

  // 新建会话
  document.getElementById('wym_session_new').addEventListener('click', function () {
    wym_session_id = 0;
    wym_drawer.classList.remove('wym_show');
    wym_area.innerHTML = '';
    wym_add_bubble('assistant', '已为您新建会话，请问有什么可以帮您？');
  });
})();
