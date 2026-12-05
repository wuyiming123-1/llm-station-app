/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：消息中心逻辑 —— 从 /api/user/messages 加载并按"两周前"分组渲染
 */
(function () {
  // 分类 → 图标颜色与形状
  const WYM_ICONS = {
    package: ['#2eaf6c', 'M7 5h10v14H7z M7 10h10 M12 5v5'],
    ask: ['#3ec3ff', 'M12 3a9 9 0 100 18 9 9 0 000-18z M9 10a3 3 0 016 0c0 2-3 2-3 4 M12 17v.5'],
    activity: ['#ff5f57', 'M6 9h12v11H6z M6 9c0-3 3-5 6-5s6 2 6 5 M12 12v5'],
    sauce: ['#ff9d2e', 'M12 4a8 8 0 100 16 8 8 0 000-16z M9 11h.5 M14.5 11h.5 M9 14c1 1 2 1.5 3 1.5s2-.5 3-1.5'],
    truck: ['#c0392b', 'M3 7h11v9H3z M14 10h4l3 3v3h-7 M6 18a2 2 0 104 0 M15 18a2 2 0 104 0']
  };

  function wym_icon_svg(category) {
    const conf = WYM_ICONS[category] || WYM_ICONS.package;
    return '<svg viewBox="0 0 24 24"><path d="' + conf[1] + '" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }

  function wym_item_html(m) {
    const conf = WYM_ICONS[m.category] || WYM_ICONS.package;
    const wym_time = m.created_at.replace('T', ' ').slice(5, 16);
    const wym_count = m.category === 'ask' ? '<span class="wym_msg_count">[9条]</span>' : '';
    return '<li class="wym_msg_item">' +
      '<div class="wym_msg_icon" style="background:' + conf[0] + '">' + wym_icon_svg(m.category) +
      (m.category === 'package' ? '<i class="wym_msg_badge">99+</i>' : '') + '</div>' +
      '<div class="wym_msg_body"><h4>' + wym_count + m.title + '</h4><p>' + m.summary + '</p><time>' + wym_time + '</time></div></li>';
  }

  async function wym_load() {
    const wym_res = await wym_api('/user/messages'); // 携带 token，未登录会跳转
    if (wym_res.code !== 0) {
      console.error('wym: 消息加载失败', wym_res);
      if (wym_res.code !== 401) {
        document.getElementById('wym_msg_empty').style.display = 'block';
      }
      return;
    }
    // 按 14 天分组：两周前 / 最近
    const wym_now = Date.now();
    const wym_recent = [];
    const wym_old = [];
    wym_res.data.list.forEach(function (m) {
      const t = new Date(m.created_at).getTime();
      (wym_now - t > 14 * 86400000 ? wym_old : wym_recent).push(m);
    });

    document.getElementById('wym_msg_recent').innerHTML =
      wym_recent.map(wym_item_html).join('') || '<li class="wym_empty">暂无新消息</li>';

    if (wym_old.length > 0) {
      document.getElementById('wym_old_title').style.display = 'block';
      document.getElementById('wym_msg_old').innerHTML = wym_old.map(wym_item_html).join('');
    }
  }

  // 一键已读：清除角标（本地演示）
  document.getElementById('wym_read_all').addEventListener('click', function () {
    document.querySelectorAll('.wym_msg_badge').forEach(function (b) { b.remove(); });
    console.log('wym: 已全部标记为已读');
  });

  wym_load();
})();
