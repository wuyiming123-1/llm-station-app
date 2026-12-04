/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：详情页（location.search / URLSearchParams 解析 id → 调用详情接口）
 */

(function () {
  'use strict';

  // 通过 URL 传参取 id（如 detail.html?id=3）
  const wym_id = new URLSearchParams(location.search).get('id');

  async function wym_load() {
    const box = document.getElementById('wym_detail');
    if (!wym_id) {
      box.innerHTML = '<div class="wym_empty">缺少参数 id，请从列表页进入</div>';
      return;
    }
    const res = await window.wym_api('/api/parcel/detail?id=' + wym_id);
    if (res.code !== 0) {
      box.innerHTML = '<div class="wym_empty">' + res.msg + '</div>';
      return;
    }
    const p = res.data.parcel;

    // 详情内容（多于列表项展示的信息）
    box.innerHTML =
      '<div class="wym_card wym_detail_head">' +
      '<img class="wym_detail_img" src="' + p.image + '" alt="' + p.title + '">' +
      '<div class="wym_detail_body">' +
      '<div class="wym_detail_title">' + p.title + '</div>' +
      '<div class="wym_detail_row"><span>' +
      (p.status === 0 ? '<span class="wym_tag">待取件</span>' : '<span class="wym_tag wym_tag_gray">已取件</span>') +
      ' <span class="wym_tag wym_tag_gray">' + p.category_name + '</span></span>' +
      '<span class="wym_detail_price">' + p.price + '</span></div>' +
      '<div class="wym_detail_grid">' +
      '<div>取件码 <b>' + p.pickup_code + '</b></div>' +
      '<div>重量 <b>' + p.weight + 'kg</b></div>' +
      '<div>寄件方 <b>' + p.sender + '</b></div>' +
      '<div>浏览量 <b>' + p.views + '</b></div>' +
      '<div>入库时间 <b>' + (p.created_at || '').slice(0, 16) + '</b></div>' +
      '<div>包裹编号 <b>NO.' + p.id + '</b></div>' +
      '</div>' +
      '<p class="wym_detail_desc">' + p.description + '</p>' +
      '</div></div>';

    // 评论列表
    const cbox = document.getElementById('wym_comments');
    cbox.innerHTML = res.data.comments.map(function (m) {
      const stars = '★★★★★'.slice(0, m.rating) + '☆☆☆☆☆'.slice(0, 5 - m.rating);
      return '<div class="wym_comment_item">' +
        '<div class="wym_comment_head"><span>' + (m.nickname || '匿名用户') + '</span>' +
        '<span class="wym_comment_stars">' + stars + '</span></div>' +
        '<div class="wym_comment_text">' + m.content + '</div></div>';
    }).join('') || '<div class="wym_empty">暂无评价</div>';

    // 相关推荐
    const rbox = document.getElementById('wym_related');
    rbox.innerHTML = res.data.related.map(function (r) {
      return '<a class="wym_parcel_item" href="detail.html?id=' + r.id + '">' +
        '<img class="wym_parcel_img" src="' + r.image + '" alt="' + r.title + '">' +
        '<div class="wym_parcel_info">' +
        '<div class="wym_parcel_title">' + r.title + '</div>' +
        '<div class="wym_parcel_meta"><span class="wym_price">' + r.price + '</span></div>' +
        '</div></a>';
    }).join('') || '<div class="wym_empty">暂无相关包裹</div>';
  }

  wym_load();
  window.wym_pageInit();
})();
