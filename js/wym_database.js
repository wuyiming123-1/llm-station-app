/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：数据库连接页（表单提交 → POST /api/db/connect）
 */

(function () {
  'use strict';

  const wym_form = document.getElementById('wym_form');
  const wym_result = document.getElementById('wym_result');
  const wym_submit = document.getElementById('wym_submit');

  // 展示结果提示
  function wym_showResult(ok, text) {
    wym_result.classList.remove('wym_result_hidden', 'wym_result_ok', 'wym_result_err');
    wym_result.classList.add(ok ? 'wym_result_ok' : 'wym_result_err');
    wym_result.textContent = text;
  }

  wym_form.addEventListener('submit', async function (e) {
    e.preventDefault();

    const wym_payload = {
      user: document.getElementById('wym_user').value.trim(),
      password: document.getElementById('wym_password').value,
      host: document.getElementById('wym_host').value.trim(),
      database: document.getElementById('wym_database').value.trim()
    };

    wym_submit.disabled = true;
    wym_submit.textContent = '连接中...';

    try {
      const wym_res = await fetch('/api/db/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(wym_payload)
      });
      const wym_data = await wym_res.json();

      // 服务器返回的数据输出到控制台
      console.log('[数据库连接] 接口返回:', wym_data);

      if (wym_data.code === 0) {
        const d = wym_data.data;
        const wym_src = d.credentialsSource === 'env' ? '.env 默认配置' : '手动输入';
        wym_showResult(true,
          '✅ 连接成功\n' +
          '凭据来源: ' + wym_src + '\n' +
          'MySQL 版本: ' + d.version + '\n' +
          '主机: ' + d.host + '  用户: ' + d.user + '  数据库: ' + d.database + '\n' +
          '可见数据库(' + d.databases.length + '个): ' + d.databases.join('、'));
      } else {
        wym_showResult(false, '❌ ' + wym_data.msg);
      }
    } catch (wym_err) {
      // 错误信息输出到控制台
      console.error('[数据库连接] 请求失败:', wym_err);
      wym_showResult(false, '❌ 请求失败: ' + wym_err.message);
    } finally {
      wym_submit.disabled = false;
      wym_submit.textContent = '连接数据库';
    }
  });

  console.log('[邻里驿站] 数据库连接页加载完成');
})();
