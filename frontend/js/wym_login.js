/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：登录逻辑 —— 正则校验、记住密码（localStorage）、登录态保持
 */
(function () {
  const wym_username = document.getElementById('wym_login_username');
  const wym_password = document.getElementById('wym_login_password');

  // 记住密码回填（本地存储）
  if (localStorage.getItem('wym_remember_username')) {
    wym_username.value = localStorage.getItem('wym_remember_username');
    document.getElementById('wym_remember').checked = true;
  }

  // 校验：用户名 3-20 位字母数字下划线；密码 ≥6 位
  function wym_validate() {
    let wym_ok = true;
    const u = wym_username.value.trim();
    const p = wym_password.value;
    document.getElementById('wym_err_username').textContent =
      /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(u) ? '' : (wym_ok = false, '用户名需以字母开头，3-20 位');
    document.getElementById('wym_err_password').textContent =
      p.length >= 6 ? '' : (wym_ok = false, '密码不能少于 6 位');
    return wym_ok;
  }

  document.getElementById('wym_login_form').addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!wym_validate()) return;

    const btn = document.getElementById('wym_login_btn');
    btn.disabled = true;
    btn.textContent = '登录中...';

    const wym_res = await wym_api('/user/login', {
      method: 'POST',
      body: { username: wym_username.value.trim(), password: wym_password.value },
      auth: false
    });

    if (wym_res.code === 0) {
      // 登录态保持：token 与用户信息存入 localStorage
      wym_save_login(wym_res.data);
      if (document.getElementById('wym_remember').checked) {
        localStorage.setItem('wym_remember_username', wym_username.value.trim());
      } else {
        localStorage.removeItem('wym_remember_username');
      }
      console.log('wym: 登录成功，token 已保存');
      const wym_from = new URLSearchParams(location.search).get('from');
      location.href = wym_from || 'index.html';
    } else if (wym_res.code !== 401) {
      console.error('wym: 登录失败', wym_res);
      alert(wym_res.msg);
      btn.disabled = false;
      btn.textContent = '登 录';
    }
  });
})();
