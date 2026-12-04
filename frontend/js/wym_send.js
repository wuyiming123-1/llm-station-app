/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：寄件券页逻辑 —— 轮播图（JS 效果）、寄件下单（表单校验 + 接口调用）
 */
(function () {
  // ============ 轮播图：自动播放 + 指示点点击 ============
  const wym_track = document.getElementById('wym_banner_track');
  const wym_dots_box = document.getElementById('wym_banner_dots');
  const WYM_SLIDE_NUM = wym_track.children.length;
  let wym_cur = 0;
  let wym_timer = null;

  wym_dots_box.innerHTML = Array.from({ length: WYM_SLIDE_NUM }, function (_, i) {
    return '<i class="wym_banner_dot' + (i === 0 ? ' wym_dot_active' : '') + '" data-i="' + i + '"></i>';
  }).join('');

  function wym_go(i) {
    wym_cur = (i + WYM_SLIDE_NUM) % WYM_SLIDE_NUM;
    wym_track.style.transform = 'translateX(-' + wym_cur * 100 + '%)';
    wym_dots_box.querySelectorAll('.wym_banner_dot').forEach(function (d, j) {
      d.classList.toggle('wym_dot_active', j === wym_cur);
    });
  }

  function wym_auto() {
    wym_timer = setInterval(function () { wym_go(wym_cur + 1); }, 3000);
  }

  wym_dots_box.addEventListener('click', function (e) {
    if (e.target.dataset.i !== undefined) {
      clearInterval(wym_timer);
      wym_go(parseInt(e.target.dataset.i));
      wym_auto();
    }
  });

  wym_auto();

  // ============ 寄件方式宫格（内联 SVG 图标） ============
  const WYM_GRID = [
    ['特惠寄', '#ff8f1f', 'M5 6h14v12H5z M8 6V4h8v2'],
    ['到站寄', '#3ec3ff', 'M4 10h16v9H4z M8 10V7h8v3 M4 14h16'],
    ['寄大件', '#1b5fd9', 'M5 5h14v14H5z M5 12h14 M12 5v14'],
    ['到柜寄', '#2eaf6c', 'M5 6h14v12H5z M9 6v12 M15 6v12'],
    ['发货', '#ff5f8f', 'M4 8h10v9H4z M14 10h4l2 3v4h-6'],
    ['网购退货', '#7f52ff', 'M18 7H7l3-3 M6 17h11l-3 3 M6 7v10'],
    ['港澳台寄件', '#3dbd7f', 'M12 3a9 9 0 100 18 9 9 0 000-18z M3 12h18 M12 3c3 3 3 15 0 18'],
    ['国际寄件', '#1b6ee9', 'M12 3a9 9 0 100 18 9 9 0 000-18z M3 12h18 M12 3c-3 3-3 15 0 18'],
    ['拼单寄', '#ff4d6a', 'M4 7h7v7H4z M13 10h7v7h-7z'],
    ['学生寄', '#ffd23e', 'M12 4l10 5-10 5L2 9z M6 12v4c0 2 12 2 12 0v-4'],
    ['尊享寄', '#ffb02e', 'M5 17h14 M7 17V8h10v9 M12 8V5'],
    ['包裹帮取', '#2eaf6c', 'M4 10l8-5 8 5v9l-8 5-8-5z M4 10l8 5 8-5 M12 15v9']
  ];

  document.getElementById('wym_send_grid').innerHTML = WYM_GRID.map(function (g, i) {
    const wym_is_order = ['特惠寄', '到站寄', '寄大件', '到柜寄'].includes(g[0]);
    return '<a class="wym_grid_item" data-type="' + (wym_is_order ? g[0] : '') + '">' +
      '<span class="wym_gicon"><svg viewBox="0 0 24 24"><path d="' + g[2] +
      '" fill="none" stroke="' + g[1] + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg></span>' +
      '<span>' + g[0] + '</span></a>';
  }).join('');

  // ============ 寄件下单弹层 ============
  const wym_mask = document.getElementById('wym_order_mask');
  const WYM_BASE_PRICE = { '特惠寄': 8.5, '到站寄': 10, '寄大件': 45, '到柜寄': 6.5 };
  let wym_order_type = '特惠寄';

  function wym_open_sheet(type) {
    wym_order_type = type;
    document.getElementById('wym_order_title').textContent = type + ' · 邻里裹裹寄件';
    wym_mask.classList.add('wym_show');
    wym_update_fee();
  }

  document.getElementById('wym_send_grid').addEventListener('click', function (e) {
    const wym_item = e.target.closest('.wym_grid_item');
    if (wym_item && wym_item.dataset.type) {
      wym_open_sheet(wym_item.dataset.type);
    }
  });

  document.getElementById('wym_send_domestic').addEventListener('click', function () { wym_open_sheet('特惠寄'); });
  document.getElementById('wym_send_intl').addEventListener('click', function () { wym_open_sheet('到站寄'); });
  document.getElementById('wym_get_coupon').addEventListener('click', function () { alert('领取成功：4.5 元寄件券已到账'); });
  document.querySelector('.wym_cashback_btn').addEventListener('click', function () { alert('已报名寄件满返活动'); });

  document.getElementById('wym_order_cancel').addEventListener('click', function () {
    wym_mask.classList.remove('wym_show');
  });

  // 运费预估
  function wym_update_fee() {
    const wym_w = parseFloat(document.getElementById('wym_weight').value) || 1;
    const wym_fee = (WYM_BASE_PRICE[wym_order_type] + Math.max(0, Math.ceil(wym_w - 1)) * 2).toFixed(2);
    document.getElementById('wym_fee_preview').textContent = '预估运费：¥' + wym_fee;
  }
  document.getElementById('wym_weight').addEventListener('input', wym_update_fee);

  // 提交订单（表单校验 JS 效果 + 接口调用，未登录自动跳登录页）
  document.getElementById('wym_order_submit').addEventListener('click', async function () {
    const wym_from = document.getElementById('wym_from_addr').value.trim();
    const wym_to = document.getElementById('wym_to_addr').value.trim();
    const wym_w = parseFloat(document.getElementById('wym_weight').value);
    if (!wym_from) { alert('请填写寄件地址'); return; }
    if (!wym_to) { alert('请填写收件地址'); return; }
    if (!wym_w || wym_w <= 0 || wym_w > 50) { alert('重量需在 0-50kg 之间'); return; }

    const wym_res = await wym_api('/orders/create', {
      method: 'POST',
      body: { type: wym_order_type, from_addr: wym_from, to_addr: wym_to, weight: wym_w }
    });
    if (wym_res.code === 0) {
      alert('下单成功！订单号 ' + wym_res.data.order_no + '，预估运费 ¥' + wym_res.data.price);
      wym_mask.classList.remove('wym_show');
    } else if (wym_res.code !== 401) {
      console.error('wym: 下单失败', wym_res);
      alert(wym_res.msg);
    }
  });
})();
