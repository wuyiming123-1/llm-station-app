// frontend/js/ai-common.js —— AI 功能页公共脚本：控制台日志镜像 + fetch 封装 + Markdown 渲染
// 所有请求与响应数据均输出到浏览器控制台（console.log），并在页面底部日志抽屉同步展示
(function () {
  // ---------- 控制台日志镜像抽屉 ----------
  var logBox = null;
  function ensureLogBox() {
    if (logBox) return logBox;
    logBox = document.createElement('div');
    logBox.className = 'ym_logbox';
    logBox.id = 'ymLogBox';
    document.body.appendChild(logBox);
    return logBox;
  }
  function appendLog(type, tag, text) {
    var box = ensureLogBox();
    var div = document.createElement('div');
    div.className = 'lg ' + type;
    div.textContent = '[' + new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '] [' + type.toUpperCase() + '/' + tag + '] ' + text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }
  window.ymToggleLog = function (btn) {
    var box = ensureLogBox();
    box.classList.toggle('show');
    if (btn) btn.textContent = box.classList.contains('show') ? '收起日志' : '控制台日志';
  };
  window.ymLog = function (type, tag, data) {
    var text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    if (type === 'error') console.error('[' + tag + ']', data);
    else console.log('[' + tag + ']', data);
    appendLog(type === 'error' ? 'err' : type, tag, text);
  };

  // ---------- fetch 封装（统一响应 {code,msg,data}）----------
  window.ymFetch = function (path, options, tag) {
    tag = tag || 'http';
    var opts = options || {};
    var headers = opts.headers || {};
    if (opts.body && typeof opts.body === 'string') headers['Content-Type'] = 'application/json';
    ymLog('req', tag, { method: opts.method || 'GET', path: path, body: opts.body || null });
    return fetch(path, Object.assign({}, opts, { headers: headers }))
      .then(function (resp) { return resp.json(); })
      .then(function (json) {
        ymLog('resp', tag, json);
        return json;
      })
      .catch(function (e) {
        ymLog('error', tag, e.message);
        throw e;
      });
  };

  // ---------- 简易 Markdown 渲染 ----------
  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  window.ymMd = function (md) {
    var text = escapeHtml(String(md));
    var blocks = [];
    // 先抽出代码块
    text = text.replace(/```([\s\S]*?)```/g, function (_, code) {
      blocks.push('<pre><code>' + code.replace(/^\w*\n/, '') + '</code></pre>');
      return '\u0000BLOCK' + (blocks.length - 1) + '\u0000';
    });
    text = text
      .replace(/^###### (.*)$/gm, '<p><strong>$1</strong></p>')
      .replace(/^##### (.*)$/gm, '<p><strong>$1</strong></p>')
      .replace(/^#### (.*)$/gm, '<p><strong>$1</strong></p>')
      .replace(/^### (.*)$/gm, '<p><strong>$1</strong></p>')
      .replace(/^## (.*)$/gm, '<p><strong>$1</strong></p>')
      .replace(/^# (.*)$/gm, '<p><strong>$1</strong></p>')
      .replace(/^\s*[-*]\s+(.*)$/gm, '<li>$1</li>')
      .replace(/(<li>[\s\S]*?<\/li>)(?!\s*<li>)/g, '<ul>$1</ul>')
      .replace(/^\s*\d+\.\s+(.*)$/gm, '<li>$1</li>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
    // 按空行拆段
    var paras = text.split(/\n\s*\n/);
    text = paras.map(function (p) {
      p = p.trim();
      if (!p) return '';
      if (/^<(ul|pre|p|h\d)/.test(p)) return p;
      return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
    }).join('');
    text = text.replace(/\u0000BLOCK(\d+)\u0000/g, function (_, i) { return blocks[Number(i)]; });
    return text;
  };

  // ---------- Toast ----------
  var toastTimer = null;
  window.ymToast = function (msg) {
    var t = document.getElementById('ymToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'ymToast';
      t.style.cssText = 'position:fixed;bottom:150px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.75);color:#fff;padding:10px 20px;border-radius:20px;font-size:13px;z-index:999;opacity:0;transition:opacity .25s;pointer-events:none;max-width:80%;white-space:normal;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.style.opacity = '0'; }, 1800);
  };

  // ---------- JSON 高亮 ----------
  window.ymJsonHighlight = function (obj, missingKeys) {
    var json = JSON.stringify(obj, null, 2);
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    json = json.replace(/"([^"]+)":/g, function (m, k) {
      var miss = missingKeys && missingKeys.indexOf(k) >= 0;
      return '<span class="k' + (miss ? ' miss' : '') + '">"' + k + '"</span>:';
    });
    json = json.replace(/: "([^"]*)"/g, ': <span class="s">"$1"</span>');
    json = json.replace(/: (null|\d+\.?\d*)/g, ': <span class="n">$1</span>');
    json = json.replace(/: (true|false)/g, ': <span class="b">$1</span>');
    return json;
  };
})();
