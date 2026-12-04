/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：注册逻辑 —— 用户名/密码/确认密码/手机号正则校验 + 注册接口
 */
(function () {
  function wym_set_err(id, msg) {
    document.getElementById(id).textContent = msg || '';
    return !msg;
  }

  function wym_validate() {
    const u = document.getElementById('wym_reg_username').value.trim();
    const p = document.getElementById('wym_reg_password').value;
    const p2 = document.getElementById('wym_reg_password2').value;
    const phone = document.getElementById('wym_reg_phone').value.trim();
    let ok = true;
    ok = wym_set_err('wym_reg_err_username',
      /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(u) ? '' : '用户名需以字母开头，3-20 位字母数字下划线') && ok;
    ok = wym_set_err('wym_reg_err_password',
      p.length >= 6 ? '' : '密码不能少于 6 位') && ok;
    ok = wym_set_err('wym_reg_err_password2',
      p === p2 ? '' : '两次密码输入不一致') && ok;
    ok = wym_set_err('wym_reg_err_phone',
      !phone || /^1[3-9]\d{9}$/.test(phone) ? '' : '手机号格式不正确') && ok;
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
        password: document.getElementById('wym_reg_password').value,
        phone: document.getElementById('wym_reg_phone').value.trim()
      },
      auth: false
    });

    if (wym_res.code === 0) {
      // 注册成功直接登录
      wym_save_login(wym_res.data);
      alert('注册成功，欢迎使用邻里驿站！');
      location.href = 'index.html';
    } else if (wym_res.code !== 401) {
      console.error('wym: 注册失败', wym_res);
      alert(wym_res.msg);
      btn.disabled = false;
      btn.textContent = '注 册';
    }
  });
})();
