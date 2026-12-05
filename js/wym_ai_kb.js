/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：知识库问答逻辑 —— 文件上传解析（FileReader）、文档列表/删除、检索问答与来源展示
 */
(function () {
  // ============ 文件上传：FileReader 读取文本 → 接口入库 ============
  document.getElementById('wym_upload_btn').addEventListener('click', function () {
    document.getElementById('wym_file_input').click();
  });

  document.getElementById('wym_file_input').addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 500000) { alert('文件过大（上限 500KB）'); return; }
    const reader = new FileReader();
    reader.onload = async function () {
      console.log('wym: 已读取文件', file.name, '字数', reader.result.length);
      const res = await wym_api('/ai/kb/upload', {
        method: 'POST',
        body: { filename: file.name, content: reader.result }
      });
      if (res.code === 0) {
        alert('解析入库成功：' + file.name);
        wym_load_list();
      } else if (res.code !== 401) {
        alert(res.msg);
      }
    };
    reader.readAsText(file);
  });

  // ============ 文档列表 ============
  async function wym_load_list() {
    const res = await wym_api('/ai/kb/list');
    if (res.code !== 0) return;
    document.getElementById('wym_kb_list').innerHTML = res.data.list.map(function (d) {
      return '<div class="wym_kb_item">' +
        '<span class="wym_kb_icon">' + d.filename.split('.').pop().toUpperCase() + '</span>' +
        '<div class="wym_kb_info"><b>' + d.filename + '</b><span>' + d.chars + ' 字 · ' +
        d.created_at.replace('T', ' ').slice(0, 16) + '</span></div>' +
        '<span class="wym_kb_del" data-id="' + d.id + '">删除</span></div>';
    }).join('') || '<div class="wym_empty">知识库暂无文档</div>';
  }

  document.getElementById('wym_kb_list').addEventListener('click', async function (e) {
    if (e.target.dataset.id) {
      await wym_api('/ai/kb/' + e.target.dataset.id, { method: 'DELETE' });
      wym_load_list();
    }
  });

  // ============ 提问（检索增强问答） ============
  async function wym_ask() {
    const q = document.getElementById('wym_kb_question').value.trim();
    if (!q) { alert('请输入问题'); return; }
    const btn = document.getElementById('wym_kb_ask');
    btn.disabled = true;
    btn.textContent = '检索中...';

    const res = await wym_api('/ai/kb/query', { method: 'POST', body: { question: q } });
    btn.disabled = false;
    btn.textContent = '提问';

    if (res.code !== 0) {
      if (res.code !== 401) alert(res.msg);
      return;
    }

    document.getElementById('wym_kb_answer').innerHTML =
      '<div class="wym_json_card"><h3 style="font-size:14px;margin-bottom:8px">回答</h3>' +
      '<p style="font-size:14px;line-height:1.8">' + res.data.answer.replace(/\n/g, '<br>') + '</p>' +
      (res.data.sources.length ?
        '<h3 style="font-size:14px;margin:14px 0 4px">引用来源（Top-' + res.data.sources.length + ' 检索片段）</h3>' +
        res.data.sources.map(function (s) {
          return '<div class="wym_source_item"><b>📄 ' + s.doc + '</b>' + s.text + '</div>';
        }).join('') : '') + '</div>';
  }

  document.getElementById('wym_kb_ask').addEventListener('click', wym_ask);

  // 示例问题
  const WYM_SAMPLES = ['包裹超期了怎么收费？', '寄件怎么收费？', '驿站几点开门？', '退货政策是什么？'];
  document.getElementById('wym_kb_samples').innerHTML =
    WYM_SAMPLES.map(s => '<button data-q="' + s + '">' + s + '</button>').join('');
  document.getElementById('wym_kb_samples').addEventListener('click', function (e) {
    if (e.target.dataset.q) {
      document.getElementById('wym_kb_question').value = e.target.dataset.q;
      wym_ask();
    }
  });

  wym_load_list();
})();
