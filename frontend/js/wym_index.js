/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：首页 canvas 背景动画 —— 流动粒子 + 连线网络
 */
(function () {
  var wym_canvas = document.getElementById('wym_bg_canvas');
  var wym_ctx = wym_canvas.getContext('2d');

  var wym_particles = [];
  var WYM_PARTICLE_COUNT = 80;
  var WYM_LINK_DIST = 130;

  // 调整画布尺寸并重建粒子
  function wym_resize() {
    wym_canvas.width = window.innerWidth;
    wym_canvas.height = window.innerHeight;
  }

  // 创建粒子
  function wym_create_particles() {
    wym_particles = [];
    for (var i = 0; i < WYM_PARTICLE_COUNT; i++) {
      wym_particles.push({
        x: Math.random() * wym_canvas.width,
        y: Math.random() * wym_canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 2 + 1
      });
    }
  }

  // 绘制并更新一帧
  function wym_draw() {
    wym_ctx.clearRect(0, 0, wym_canvas.width, wym_canvas.height);

    // 粒子连线
    for (var i = 0; i < wym_particles.length; i++) {
      var p1 = wym_particles[i];
      for (var j = i + 1; j < wym_particles.length; j++) {
        var p2 = wym_particles[j];
        var dx = p1.x - p2.x;
        var dy = p1.y - p2.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < WYM_LINK_DIST) {
          wym_ctx.strokeStyle = 'rgba(127, 216, 255, ' + (1 - dist / WYM_LINK_DIST) * 0.35 + ')';
          wym_ctx.lineWidth = 1;
          wym_ctx.beginPath();
          wym_ctx.moveTo(p1.x, p1.y);
          wym_ctx.lineTo(p2.x, p2.y);
          wym_ctx.stroke();
        }
      }
    }

    // 粒子本体
    for (var k = 0; k < wym_particles.length; k++) {
      var p = wym_particles[k];
      p.x += p.vx;
      p.y += p.vy;

      // 边界反弹
      if (p.x < 0 || p.x > wym_canvas.width) p.vx = -p.vx;
      if (p.y < 0 || p.y > wym_canvas.height) p.vy = -p.vy;

      wym_ctx.fillStyle = 'rgba(177, 140, 255, 0.8)';
      wym_ctx.beginPath();
      wym_ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      wym_ctx.fill();
    }

    requestAnimationFrame(wym_draw);
  }

  window.addEventListener('resize', function () {
    wym_resize();
    wym_create_particles();
  });

  wym_resize();
  wym_create_particles();
  wym_draw();
})();
