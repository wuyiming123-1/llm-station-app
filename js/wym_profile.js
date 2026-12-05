/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：我的页逻辑 —— 加载用户信息与概览数据，退出登录
 */
(function () {
  // 常用功能（内联 SVG 图标）
  const WYM_FUNCS = [
    ['手机号', '#ff8f1f', 'M7 4h10v16H7z M11 18h2'],
    ['我的好友', '#3ec3ff', 'M9 11a3 3 0 100-6 3 3 0 000 6z M3 19c.8-3.5 3-5 6-5s5.2 1.5 6 5 M16 8h5 M18.5 5.5v5'],
    ['地址簿', '#2eaf6c', 'M6 4h12v16H6z M9 8h6 M9 12h6 M9 16h4'],
    ['我的客服', '#ff5f8f', 'M5 12a7 7 0 0114 0 M4 13h3v5H4z M17 13h3v5h-3z M14 20c-1 1-3 1-4 0']
  ];

  // 我的订单四项
  const WYM_ORDERS = [
    ['物流订单', '#1b5fd9', 'M21 4L3 11l5.5 2.2L10.5 19 21 4z'],
    ['购物订单', '#ff8f1f', 'M6 8h12l1 12H5z M9 8a3 3 0 016 0'],
    ['送货订单', '#2eaf6c', 'M3 7h11v9H3z M14 10h4l3 3v3h-7 M6 18a2 2 0 104 0'],
    ['回收订单', '#7f52ff', 'M7 7h10v10H7z M9 7V5h6v2 M17 12l2 4h-4']
  ];

  function wym_gfunc_html(f) {
    return '<a class="wym_pf_gfunc" href="profile.html">' +
      '<span class="wym_gicon"><svg viewBox="0 0 24 24"><path d="' + f[2] +
      '" fill="none" stroke="' + f[1] + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg></span>' +
      '<span>' + f[0] + '</span></a>';
  }

  document.getElementById('wym_pf_grid').innerHTML = WYM_FUNCS.map(wym_gfunc_html).join('');
  document.getElementById('wym_pf_orders').innerHTML = WYM_ORDERS.map(wym_gfunc_html).join('');

  // 加载用户数据
  async function wym_load() {
    const wym_res = await wym_api('/user/profile');
    if (wym_res.code !== 0) return;
    const u = wym_res.data;
    document.getElementById('wym_pf_username').textContent = u.username;
    document.getElementById('wym_avatar').textContent = u.username.slice(0, 1).toUpperCase();
    document.getElementById('wym_asset_points').textContent = u.points;
    document.getElementById('wym_asset_coupons').textContent = u.coupons + '个';

    // 包裹概览
    const wym_ov = await wym_api('/packages/overview', { auth: false });
    if (wym_ov.code === 0) {
      const wym_transporting = wym_ov.data.transporting_num;
      document.getElementById('wym_sub_pkg').textContent = wym_transporting + '个包裹已发货';
      document.getElementById('wym_asset_pkgs').textContent = wym_ov.data.total + '个';
    }
  }

  // 退出登录
  document.getElementById('wym_logout_link').addEventListener('click', async function () {
    await wym_api('/user/logout', { method: 'POST' });
    wym_clear_login();
    alert('已退出登录');
    location.reload();
  });

  document.getElementById('wym_vip_go').addEventListener('click', function () {
    alert('V3 达人会员：领最高 15 元话费，寄件享 9.5 折');
  });

  wym_load();
})();
