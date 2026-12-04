/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：评论分析逻辑 —— 调用 /api/ai/analyze 渲染结构化 JSON 结果
 */
(function () {
  const WYM_SAMPLES = [
    '快递三天就到了，包装完好，就是客服回复慢',
    '包裹丢件了，投诉好几天都没人处理，太差劲了',
    '驿站取件很方便，就是高峰期要排队',
    '寄件价格比别家贵一点，但小哥态度很好'
  ];

  document.getElementById('wym_review_samples').innerHTML =
    WYM_SAMPLES.map(s => '<button data-t="' + s + '">' + s.slice(0, 12) + '...</button>').join('');
  document.getElementById('wym_review_samples').addEventListener('click', function (e) {
    if (e.target.dataset.t) {
      document.getElementById('wym_review_text').value = e.target.dataset.t;
    }
  });

  const WYM_SENT_LABEL = { positive: '正面评价', neutral: '中性评价', negative: '负面评价' };

  document.getElementById('wym_review_btn').addEventListener('click', async function () {
    const text = document.getElementById('wym_review_text').value.trim();
    if (!text) { alert('请输入评论内容'); return; }

    const btn = this;
    btn.disabled = true;
    btn.textContent = '分析中...';

    const res = await wym_api('/ai/analyze', { method: 'POST', body: { text: text } });
    btn.disabled = false;
    btn.textContent = '开始分析';

    if (res.code !== 0) {
      if (res.code !== 401) alert(res.msg);
      return;
    }

    const d = res.data;
    console.log('wym: 情感分析结构化结果 =', d);

    document.getElementById('wym_review_result').innerHTML =
      '<div class="wym_json_card">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
      '<span class="wym_sentiment_badge wym_sentiment_' + d.sentiment + '">' + WYM_SENT_LABEL[d.sentiment] + '</span>' +
      (d.need_review ? '<span class="wym_chip" style="background:#fff3e8;color:#ff8f1f">⚠ 建议人工复核</span>' : '') +
      '</div>' +
      '<div class="wym_conf_bar"><div class="wym_conf_fill" style="width:' + Math.round(d.confidence * 100) + '%"></div></div>' +
      '<div class="wym_conf_num">置信度 ' + (d.confidence * 100).toFixed(0) + '%</div>' +
      '<h3 style="font-size:14px;margin:14px 0 4px">涉及维度</h3>' +
      '<div class="wym_chip_row">' + (d.aspects.length ? d.aspects.map(a => '<span class="wym_chip">' + a + '</span>').join('') : '<span class="wym_chip">无</span>') + '</div>' +
      '<h3 style="font-size:14px;margin:14px 0 4px">结构化数据（JSON）</h3>' +
      '<div class="wym_json_row"><span>sentiment</span><b>' + d.sentiment + '</b></div>' +
      '<div class="wym_json_row"><span>confidence</span><b>' + d.confidence + '</b></div>' +
      '<div class="wym_json_row"><span>aspects</span><b>[' + d.aspects.join(', ') + ']</b></div>' +
      '<div class="wym_json_row"><span>entities</span><b>' + (d.entities.length ? d.entities.map(x => x.name + '(' + x.type + ')').join(', ') : '[]') + '</b></div>' +
      '<div class="wym_json_row"><span>summary</span><b>' + d.summary + '</b></div>' +
      '<div class="wym_json_row"><span>need_review</span><b>' + d.need_review + '</b></div>' +
      '</div>';
  });
})();
