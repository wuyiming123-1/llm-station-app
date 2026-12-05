/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：发现页逻辑 —— 喂小鸟交互（本地存储累计进度）
 */
(function () {
  // 从 localStorage 读取喂鸟进度（本地存储 JS 效果）
  let wym_feed_count = parseInt(localStorage.getItem('wym_feed_count') || '0');
  let wym_sauce = 3;

  function wym_render() {
    const wym_pct = Math.min(100, wym_feed_count * 5);
    document.getElementById('wym_progress_fill').style.width = wym_pct + '%';
    document.getElementById('wym_progress_text').textContent = '当前进度 ' + wym_pct + '%';
    document.getElementById('wym_sauce_num').textContent = wym_sauce;
  }

  document.getElementById('wym_feed_btn').addEventListener('click', function () {
    if (wym_sauce < 20) {
      console.log('wym: 裹酱不足，无法喂小鸟');
      alert('裹酱不足 20，去「赚裹酱」做任务吧～');
      return;
    }
    wym_sauce -= 20;
    wym_feed_count++;
    localStorage.setItem('wym_feed_count', String(wym_feed_count));
    console.log('wym: 喂小鸟成功, 累计次数 =', wym_feed_count);
    wym_render();
  });

  wym_render();
})();
