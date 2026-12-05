/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：登录逻辑 —— 极简登录：任意账号密码均可登录，新账号自动注册（后端支持）
 */
(function () {
  const wym_username = document.getElementById('wym_login_username');
  const wym_password = document.getElementById('wym_login_password');

  // 仅要求非空
  function wym_validate() {
    let ok = true;
    document.getElementById('wym_err_username').textContent =
      wym_username.value.trim() ? '' : (ok = false, '请输入用户名');
    document.getElementById('wym_err_password').textContent =
      wym_password.value ? '' : (ok = false, '请输入密码');
    return ok;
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
      console.log('wym: 登录成功，token 已保存');
      const wym_from = new URLSearchParams(location.search).get('from');
      location.href = wym_from || 'index.html';
    } else {
      console.error('wym: 登录失败', wym_res);
      alert(wym_res.msg);
      btn.disabled = false;
      btn.textContent = '登 录';
    }
  });
})();
