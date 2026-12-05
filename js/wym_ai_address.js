/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：智能寄件逻辑 —— /api/ai/address 结构化抽取 → 表单回填 → 跳转寄件页
 */
(function () {
  document.getElementById('wym_addr_btn').addEventListener('click', async function () {
    const text = document.getElementById('wym_addr_text').value.trim();
    if (!text) { alert('请描述寄件需求'); return; }

    const btn = this;
    btn.disabled = true;
    btn.textContent = '解析中...';

    const res = await wym_api('/ai/address', { method: 'POST', body: { text: text } });
    btn.disabled = false;
    btn.textContent = 'AI 解析';

    if (res.code !== 0) {
      if (res.code !== 401) alert(res.msg);
      return;
    }

    const d = res.data;
    console.log('wym: 地址解析结构化结果 =', d);

    document.getElementById('wym_addr_result').innerHTML =
      '<div class="wym_json_card">' +
      '<h3 style="font-size:14px;margin-bottom:4px">解析结果</h3>' +
      '<div class="wym_json_row"><span>province 省</span><b>' + (d.province || '-') + '</b></div>' +
      '<div class="wym_json_row"><span>city 市</span><b>' + (d.city || '-') + '</b></div>' +
      '<div class="wym_json_row"><span>district 区</span><b>' + (d.district || '-') + '</b></div>' +
      '<div class="wym_json_row"><span>detail 详细地址</span><b>' + (d.detail || '-') + '</b></div>' +
      '<div class="wym_json_row"><span>name 收件人</span><b>' + (d.name || '-') + '</b></div>' +
      '<div class="wym_json_row"><span>phone 手机号</span><b>' + (d.phone || '-') + '</b></div>' +
      '<div class="wym_json_row"><span>type 服务类型</span><b>' + (d.type || '-') + '</b></div>' +
      '<button class="wym_btn_primary" id="wym_addr_go" style="margin-top:14px">去下单（地址已复制）</button>' +
      '</div>';

    // 复制解析后的地址
    const wym_full = (d.province || '') + (d.city || '') + (d.district || '') + (d.detail || '');
    document.getElementById('wym_addr_go').addEventListener('click', function () {
      try {
        navigator.clipboard.writeText(wym_full);
        console.log('wym: 地址已复制 =', wym_full);
      } catch (e) {
        console.log('wym: 地址 =', wym_full);
      }
      location.href = 'send.html';
    });
  });
})();
