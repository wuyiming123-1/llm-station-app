// frontend/js/ai-common.js —— AI 功能页公共脚本：控制台日志镜像 + fetch 封装（后端/直连双模式）+ Markdown 渲染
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
    // 写入取证日志环形缓冲（供 evidence.html 在线直连模式回放）
    try {
      var typeMap = { req: 'request', resp: 'response', error: 'error', info: 'info' };
      var payload = data;
      var ps = JSON.stringify(payload);
      if (ps && ps.length > 8000) payload = { summary: ps.slice(0, 8000) + '…(截断)' };
      var logs = lsGet('ym_direct_logs', []);
      logs.unshift({
        id: 'lg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        time: new Date().toLocaleString('zh-CN', { hour12: false }),
        type: typeMap[type] || type,
        tag: normTag(tag, data && data.path),
        payload: payload
      });
      lsSet('ym_direct_logs', logs.slice(0, 200));
    } catch (e) { }
  };

  // 归一化标签：与后端取证标签对齐（chat/rag/harness/ship/embed）
  function normTag(tag, path) {
    var t = String(tag || '').toLowerCase();
    var s = t + ' ' + String(path || '').toLowerCase();
    if (s.indexOf('embed') >= 0) return 'embed';
    if (s.indexOf('chat') >= 0) return 'chat';
    if (s.indexOf('harness') >= 0 || s.indexOf('analy') >= 0) return 'harness';
    if (s.indexOf('ship') >= 0) return 'ship';
    if (s.indexOf('kb') >= 0 || s.indexOf('rag') >= 0) return 'rag';
    return t || 'info';
  }

  // ---------- 后端可达性检测（缓存结果） ----------
  var backendPromise = null;
  function detectBackend() {
    if (!backendPromise) {
      backendPromise = new Promise(function (resolve) {
        var done = false;
        var timer = setTimeout(function () { if (!done) { done = true; resolve(false); } }, 2500);
        fetch('/api/health?t=' + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
          if (!done) { done = true; clearTimeout(timer); resolve(!!(j && j.code === 0)); }
        }).catch(function () { if (!done) { done = true; clearTimeout(timer); resolve(false); } });
      });
    }
    return backendPromise;
  }
  // true = 浏览器直连模式（无后端，纯静态部署）
  window.ymIsDirect = function () { return detectBackend().then(function (ok) { return !ok; }); };

  // ---------- fetch 封装（后端模式 → /api 请求；直连模式 → 本地模拟） ----------
  window.ymFetch = function (path, options, tag) {
    tag = tag || 'http';
    var opts = options || {};
    return detectBackend().then(function (ok) {
      if (ok) {
        var headers = opts.headers || {};
        if (opts.body && typeof opts.body === 'string') headers['Content-Type'] = 'application/json';
        ymLog('req', tag, { method: opts.method || 'GET', path: path, body: typeof opts.body === 'string' ? safeParse(opts.body) : (opts.body ? 'FormData' : null) });
        return fetch(path, Object.assign({}, opts, { headers: headers }))
          .then(function (resp) { return resp.json(); })
          .then(function (json) { ymLog('resp', tag, json); return json; })
          .catch(function (e) { ymLog('error', tag, e.message); throw e; });
      }
      // 直连模式
      if (opts.body instanceof FormData) {
        var f = opts.body.get('file');
        return directKbUpload(f, tag);
      }
      var payload = null;
      if (typeof opts.body === 'string' && opts.body) { try { payload = JSON.parse(opts.body); } catch (e) { } }
      ymLog('req', tag, { mode: 'direct', method: opts.method || 'GET', path: path, body: payload });
      return handleDirect(opts.method || 'GET', path, payload)
        .then(function (json) { ymLog('resp', tag, json); return json; })
        .catch(function (e) {
          ymLog('error', tag, e.message);
          return { code: 5000, msg: '直连失败：' + e.message, data: null };
        });
    });
  };

  function safeParse(s) { try { return JSON.parse(s); } catch (e) { return s; } }

  // ---------- 硅基流动 API Key 管理（仅存本机 localStorage） ----------
  var SF_BASE = 'https://api.siliconflow.cn/v1';
  var SF_MODEL = 'Qwen/Qwen2.5-7B-Instruct';
  var SF_EMBED = 'BAAI/bge-large-zh-v1.5';
  function lsGet(k, def) { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function getKey() { try { return localStorage.getItem('ym_sf_key') || ''; } catch (e) { return ''; } }
  var keyPromise = null;
  function ensureKey() {
    if (getKey()) return Promise.resolve(getKey());
    if (!keyPromise) {
      keyPromise = new Promise(function (resolve) {
        var mask = document.createElement('div');
        mask.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center;';
        mask.innerHTML = '<div style="background:#fff;border-radius:14px;padding:20px;width:88%;max-width:350px">' +
          '<div style="font-size:16px;font-weight:700;margin-bottom:8px">在线模式 · 连接大模型</div>' +
          '<div style="font-size:12px;color:#666;line-height:1.7;margin-bottom:12px">当前为纯静态部署（无后端服务）。输入你的<b>硅基流动 API Key</b>（sk- 开头，仅保存在本机浏览器 localStorage，不会上传），即可在浏览器中直连大模型，使用全部 AI 功能。</div>' +
          '<input id="ymKeyInput" type="password" placeholder="sk-xxxxxxxx" style="width:100%;box-sizing:border-box;border:1px solid #ddd;border-radius:8px;padding:10px;font-size:13px" />' +
          '<button id="ymKeySave" style="width:100%;background:#1677FF;color:#fff;border:none;border-radius:8px;padding:10px;font-size:14px;font-weight:600;margin-top:12px">保存并连接</button>' +
          '<div style="font-size:11px;color:#999;margin-top:8px">还没有 Key？免费注册 siliconflow.cn 获取</div>' +
          '</div>';
        document.body.appendChild(mask);
        mask.querySelector('#ymKeySave').onclick = function () {
          var v = mask.querySelector('#ymKeyInput').value.trim();
          if (!v) { alert('请输入 API Key'); return; }
          try { localStorage.setItem('ym_sf_key', v); } catch (e) { }
          document.body.removeChild(mask);
          keyPromise = null;
          resolve(v);
        };
      });
    }
    return keyPromise;
  }
  window.ymClearKey = function () { try { localStorage.removeItem('ym_sf_key'); } catch (e) { } };
  // 清除旧 Key 并立即弹出重新输入弹窗（返回 Promise，输入保存后 resolve）
  window.ymResetKey = function () { window.ymClearKey(); keyPromise = null; return ensureKey(); };

  function sfChat(messages, opts, key, tag) {
    opts = opts || {};
    tag = tag || 'sf-chat';
    ymLog('req', tag, { model: SF_MODEL, temperature: opts.temperature == null ? 0.7 : opts.temperature, messages: messages });
    return fetch(SF_BASE + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({ model: SF_MODEL, messages: messages, temperature: opts.temperature == null ? 0.7 : opts.temperature, stream: false })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j.error || !j.choices || !j.choices.length) {
        throw new Error('大模型调用失败：' + (j.message || j.error && j.error.message || 'API 返回异常，请检查 API Key 与免费额度'));
      }
      var content = j.choices[0].message.content || '';
      ymLog('resp', tag, { content: content, usage: j.usage || null });
      return content;
    });
  }
  function sfEmbed(inputs, key, tag) {
    tag = tag || 'sf-embed';
    ymLog('req', 'sf-embed', { model: SF_EMBED, inputs: inputs.map(function (t) { return t.slice(0, 40) + '…'; }) });
    return fetch(SF_BASE + '/embeddings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({ model: SF_EMBED, input: inputs })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j.error || j.message || !j.data || !j.data.length) {
        throw new Error('向量化失败：' + (j.message || j.error && j.error.message || 'API 返回异常，请检查 API Key 是否有效'));
      }
      var vs = j.data.map(function (d) { return d.embedding; });
      ymLog('resp', tag, { count: vs.length, dim: vs[0] ? vs[0].length : 0 });
      return vs;
    });
  }

  // ---------- DOCX 解析（原生 ZIP + DecompressionStream，无第三方库） ----------
  function findDocxEntry(u8, dv) {
    var eocd = -1;
    for (var i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('DOCX 解析失败：ZIP 结构未找到');
    var count = dv.getUint16(eocd + 10, true);
    var p = dv.getUint32(eocd + 16, true);
    for (var e = 0; e < count; e++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var method = dv.getUint16(p + 10, true);
      var csize = dv.getUint32(p + 20, true);
      var nlen = dv.getUint16(p + 28, true);
      var elen = dv.getUint16(p + 30, true);
      var clen = dv.getUint16(p + 32, true);
      var lho = dv.getUint32(p + 42, true);
      var name = '';
      for (var c = 0; c < nlen; c++) name += String.fromCharCode(u8[p + 46 + c]);
      if (name === 'word/document.xml') {
        var n2 = dv.getUint16(lho + 26, true);
        var e2 = dv.getUint16(lho + 28, true);
        return { method: method, data: u8.slice(lho + 30 + n2 + e2, lho + 30 + n2 + e2 + csize) };
      }
      p += 46 + nlen + elen + clen;
    }
    throw new Error('DOCX 解析失败：未找到 word/document.xml');
  }
  function parseDocxXml(xml) {
    return xml.replace(/<w:tab[^>]*\/>/g, '\t').replace(/<w:br[^>]*\/>/g, '\n').replace(/<\/w:p>/g, '\n')
      .replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
      .replace(/\n{3,}/g, '\n\n').trim();
  }
  window.ymDocxText = function (buf) {
    var u8 = new Uint8Array(buf), dv = new DataView(buf);
    var entry = findDocxEntry(u8, dv);
    if (entry.method === 0) return Promise.resolve(parseDocxXml(new TextDecoder('utf-8').decode(entry.data)));
    if (entry.method !== 8) return Promise.reject(new Error('DOCX 压缩方式不支持'));
    var stream = new Blob([entry.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(stream).text().then(parseDocxXml);
  };

  // ---------- 直连模式：模拟后端全部接口 ----------
  var nowTime = function () { return new Date().toLocaleTimeString('zh-CN', { hour12: false }); };

  function splitText(text) {
    var clean = String(text).replace(/\r/g, '').replace(/\n{3,}/g, '\n\n');
    var chunks = [], i = 0;
    while (i < clean.length) { chunks.push(clean.slice(i, i + 400)); i += 400 - 60; }
    return chunks.map(function (t) { return t.trim(); }).filter(function (t) { return t.length > 10; });
  }
  function cosine(a, b) {
    var dot = 0, na = 0, nb = 0, len = Math.min(a.length, b.length);
    for (var i = 0; i < len; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
  }
  function extractJson(s) {
    var m = String(s).match(/```(?:json)?\s*([\s\S]*?)```/);
    var t = m ? m[1] : s;
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b < 0) throw new Error('未找到JSON');
    return JSON.parse(t.slice(a, b + 1));
  }

  function directKbUpload(file, tag) {
    return ensureKey().then(function (key) {
      ymLog('req', tag || 'kb-upload', { name: file.name, size: file.size, type: file.type });
      var textP;
      if (/\.docx$/i.test(file.name)) textP = file.arrayBuffer().then(window.ymDocxText);
      else if (/\.(txt|md)$/i.test(file.name)) textP = file.text();
      else if (/\.pdf$/i.test(file.name)) return { code: 4003, msg: '在线直连模式暂不支持PDF，请改用 TXT / MD / DOCX（Word）', data: null };
      else return { code: 4003, msg: '仅支持 TXT / MD / DOCX 文件', data: null };
      return textP.then(function (text) {
        if (!text || text.trim().length < 10) return { code: 4002, msg: '文件内容过少或无法解析', data: null };
        var chunks = splitText(text);
        if (!chunks.length) return { code: 4002, msg: '切分后无有效片段', data: null };
        var embeddings = [];
        var chain = Promise.resolve();
        for (var i = 0; i < chunks.length; i += 16) {
          (function (batch) {
            chain = chain.then(function () { return sfEmbed(batch, key, 'embed').then(function (vs) { embeddings.push.apply(embeddings, vs); }); });
          })(chunks.slice(i, i + 16));
        }
        return chain.then(function () {
          if (embeddings.length !== chunks.length || !embeddings[0]) {
            return { code: 5002, msg: '向量化失败：请检查 API Key 是否正确、账户是否有免费额度', data: null };
          }
          var docs = lsGet('ym_direct_kb', []);
          var doc = { id: 'kb_d' + Date.now(), name: file.name, size: file.size, chunks: chunks.map(function (t, i2) { return { text: t, embedding: embeddings[i2] }; }), createdAt: new Date().toISOString() };
          docs.unshift(doc);
          lsSet('ym_direct_kb', docs);
          ymLog('info', 'kb-upload', { stored: doc.name, chunks: chunks.length, storage: 'localStorage' });
          return { code: 0, msg: 'ok', data: { id: doc.id, name: doc.name, chunkCount: chunks.length } };
        });
      });
    });
  }
  window.ymDirectKbUpload = function (file) { return directKbUpload(file, 'kb-upload'); };

  function analyzeFallback(text) {
    var neg = ['差', '慢', '破损', '投诉', '坑', '骗', '丢', '态度恶劣', '失望', '垃圾'];
    var pos = ['好', '快', '满意', '喜欢', '赞', '贴心', '省心', '便宜', '划算'];
    var n = 0, p = 0;
    neg.forEach(function (w) { if (text.indexOf(w) >= 0) n++; });
    pos.forEach(function (w) { if (text.indexOf(w) >= 0) p++; });
    var sentiment = n > p ? 'negative' : (p > n ? 'positive' : 'neutral');
    var aspects = [];
    ['物流', '包装', '口味', '价格', '服务', '质量'].forEach(function (k) { if (text.indexOf(k) >= 0) aspects.push(k); });
    return { sentiment: sentiment, confidence: 0.5, aspects: aspects, entities: [], summary: '（关键词兜底）' + text.slice(0, 30), need_review: true, retries: 1, fallback: true };
  }

  function directAnalyze(text, key) {
    var schema = '请对以下商业评论做情感分类，严格只输出JSON（不要输出其他文字）：\n' +
      '{"sentiment":"positive|neutral|negative","confidence":0到1的小数,"aspects":["涉及方面，如物流/包装/口味/服务"],"entities":[{"name":"实体名","type":"brand|product|person|location|other"}],"summary":"一句话摘要","need_review":false}\n' +
      '评论：' + text;
    function attempt(messages) {
      return sfChat(messages, { temperature: 0.2 }, key, 'harness').then(extractJson);
    }
    var messages = [{ role: 'user', content: schema }];
    return attempt(messages).catch(function (e1) {
      ymLog('error', 'harness', e1.message);
      return attempt(messages.concat([{ role: 'user', content: '上面的输出不是合法JSON或不符合Schema，请重新严格只输出符合约定的JSON。' }])).then(function (j) {
        j.retries = 1; return j;
      });
    }).then(function (j) {
      // Schema 校验
      var ok = j && (j.sentiment === 'positive' || j.sentiment === 'neutral' || j.sentiment === 'negative')
        && typeof j.confidence === 'number' && j.confidence >= 0 && j.confidence <= 1
        && Object.prototype.toString.call(j.aspects) === '[object Array]'
        && Object.prototype.toString.call(j.entities) === '[object Array]';
      if (!ok) throw new Error('Schema校验未通过');
      (j.entities || []).forEach(function (en) { if ('brand product person location other'.indexOf(en.type) < 0) throw new Error('实体type不合法'); });
      j.retries = j.retries || 0; j.fallback = false; j.need_review = !!j.need_review;
      return j;
    }).catch(function (e2) {
      ymLog('error', 'harness', e2.message);
      return analyzeFallback(text);
    });
  }

  function directShipParse(text, key) {
    var schema = '从下面的自然语言中提取寄件单信息，严格只输出JSON：\n' +
      '{"sender_name":null或字符串,"sender_phone":null或11位手机号,"sender_address":null或字符串,"receiver_name":null或字符串,"receiver_phone":null或11位手机号,"receiver_address":null或字符串,"item_type":"物品类型","weight_kg":null或数字,"remark":null或字符串,"advice":"给用户的补充提示"}\n' +
      '未提及的字段一律填null。文本：' + text;
    function attempt(messages) {
      return sfChat(messages, { temperature: 0.2 }, key, 'ship').then(extractJson);
    }
    var messages = [{ role: 'user', content: schema }];
    return attempt(messages).catch(function (e1) {
      ymLog('error', 'ship', e1.message);
      return attempt(messages.concat([{ role: 'user', content: '上面的输出不是合法JSON，请重新严格只输出JSON。' }]));
    }).then(function (j) {
      ['sender_phone', 'receiver_phone'].forEach(function (k) {
        if (j[k] && !/^1\d{10}$/.test(String(j[k]).replace(/\D/g, ''))) j[k] = null;
      });
      if (j.weight_kg != null && typeof j.weight_kg !== 'number') j.weight_kg = parseFloat(j.weight_kg) || null;
      var missing = [];
      ['sender_name', 'sender_phone', 'sender_address', 'receiver_name', 'receiver_phone', 'receiver_address'].forEach(function (k) { if (!j[k]) missing.push(k); });
      j.missing = missing;
      if (!j.advice) j.advice = missing.length ? '请补充：' + missing.join('、') : '信息完整，可以直接下单';
      return j;
    });
  }

  function handleDirect(method, path, body) {
    var p = path.split('?')[0];
    var query = {};
    var qm = path.split('?')[1];
    if (qm) qm.split('&').forEach(function (kv) { var a = kv.split('='); query[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ''); });
    // 取证日志回放（evidence.html）
    if (p === '/api/logs' && method === 'GET') {
      var limit = parseInt(query.limit || '100', 10) || 100;
      var logs = lsGet('ym_direct_logs', []);
      if (query.tag) logs = logs.filter(function (l) { return l.tag === query.tag; });
      return Promise.resolve({ code: 0, msg: 'ok', data: logs.slice(0, limit) });
    }
    // 健康检查
    if (p === '/api/health') {
      return Promise.resolve({ code: 0, msg: 'ok', data: { port: 'direct', model: SF_MODEL + '（浏览器直连）', time: nowTime() } });
    }
    // ---- 会话与聊天 ----
    var sessions = lsGet('ym_direct_sessions', []);
    if (p === '/api/ai/sessions' && method === 'GET') {
      return Promise.resolve({ code: 0, msg: 'ok', data: sessions.map(function (s) { return { id: s.id, title: s.title, messageCount: s.messages.length, hasSummary: false }; }) });
    }
    if (p === '/api/ai/sessions' && method === 'POST') {
      var s1 = { id: 'sess_d' + Date.now(), title: (body && body.title) || '新对话', messages: [], createdAt: new Date().toISOString() };
      sessions.unshift(s1); lsSet('ym_direct_sessions', sessions);
      return Promise.resolve({ code: 0, msg: 'ok', data: { id: s1.id, title: s1.title } });
    }
    var mSess = p.match(/^\/api\/ai\/sessions\/([^/]+)$/);
    if (mSess && method === 'PUT') {
      sessions.forEach(function (s) { if (s.id === mSess[1]) s.title = (body && body.title) || s.title; });
      lsSet('ym_direct_sessions', sessions);
      return Promise.resolve({ code: 0, msg: 'ok', data: null });
    }
    if (mSess && method === 'DELETE') {
      sessions = sessions.filter(function (s) { return s.id !== mSess[1]; });
      lsSet('ym_direct_sessions', sessions);
      return Promise.resolve({ code: 0, msg: 'ok', data: null });
    }
    var mMsgs = p.match(/^\/api\/ai\/sessions\/([^/]+)\/messages$/);
    if (mMsgs && method === 'GET') {
      var s2 = null; sessions.forEach(function (s) { if (s.id === mMsgs[1]) s2 = s; });
      if (!s2) return Promise.resolve({ code: 4004, msg: '会话不存在', data: null });
      return Promise.resolve({ code: 0, msg: 'ok', data: { messages: s2.messages, summary: null } });
    }
    if (p === '/api/ai/chat' && method === 'POST') {
      var sid = body && body.sessionId, msg = body && body.message;
      var s3 = null; sessions.forEach(function (s) { if (s.id === sid) s3 = s; });
      if (!s3) return Promise.resolve({ code: 4004, msg: '会话不存在', data: null });
      s3.messages.push({ role: 'user', content: msg, time: nowTime() });
      var sys = { role: 'system', content: '你是"邻里驿站"快递驿站的智能客服小驿。用中文简洁、友好地回答关于取件码、寄件、运费、包裹保管、超时收费、理赔等问题；不确定的信息如实说明。适度使用 Markdown。' };
      var history = s3.messages.slice(-20).map(function (m) { return { role: m.role, content: m.content }; });
      return ensureKey().then(function (key) {
        return sfChat([sys].concat(history), { temperature: 0.7 }, key, 'chat').then(function (content) {
          s3.messages.push({ role: 'assistant', content: content, time: nowTime() });
          lsSet('ym_direct_sessions', sessions);
          return { code: 0, msg: 'ok', data: { reply: content, sessionId: sid } };
        });
      });
    }
    // ---- 知识库 ----
    if (p === '/api/kb/docs' && method === 'GET') {
      var docs = lsGet('ym_direct_kb', []);
      return Promise.resolve({ code: 0, msg: 'ok', data: docs.map(function (d) { return { id: d.id, name: d.name, size: d.size, chunkCount: d.chunks.length, createdAt: d.createdAt }; }) });
    }
    var mDoc = p.match(/^\/api\/kb\/docs\/([^/]+)$/);
    if (mDoc && method === 'DELETE') {
      lsSet('ym_direct_kb', lsGet('ym_direct_kb', []).filter(function (d) { return d.id !== mDoc[1]; }));
      return Promise.resolve({ code: 0, msg: 'ok', data: null });
    }
    if (p === '/api/kb/ask' && method === 'POST') {
      var q = (body && body.question || '').trim();
      if (!q) return Promise.resolve({ code: 4001, msg: '问题不能为空', data: null });
      var kb = lsGet('ym_direct_kb', []);
      if (!kb.length) return Promise.resolve({ code: 4005, msg: '知识库为空，请先上传文档', data: null });
      return ensureKey().then(function (key) {
        return sfEmbed([q], key, 'embed').then(function (vs) {
          var qv = vs[0], candidates = [];
          kb.forEach(function (d) {
            d.chunks.forEach(function (c) {
              if (!c.embedding) return; // 跳过无向量的坏数据
              candidates.push({ doc: d.name, text: c.text, score: cosine(qv, c.embedding) });
            });
          });
          if (!candidates.length) {
            return { code: 4005, msg: '知识库文档缺少向量数据（可能是旧版本或Key无效时上传），请删除后重新上传', data: null };
          }
          candidates.sort(function (a, b) { return b.score - a.score; });
          var top = candidates.slice(0, 4);
          var context = top.map(function (c, i) { return '【片段' + (i + 1) + '｜来源:' + c.doc + '｜相似度:' + c.score.toFixed(3) + '】\n' + c.text; }).join('\n\n');
          var sys = { role: 'system', content: '你是"邻里驿站知识库问答助手"。请只依据下面提供的【知识库片段】回答用户问题。要求：1) 答案必须来自知识库片段，不得编造；2) 引用时在句末标注 [来源n]；3) 若知识库中没有相关内容，回答"知识库中暂无相关内容，建议咨询驿站前台"。4) 用中文简洁回答，支持 Markdown。' };
          return sfChat([sys, { role: 'user', content: '知识库片段：\n' + context + '\n\n用户问题：' + q }], { temperature: 0.3 }, key, 'rag').then(function (answer) {
            var sources = top.map(function (c) { return { doc: c.doc, score: Number(c.score.toFixed(4)), snippet: c.text.slice(0, 120) }; });
            var hist = lsGet('ym_direct_kbh', []);
            hist.unshift({ id: 'qa_d' + Date.now(), question: q, answer: answer, sources: sources, time: new Date().toLocaleString('zh-CN', { hour12: false }) });
            lsSet('ym_direct_kbh', hist.slice(0, 20));
            return { code: 0, msg: 'ok', data: { answer: answer, sources: sources, qaId: hist[0].id } };
          });
        });
      });
    }
    if (p === '/api/kb/history' && method === 'GET') {
      return Promise.resolve({ code: 0, msg: 'ok', data: lsGet('ym_direct_kbh', []).slice(0, 10) });
    }
    // ---- 情感分析 ----
    if (p === '/api/analyze' && method === 'POST') {
      var text = (body && body.text || '').trim();
      if (!text) return Promise.resolve({ code: 4001, msg: '评论内容不能为空', data: null });
      return ensureKey().then(function (key) {
        return directAnalyze(text, key).then(function (r) {
          var record = { id: 'an_d' + Date.now(), text: text, result: r, traces: [], time: new Date().toLocaleString('zh-CN', { hour12: false }) };
          var hist = lsGet('ym_direct_anh', []);
          hist.unshift(record);
          lsSet('ym_direct_anh', hist.slice(0, 20));
          return { code: 0, msg: 'ok', data: record };
        });
      });
    }
    if (p === '/api/analyze/history' && method === 'GET') {
      return Promise.resolve({ code: 0, msg: 'ok', data: lsGet('ym_direct_anh', []).slice(0, 10) });
    }
    // ---- AI 寄件 ----
    if (p === '/api/ship/parse' && method === 'POST') {
      var t2 = (body && body.text || '').trim();
      if (!t2) return Promise.resolve({ code: 4001, msg: '请输入寄件描述', data: null });
      return ensureKey().then(function (key) {
        return directShipParse(t2, key).then(function (r) {
          var record = { id: 'sp_d' + Date.now(), text: t2, result: r, time: new Date().toLocaleString('zh-CN', { hour12: false }) };
          var hist = lsGet('ym_direct_shh', []);
          hist.unshift(record);
          lsSet('ym_direct_shh', hist.slice(0, 20));
          return { code: 0, msg: 'ok', data: record };
        });
      });
    }
    if (p === '/api/ship/history' && method === 'GET') {
      return Promise.resolve({ code: 0, msg: 'ok', data: lsGet('ym_direct_shh', []).slice(0, 10) });
    }
    return Promise.resolve({ code: 4000, msg: '直连模式暂不支持该接口：' + p, data: null });
  }

  // ---------- 直连模式聊天流式输出（供 ai-chat.html 使用） ----------
  window.ymDirectChatStream = function (sessionId, message, onDelta, signal) {
    return ensureKey().then(function (key) {
      var sessions = lsGet('ym_direct_sessions', []);
      var sess = null;
      sessions.forEach(function (s) { if (s.id === sessionId) sess = s; });
      if (!sess) return Promise.reject(new Error('会话不存在'));
      sess.messages.push({ role: 'user', content: message, time: nowTime() });
      var sys = { role: 'system', content: '你是"邻里驿站"快递驿站的智能客服小驿。用中文简洁、友好地回答关于取件码、寄件、运费、包裹保管、超时收费、理赔等问题；不确定的信息如实说明。适度使用 Markdown。' };
      var history = sess.messages.slice(-20).map(function (m) { return { role: m.role, content: m.content }; });
      var messages = [sys].concat(history);
      ymLog('req', 'chat', { model: SF_MODEL, stream: true, messages: messages });
      return fetch(SF_BASE + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
        body: JSON.stringify({ model: SF_MODEL, messages: messages, temperature: 0.7, stream: true }),
        signal: signal
      }).then(function (resp) {
        var reader = resp.body.getReader();
        var decoder = new TextDecoder();
        var full = '';
        function read() {
          return reader.read().then(function (_a) {
            var done = _a.done, value = _a.value;
            if (done) {
              sess.messages.push({ role: 'assistant', content: full, time: nowTime() });
              lsSet('ym_direct_sessions', sessions);
              ymLog('resp', 'chat', { role: 'assistant', content: full });
              return full;
            }
            decoder.decode(value, { stream: true }).split('\n').forEach(function (line) {
              line = line.trim();
              if (line.indexOf('data:') !== 0) return;
              var data = line.slice(5).trim();
              if (!data || data === '[DONE]') return;
              try {
                var obj = JSON.parse(data);
                var delta = obj.choices && obj.choices[0] && obj.choices[0].delta && obj.choices[0].delta.content;
                if (delta) { full += delta; onDelta(delta); }
              } catch (e) { }
            });
            return read();
          });
        }
        return read();
      });
    });
  };

  // ---------- 简易 Markdown 渲染 ----------
  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  window.ymMd = function (md) {
    var text = escapeHtml(String(md));
    var blocks = [];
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
