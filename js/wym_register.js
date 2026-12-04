/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：注册页（正则校验：用户名/昵称/手机号/密码/两次一致 → 注册接口）
 */

(function () {
  'use strict';

  const form = document.getElementById('wym_register_form');

  // 正则校验（JS效果：表单校验）
  function wym_validate() {
    const username = document.getElementById('wym_username').value.trim();
    const nickname = document.getElementById('wym_nickname').value.trim();
    const phone = document.getElementById('wym_phone').value.trim();
    const pwd = document.getElementById('wym_password').value;
    const pwd2 = document.getElementById('wym_password2').value;
    let ok = true;

    document.getElementById('wym_err_username').textContent =
      /^[a-zA-Z0-9_]{3,20}$/.test(username) ? '' : (ok = false, '用户名须为3-20位字母、数字或下划线');
    document.getElementById('wym_err_nickname').textContent =
      !nickname || nickname.length <= 12 ? '' : (ok = false, '昵称不能超过12个字');
    document.getElementById('wym_err_phone').textContent =
      /^1[3-9]\d{9}$/.test(phone) ? '' : (ok = false, '请输入正确的11位手机号');
    document.getElementById('wym_err_password').textContent =
      pwd.length >= 6 && pwd.length <= 20 ? '' : (ok = false, '密码长度须为6-20位');
    document.getElementById('wym_err_password2').textContent =
      pwd === pwd2 ? '' : (ok = false, '两次输入的密码不一致');
    return ok;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!wym_validate()) return;
    const btn = document.getElementById('wym_submit');
    btn.disabled = true;
    btn.textContent = '注册中...';
    const res = await window.wym_api('/api/user/register', {
      method: 'POST',
      body: {
        username: document.getElementById('wym_username').value.trim(),
        password: document.getElementById('wym_password').value,
        phone: document.getElementById('wym_phone').value.trim(),
        nickname: document.getElementById('wym_nickname').value.trim()
      }
    });
    if (res.code === 0) {
      window.wym_toast('注册成功，请登录');
      setTimeout(function () { location.href = 'login.html'; }, 900);
    } else {
      window.wym_toast(res.msg);
      btn.disabled = false;
      btn.textContent = '注 册';
    }
  });

  window.wym_pageInit();
})();
