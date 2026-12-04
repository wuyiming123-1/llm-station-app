/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：列表页逻辑 —— 搜索过滤（input + 回车）、搜索历史 localStorage、状态筛选、分页加载
 */
(function () {
  const WYM_COLORS = {
    '中通快递': '#1b5fd9', '圆通速递': '#2eaf6c', '申通快递': '#c66',
    '韵达快递': '#ff8f1f', '顺丰速运': '#222', '京东物流': '#e2231a'
  };

  let wym_page = 1;
  const WYM_SIZE = 5;
  let wym_status = 'all';
  let wym_kw = '';

  // ============ 搜索历史（localStorage 本地存储 JS 效果） ============
  function wym_get_history() {
    try {
      return JSON.parse(localStorage.getItem('wym_search_history') || '[]');
    } catch (e) { return []; }
  }

  function wym_save_history(kw) {
    let h = wym_get_history().filter(k => k !== kw);
    h.unshift(kw);
    h = h.slice(0, 8);
    localStorage.setItem('wym_search_history', JSON.stringify(h));
    wym_render_history();
  }

  function wym_render_history() {
    const h = wym_get_history();
    const box = document.getElementById('wym_history_box');
    box.style.display = h.length ? 'block' : 'none';
    document.getElementById('wym_history_tags').innerHTML =
      h.map(k => '<button data-kw="' + k + '">' + k + '</button>').join('');
  }

  document.getElementById('wym_history_tags').addEventListener('click', function (e) {
    if (e.target.dataset.kw) {
      document.getElementById('wym_kw_input').value = e.target.dataset.kw;
      wym_do_search();
    }
  });

  document.getElementById('wym_history_clear').addEventListener('click', function () {
    localStorage.removeItem('wym_search_history');
    wym_render_history();
  });

  // ============ 搜索过滤（JS 效果：input 监听 + 回车触发） ============
  const wym_input = document.getElementById('wym_kw_input');

  wym_input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') wym_do_search();
  });

  wym_input.addEventListener('input', function () {
    document.getElementById('wym_kw_clear').style.display = wym_input.value ? 'block' : 'none';
    if (!wym_input.value) {
      wym_kw = '';
      wym_reload();
    }
  });

  document.getElementById('wym_kw_clear').addEventListener('click', function () {
    wym_input.value = '';
    wym_kw = '';
    wym_reload();
  });

  document.getElementById('wym_kw_btn').addEventListener('click', wym_do_search);

  function wym_do_search() {
    wym_kw = wym_input.value.trim();
    if (!wym_kw) { wym_reload(); return; }
    wym_save_history(wym_kw);
    wym_reload();
  }

  // ============ 状态筛选 ============
  document.getElementById('wym_filter_row').addEventListener('click', function (e) {
    if (!e.target.dataset.status) return;
    document.querySelectorAll('.wym_filter_btn').forEach(b => b.classList.remove('wym_active'));
    e.target.classList.add('wym_active');
    wym_status = e.target.dataset.status;
    wym_reload();
  });

  // ============ 列表加载（搜索接口优先，否则列表接口） ============
  function wym_item_html(p) {
    const [st, color] = wym_status_text(p.status);
    return '<a class="wym_list_card" href="package_detail.html?id=' + p.id + '">' +
      '<div class="wym_list_logo" style="background:' + (WYM_COLORS[p.company] || '#1b5fd9') + '">' +
      p.company.slice(0, 2) + '</div>' +
      '<div class="wym_list_body"><h4>' + (p.status_desc || p.company) + '</h4>' +
      '<p><span class="wym_track_no">' + p.tracking_no + '</span> · ' + p.company + '</p>' +
      '<p>手机尾号' + p.phone_tail + ' · ' + p.station + '</p></div>' +
      '<span class="wym_pkg_status" style="color:' + color + ';background:' + color + '18">' + st + '</span></a>';
  }

  async function wym_load_page() {
    document.getElementById('wym_list_loading').style.display = 'block';
    let wym_res;
    if (wym_kw) {
      wym_res = await wym_api('/packages/search?kw=' + encodeURIComponent(wym_kw) + '&page=' + wym_page + '&size=' + WYM_SIZE, { auth: false });
    } else {
      wym_res = await wym_api('/packages/list?page=' + wym_page + '&size=' + WYM_SIZE + '&status=' + wym_status, { auth: false });
    }
    document.getElementById('wym_list_loading').style.display = 'none';
    if (wym_res.code !== 0) {
      console.error('wym: 列表加载失败', wym_res);
      return;
    }
    const box = document.getElementById('wym_list_box');
    const html = wym_res.data.list.map(wym_item_html).join('');
    if (wym_page === 1) box.innerHTML = html || '';
    else box.insertAdjacentHTML('beforeend', html);

    const has_more = wym_page * WYM_SIZE < wym_res.data.total;
    document.getElementById('wym_load_more').style.display = has_more ? 'block' : 'none';
    document.getElementById('wym_list_empty').style.display =
      box.children.length === 0 ? 'block' : 'none';
  }

  function wym_reload() {
    wym_page = 1;
    wym_load_page();
  }

  document.getElementById('wym_load_more').addEventListener('click', function () {
    wym_page++;
    wym_load_page();
  });

  // 返回顶部（滚动监听）
  const wym_backtop = document.getElementById('wym_backtop');
  window.addEventListener('scroll', function () {
    wym_backtop.style.display = window.scrollY > 300 ? 'flex' : 'none';
  });
  wym_backtop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 支持 URL ?kw= 直接进入搜索结果
  const wym_url_kw = new URLSearchParams(location.search).get('kw');
  if (wym_url_kw) {
    wym_input.value = wym_url_kw;
    wym_kw = wym_url_kw;
  }

  wym_render_history();
  wym_reload();
})();
