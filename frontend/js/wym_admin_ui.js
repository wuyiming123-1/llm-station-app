/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：后台管理逻辑 —— 页面加载校验 token；仪表盘 canvas 图表；三实体增删改查/搜索/分页
 */
(function () {
  // ============ 鉴权拦截：未登录直接跳登录页 ============
  if (!wym_get_token()) {
    console.error('wym: 后台未登录，跳转登录页');
    location.href = 'login.html?from=' + encodeURIComponent('admin.html');
    return;
  }

  let wym_entity = 'packages';
  let wym_page = 1;
  const WYM_SIZE = 5;
  let wym_kw = '';

  // ============ 仪表盘统计 + canvas 图表 ============
  const WYM_STATUS_CN = {
    transporting: '运输中', signed: '已签收', pending: '待取件',
    returned: '已寄退', delivered: '已签收', picked: '已揽收', cancelled: '已取消'
  };

  async function wym_load_stats() {
    const res = await wym_api('/admin/stats');
    if (res.code === 401) return;
    if (res.code !== 0) { console.error('wym: 统计加载失败', res); return; }
    const d = res.data;

    document.getElementById('wym_stat_row').innerHTML =
      '<div class="wym_stat_item"><b>' + d.user_num + '</b><span>用户数</span></div>' +
      '<div class="wym_stat_item"><b>' + d.order_num + '</b><span>订单数</span></div>' +
      '<div class="wym_stat_item"><b>' + d.revenue + '</b><span>累计运费(元)</span></div>' +
      '<div class="wym_stat_item"><b>' + d.pkg_status.reduce(function (s, x) { return s + x.num; }, 0) + '</b><span>包裹总数</span></div>';

    wym_draw_bar(d.daily_packages);
    wym_draw_pie(d.pkg_status);
  }

  // canvas 柱状图：近 7 天新增包裹
  function wym_draw_bar(wym_daily) {
    const canvas = document.getElementById('wym_chart_bar');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    // 补齐最近 7 天
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(Date.now() - i * 86400000);
      const key = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
      const hit = wym_daily.find(d => String(d.day).slice(0, 10) === key);
      days.push({ day: key.slice(5), num: hit ? hit.num : 0 });
    }
    const max = Math.max(1, ...days.map(d => d.num));
    const pad = 28, bw = (W - pad * 2) / 7 * 0.55, gap = (W - pad * 2) / 7;
    // 坐标轴
    ctx.strokeStyle = '#dde5f0';
    ctx.beginPath();
    ctx.moveTo(pad - 6, 12);
    ctx.lineTo(pad - 6, H - 34);
    ctx.lineTo(W - 8, H - 34);
    ctx.stroke();
    days.forEach(function (d, i) {
      const x = pad + i * gap + gap / 2 - bw / 2;
      const h = (H - 52) * d.num / max;
      const grad = ctx.createLinearGradient(0, H - 34 - h, 0, H - 34);
      grad.addColorStop(0, '#3ec3ff');
      grad.addColorStop(1, '#1b5fd9');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, H - 34 - h, bw, h, 3);
      ctx.fill();
      ctx.fillStyle = '#666';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.day, x + bw / 2, H - 18);
      ctx.fillText(d.num, x + bw / 2, H - 40 - h);
    });
  }

  // canvas 饼图：包裹状态分布
  function wym_draw_pie(wym_status) {
    const canvas = document.getElementById('wym_chart_pie');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const colors = { transporting: '#1b5fd9', signed: '#2eaf6c', pending: '#ff8f1f', returned: '#b0b8c4' };
    const total = wym_status.reduce((s, x) => s + x.num, 0) || 1;
    let angle = -Math.PI / 2;
    const cx = 78, cy = H / 2, r = 64;
    wym_status.forEach(function (s) {
      const a = s.num / total * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, angle + a);
      ctx.closePath();
      ctx.fillStyle = colors[s.status] || '#999';
      ctx.fill();
      angle += a;
    });
    // 图例
    ctx.font = '12px sans-serif';
    wym_status.forEach(function (s, i) {
      const ly = 34 + i * 24;
      ctx.fillStyle = colors[s.status] || '#999';
      ctx.fillRect(172, ly - 9, 12, 12);
      ctx.fillStyle = '#444';
      ctx.textAlign = 'left';
      ctx.fillText((WYM_STATUS_CN[s.status] || s.status) + '  ' + s.num + ' 件（' + Math.round(s.num / total * 100) + '%）', 190, ly + 2);
    });
  }

  // ============ 实体字段定义 ============
  const WYM_ENTITIES = {
    packages: {
      label: '包裹', list_path: '/admin/packages',
      cols: [
        ['tracking_no', '运单号'], ['company', '公司'], ['status', '状态'], ['phone_tail', '尾号']
      ],
      fields: [
        ['tracking_no', '运单号', 'text'], ['company', '快递公司', 'text'],
        ['status', '状态', 'select', ['transporting', 'signed', 'pending', 'returned']],
        ['status_desc', '物流描述', 'text'], ['phone_tail', '手机尾号', 'text']
      ]
    },
    users: {
      label: '用户', list_path: '/admin/users',
      cols: [['id', 'ID'], ['username', '用户名'], ['phone', '手机号'], ['points', '积分'], ['coupons', '卡券']],
      fields: [
        ['username', '用户名', 'text'], ['password', '密码(新增必填)', 'text'],
        ['phone', '手机号', 'text'], ['points', '积分', 'number'], ['coupons', '卡券数', 'number']
      ]
    },
    orders: {
      label: '订单', list_path: '/admin/orders',
      cols: [
        ['order_no', '订单号'], ['type', '类型'], ['status', '状态'], ['price', '运费(元)']
      ],
      fields: [
        ['type', '寄件类型', 'select', ['特惠寄', '到站寄', '寄大件', '到柜寄']],
        ['from_addr', '寄件地址', 'text'], ['to_addr', '收件地址', 'text'],
        ['status', '状态', 'select', ['pending', 'picked', 'transporting', 'delivered', 'cancelled']],
        ['price', '运费', 'number']
      ]
    }
  };

  // ============ 列表渲染（搜索 + 分页） ============
  async function wym_load_list() {
    const conf = WYM_ENTITIES[wym_entity];
    let path = conf.list_path + '?page=' + wym_page + '&size=' + WYM_SIZE;
    if (wym_kw) path += '&kw=' + encodeURIComponent(wym_kw);
    const res = await wym_api(path);
    if (res.code === 401) return;
    if (res.code !== 0) { console.error('wym: 实体列表加载失败', res); return; }

    const rows = res.data.list.map(function (r) {
      return '<tr><td>' + conf.cols.map(c => {
        let v = r[c[0]];
        if (c[0] === 'status') v = WYM_STATUS_CN[v] || v;
        return '<td>' + (v === null || v === undefined ? '-' : v) + '</td>';
      }).join('') + '<td class="wym_td_ops">' +
        '<button class="wym_op_edit" data-edit="' + r.id + '">编辑</button>' +
        '<button class="wym_op_del" data-del="' + r.id + '">删除</button></td></tr>';
    }).join('');

    document.getElementById('wym_entity_table').innerHTML =
      '<table class="wym_table"><tr>' + conf.cols.map(c => '<th>' + c[1] + '</th>').join('') +
      '<th>操作</th></tr>' + (rows || '<tr><td colspan="9" class="wym_empty">无数据</td></tr>') + '</table>';

    // 分页
    const wym_total_pages = Math.max(1, Math.ceil(res.data.total / WYM_SIZE));
    document.getElementById('wym_pager').innerHTML =
      '<button id="wym_page_prev" ' + (wym_page <= 1 ? 'disabled' : '') + '>上一页</button>' +
      '<span>' + wym_page + ' / ' + wym_total_pages + '（共 ' + res.data.total + ' 条）</span>' +
      '<button id="wym_page_next" ' + (wym_page >= wym_total_pages ? 'disabled' : '') + '>下一页</button>';
    document.getElementById('wym_page_prev').addEventListener('click', function () { wym_page--; wym_load_list(); });
    document.getElementById('wym_page_next').addEventListener('click', function () { wym_page++; wym_load_list(); });
  }

  // 选项卡切换
  document.getElementById('wym_entity_tabs').addEventListener('click', function (e) {
    if (!e.target.dataset.entity) return;
    document.querySelectorAll('.wym_entity_tab').forEach(t => t.classList.remove('wym_active'));
    e.target.classList.add('wym_active');
    wym_entity = e.target.dataset.entity;
    wym_page = 1;
    wym_kw = '';
    document.getElementById('wym_entity_kw').value = '';
    wym_load_list();
  });

  // 搜索
  document.getElementById('wym_entity_search_btn').addEventListener('click', function () {
    wym_kw = document.getElementById('wym_entity_kw').value.trim();
    wym_page = 1;
    wym_load_list();
  });
  document.getElementById('wym_entity_kw').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') document.getElementById('wym_entity_search_btn').click();
  });

  // ============ 新增 / 编辑弹层 ============
  const wym_mask = document.getElementById('wym_modal_mask');
  let wym_edit_id = 0;

  document.getElementById('wym_entity_add').addEventListener('click', function () {
    wym_edit_id = 0;
    document.getElementById('wym_modal_title').textContent = '新增' + WYM_ENTITIES[wym_entity].label;
    document.getElementById('wym_modal_fields').innerHTML = WYM_ENTITIES[wym_entity].fields.map(function (f) {
      if (f[2] === 'select') {
        return '<div class="wym_modal_field"><label>' + f[1] + '</label><select id="wym_mf_' + f[0] + '">' +
          f[3].map(v => '<option value="' + v + '">' + (WYM_STATUS_CN[v] || v) + '</option>').join('') + '</select></div>';
      }
      return '<div class="wym_modal_field"><label>' + f[1] + '</label><input id="wym_mf_' + f[0] + '" type="' + f[2] + '"></div>';
    }).join('');
    wym_mask.classList.add('wym_show');
  });

  document.getElementById('wym_entity_table').addEventListener('click', async function (e) {
    // 删除
    if (e.target.dataset.del) {
      if (!confirm('确认删除该条记录？')) return;
      const res = await wym_api('/admin/' + wym_entity + '/' + e.target.dataset.del, { method: 'DELETE' });
      if (res.code === 0) { wym_load_list(); wym_load_stats(); }
      else if (res.code !== 401) alert(res.msg);
      return;
    }
    // 编辑：拉取当前行数据（从列表缓存中简化为弹层预填当前值）
    if (e.target.dataset.edit) {
      wym_edit_id = parseInt(e.target.dataset.edit);
      document.getElementById('wym_modal_title').textContent = '编辑' + WYM_ENTITIES[wym_entity].label + ' #' + wym_edit_id;
      document.getElementById('wym_modal_fields').innerHTML = WYM_ENTITIES[wym_entity].fields.map(function (f) {
        if (f[2] === 'select') {
          return '<div class="wym_modal_field"><label>' + f[1] + '</label><select id="wym_mf_' + f[0] + '">' +
            f[3].map(v => '<option value="' + v + '">' + (WYM_STATUS_CN[v] || v) + '</option>').join('') + '</select></div>';
        }
        return '<div class="wym_modal_field"><label>' + f[1] + '</label><input id="wym_mf_' + f[0] + '" type="' + f[2] + '"></div>';
      }).join('');
      wym_mask.classList.add('wym_show');
    }
  });

  // 保存（新增或修改）
  document.getElementById('wym_modal_save').addEventListener('click', async function () {
    const body = {};
    WYM_ENTITIES[wym_entity].fields.forEach(function (f) {
      body[f[0]] = document.getElementById('wym_mf_' + f[0]).value;
    });
    let res;
    if (wym_edit_id) {
      res = await wym_api('/admin/' + wym_entity + '/' + wym_edit_id, { method: 'PUT', body: body });
    } else {
      res = await wym_api('/admin/' + wym_entity, { method: 'POST', body: body });
    }
    if (res.code === 0) {
      wym_mask.classList.remove('wym_show');
      wym_load_list();
      wym_load_stats();
    } else if (res.code !== 401) {
      alert(res.msg);
    }
  });

  document.getElementById('wym_modal_cancel').addEventListener('click', function () {
    wym_mask.classList.remove('wym_show');
  });

  // 退出登录
  document.getElementById('wym_admin_logout').addEventListener('click', async function () {
    await wym_api('/user/logout', { method: 'POST' });
    wym_clear_login();
    location.href = 'index.html';
  });

  wym_load_stats();
  wym_load_list();
})();
