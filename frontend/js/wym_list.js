/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：列表页（tab分类切换、分页、URL参数初始化）
 */

(function () {
  'use strict';

  let wym_categoryId = parseInt(new URLSearchParams(location.search).get('categoryId')) || 0;
  let wym_page = 1;
  let wym_total = 1;
  const WYM_SIZE = 6;

  /* ===== tab 选项卡（JS效果：点击切换分类） ===== */
  async function wym_loadTabs() {
    const tabs = document.getElementById('wym_tabs');
    const res = await window.wym_api('/api/category/list');
    if (res.code !== 0) return;
    res.data.list.forEach(function (c) {
      const btn = document.createElement('button');
      btn.className = 'wym_tab' + (c.id === wym_categoryId ? ' wym_active' : '');
      btn.textContent = c.name;
      btn.dataset.id = c.id;
      tabs.appendChild(btn);
    });
    tabs.addEventListener('click', function (e) {
      const btn = e.target.closest('.wym_tab');
      if (!btn) return;
      tabs.querySelectorAll('.wym_tab').forEach(function (t) { t.classList.remove('wym_active'); });
      btn.classList.add('wym_active');
      wym_categoryId = parseInt(btn.dataset.id);
      wym_page = 1;
      wym_loadList();
    });
  }

  /* ===== 列表与分页（数据驱动） ===== */
  async function wym_loadList() {
    const box = document.getElementById('wym_list');
    box.innerHTML = '<div class="wym_loading">加载中...</div>';
    const res = await window.wym_api('/api/parcel/list?categoryId=' + wym_categoryId + '&page=' + wym_page + '&size=' + WYM_SIZE);
    if (res.code !== 0) {
      box.innerHTML = '<div class="wym_empty">' + res.msg + '</div>';
      return;
    }
    wym_total = Math.max(1, Math.ceil(res.data.total / WYM_SIZE));
    document.getElementById('wym_pageinfo').textContent = wym_page + ' / ' + wym_total;
    document.getElementById('wym_prev').disabled = wym_page <= 1;
    document.getElementById('wym_next').disabled = wym_page >= wym_total;
    box.innerHTML = res.data.list.map(function (p) {
      return '<a class="wym_parcel_item" href="detail.html?id=' + p.id + '">' +
        '<img class="wym_parcel_img" src="' + p.image + '" alt="' + p.title + '">' +
        '<div class="wym_parcel_info">' +
        '<div class="wym_parcel_title">' + p.title + '</div>' +
        '<div class="wym_parcel_meta"><span>' + p.category_name + '</span>' +
        '<span class="wym_price">' + p.price + '</span></div>' +
        '<div class="wym_parcel_meta"><span>' + p.pickup_code + '</span>' +
        (p.status === 0 ? '<span class="wym_tag">待取件</span>' : '<span class="wym_tag wym_tag_gray">已取件</span>') +
        '</div></div></a>';
    }).join('') || '<div class="wym_empty">该分类暂无包裹</div>';
  }

  document.getElementById('wym_prev').addEventListener('click', function () {
    if (wym_page > 1) { wym_page--; wym_loadList(); }
  });
  document.getElementById('wym_next').addEventListener('click', function () {
    if (wym_page < wym_total) { wym_page++; wym_loadList(); }
  });

  wym_loadTabs();
  wym_loadList();
  window.wym_pageInit('list');
})();
