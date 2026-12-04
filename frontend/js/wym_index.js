/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：首页逻辑 —— 概览与列表渲染、查收/寄退选项卡、滚动监听返回顶部
 */
(function () {
  // 公司名 → 驿站 logo 颜色
  const WYM_COMPANY_COLORS = {
    '中通快递': '#1b5fd9', '圆通速递': '#2eaf6c', '申通快递': '#c66',
    '韵达快递': '#ff8f1f', '顺丰速运': '#222', '京东物流': '#e2231a'
  };

  // 搜索框点击跳转搜索页
  document.getElementById('wym_search_input').addEventListener('click', function () {
    location.href = 'list.html';
  });
  document.getElementById('wym_search_go').addEventListener('click', function () {
    location.href = 'list.html';
  });

  // ============ 查收 / 寄退 tab 选项卡（JS 效果） ============
  let wym_current_status = 'all';
  document.querySelectorAll('.wym_pkg_tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.wym_pkg_tab').forEach(t => t.classList.remove('wym_active'));
      tab.classList.add('wym_active');
      wym_current_status = tab.dataset.status;
      wym_load_overview();
    });
  });

  // ============ 数据加载与渲染 ============
  function wym_pkg_item_html(p) {
    const [wym_st, wym_color] = wym_status_text(p.status);
    const wym_time = p.signed_at ? p.signed_at.replace('T', ' ').slice(5, 16) + '签收' : '';
    return '<a class="wym_pkg_item" href="package_detail.html?id=' + p.id + '">' +
      '<div class="wym_pkg_logo" style="background:' + (WYM_COMPANY_COLORS[p.company] || '#1b5fd9') + '">' +
      p.company.slice(0, 2) + '</div>' +
      '<div class="wym_pkg_info"><h4>' + (p.status_desc || p.company) + '<span class="wym_time">' + wym_time + '</span></h4>' +
      '<p>' + p.company + ' | 手机尾号' + p.phone_tail + ' | ' + p.station + '</p></div>' +
      '<span class="wym_pkg_status" style="color:' + wym_color + ';background:' + wym_color + '18">' + wym_st + '</span></a>';
  }

  async function wym_load_overview() {
    const wym_res = await wym_api('/packages/overview', { auth: false });
    if (wym_res.code !== 0) {
      console.error('wym: 首页概览加载失败', wym_res);
      return;
    }
    const d = wym_res.data;
    const wym_transport = document.getElementById('wym_transport_group');
    const wym_signed = document.getElementById('wym_signed_group');
    const wym_all = document.getElementById('wym_all_group');

    // 寄退 tab：只显示寄退列表
    if (wym_current_status === 'returned') {
      document.getElementById('wym_tab_num').textContent = d.by_status.find(s => s.status === 'returned')?.num || 0;
      const [wym_returned] = await Promise.all([wym_api('/packages/list?status=returned&page=1&size=10', { auth: false })]);
      wym_transport.style.display = 'none';
      wym_signed.style.display = 'none';
      wym_all.style.display = 'block';
      wym_all.innerHTML = '<div class="wym_group_title"><span class="wym_dot">↩</span>寄退包裹' +
        '<span class="wym_more">' + wym_returned.data.total + '件</span></div>' +
        (wym_returned.data.list.map(wym_pkg_item_html).join('') || '<div class="wym_empty">暂无寄退包裹</div>');
      return;
    }

    document.getElementById('wym_tab_num').textContent = d.total;
    wym_transport.style.display = 'block';
    wym_signed.style.display = 'block';
    wym_all.style.display = 'block';

    // 运输中
    wym_transport.innerHTML = '<div class="wym_group_title"><span class="wym_dot">🚚</span>运输中 · ' +
      d.transporting_num + '件<span class="wym_more">›</span></div>' +
      '<div id="wym_transport_list">加载中...</div>';
    const [wym_t_list] = await Promise.all([wym_api('/packages/list?status=transporting&page=1&size=2', { auth: false })]);
    document.getElementById('wym_transport_list').innerHTML =
      wym_t_list.data.list.map(wym_pkg_item_html).join('') || '<div class="wym_empty">暂无运输中包裹</div>';

    // 近日签收
    wym_signed.innerHTML = '<div class="wym_group_title"><span class="wym_dot">✉</span>近日签收 · ' +
      d.signed_recent.length + '件<span class="wym_more">299元寄件礼待领取 ›</span></div>' +
      d.signed_recent.slice(0, 2).map(wym_pkg_item_html).join('');

    // 全部包裹
    wym_all.innerHTML = '<div class="wym_group_title"><span class="wym_dot">📦</span>全部包裹' +
      '<span class="wym_more" id="wym_all_more">' + d.total + '件 ›</span></div>';
    document.getElementById('wym_all_more').addEventListener('click', function () {
      location.href = 'list.html';
    });
  }

  // ============ 滚动监听（JS 效果）：返回顶部按钮 ============
  const wym_backtop = document.getElementById('wym_backtop');
  window.addEventListener('scroll', function () {
    wym_backtop.style.display = window.scrollY > 300 ? 'flex' : 'none';
  });
  wym_backtop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ============ 全部页面入口（AGENTS.md 约定：index.html 汇总页面链接） ============
  const WYM_PAGES = [
    ['index.html', '首页'], ['discover.html', '发现'], ['send.html', '寄件券'],
    ['message.html', '消息中心'], ['profile.html', '我的'], ['list.html', '包裹列表'],
    ['package_detail.html?id=1', '包裹详情'], ['login.html', '登录'], ['register.html', '注册'],
    ['ai_chat.html', 'AI 客服'], ['ai_kb.html', 'AI 知识库问答'], ['ai_review.html', 'AI 评论分析'],
    ['ai_address.html', 'AI 智能寄件'], ['admin.html', '后台管理'], ['database.html', '数据库连接']
  ];
  document.getElementById('wym_pages_links').innerHTML =
    WYM_PAGES.map(p => '<a href="' + p[0] + '">' + p[1] + '</a>').join('');

  wym_load_overview();
})();
