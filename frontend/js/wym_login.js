/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：登录页（正则校验、登录接口、token 保存、redirect 回跳）
 */

(function () {
  'use strict';

  // 已登录直接跳走
  if (window.wym_storage.getToken()) {
    location.href = 'profile.html';
    return;
  }

  const wym_redirect = new URLSearchParams(location.search).get('redirect') || 'profile.html';
  const form = document.getElementById('wym_login_form');

  // 正则校验（JS效果：表单校验）
  function wym_validate() {
    const username = document.getElementById('wym_username').value.trim();
    const password = document.getElementById('wym_password').value;
    let ok = true;
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      document.getElementById('wym_err_username').textContent = '用户名须为3-20位字母、数字或下划线';
      ok = false;
    } else {
      document.getElementById('wym_err_username').textContent = '';
    }
    if (password.length < 6 || password.length > 20) {
      document.getElementById('wym_err_password').textContent = '密码长度须为6-20位';
      ok = false;
    } else {
      document.getElementById('wym_err_password').textContent = '';
    }
    return ok;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!wym_validate()) return;
    const btn = document.getElementById('wym_submit');
    btn.disabled = true;
    btn.textContent = '登录中...';
    const res = await window.wym_api('/api/user/login', {
      method: 'POST',
      body: {
        username: document.getElementById('wym_username').value.trim(),
        password: document.getElementById('wym_password').value
      }
    });
    if (res.code === 0) {
      // 登录态保持：token 存 localStorage
      window.wym_storage.setToken(res.data.token);
      window.wym_storage.setUser(res.data.user);
      window.wym_toast('登录成功，正在跳转...');
      setTimeout(function () { location.href = wym_redirect; }, 800);
    } else {
      window.wym_toast(res.msg);
      btn.disabled = false;
      btn.textContent = '登 录';
    }
  });

  window.wym_pageInit();
})();
