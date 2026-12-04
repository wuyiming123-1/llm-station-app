/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：后台管理（token 鉴权拦截、仪表盘 canvas 图表、三实体增删改查 + 搜索 + 分页）
 */

(function () {
  'use strict';

  // ===== 鉴权拦截：未登录跳转登录页 =====
  if (!window.wym_storage.getToken()) {
    location.href = 'login.html?redirect=' + encodeURIComponent('admin.html');
    return;
  }

  const user = window.wym_storage.getUser();
  document.getElementById('wym_admin_user').textContent =
    user ? (user.nickname || user.username) : '';

  /* ===== 面板 tab 切换 ===== */
  document.getElementById('wym_admin_tabs').addEventListener('click', function (e) {
    const btn = e.target.closest('.wym_tab');
    if (!btn) return;
    document.querySelectorAll('#wym_admin_tabs .wym_tab').forEach(function (t) {
      t.classList.toggle('wym_active', t === btn);
    });
    ['dashboard', 'parcel', 'category', 'user'].forEach(function (name) {
      document.getElementById('wym_panel_' + name).classList.toggle('wym_panel_hidden',
        name !== btn.dataset.panel);
    });
  });

  /* ================= 仪表盘（canvas 图表，数据来自 /api/admin/stat/overview） ================= */
  function wym_drawBarChart(canvas, labels, values) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const padL = 34, padB = 40, padT = 14;
    const chartW = W - padL - 10, chartH = H - padB - padT;
    const max = Math.max.apply(null, values.concat([1]));
    // 坐标轴
    ctx.strokeStyle = '#dbe4ef';
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + chartH); ctx.lineTo(padL + chartW, padT + chartH);
    ctx.stroke();
    const barW = chartW / values.length * 0.55;
    const gap = chartW / values.length;
    ctx.font = '10px sans-serif';
    values.forEach(function (v, i) {
      const h = v / max * chartH;
      const x = padL + gap * i + (gap - barW) / 2;
      const y = padT + chartH - h;
      const grad = ctx.createLinearGradient(0, y, 0, y + h);
      grad.addColorStop(0, '#ffb64d');
      grad.addColorStop(1, '#ff7a1a');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, barW, h);
      // 数值与标签
      ctx.fillStyle = '#5c6b82';
      ctx.textAlign = 'center';
      ctx.fillText(v, x + barW / 2, y - 4);
      ctx.fillText(labels[i].slice(0, 4), padL + gap * i + gap / 2, padT + chartH + 14);
    });
  }

  function wym_drawLineChart(canvas, labels, values) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const padL = 34, padB = 40, padT = 14;
    const chartW = W - padL - 10, chartH = H - padB - padT;
    const max = Math.max.apply(null, values.concat([1]));
    ctx.strokeStyle = '#dbe4ef';
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + chartH); ctx.lineTo(padL + chartW, padT + chartH);
    ctx.stroke();
    const step = chartW / Math.max(1, values.length - 1);
    const pts = values.map(function (v, i) {
      return [padL + step * i, padT + chartH - v / max * chartH];
    });
    // 折线
    ctx.strokeStyle = '#1c4a86';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
    ctx.stroke();
    // 填充
    ctx.lineTo(pts[pts.length - 1][0], padT + chartH);
    ctx.lineTo(pts[0][0], padT + chartH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(28, 74, 134, 0.08)';
    ctx.fill();
    // 点和标签
    ctx.font = '10px sans-serif';
    pts.forEach(function (p, i) {
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath();
      ctx.arc(p[0], p[1], 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5c6b82';
      ctx.textAlign = 'center';
      ctx.fillText(values[i], p[0], p[1] - 8);
      ctx.fillText(labels[i], p[0], padT + chartH + 14);
    });
  }

  function wym_drawPieChart(canvas, labels, values) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const total = values.reduce(function (a, b) { return a + b; }, 0) || 1;
    const cx = W * 0.32, cy = H / 2, r = Math.min(W, H) * 0.3;
    const colors = ['#ff7a1a', '#1c4a86'];
    let start = -Math.PI / 2;
    values.forEach(function (v, i) {
      const angle = v / total * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + angle);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      start += angle;
    });
    // 图例
    ctx.font = '12px sans-serif';
    labels.forEach(function (lb, i) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(W * 0.58, H / 2 - 24 + i * 28, 12, 12);
      ctx.fillStyle = '#44546b';
      ctx.textAlign = 'left';
      ctx.fillText(lb + '：' + values[i] + '（' + Math.round(values[i] / total * 100) + '%）',
        W * 0.58 + 18, H / 2 - 14 + i * 28);
    });
  }

  async function wym_loadDashboard() {
    const res = await window.wym_api('/api/admin/stat/overview');
    if (res.code !== 0) {
      window.wym_toast(res.msg);
      return;
    }
    const d = res.data;
    document.getElementById('wym_stat_row').innerHTML =
      [['用户', d.userCount], ['包裹', d.parcelCount], ['分类', d.categoryCount], ['评论', d.commentCount]]
        .map(function (s) {
          return '<div class="wym_stat_card"><div class="wym_stat_num">' + s[1] + '</div>' +
            '<div class="wym_stat_label">' + s[0] + '</div></div>';
        }).join('');
    wym_drawBarChart(document.getElementById('wym_chart_category'),
      d.categoryCounts.map(function (x) { return x.name; }),
      d.categoryCounts.map(function (x) { return x.count; }));
    wym_drawLineChart(document.getElementById('wym_chart_week'),
      d.weekAdds.map(function (x) { return x.day; }),
      d.weekAdds.map(function (x) { return x.count; }));
    const st = d.statusCounts;
    wym_drawPieChart(document.getElementById('wym_chart_status'),
      ['待取件', '已取件'],
      [st.find(function (x) { return x.status === 0; })?.count || 0,
       st.find(function (x) { return x.status === 1; })?.count || 0]);
  }

  /* ================= 通用弹窗表单 ================= */
  const modal = document.getElementById('wym_modal');
  const modalForm = document.getElementById('wym_modal_form');
  let wym_onSave = null;

  function wym_openModal(title, fields, values, onSave) {
    document.getElementById('wym_modal_title').textContent = title;
    modalForm.innerHTML = fields.map(function (f) {
      if (f.type === 'select') {
        return '<div><label>' + f.label + '</label><select name="' + f.name + '">' +
          f.options.map(function (o) {
            return '<option value="' + o[0] + '"' +
              (String(values[f.name]) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>';
          }).join('') + '</select></div>';
      }
      return '<div><label>' + f.label + '</label>' +
        '<input type="' + (f.type || 'text') + '" name="' + f.name + '" value="' +
        (values[f.name] !== undefined && values[f.name] !== null ? values[f.name] : '') + '"></div>';
    }).join('');
    wym_onSave = onSave;
    modal.classList.remove('wym_modal_hidden');
  }

  function wym_collectForm() {
    const data = {};
    new FormData(modalForm).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
    return data;
  }

  document.getElementById('wym_modal_cancel').addEventListener('click', function () {
    modal.classList.add('wym_modal_hidden');
  });

  document.getElementById('wym_modal_save').addEventListener('click', async function () {
    if (!wym_onSave) return;
    const ok = await wym_onSave(wym_collectForm());
    if (ok) modal.classList.add('wym_modal_hidden');
  });

  /* ================= 包裹管理 ================= */
  let wym_parcelPage = 1;
  const PARCEL_FIELDS = [
    { name: 'title', label: '包裹名称' },
    { name: 'category_id', label: '分类', type: 'select', options: [] },
    { name: 'sender', label: '寄件方' },
    { name: 'pickup_code', label: '取件码' },
    { name: 'weight', label: '重量(kg)', type: 'number' },
    { name: 'price', label: '费用(元)', type: 'number' },
    { name: 'status', label: '状态', type: 'select', options: [[0, '待取件'], [1, '已取件']] },
    { name: 'image', label: '图片路径(如 images/mask.jpg)' },
    { name: 'description', label: '描述' }
  ];
  let wym_categories = [];

  async function wym_loadParcelTable() {
    const kw = document.getElementById('wym_parcel_kw').value.trim();
    const res = await window.wym_api('/api/admin/parcel/list?kw=' + encodeURIComponent(kw) +
      '&page=' + wym_parcelPage + '&size=8');
    if (res.code !== 0) { window.wym_toast(res.msg); return; }
    wym_lastParcels = res.data.list;
    const total = Math.max(1, Math.ceil(res.data.total / 8));
    document.getElementById('wym_parcel_pageinfo').textContent = wym_parcelPage + ' / ' + total;
    document.getElementById('wym_parcel_prev').disabled = wym_parcelPage <= 1;
    document.getElementById('wym_parcel_next').disabled = wym_parcelPage >= total;
    document.getElementById('wym_parcel_table').innerHTML =
      '<div class="wym_table_wrap"><table class="wym_table"><thead><tr>' +
      '<th>图</th><th>名称</th><th>分类</th><th>取件码</th><th>费用</th><th>状态</th><th>操作</th>' +
      '</tr></thead><tbody>' +
      res.data.list.map(function (p) {
        return '<tr><td><img class="wym_table_img" src="' + p.image + '"></td>' +
          '<td>' + p.title + '</td><td>' + p.category_name + '</td><td>' + p.pickup_code + '</td>' +
          '<td>' + p.price + '</td><td>' + (p.status === 0 ? '待取件' : '已取件') + '</td>' +
          '<td class="wym_table_ops">' +
          '<button class="wym_btn wym_btn_plain wym_btn_mini" data-act="edit" data-id="' + p.id + '">编辑</button>' +
          '<button class="wym_btn wym_btn_danger wym_btn_mini" data-act="del" data-id="' + p.id + '">删除</button>' +
          '</td></tr>';
      }).join('') + '</tbody></table></div>' ||
      '<div class="wym_empty">暂无数据</div>';
  }

  document.getElementById('wym_parcel_table').addEventListener('click', function (e) {    const btn = e.target.closest('button');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const row = wym_lastParcels.find(function (x) { return x.id === id; });
    if (btn.dataset.act === 'edit') {
      wym_openModal('编辑包裹 #' + id, PARCEL_FIELDS, row, async function (data) {
        data.id = id;
        const res = await window.wym_api('/api/admin/parcel/update', { method: 'PUT', body: data });
        window.wym_toast(res.msg);
        if (res.code === 0) { wym_loadParcelTable(); return true; }
        return false;
      });
    } else if (btn.dataset.act === 'del' && confirm('确认删除包裹 #' + id + '？')) {
      window.wym_api('/api/admin/parcel/delete?id=' + id, { method: 'DELETE' }).then(function (res) {
        window.wym_toast(res.msg);
        wym_loadParcelTable();
      });
    }
  });

  document.getElementById('wym_parcel_new').addEventListener('click', function () {
    wym_openModal('新增包裹', PARCEL_FIELDS, {}, async function (data) {
      const res = await window.wym_api('/api/admin/parcel/add', { method: 'POST', body: data });
      window.wym_toast(res.msg);
      if (res.code === 0) { wym_loadParcelTable(); return true; }
      return false;
    });
  });

  document.getElementById('wym_parcel_search').addEventListener('click', function () {
    wym_parcelPage = 1; wym_loadParcelTable();
  });
  document.getElementById('wym_parcel_prev').addEventListener('click', function () {
    if (wym_parcelPage > 1) { wym_parcelPage--; wym_loadParcelTable(); }
  });
  document.getElementById('wym_parcel_next').addEventListener('click', function () {
    wym_parcelPage++; wym_loadParcelTable();
  });

  let wym_lastParcels = [];

  // 加载分类下拉选项
  async function wym_loadCategoryOptions() {
    const res = await window.wym_api('/api/category/list');
    if (res.code === 0) {
      wym_categories = res.data.list;
      PARCEL_FIELDS[1].options = wym_categories.map(function (c) { return [c.id, c.name]; });
    }
  }

  /* ================= 分类管理 ================= */
  let wym_categoryPage = 1;
  let wym_lastCategories = [];

  async function wym_loadCategoryTable() {
    const kw = document.getElementById('wym_category_kw').value.trim();
    const res = await window.wym_api('/api/admin/category/list?kw=' + encodeURIComponent(kw) +
      '&page=' + wym_categoryPage + '&size=8');
    if (res.code !== 0) { window.wym_toast(res.msg); return; }
    wym_lastCategories = res.data.list;
    const total = Math.max(1, Math.ceil(res.data.total / 8));
    document.getElementById('wym_category_pageinfo').textContent = wym_categoryPage + ' / ' + total;
    document.getElementById('wym_category_prev').disabled = wym_categoryPage <= 1;
    document.getElementById('wym_category_next').disabled = wym_categoryPage >= total;
    document.getElementById('wym_category_table').innerHTML =
      '<div class="wym_table_wrap"><table class="wym_table"><thead><tr>' +
      '<th>ID</th><th>分类名称</th><th>排序</th><th>创建时间</th><th>操作</th>' +
      '</tr></thead><tbody>' +
      res.data.list.map(function (c) {
        return '<tr><td>' + c.id + '</td><td>' + c.name + '</td><td>' + c.sort + '</td>' +
          '<td>' + (c.created_at || '').slice(0, 10) + '</td>' +
          '<td class="wym_table_ops">' +
          '<button class="wym_btn wym_btn_plain wym_btn_mini" data-act="edit" data-id="' + c.id + '">编辑</button>' +
          '<button class="wym_btn wym_btn_danger wym_btn_mini" data-act="del" data-id="' + c.id + '">删除</button>' +
          '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  document.getElementById('wym_category_table').addEventListener('click', function (e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const row = wym_lastCategories.find(function (x) { return x.id === id; });
    if (btn.dataset.act === 'edit') {
      wym_openModal('编辑分类 #' + id,
        [{ name: 'name', label: '分类名称' }, { name: 'icon', label: '图标标识' }, { name: 'sort', label: '排序', type: 'number' }],
        row, async function (data) {
          data.id = id;
          const res = await window.wym_api('/api/admin/category/update', { method: 'PUT', body: data });
          window.wym_toast(res.msg);
          if (res.code === 0) { wym_loadCategoryTable(); return true; }
          return false;
        });
    } else if (btn.dataset.act === 'del' && confirm('确认删除分类 #' + id + '？')) {
      window.wym_api('/api/admin/category/delete?id=' + id, { method: 'DELETE' }).then(function (res) {
        window.wym_toast(res.msg);
        wym_loadCategoryTable();
      });
    }
  });

  document.getElementById('wym_category_new').addEventListener('click', function () {
    wym_openModal('新增分类',
      [{ name: 'name', label: '分类名称' }, { name: 'icon', label: '图标标识' }, { name: 'sort', label: '排序', type: 'number' }],
      {}, async function (data) {
        const res = await window.wym_api('/api/admin/category/add', { method: 'POST', body: data });
        window.wym_toast(res.msg);
        if (res.code === 0) { wym_loadCategoryTable(); return true; }
        return false;
      });
  });

  document.getElementById('wym_category_search').addEventListener('click', function () {
    wym_categoryPage = 1; wym_loadCategoryTable();
  });
  document.getElementById('wym_category_prev').addEventListener('click', function () {
    if (wym_categoryPage > 1) { wym_categoryPage--; wym_loadCategoryTable(); }
  });
  document.getElementById('wym_category_next').addEventListener('click', function () {
    wym_categoryPage++; wym_loadCategoryTable();
  });

  /* ================= 用户管理 ================= */
  let wym_userPage = 1;
  let wym_lastUsers = [];

  async function wym_loadUserTable() {
    const kw = document.getElementById('wym_user_kw').value.trim();
    const res = await window.wym_api('/api/admin/user/list?kw=' + encodeURIComponent(kw) +
      '&page=' + wym_userPage + '&size=8');
    if (res.code !== 0) { window.wym_toast(res.msg); return; }
    wym_lastUsers = res.data.list;
    const total = Math.max(1, Math.ceil(res.data.total / 8));
    document.getElementById('wym_user_pageinfo').textContent = wym_userPage + ' / ' + total;
    document.getElementById('wym_user_prev').disabled = wym_userPage <= 1;
    document.getElementById('wym_user_next').disabled = wym_userPage >= total;
    document.getElementById('wym_user_table').innerHTML =
      '<div class="wym_table_wrap"><table class="wym_table"><thead><tr>' +
      '<th>ID</th><th>用户名</th><th>昵称</th><th>手机号</th><th>角色</th><th>操作</th>' +
      '</tr></thead><tbody>' +
      res.data.list.map(function (u) {
        return '<tr><td>' + u.id + '</td><td>' + u.username + '</td><td>' + u.nickname + '</td>' +
          '<td>' + u.phone + '</td><td>' + (u.role === 1 ? '管理员' : '用户') + '</td>' +
          '<td class="wym_table_ops">' +
          '<button class="wym_btn wym_btn_plain wym_btn_mini" data-act="edit" data-id="' + u.id + '">编辑</button>' +
          '<button class="wym_btn wym_btn_danger wym_btn_mini" data-act="del" data-id="' + u.id + '">删除</button>' +
          '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  document.getElementById('wym_user_table').addEventListener('click', function (e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const row = wym_lastUsers.find(function (x) { return x.id === id; });
    if (btn.dataset.act === 'edit') {
      wym_openModal('编辑用户 #' + id, [
        { name: 'nickname', label: '昵称' },
        { name: 'phone', label: '手机号' },
        { name: 'role', label: '角色', type: 'select', options: [[0, '普通用户'], [1, '管理员']] },
        { name: 'password', label: '重置密码(留空不改)', type: 'password' }
      ], row, async function (data) {
        data.id = id;
        const res = await window.wym_api('/api/admin/user/update', { method: 'PUT', body: data });
        window.wym_toast(res.msg);
        if (res.code === 0) { wym_loadUserTable(); return true; }
        return false;
      });
    } else if (btn.dataset.act === 'del' && confirm('确认删除用户 #' + id + '？')) {
      window.wym_api('/api/admin/user/delete?id=' + id, { method: 'DELETE' }).then(function (res) {
        window.wym_toast(res.msg);
        wym_loadUserTable();
      });
    }
  });

  document.getElementById('wym_user_new').addEventListener('click', function () {
    wym_openModal('新增用户', [
      { name: 'username', label: '用户名' },
      { name: 'password', label: '密码', type: 'password' },
      { name: 'nickname', label: '昵称' },
      { name: 'phone', label: '手机号' },
      { name: 'role', label: '角色', type: 'select', options: [[0, '普通用户'], [1, '管理员']] }
    ], {}, async function (data) {
      const res = await window.wym_api('/api/admin/user/add', { method: 'POST', body: data });
      window.wym_toast(res.msg);
      if (res.code === 0) { wym_loadUserTable(); return true; }
      return false;
    });
  });

  document.getElementById('wym_user_search').addEventListener('click', function () {
    wym_userPage = 1; wym_loadUserTable();
  });
  document.getElementById('wym_user_prev').addEventListener('click', function () {
    if (wym_userPage > 1) { wym_userPage--; wym_loadUserTable(); }
  });
  document.getElementById('wym_user_next').addEventListener('click', function () {
    wym_userPage++; wym_loadUserTable();
  });

  /* ===== 初始化 ===== */
  wym_loadCategoryOptions();
  wym_loadDashboard();
  wym_loadParcelTable();
  wym_loadCategoryTable();
  wym_loadUserTable();
  window.wym_pageInit();
})();
