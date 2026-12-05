/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：详情页逻辑 —— URL 传参（URLSearchParams 解析 id）→ 调用 /api/packages/detail
 */
(function () {
  // 从 URL 取 id（URL 传参原理）
  const wym_id = new URLSearchParams(location.search).get('id');
  if (!wym_id) {
    console.error('wym: 详情页缺少 id 参数');
    document.getElementById('wym_detail_status').textContent = '参数错误';
    return;
  }

  const WYM_COLORS = {
    '中通快递': '#1b5fd9', '圆通速递': '#2eaf6c', '申通快递': '#c66',
    '韵达快递': '#ff8f1f', '顺丰速运': '#222', '京东物流': '#e2231a'
  };

  function wym_fmt(t) {
    return t ? new Date(t).toLocaleString('zh-CN', { hour12: false }) : '-';
  }

  async function wym_load() {
    const wym_res = await wym_api('/packages/detail?id=' + wym_id, { auth: false });
    if (wym_res.code !== 0) {
      console.error('wym: 详情加载失败', wym_res);
      document.getElementById('wym_detail_status').textContent = wym_res.msg;
      return;
    }
    const p = wym_res.data;
    console.log('wym: 详情数据 =', p);

    // 状态卡
    const [st, color] = wym_status_text(p.status);
    document.getElementById('wym_detail_logo').textContent = p.company.slice(0, 2);
    document.getElementById('wym_detail_logo').style.background = WYM_COLORS[p.company] || '#1b5fd9';
    document.getElementById('wym_detail_status').textContent = st;
    document.getElementById('wym_detail_desc').textContent = p.status_desc || '';
    document.getElementById('wym_detail_meta').innerHTML =
      '<div><b>' + p.tracking_no + '</b><span>运单号</span></div>' +
      '<div><b>' + p.phone_tail + '</b><span>手机尾号</span></div>' +
      '<div><b>' + p.company + '</b><span>快递公司</span></div>';
    document.querySelectorAll('.wym_status_meta span').forEach(function (s) {
      s.style.cssText = 'font-size:10px;opacity:0.8;display:block;margin-top:3px;';
    });

    // 物流轨迹
    document.getElementById('wym_track_list').innerHTML = p.track.map(function (t) {
      return '<li><span class="wym_track_text">' + t.text + '</span>' +
        (t.time ? '<span class="wym_track_time">' + t.time + '</span>' : '') + '</li>';
    }).join('');

    // 运单信息
    document.getElementById('wym_info_rows').innerHTML =
      '<div><span>所属用户</span><b>' + (p.username || '-') + '</b></div>' +
      '<div><span>所在驿站</span><b>' + p.station + '</b></div>' +
      '<div><span>入库时间</span><b>' + wym_fmt(p.created_at) + '</b></div>' +
      '<div><span>签收时间</span><b>' + wym_fmt(p.signed_at) + '</b></div>' +
      '<div><span>包裹状态</span><b style="color:' + color + '">' + st + '</b></div>';

    // 相关包裹
    document.getElementById('wym_detail_related').innerHTML = p.related.map(function (r) {
      const [rst] = wym_status_text(r.status);
      return '<a class="wym_rel_item" href="package_detail.html?id=' + r.id + '">' +
        '<span class="wym_rel_no">' + r.tracking_no + '</span>' +
        '<span>' + r.company + '</span>' +
        '<span class="wym_rel_status">' + rst + '</span></a>';
    }).join('') || '<div class="wym_empty">暂无相关包裹</div>';
  }

  wym_load();
})();
