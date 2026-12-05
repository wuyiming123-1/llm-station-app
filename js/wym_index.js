/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：首页逻辑 —— 查收/寄退选项卡切换、运输中/近日签收/全部包裹分组渲染（真实接口数据）、
 *       近日签收展开收起、返回顶部、页面入口汇总
 */
(function () {
  // 快递公司 → logo 底色
  const WYM_COMPANY_COLORS = {
    '中通快递': '#1b5fd9', '圆通速递': '#2eaf6c', '申通快递': '#cc5566',
    '韵达快递': '#ff8f1f', '顺丰速运': '#222222', '京东物流': '#e2231a',
    '邮政EMS': '#ffd23e', '极兔速递': '#ff4d6a'
  };

  // ============ 包裹条目模板（复刻原型卡片样式） ============
  function wym_pkg_item_html(p) {
    const wym_color = WYM_COMPANY_COLORS[p.company] || '#1b5fd9';
    const wym_short = p.company.replace(/快递|速运|速递|物流/g, '').slice(0, 2) || p.company.slice(0, 2);
    const wym_time = p.signed_at
      ? '<span class="wym_pkg_time">' + p.signed_at.replace('T', ' ').slice(5, 16) + '签收</span>'
      : '';
    const wym_title = p.status_desc || wym_status_text(p.status)[0];
    return '<a class="wym_pkg_card" href="package_detail.html?id=' + p.id + '">' +
      '<div class="wym_pkg_logo_zto" style="background:' + wym_color + '">' +
      '<span class="wym_logo_cn">' + wym_short + '</span><span class="wym_logo_en">' + p.company + '</span></div>' +
      '<div class="wym_pkg_body">' +
      '<h4>' + wym_title + wym_time + '</h4>' +
      '<p class="wym_pkg_ship">手机尾号' + p.phone_tail + '的包裹</p>' +
      '<p class="wym_pkg_detail">' + p.company + ' | ' + (p.station || '邻里驿站') + '</p>' +
      '</div>' +
      '<span class="wym_pkg_status" style="color:' + wym_status_text(p.status)[1] +
      ';background:' + wym_status_text(p.status)[1] + '18">' + wym_status_text(p.status)[0] + '</span>' +
      '</a>';
  }

  // ============ 数据加载：概览 + 三个分组 ============
  async function wym_load_all() {
    const wym_overview = await wym_api('/packages/overview', { auth: false });
    if (wym_overview.code !== 0) {
      console.error('wym: 首页概览加载失败', wym_overview);
      return;
    }
    const d = wym_overview.data;
    console.log('wym: 首页概览 =', d);

    // tab 数字
    document.getElementById('wym_tab_num').textContent = d.total;
    const wym_rt = (d.by_status || []).find(s => s.status === 'returned');
    document.getElementById('wym_tab_return').textContent = wym_rt ? wym_rt.num : 0;
    document.getElementById('wym_all_total').textContent = d.total + '件';

    // 三组并发请求（transporting 2 条 / signed_recent 全部 / 全部包裹 3 条）
    const [wym_t, wym_a] = await Promise.all([
      wym_api('/packages/list?status=transporting&page=1&size=2', { auth: false }),
      wym_api('/packages/list?status=&page=1&size=3', { auth: false })
    ]);

    // 运输中
    document.getElementById('wym_transport_count').textContent = '·' + d.transporting_num + '件';
    document.getElementById('wym_transport_list').innerHTML =
      wym_t.code === 0
        ? (wym_t.data.list.map(wym_pkg_item_html).join('') || '<div class="wym_group_empty">暂无运输中包裹</div>')
        : '<div class="wym_group_empty">加载失败</div>';

    // 近日签收（用概览里的 signed_recent，先显示 2 条，可展开）
    const wym_signed = d.signed_recent || [];
    document.getElementById('wym_signed_count').textContent = '·' + wym_signed.length + '件';
    wym_render_signed(wym_signed.slice(0, 2), wym_signed);

    // 全部包裹
    document.getElementById('wym_all_list').innerHTML =
      wym_a.code === 0
        ? (wym_a.data.list.map(wym_pkg_item_html).join('') || '<div class="wym_group_empty">暂无包裹</div>')
        : '<div class="wym_group_empty">加载失败</div>';
  }

  // 近日签收渲染 + 展开收起（JS 交互效果）
  let wym_signed_expanded = false;
  function wym_render_signed(visible, all) {
    document.getElementById('wym_signed_list').innerHTML =
      visible.map(wym_pkg_item_html).join('') || '<div class="wym_group_empty">暂无签收包裹</div>';
    const wym_expand = document.getElementById('wym_signed_expand');
    if (all.length <= 2) {
      wym_expand.style.display = 'none';
      return;
    }
    wym_expand.style.display = 'flex';
    wym_expand.innerHTML = (wym_signed_expanded
      ? '收起近日签收包裹'
      : '还有<b>' + (all.length - 2) + '件</b>近日签收包裹') +
      ' <svg viewBox="0 0 12 12" style="transform:rotate(' + (wym_signed_expanded ? '180deg' : '0deg') + ')"><path d="M3 4l3 4 3-4" stroke="#999" stroke-width="1.5" fill="none"/></svg>';
  }

  document.getElementById('wym_signed_expand').addEventListener('click', function () {
    wym_signed_expanded = !wym_signed_expanded;
    wym_api('/packages/overview', { auth: false }).then(function (res) {
      if (res.code !== 0) return;
      const wym_all = res.data.signed_recent || [];
      wym_render_signed(wym_signed_expanded ? wym_all : wym_all.slice(0, 2), wym_all);
    });
  });

  // ============ 查收 / 寄退 选项卡（JS 效果） ============
  let wym_returned_loaded = false;
  document.querySelectorAll('.wym_pkg_tab').forEach(function (tab) {
    tab.addEventListener('click', async function () {
      document.querySelectorAll('.wym_pkg_tab').forEach(t => t.classList.remove('wym_active'));
      tab.classList.add('wym_active');
      const wym_is_returned = tab.dataset.status === 'returned';
      // 切换分组显示
      document.getElementById('wym_transport_group').style.display = wym_is_returned ? 'none' : 'block';
      document.getElementById('wym_signed_group').style.display = wym_is_returned ? 'none' : 'block';
      document.getElementById('wym_all_group').style.display = wym_is_returned ? 'none' : 'block';
      document.getElementById('wym_returned_group').style.display = wym_is_returned ? 'block' : 'none';
      if (!wym_is_returned || wym_returned_loaded) return;
      // 首次切到寄退 tab：拉取寄退列表
      const wym_res = await wym_api('/packages/list?status=returned&page=1&size=10', { auth: false });
      wym_returned_loaded = true;
      if (wym_res.code !== 0) {
        console.error('wym: 寄退列表加载失败', wym_res);
        return;
      }
      document.getElementById('wym_returned_count').textContent = '·' + wym_res.data.total + '件';
      document.getElementById('wym_returned_list').innerHTML =
        wym_res.data.list.map(wym_pkg_item_html).join('') || '<div class="wym_group_empty">暂无寄退包裹</div>';
    });
  });

  // ============ 其它交互 ============
  document.getElementById('wym_search_input').addEventListener('click', function () {
    location.href = 'list.html';
  });
  document.getElementById('wym_search_go').addEventListener('click', function () {
    location.href = 'list.html';
  });
  document.getElementById('wym_quick_add').addEventListener('click', function () {
    location.href = 'list.html';
  });
  document.getElementById('wym_coupon_get').addEventListener('click', function () {
    alert('领取成功：8 元券包已到账');
  });
  document.getElementById('wym_redeem_btn').addEventListener('click', function () {
    alert('已报名：299 元寄件礼活动');
  });

  // 返回顶部按钮（滚动监听 JS 效果）
  const wym_backtop = document.createElement('button');
  wym_backtop.className = 'wym_backtop';
  wym_backtop.textContent = '顶部';
  document.body.appendChild(wym_backtop);
  window.addEventListener('scroll', function () {
    wym_backtop.style.display = window.scrollY > 300 ? 'flex' : 'none';
  });
  wym_backtop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ============ 更多 → AI 智能工具弹层 ============
  const wym_more_mask = document.getElementById('wym_more_mask');
  document.getElementById('wym_more_btn').addEventListener('click', function () {
    wym_more_mask.classList.add('wym_show');
  });
  wym_more_mask.addEventListener('click', function (e) {
    // 点击遮罩空白处或弹层外部关闭（链接点击正常跳转）
    if (e.target === wym_more_mask) wym_more_mask.classList.remove('wym_show');
  });

  // ============ 全部页面入口（AGENTS.md 约定：index.html 汇总链接，detail 页面除外） ============
  const WYM_PAGES = [
    ['index.html', '首页'], ['discover.html', '发现'], ['send.html', '寄件券'],
    ['message.html', '消息中心'], ['profile.html', '我的'], ['list.html', '包裹列表'],
    ['login.html', '登录'], ['register.html', '注册'],
    ['ai_chat.html', 'AI 客服'], ['ai_kb.html', 'AI 知识库问答'], ['ai_review.html', 'AI 评论分析'],
    ['ai_address.html', 'AI 智能寄件'], ['llm_logs.html', 'LLM调用日志'],
    ['admin.html', '后台管理'], ['database.html', '数据库连接']
  ];
  document.getElementById('wym_pages_links').innerHTML =
    WYM_PAGES.map(p => '<a href="' + p[0] + '">' + p[1] + '</a>').join('');

  wym_load_all();
})();
