/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：前端公共脚本 —— 统一 API 封装（fetch + token + 401 拦截）与底部导航渲染
 */

// ============ 登录态（localStorage 本地存储 JS 效果） ============
function wym_get_token() {
  return localStorage.getItem('wym_token') || '';
}

function wym_save_login(data) {
  localStorage.setItem('wym_token', data.token);
  localStorage.setItem('wym_user', JSON.stringify(data));
}

function wym_get_user() {
  try {
    return JSON.parse(localStorage.getItem('wym_user') || 'null');
  } catch (e) {
    return null;
  }
}

function wym_clear_login() {
  localStorage.removeItem('wym_token');
  localStorage.removeItem('wym_user');
}

// ============ 统一 API 封装：服务器返回的数据与错误均输出到控制台 ============
// 本机访问走同源 /api；部署到 GitHub Pages 等静态托管时回退到本机后端 8305
// （CORS 已全开放，演示者本机开着后端即可让线上页面加载真实数据）
const WYM_IS_LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
const WYM_API_BASE = WYM_IS_LOCAL ? '/api' : 'http://localhost:8305/api';

// 非本机部署时加载前端演示数据引擎（后端不可达时接管全部接口）
if (!WYM_IS_LOCAL) {
  document.write('<script src="js/wym_demo.js"><\/script>');
}

async function wym_api(path, options) {
  options = options || {};
  const wym_headers = { 'Content-Type': 'application/json' };
  if (options.auth !== false) {
    wym_headers['wym_token'] = wym_get_token();
  }
  try {
    const wym_res = await fetch(WYM_API_BASE + path, {
      method: options.method || 'GET',
      headers: wym_headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    // 统一 401 拦截：跳转登录页
    if (wym_res.status === 401) {
      console.error('wym: 未登录或登录已过期，跳转登录页');
      if (!location.pathname.includes('login')) {
        location.href = 'login.html?from=' + encodeURIComponent(location.pathname);
      }
      return { code: 401, msg: '未登录', data: null };
    }
    const wym_json = await wym_res.json();
    console.log('wym: GET/POST ' + path + ' 返回 =', wym_json);
    return wym_json;
  } catch (wym_err) {
    // 网络不可达 → 前端演示数据引擎接管（GitHub Pages 静态托管场景）
    if (window.wym_demo_route) {
      const wym_demo_res = await window.wym_demo_route(options.method || 'GET', path, options.body);
      console.log('wym: [演示模式] ' + path + ' 返回 =', wym_demo_res);
      if (wym_demo_res.code === 401 && !location.pathname.includes('login')) {
        location.href = 'login.html?from=' + encodeURIComponent(location.pathname);
      }
      return wym_demo_res;
    }
    console.error('wym: 请求 ' + path + ' 失败 =', wym_err);
    return { code: -1, msg: '网络请求失败：' + wym_err.message, data: null };
  }
}

// ============ 底部导航（iconfont 字体图标，固定定位，自适应宽度） ============
const WYM_TABS = [
  { name: '首页', icon: 'wym_icon_shouye', href: 'index.html', badge: false },
  { name: '发现', icon: 'wym_icon_faxian', href: 'discover.html', badge: false },
  { name: '寄件券', icon: 'wym_icon_youhuiquan', href: 'send.html', badge: false },
  { name: '消息', icon: 'wym_icon_xiaoxi', href: 'message.html', badge: true },
  { name: '我的', icon: 'wym_icon_wode', href: 'profile.html', badge: false }
];

function wym_render_tabbar(wym_active_name) {
  const wym_bar = document.createElement('nav');
  wym_bar.className = 'wym_tabbar';
  wym_bar.innerHTML = WYM_TABS.map(function (t) {
    const wym_active = t.name === wym_active_name ? ' wym_active' : '';
    const wym_badge = t.badge ? '<i class="wym_tabbar_badge">99+</i>' : '';
    return '<a class="wym_tabbar_item' + wym_active + '" href="' + t.href + '">' +
      '<i class="wym_iconfont ' + t.icon + '"></i><span>' + t.name + '</span>' + wym_badge + '</a>';
  }).join('');
  document.body.appendChild(wym_bar);
}

// 包裹状态 → 文案与颜色
function wym_status_text(s) {
  return {
    transporting: ['运输中', '#1b5fd9'],
    signed: ['已签收', '#2eaf6c'],
    pending: ['待取件', '#ff8f1f'],
    returned: ['已寄退', '#999']
  }[s] || ['未知', '#999'];
}
