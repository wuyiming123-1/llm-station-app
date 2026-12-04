/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：AI 客服（POST /api/ai/chat，携带最近10条上下文实现多轮对话）
 */

(function () {
  'use strict';

  const box = document.getElementById('wym_chat_box');
  const input = document.getElementById('wym_input');
  const sendBtn = document.getElementById('wym_send');
  let wym_history = []; // [{role, content}]

  function wym_addMsg(role, text) {
    const div = document.createElement('div');
    div.className = 'wym_msg ' + (role === 'user' ? 'wym_msg_user' : 'wym_msg_ai');
    div.textContent = text;
    box.appendChild(div);
    div.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return div;
  }

  async function wym_send(text) {
    const message = (text || input.value).trim();
    if (!message) return;
    input.value = '';
    wym_addMsg('user', message);

    const loading = wym_addMsg('ai', '正在思考...');
    loading.classList.add('wym_msg_loading');
    sendBtn.disabled = true;

    const res = await window.wym_api('/api/ai/chat', {
      method: 'POST',
      body: { message: message, history: wym_history }
    });

    loading.remove();
    sendBtn.disabled = false;

    if (res.code === 0) {
      wym_addMsg('ai', res.data.reply);
      // 维护多轮上下文
      wym_history.push({ role: 'user', content: message });
      wym_history.push({ role: 'assistant', content: res.data.reply });
      wym_history = wym_history.slice(-10);
    } else {
      wym_addMsg('ai', '抱歉，出了点问题：' + res.msg);
    }
  }

  sendBtn.addEventListener('click', function () { wym_send(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') wym_send();
  });

  // 快捷问题
  document.getElementById('wym_quick').addEventListener('click', function (e) {
    if (e.target.tagName === 'BUTTON') wym_send(e.target.textContent);
  });

  // 清空对话
  document.getElementById('wym_clear').addEventListener('click', function () {
    wym_history = [];
    box.innerHTML = '<div class="wym_msg wym_msg_ai">对话已清空，请问有什么可以帮您？</div>';
  });

  window.wym_pageInit('ai');
})();
