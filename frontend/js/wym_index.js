/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 脚本：首页 canvas 背景动画（粒子连线 + 鼠标交互）
 */

(function () {
  'use strict';

  const wym_canvas = document.getElementById('wym_canvas');
  const wym_ctx = wym_canvas.getContext('2d');

  const wym_particles = [];
  const wym_mouse = { x: null, y: null };
  const WYM_LINK_DIST = 130;      // 粒子连线距离阈值
  const WYM_MOUSE_DIST = 170;     // 鼠标交互距离阈值

  // 根据窗口大小初始化画布与粒子数量
  function wym_resize() {
    wym_canvas.width = window.innerWidth;
    wym_canvas.height = window.innerHeight;
    const wym_count = Math.min(90, Math.floor((wym_canvas.width * wym_canvas.height) / 16000));
    wym_initParticles(wym_count);
  }

  // 初始化粒子
  function wym_initParticles(count) {
    wym_particles.length = 0;
    for (let i = 0; i < count; i++) {
      wym_particles.push({
        x: Math.random() * wym_canvas.width,
        y: Math.random() * wym_canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 1.8 + 0.8
      });
    }
  }

  // 绘制单帧
  function wym_draw() {
    wym_ctx.clearRect(0, 0, wym_canvas.width, wym_canvas.height);

    for (let i = 0; i < wym_particles.length; i++) {
      const p = wym_particles[i];

      // 移动与边界反弹
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > wym_canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > wym_canvas.height) p.vy *= -1;

      // 绘制粒子
      wym_ctx.beginPath();
      wym_ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      wym_ctx.fillStyle = 'rgba(255, 190, 120, 0.75)';
      wym_ctx.fill();

      // 粒子间连线
      for (let j = i + 1; j < wym_particles.length; j++) {
        const q = wym_particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < WYM_LINK_DIST) {
          wym_ctx.beginPath();
          wym_ctx.moveTo(p.x, p.y);
          wym_ctx.lineTo(q.x, q.y);
          wym_ctx.strokeStyle = 'rgba(140, 180, 235,' + (0.28 * (1 - dist / WYM_LINK_DIST)) + ')';
          wym_ctx.lineWidth = 1;
          wym_ctx.stroke();
        }
      }

      // 鼠标交互连线
      if (wym_mouse.x !== null) {
        const mdx = p.x - wym_mouse.x;
        const mdy = p.y - wym_mouse.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < WYM_MOUSE_DIST) {
          wym_ctx.beginPath();
          wym_ctx.moveTo(p.x, p.y);
          wym_ctx.lineTo(wym_mouse.x, wym_mouse.y);
          wym_ctx.strokeStyle = 'rgba(255, 159, 67,' + (0.4 * (1 - mdist / WYM_MOUSE_DIST)) + ')';
          wym_ctx.lineWidth = 1;
          wym_ctx.stroke();
        }
      }
    }

    requestAnimationFrame(wym_draw);
  }

  // 鼠标与触摸事件
  window.addEventListener('mousemove', function (e) {
    wym_mouse.x = e.clientX;
    wym_mouse.y = e.clientY;
  });
  window.addEventListener('mouseout', function () {
    wym_mouse.x = null;
    wym_mouse.y = null;
  });
  window.addEventListener('resize', wym_resize);

  wym_resize();
  requestAnimationFrame(wym_draw);

  console.log('[邻里驿站] 首页加载完成，canvas 背景动画已启动');
})();
