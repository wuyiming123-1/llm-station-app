/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 全站公共脚本：fetch 封装（token 携带 + 401 拦截跳登录）、toast、tabbar 渲染、
 * 返回顶部（滚动监听）、本地存储工具
 */

(function () {
  'use strict';

  const WYM_TOKEN_KEY = 'wym_token';
  const WYM_USER_KEY = 'wym_user';

  // ===== 本地存储工具（JS效果：本地存储） =====
  window.wym_storage = {
    getToken: function () { return localStorage.getItem(WYM_TOKEN_KEY) || ''; },
    setToken: function (t) { localStorage.setItem(WYM_TOKEN_KEY, t); },
    getUser: function () {
      try { return JSON.parse(localStorage.getItem(WYM_USER_KEY)); }
      catch (e) { return null; }
    },
    setUser: function (u) { localStorage.setItem(WYM_USER_KEY, JSON.stringify(u)); },
    logout: function () {
      localStorage.removeItem(WYM_TOKEN_KEY);
      localStorage.removeItem(WYM_USER_KEY);
    },
    // 搜索历史等数组读写
    getArray: function (key) {
      try { return JSON.parse(localStorage.getItem(key)) || []; }
      catch (e) { return []; }
    },
    pushArray: function (key, value, max) {
      let arr = window.wym_storage.getArray(key).filter(function (v) { return v !== value; });
      arr.unshift(value);
      if (max && arr.length > max) arr = arr.slice(0, max);
      localStorage.setItem(key, JSON.stringify(arr));
      return arr;
    }
  };

  // ===== 统一请求封装：自动携带 token，401 统一拦截跳登录 =====
  window.wym_api = async function (path, options) {
    options = options || {};
    const headers = { 'Content-Type': 'application/json' };
    const token = window.wym_storage.getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;
    try {
      const res = await fetch(path, {
        method: options.method || 'GET',
        headers: headers,
        body: options.body ? JSON.stringify(options.body) : undefined
      });
      // 401 统一拦截：清除登录态并跳转登录页
      if (res.status === 401) {
        window.wym_storage.logout();
        const here = location.pathname + location.search;
        location.href = 'login.html?redirect=' + encodeURIComponent(here);
        return { code: 401, msg: '未登录', data: null };
      }
      const data = await res.json();
      // 服务器返回的数据输出到浏览器控制台
      console.log('[API]', path, data);
      return data;
    } catch (err) {
      console.error('[API] 请求失败', path, err);
      return { code: -1, msg: '网络请求失败: ' + err.message, data: null };
    }
  };

  // ===== 轻提示 =====
  window.wym_toast = function (text, duration) {
    const el = document.createElement('div');
    el.className = 'wym_toast';
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, duration || 2200);
  };

  // ===== 底部 tabbar（wym_active 标识当前页） =====
  window.wym_renderTabbar = function (active) {
    const bar = document.createElement('nav');
    bar.className = 'wym_tabbar';
    const items = [
      { name: '首页', icon: 'shouye', href: 'index.html', key: 'index' },
      { name: '列表', icon: 'daohang', href: 'list.html', key: 'list' },
      { name: 'AI客服', icon: 'duihua', href: 'ai.html', key: 'ai' },
      { name: '我的', icon: 'wode', href: 'profile.html', key: 'profile' }
    ];
    bar.innerHTML = items.map(function (it) {
      return '<a href="' + it.href + '"' + (it.key === active ? ' class="wym_active"' : '') + '>' +
        '<span class="wym_icon">&#x' + wym_iconCode(it.icon) + ';</span>' +
        '<span>' + it.name + '</span></a>';
    }).join('');
    document.body.appendChild(bar);
  };

  // iconfont 图标 unicode 对照（字体来自 frontend/fonts/ 本地文件）
  function wym_iconCode(name) {
    const map = { shouye: 'e605', wenjian: 'e606', wode: 'e607', daohang: 'e60a', duihua: 'e60b' };
    return map[name] || 'e605';
  }
  window.wym_iconCode = wym_iconCode;

  // ===== 返回顶部 + 滚动监听（JS效果：scroll） =====
  window.wym_initBackTop = function () {
    const btn = document.createElement('button');
    btn.className = 'wym_backtop';
    btn.innerHTML = '↑';
    btn.setAttribute('aria-label', '返回顶部');
    document.body.appendChild(btn);
    window.addEventListener('scroll', function () {
      btn.classList.toggle('wym_show', window.scrollY > 300);
    });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  // ===== 页面初始化：注入页脚与返回顶部 =====
  window.wym_pageInit = function (tabbarKey) {
    if (tabbarKey) window.wym_renderTabbar(tabbarKey);
    window.wym_initBackTop();
    const foot = document.createElement('footer');
    foot.className = 'wym_footer';
    foot.innerHTML = '邻里驿站 · 高级网页设计I · LLM应用设计<br>吴一鸣 24002120305 电子商务24003班';
    const main = document.querySelector('.wym_main');
    (main || document.body).appendChild(foot);
    console.log('[邻里驿站]', document.title, '页面加载完成');
  };
})();
