/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：注册逻辑 —— 极简校验（用户名 2-20 位 + 密码 ≥6 位）+ 注册接口，成功后直接登录
 */
(function () {
  function wym_set_err(id, msg) {
    document.getElementById(id).textContent = msg || '';
    return !msg;
  }

  function wym_validate() {
    const u = document.getElementById('wym_reg_username').value.trim();
    const p = document.getElementById('wym_reg_password').value;
    let ok = true;
    ok = wym_set_err('wym_reg_err_username',
      /^[a-zA-Z0-9_\u4e00-\u9fa5]{2,20}$/.test(u) ? '' : '用户名需 2-20 位字母 / 数字 / 下划线 / 中文') && ok;
    ok = wym_set_err('wym_reg_err_password',
      p.length >= 6 ? '' : '密码不能少于 6 位') && ok;
    return ok;
  }

  document.getElementById('wym_register_form').addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!wym_validate()) return;

    const btn = document.getElementById('wym_reg_btn');
    btn.disabled = true;
    btn.textContent = '注册中...';

    const wym_res = await wym_api('/user/register', {
      method: 'POST',
      body: {
        username: document.getElementById('wym_reg_username').value.trim(),
        password: document.getElementById('wym_reg_password').value
      },
      auth: false
    });

    if (wym_res.code === 0) {
      // 注册成功直接登录
      wym_save_login(wym_res.data);
      console.log('wym: 注册成功并已自动登录', wym_res.data);
      alert('注册成功，欢迎使用邻里驿站！');
      location.href = 'index.html';
    } else {
      console.error('wym: 注册失败', wym_res);
      alert(wym_res.msg);
      btn.disabled = false;
      btn.textContent = '注 册';
    }
  });
})();
