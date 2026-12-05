/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：数据库连接页逻辑 —— 提交表单到后端 /api/wym_db_connect 并展示结果
 */
(function () {
  var wym_form = document.getElementById('wym_db_form');
  var wym_username_input = document.getElementById('wym_username');
  var wym_password_input = document.getElementById('wym_password');
  var wym_connect_btn = document.getElementById('wym_connect_btn');
  var wym_result_box = document.getElementById('wym_result_box');

  // 展示连接结果：成功绿色、失败红色
  function wym_show_result(success, message, extra) {
    wym_result_box.style.display = 'block';
    wym_result_box.className = 'wym_result_box ' +
      (success ? 'wym_result_success' : 'wym_result_error');
    wym_result_box.textContent = message + (extra ? '（' + extra + '）' : '');
  }

  wym_form.addEventListener('submit', function (e) {
    e.preventDefault();

    var username = wym_username_input.value.trim();
    var password = wym_password_input.value;
    if (!username) {
      wym_show_result(false, '请输入用户名');
      return;
    }
    if (!password) {
      wym_show_result(false, '请输入密码');
      return;
    }

    wym_connect_btn.disabled = true;
    wym_connect_btn.textContent = '连接中...';
    console.log('wym: 正在请求数据库连接, 用户名 =', username);

    fetch('/api/wym_db_connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username, password: password })
    })
      .then(function (res) { return res.json(); })
      .then(function (result) {
        console.log('wym: 服务器返回数据 =', result);
        if (result.code === 0) {
          wym_show_result(true, result.msg, result.data ? 'MySQL 版本 ' + result.data.version : '');
        } else {
          wym_show_result(false, result.msg);
        }
      })
      .catch(function (err) {
        console.error('wym: 请求失败 =', err);
        wym_show_result(false, '网络请求失败：' + err.message);
      })
      .finally(function () {
        wym_connect_btn.disabled = false;
        wym_connect_btn.textContent = '连 接 数 据 库';
      });
  });
})();
