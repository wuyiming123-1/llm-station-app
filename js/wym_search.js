/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：搜索页（关键词搜索接口、本地存储历史、input 过滤、分页）
 */

(function () {
  'use strict';

  const WYM_HISTORY_KEY = 'wym_search_history';
  let wym_kw = '';
  let wym_page = 1;
  let wym_total = 1;
  const WYM_SIZE = 6;

  /* ===== 搜索历史（JS效果：本地存储） ===== */
  function wym_renderHistory() {
    const arr = window.wym_storage.getArray(WYM_HISTORY_KEY);
    const wrap = document.getElementById('wym_history_wrap');
    const chips = document.getElementById('wym_history_chips');
    wrap.style.display = arr.length ? 'block' : 'none';
    chips.innerHTML = arr.map(function (kw) {
      return '<button type="button" data-kw="' + kw + '">' + kw + '</button>';
    }).join('');
  }

  document.getElementById('wym_history_chips').addEventListener('click', function (e) {
    if (e.target.dataset.kw) {
      document.getElementById('wym_kw').value = e.target.dataset.kw;
      wym_doSearch();
    }
  });

  document.getElementById('wym_history_clear').addEventListener('click', function () {
    localStorage.removeItem(WYM_HISTORY_KEY);
    wym_renderHistory();
  });

  /* ===== 搜索与分页（数据驱动） ===== */
  async function wym_doSearch(page) {
    const input = document.getElementById('wym_kw');
    wym_kw = input.value.trim();
    if (!wym_kw) { window.wym_toast('请输入搜索关键词'); return; }
    if (page) wym_page = page;
    window.wym_storage.pushArray(WYM_HISTORY_KEY, wym_kw, 8);
    wym_renderHistory();

    const box = document.getElementById('wym_result');
    box.innerHTML = '<div class="wym_loading">搜索中...</div>';
    const res = await window.wym_api('/api/parcel/search?kw=' + encodeURIComponent(wym_kw) +
      '&page=' + wym_page + '&size=' + WYM_SIZE);
    if (res.code !== 0) {
      box.innerHTML = '<div class="wym_empty">' + res.msg + '</div>';
      return;
    }
    wym_total = Math.max(1, Math.ceil(res.data.total / WYM_SIZE));
    document.getElementById('wym_pageinfo').textContent = wym_page + ' / ' + wym_total;
    document.getElementById('wym_prev').disabled = wym_page <= 1;
    document.getElementById('wym_next').disabled = wym_page >= wym_total;
    document.title = wym_kw + ' - 搜索结果';

    box.innerHTML = res.data.list.map(function (p) {
      // 关键词高亮（搜索过滤效果）
      const re = new RegExp('(' + wym_kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      const title = p.title.replace(re, '<mark>$1</mark>');
      return '<a class="wym_parcel_item" href="detail.html?id=' + p.id + '">' +
        '<img class="wym_parcel_img" src="' + p.image + '" alt="' + p.title + '">' +
        '<div class="wym_parcel_info">' +
        '<div class="wym_parcel_title">' + title + '</div>' +
        '<div class="wym_parcel_meta"><span>' + p.category_name + '</span>' +
        '<span class="wym_price">' + p.price + '</span></div></div></a>';
    }).join('') || '<div class="wym_empty">未找到与「' + wym_kw + '」相关的包裹</div>';
  }

  // input 实时过滤（防抖 400ms）
  let wym_debounce = null;
  document.getElementById('wym_kw').addEventListener('input', function (e) {
    clearTimeout(wym_debounce);
    wym_debounce = setTimeout(function () {
      if (e.target.value.trim()) wym_doSearch();
    }, 400);
  });

  document.getElementById('wym_search_btn').addEventListener('click', function () { wym_doSearch(1); });
  document.getElementById('wym_kw').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') wym_doSearch(1);
  });
  document.getElementById('wym_prev').addEventListener('click', function () {
    if (wym_page > 1) wym_doSearch(wym_page - 1);
  });
  document.getElementById('wym_next').addEventListener('click', function () {
    if (wym_page < wym_total) wym_doSearch(wym_page + 1);
  });

  // 支持 URL 传参 kw（首页/搜索历史跳转）
  const urlKw = new URLSearchParams(location.search).get('kw');
  if (urlKw) {
    document.getElementById('wym_kw').value = urlKw;
    wym_doSearch(1);
  } else {
    wym_renderHistory();
  }

  window.wym_pageInit();
})();
