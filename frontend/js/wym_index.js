/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：首页（canvas背景动画、轮播图、分类与推荐列表渲染、登录态显示）
 */

(function () {
  'use strict';

  /* ===== canvas 背景动画：粒子连线（动画3：canvas + requestAnimationFrame） ===== */
  const wym_canvas = document.getElementById('wym_canvas');
  const wym_ctx = wym_canvas.getContext('2d');
  const wym_particles = [];
  const WYM_LINK_DIST = 120;

  function wym_resize() {
    wym_canvas.width = window.innerWidth;
    wym_canvas.height = window.innerHeight;
    const count = Math.min(70, Math.floor((wym_canvas.width * wym_canvas.height) / 18000));
    wym_particles.length = 0;
    for (let i = 0; i < count; i++) {
      wym_particles.push({
        x: Math.random() * wym_canvas.width,
        y: Math.random() * wym_canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 1.6 + 0.7
      });
    }
  }

  function wym_draw() {
    wym_ctx.clearRect(0, 0, wym_canvas.width, wym_canvas.height);
    for (let i = 0; i < wym_particles.length; i++) {
      const p = wym_particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > wym_canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > wym_canvas.height) p.vy *= -1;
      wym_ctx.beginPath();
      wym_ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      wym_ctx.fillStyle = 'rgba(255, 159, 67, 0.6)';
      wym_ctx.fill();
      for (let j = i + 1; j < wym_particles.length; j++) {
        const q = wym_particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < WYM_LINK_DIST) {
          wym_ctx.beginPath();
          wym_ctx.moveTo(p.x, p.y);
          wym_ctx.lineTo(q.x, q.y);
          wym_ctx.strokeStyle = 'rgba(28, 74, 134,' + (0.22 * (1 - dist / WYM_LINK_DIST)) + ')';
          wym_ctx.stroke();
        }
      }
    }
    requestAnimationFrame(wym_draw);
  }

  window.addEventListener('resize', wym_resize);
  wym_resize();
  requestAnimationFrame(wym_draw);

  /* ===== 轮播图（JS效果1：自动播放 + 指示点切换） ===== */
  const wym_track = document.getElementById('wym_banner_track');
  const wym_dots = document.getElementById('wym_banner_dots');
  const wym_total = wym_track.children.length;
  let wym_cur = 0;
  let wym_timer = null;

  for (let i = 0; i < wym_total; i++) {
    const dot = document.createElement('span');
    if (i === 0) dot.classList.add('wym_active');
    dot.addEventListener('click', function () { wym_go(i); });
    wym_dots.appendChild(dot);
  }

  function wym_go(i) {
    wym_cur = (i + wym_total) % wym_total;
    wym_track.style.transform = 'translateX(-' + wym_cur * 100 + '%)';
    Array.from(wym_dots.children).forEach(function (d, k) {
      d.classList.toggle('wym_active', k === wym_cur);
    });
  }

  function wym_auto() {
    clearInterval(wym_timer);
    wym_timer = setInterval(function () { wym_go(wym_cur + 1); }, 3000);
  }
  wym_auto();

  /* ===== 登录入口显示 ===== */
  function wym_renderLoginEntry() {
    const entry = document.getElementById('wym_login_entry');
    const user = window.wym_storage.getUser();
    entry.textContent = user ? (user.nickname || user.username) : '登录';
    entry.href = user ? 'profile.html' : 'login.html';
  }

  /* ===== 分类宫格（数据驱动） ===== */
  async function wym_loadCategories() {
    const grid = document.getElementById('wym_category_grid');
    const res = await window.wym_api('/api/category/list');
    if (res.code !== 0) {
      grid.innerHTML = '<div class="wym_empty">' + res.msg + '</div>';
      return;
    }
    grid.innerHTML = res.data.list.map(function (c) {
      return '<a class="wym_category_item" href="list.html?categoryId=' + c.id + '">' +
        '<span class="wym_icon">' + (c.name.slice(0, 1)) + '</span>' + c.name + '</a>';
    }).join('');
  }

  /* ===== 最新包裹列表（数据驱动） ===== */
  function wym_parcelCard(p) {
    return '<a class="wym_parcel_item" href="detail.html?id=' + p.id + '">' +
      '<img class="wym_parcel_img" src="' + p.image + '" alt="' + p.title + '">' +
      '<div class="wym_parcel_info">' +
      '<div class="wym_parcel_title">' + p.title + '</div>' +
      '<div class="wym_parcel_meta">' +
      '<span>' + (p.status === 0 ? '<span class="wym_tag">待取件</span>' : '<span class="wym_tag wym_tag_gray">已取件</span>') + '</span>' +
      '<span class="wym_price">' + p.price + '</span></div></div></a>';
  }

  async function wym_loadParcels() {
    const list = document.getElementById('wym_home_list');
    const res = await window.wym_api('/api/parcel/list?page=1&size=4');
    if (res.code !== 0) {
      list.innerHTML = '<div class="wym_empty">' + res.msg + '</div>';
      return;
    }
    list.innerHTML = res.data.list.map(wym_parcelCard).join('') || '<div class="wym_empty">暂无包裹</div>';
  }

  /* ===== 搜索入口（本地存储：记住关键词） ===== */
  document.getElementById('wym_home_search').addEventListener('click', wym_doSearch);
  document.getElementById('wym_home_kw').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') wym_doSearch();
  });
  function wym_doSearch() {
    const kw = document.getElementById('wym_home_kw').value.trim();
    if (!kw) { window.wym_toast('请输入搜索关键词'); return; }
    window.wym_storage.pushArray('wym_search_history', kw, 8);
    location.href = 'search.html?kw=' + encodeURIComponent(kw);
  }

  wym_renderLoginEntry();
  wym_loadCategories();
  wym_loadParcels();
  window.wym_pageInit('index');
})();
