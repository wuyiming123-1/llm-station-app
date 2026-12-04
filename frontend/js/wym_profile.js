/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：个人中心（加载用户信息、管理员入口显示、退出登录）
 */

(function () {
  'use strict';

  async function wym_loadProfile() {
    const res = await window.wym_api('/api/user/profile');
    if (res.code !== 0) return; // 401 已被统一拦截跳转登录页
    const u = res.data;
    document.getElementById('wym_nickname').textContent = u.nickname || u.username;
    document.getElementById('wym_usermeta').textContent =
      '用户名：' + u.username + ' · ' + (u.role === 1 ? '管理员' : '普通用户') +
      ' · 注册于 ' + (u.created_at || '').slice(0, 10);
    // 非管理员隐藏后台入口
    if (u.role !== 1) {
      const adminEntry = document.getElementById('wym_admin_entry');
      if (adminEntry) adminEntry.style.display = 'none';
    }
  }

  document.getElementById('wym_logout').addEventListener('click', function () {
    window.wym_storage.logout();
    window.wym_toast('已退出登录');
    setTimeout(function () { location.href = 'index.html'; }, 700);
  });

  wym_loadProfile();
  window.wym_pageInit('profile');
})();
