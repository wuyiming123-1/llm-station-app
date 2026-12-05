/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 说明：前端演示数据引擎（GitHub Pages 静态托管专用）——
 *       后端不可达时由 wym_common.js 调用 window.wym_demo_route() 接管全部接口：
 *       用户/包裹/订单/消息/后台管理/AI四方向/LLM日志，数据存 localStorage 可持久化
 */
(function () {
  const WYM_DB_KEY = 'wym_demo_db_v1';

  // ============ 种子数据 ============
  function days_ago(n, h, m) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(h || 8, m || 0, 0, 0);
    return d.toISOString();
  }

  function wym_seed() {
    return {
      seq: 200,
      users: [
        { id: 1, username: 'wuyiming', password: '', phone: '13804111234', points: 3, coupons: 4, created_at: days_ago(20) },
        { id: 2, username: 'liuyang', password: '', phone: '13799001122', points: 8, coupons: 2, created_at: days_ago(18) },
        { id: 3, username: 'chenjing', password: '', phone: '13204665521', points: 9, coupons: 5, created_at: days_ago(15) },
        { id: 4, username: 'yangfan', password: '', phone: '13104773389', points: 1, coupons: 7, created_at: days_ago(12) },
        { id: 5, username: 'zhaolei', password: '', phone: '18604118877', points: 5, coupons: 3, created_at: days_ago(10) },
        { id: 6, username: 'sunwen', password: '', phone: '15509882211', points: 2, coupons: 6, created_at: days_ago(8) },
        { id: 7, username: 'zhouqi', password: '', phone: '18911223344', points: 6, coupons: 1, created_at: days_ago(6) },
        { id: 8, username: 'testxiaoming', password: '', phone: '', points: 0, coupons: 0, created_at: days_ago(1) }
      ],
      packages: [
        { id: 1, user_id: 1, tracking_no: 'JT2199407771626', company: '中通快递', status: 'transporting', status_desc: '快件已在 郑州中转部 装车发往大连分拨中心', phone_tail: '5326', station: '邻里驿站', signed_at: null, created_at: days_ago(4, 9) },
        { id: 2, user_id: 1, tracking_no: 'ZT4388120094567', company: '中通快递', status: 'signed', status_desc: '已从邻里驿站取出 | 手机尾号5326', phone_tail: '5326', station: '邻里驿站', signed_at: days_ago(4, 11), created_at: days_ago(5, 15) },
        { id: 3, user_id: 1, tracking_no: 'YT7721563348910', company: '圆通速递', status: 'signed', status_desc: '已签收 | 从邻里驿站取出', phone_tail: '3361', station: '邻里驿站', signed_at: days_ago(5, 18), created_at: days_ago(6, 10) },
        { id: 4, user_id: 2, tracking_no: 'ST5566778899231', company: '申通快递', status: 'transporting', status_desc: '运输中 | 已到达大连转运中心', phone_tail: '9012', station: '邻里驿站', signed_at: null, created_at: days_ago(3, 8) },
        { id: 5, user_id: 3, tracking_no: 'YD6655443322110', company: '韵达快递', status: 'pending', status_desc: '已到站，请凭取件码 3-2-1001 到驿站取件', phone_tail: '7789', station: '邻里驿站', signed_at: null, created_at: days_ago(2, 7) },
        { id: 6, user_id: 4, tracking_no: 'SF1029384756102', company: '顺丰速运', status: 'signed', status_desc: '已签收 | 感谢使用顺丰速运', phone_tail: '2201', station: '邻里驿站', signed_at: days_ago(3, 13), created_at: days_ago(4, 16) },
        { id: 7, user_id: 5, tracking_no: 'JD8837465120093', company: '京东物流', status: 'transporting', status_desc: '您的包裹正在派送途中，请保持电话畅通', phone_tail: '6650', station: '邻里驿站', signed_at: null, created_at: days_ago(3, 21) },
        { id: 8, user_id: 6, tracking_no: 'JT5599881122334', company: '中通快递', status: 'returned', status_desc: '包裹已退回商家 | 寄退完成', phone_tail: '4417', station: '邻里驿站', signed_at: days_ago(7, 9), created_at: days_ago(10, 14) },
        { id: 9, user_id: 7, tracking_no: 'YT9988776655443', company: '圆通速递', status: 'pending', status_desc: '已到站，请凭取件码 2-1-0836 到驿站取件', phone_tail: '8890', station: '邻里驿站', signed_at: null, created_at: days_ago(2, 12) },
        { id: 10, user_id: 8, tracking_no: 'ST1122334455667', company: '申通快递', status: 'signed', status_desc: '已签收 | 从邻里驿站取出', phone_tail: '1234', station: '邻里驿站', signed_at: days_ago(6, 17), created_at: days_ago(7, 11) },
        { id: 11, user_id: 1, tracking_no: 'YD4455667788990', company: '韵达快递', status: 'signed', status_desc: '已签收 | 手机尾号5326的包裹', phone_tail: '5326', station: '邻里驿站', signed_at: days_ago(8, 15), created_at: days_ago(9, 9) },
        { id: 12, user_id: 2, tracking_no: 'SF5566778899001', company: '顺丰速运', status: 'transporting', status_desc: '快件从深圳发出，预计 12-05 送达', phone_tail: '3358', station: '邻里驿站', signed_at: null, created_at: days_ago(2, 18) },
        { id: 13, user_id: 1, tracking_no: 'ZT9911887766552', company: '中通快递', status: 'signed', status_desc: '已签收 | 从邻里驿站取出', phone_tail: '5326', station: '邻里驿站', signed_at: days_ago(0, 10), created_at: days_ago(1, 9) },
        { id: 14, user_id: 3, tracking_no: 'SF2200331144556', company: '顺丰速运', status: 'transporting', status_desc: '快件已到达大连航空部，正在分拣', phone_tail: '3361', station: '邻里驿站', signed_at: null, created_at: days_ago(0, 8) },
        { id: 15, user_id: 4, tracking_no: 'JD5500116677889', company: '京东物流', status: 'transporting', status_desc: '您的包裹预计今日 18:00 前送达邻里驿站', phone_tail: '6650', station: '邻里驿站', signed_at: null, created_at: days_ago(0, 10) },
        { id: 16, user_id: 2, tracking_no: 'YD8877661122334', company: '韵达快递', status: 'pending', status_desc: '已到站，请凭取件码 1-4-2277 到驿站取件', phone_tail: '9012', station: '邻里驿站', signed_at: null, created_at: days_ago(0, 9) }
      ],
      orders: [
        { id: 1, user_id: 1, order_no: 'WY20261201001', type: '特惠寄', from_addr: '辽宁省大连市甘井子区大连东软信息学院', to_addr: '河南省郑州市金水区文化路 66 号', weight: 1.5, price: 8.5, status: 'transporting', created_at: days_ago(4, 10) },
        { id: 2, user_id: 2, order_no: 'WY20261201002', type: '到站寄', from_addr: '辽宁省大连市甘井子区大连东软信息学院', to_addr: '北京市海淀区中关村大街 1 号', weight: 2.0, price: 12.0, status: 'picked', created_at: days_ago(4, 15) },
        { id: 3, user_id: 3, order_no: 'WY20261129003', type: '寄大件', from_addr: '辽宁省大连市甘井子区黄浦路 502 号', to_addr: '上海市浦东新区张江高科 88 号', weight: 15.0, price: 45.0, status: 'delivered', created_at: days_ago(6, 9) },
        { id: 4, user_id: 4, order_no: 'WY20261128004', type: '到柜寄', from_addr: '辽宁省大连市甘井子区大连东软信息学院', to_addr: '广东省深圳市南山区科技园 3 栋', weight: 0.8, price: 6.5, status: 'delivered', created_at: days_ago(7, 14) },
        { id: 5, user_id: 5, order_no: 'WY20261202005', type: '特惠寄', from_addr: '辽宁省大连市甘井子区大连东软信息学院', to_addr: '四川省成都市武侯区天府大道 200 号', weight: 3.2, price: 18.0, status: 'pending', created_at: days_ago(3, 11) },
        { id: 6, user_id: 6, order_no: 'WY20261127006', type: '到站寄', from_addr: '辽宁省大连市沙河口区黄河路 100 号', to_addr: '湖北省武汉市洪山区珞瑜路 152 号', weight: 1.0, price: 9.0, status: 'cancelled', created_at: days_ago(8, 16) },
        { id: 7, user_id: 7, order_no: 'WY20261126007', type: '寄大件', from_addr: '辽宁省大连市甘井子区大连东软信息学院', to_addr: '陕西省西安市雁塔区小寨西路 7 号', weight: 22.0, price: 60.0, status: 'transporting', created_at: days_ago(9, 10) },
        { id: 8, user_id: 8, order_no: 'WY20261203008', type: '特惠寄', from_addr: '辽宁省大连市甘井子区大连东软信息学院', to_addr: '江苏省南京市鼓楼区中山北路 8 号', weight: 2.5, price: 14.5, status: 'pending', created_at: days_ago(2, 9) }
      ],
      messages: [
        { id: 1, user_id: 1, category: 'package', title: '包裹消息', summary: '重要！快递员发来一条签收提醒，点击核对 >>', created_at: days_ago(4, 11) },
        { id: 2, user_id: 1, category: 'ask', title: '邻里问问', summary: '收到一条新的问问消息，点击查看 >', created_at: days_ago(11, 9) },
        { id: 3, user_id: 1, category: 'activity', title: '活动与权益', summary: '露营车、帆布袋等惊喜好礼等你来拿 ~', created_at: days_ago(30, 9) },
        { id: 4, user_id: 1, category: 'sauce', title: '裹酱消息', summary: '近一个月内暂无新消息', created_at: days_ago(70, 13) },
        { id: 5, user_id: 1, category: 'package', title: '运单号 JT2199407771626', summary: '暂无沟通记录', created_at: days_ago(4, 16) },
        { id: 6, user_id: 1, category: 'ask', title: '邻里问问', summary: '您的取件码已生成，请及时查收', created_at: days_ago(2, 8) },
        { id: 7, user_id: 1, category: 'activity', title: '会员福利', summary: '周三领 8 元券包，会员折上折 >', created_at: days_ago(6, 10) },
        { id: 8, user_id: 1, category: 'package', title: '包裹消息', summary: '您有 1 个包裹已到站，凭取件码 3-2-1001 取件', created_at: days_ago(2, 7) }
      ],
      sessions: [
        { id: 1, user_id: 1, title: '取件咨询', created_at: days_ago(4, 9) },
        { id: 2, user_id: 1, title: '寄件资费', created_at: days_ago(3, 14) },
        { id: 3, user_id: 1, title: '退货流程', created_at: days_ago(5, 16) }
      ],
      chatmsgs: {
        1: [
          { role: 'user', content: '请问包裹到了怎么查取件码？', created_at: days_ago(4, 9) },
          { role: 'assistant', content: '包裹到站后系统会自动发送取件码短信，您也可以在首页「查收」列表或包裹详情页查看取件码。', created_at: days_ago(4, 9) }
        ]
      },
      kb: [
        { id: 1, user_id: 1, filename: '退换货政策.txt', content: '退换货政策：网购退货可在寄件页选择「网购退货」，快递员上门取件，运费 6 元起；寄退包裹需在签收后 7 天内发起。', chars: 55, created_at: days_ago(3, 10) },
        { id: 2, user_id: 1, filename: '营业时间安排.txt', content: '驿站营业时间：周一至周五 8:00-21:00，周六周日 9:00-20:00，法定节假日 10:00-18:00。夜间取件可使用自助柜。', chars: 55, created_at: days_ago(3, 11) },
        { id: 3, user_id: 1, filename: '会员权益说明.txt', content: '会员权益：普通会员每周三可领 8 元券包；V3 达人会员最高领 15 元话费，寄件享 9.5 折，积分兑换商城好物。', chars: 53, created_at: days_ago(2, 9) },
        { id: 4, user_id: 1, filename: '包裹保管规定.txt', content: '包裹保管：到站包裹免费保管 3 天；易腐品保管 1 天；超期包裹将收取超期保管费每天 0.5 元并退回仓库，请及时取件。', chars: 57, created_at: days_ago(2, 11) },
        { id: 5, user_id: 1, filename: '同城闪送说明.txt', content: '同城闪送：大连市内当日达，10kg 内 12 元起，1 小时内揽收，全程可实时查看骑手位置。', chars: 42, created_at: days_ago(2, 12) }
      ],
      logs: []
    };
  }

  let WYM_DB;
  try {
    WYM_DB = JSON.parse(localStorage.getItem(WYM_DB_KEY)) || wym_seed();
  } catch (e) { WYM_DB = wym_seed(); }
  function wym_save() {
    try { localStorage.setItem(WYM_DB_KEY, JSON.stringify(WYM_DB)); } catch (e) { /* 忽略配额错误 */ }
  }

  // ============ 工具 ============
  function ok(data, msg) { return { code: 0, msg: msg || 'ok', data: data }; }
  function fail(code, msg) { return { code: code, msg: msg, data: null }; }
  function now_iso() { return new Date().toISOString(); }
  function pager(q, arr) {
    const wym_page = parseInt(q.page) || 1;
    const wym_size = parseInt(q.size) || 5;
    return { total: arr.length, page: wym_page, size: wym_size, list: arr.slice((wym_page - 1) * wym_size, wym_page * wym_size) };
  }
  function auth_uid() {
    try {
      const u = JSON.parse(localStorage.getItem('wym_user'));
      return u && u.id ? u.id : null;
    } catch (e) { return null; }
  }
  function find_user_by_token() {
    // 演示模式：本地登录态即凭证
    return auth_uid();
  }
  function wym_log(tag, type, payload) {
    WYM_DB.logs.push({
      id: 'lg_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      type: type, tag: tag, payload: payload
    });
    if (WYM_DB.logs.length > 300) WYM_DB.logs.shift();
  }
  const WYM_STATUS_CN = { pending: '待取件', transporting: '运输中', signed: '已签收', returned: '已寄退', picked: '已揽收', delivered: '已签收', cancelled: '已取消' };

  // ============ AI 本地规则引擎（与后端降级逻辑一致） ============
  function wym_local_reply(text) {
    const t = text || '';
    if (/取件|取包裹|拿件|到站/.test(t)) return '包裹到站后您可以在首页「查收」列表查看包裹状态，凭取件码或手机尾号后四位到驿站取件，营业时间 8:00-21:00 哦～';
    if (/寄件|寄东西|下单|寄包裹/.test(t)) return '您可以点击底部「寄件券」在线下单：特惠寄首重 8.5 元起，到站寄/到柜寄也支持，快递员 1 小时内上门揽收～';
    if (/退|退货|换货/.test(t)) return '网购退货可在寄件页选择「网购退货」，快递员上门取件，运费 6 元起；寄退包裹需在签收后 7 天内发起。';
    if (/营业|开门|几点|关门/.test(t)) return '邻里驿站营业时间：周一至周五 8:00-21:00，周六周日 9:00-20:00，法定节假日 10:00-18:00。';
    if (/超期|保管费|收费|存放/.test(t)) return '包裹到站后免费保管 3 天；超期后将收取超期保管费每天 0.5 元，请及时取件哦～';
    if (/丢|丢失|少了/.test(t)) return '很抱歉给您带来不便！请携带取件码到驿站柜台核实监控，确认丢失我们将按运单价格赔付。';
    if (/你好|您好|hi|hello|在吗/i.test(t)) return '我是邻里驿站智能客服小邻～ 您可以问我取件、寄件、退换货、营业时间等问题；也可以点击底部「寄件券」直接下单寄件。';
    return '收到～ 您的问题我已记录。您也可以咨询取件、寄件、退换货、营业时间等问题，或拨打驿站电话 0411-88888888。';
  }

  function wym_local_analyze(text) {
    const t = text || '';
    const pos = ['快', '好', '满意', '赞', '不错', '方便', '贴心', '及时', '规范', '太棒', '喜欢'];
    const neg = ['慢', '差', '丢', '破损', '投诉', '态度', '超期', '乱', '骗', ' delay', '糟糕', '不满'];
    let score = 0, hits = [];
    pos.forEach(w => { if (t.includes(w)) { score += 1; hits.push(w); } });
    neg.forEach(w => { if (t.includes(w)) { score -= 1; hits.push(w); } });
    const sentiment = score > 0 ? 'positive' : (score < 0 ? 'negative' : 'neutral');
    const aspects = [];
    if (/快|速度|及时/.test(t)) aspects.push('配送速度');
    if (/态度|服务|客服/.test(t)) aspects.push('服务态度');
    if (/价|费|贵|便宜|元/.test(t)) aspects.push('价格');
    if (/包装|破损/.test(t)) aspects.push('包装');
    if (!aspects.length) aspects.push('整体体验');
    const entities = [];
    const m_money = t.match(/(\d+(\.\d+)?)\s*元/g);
    if (m_money) m_money.forEach(m => entities.push({ name: m, type: 'amount' }));
    const m_time = t.match(/\d+\s*(天|小时|分钟)/g);
    if (m_time) m_time.forEach(m => entities.push({ name: m, type: 'duration' }));
    return {
      sentiment: sentiment,
      confidence: score === 0 ? 0.62 : Math.min(0.95, 0.72 + Math.abs(score) * 0.08),
      aspects: aspects,
      entities: entities,
      summary: (sentiment === 'positive' ? '评论整体偏正面' : sentiment === 'negative' ? '评论整体偏负面，建议跟进' : '评论情感中性') + '，涉及：' + aspects.join('、') + '。',
      need_review: sentiment === 'negative'
    };
  }

  function wym_local_address(text) {
    const t = (text || '').trim();
    const res = { province: '', city: '', district: '', detail: '', name: '', phone: '', type: '特惠寄' };
    const m_phone = t.match(/1[3-9]\d{9}/);
    if (m_phone) res.phone = m_phone[0];
    const m_prov = t.match(/(北京市|天津市|上海市|重庆市|[^\s]{2,8}?省|[^\s]{2,6}?自治区)/);
    if (m_prov) res.province = m_prov[1].replace(/省|自治区/, '') || m_prov[1];
    let rest = t.replace(m_phone || '', '');
    if (m_prov) rest = rest.slice((rest.indexOf(m_prov[1]) >= 0 ? rest.indexOf(m_prov[1]) : 0) + m_prov[1].length);
    const m_city = rest.match(/([\u4e00-\u9fa5]{2,8}?市)/);
    if (m_city) res.city = m_city[1];
    const m_dist = rest.replace(m_city ? m_city[1] : '', '').match(/([\u4e00-\u9fa5]{2,8}?(区|县|旗))/);
    if (m_dist) res.district = m_dist[1];
    const idx = rest.search(/[\u4e00-\u9fa5]*(路|街|巷|号|楼|栋|学院|大学|小区|大厦|广场|中心)/);
    if (idx >= 0) res.detail = rest.slice(idx).replace(/[，,。;；].*$/, '').trim();
    if (/大件|重/.test(t)) res.type = '寄大件';
    return res;
  }

  function wym_kb_search(question) {
    // 2 字滑窗关键词重叠度打分（与后端 RAG 检索算法一致）
    const q = question.trim();
    const grams = [];
    for (let i = 0; i + 2 <= q.length; i++) grams.push(q.slice(i, i + 2));
    const scored = WYM_DB.kb.map(function (doc) {
      let score = 0;
      grams.forEach(g => { if (doc.content.includes(g)) score += 1; });
      if (doc.content.includes(q)) score += 10;
      return { doc: doc, score: score };
    }).sort((a, b) => b.score - a.score);
    return scored.slice(0, 3);
  }

  // ============ 路由 ============
  function route(method, path, body) {
    method = (method || 'GET').toUpperCase();
    body = body || {};
    const q = {};
    const qi = path.indexOf('?');
    if (qi >= 0) {
      path.slice(qi + 1).split('&').forEach(kv => {
        const [k, v] = kv.split('=');
        q[decodeURIComponent(k)] = decodeURIComponent(v || '');
      });
      path = path.slice(0, qi);
    }
    const p = path.replace(/^\/api/, '');
    const uid = find_user_by_token();
    const need_auth = !/^\/user\/(login|register)$/.test(p) && !p.startsWith('/packages/') && !p.startsWith('/database');
    if (need_auth && !uid) return fail(401, '未登录或登录已过期');

    // ---------- 用户 ----------
    if (method === 'POST' && p === '/user/register') {
      if (!body.username || !/^[a-zA-Z0-9_\u4e00-\u9fa5]{2,20}$/.test(body.username)) return fail(1, '用户名需 2-20 位字母 / 数字 / 下划线 / 中文');
      if (!body.password || body.password.length < 6) return fail(1, '密码不能少于 6 位');
      if (WYM_DB.users.some(u => u.username === body.username)) return fail(2, '用户名已存在');
      const u = { id: ++WYM_DB.seq, username: body.username, password: '', phone: body.phone || '', points: 0, coupons: 0, created_at: now_iso() };
      WYM_DB.users.push(u); wym_save();
      return ok({ id: u.id, username: u.username, phone: u.phone, points: 0, coupons: 0, token: 'demo_' + u.id }, '注册成功');
    }
    if (method === 'POST' && p === '/user/login') {
      if (!body.username || !body.password) return fail(1, '请输入用户名和密码');
      let u = WYM_DB.users.find(x => x.username === body.username);
      if (!u) {
        u = { id: ++WYM_DB.seq, username: body.username, password: '', phone: '', points: 0, coupons: 0, created_at: now_iso() };
        WYM_DB.users.push(u);
        wym_log('chat', 'request', { mode: 'demo-autoregister', username: u.username });
      }
      wym_save();
      return ok({ id: u.id, username: u.username, phone: u.phone, points: u.points, coupons: u.coupons, token: 'demo_' + u.id }, '登录成功');
    }
    if (method === 'POST' && p === '/user/logout') return ok(null, '已退出');
    if (p === '/user/profile') {
      const u = WYM_DB.users.find(x => x.id === uid);
      if (!u) return fail(401, '用户不存在');
      return ok({ id: u.id, username: u.username, phone: u.phone, points: u.points, coupons: u.coupons });
    }
    if (p === '/user/messages') {
      return ok({ list: WYM_DB.messages.filter(m => m.user_id === uid) });
    }

    // ---------- 包裹（免鉴权） ----------
    if (p === '/packages/overview') {
      const by = {};
      WYM_DB.packages.forEach(x => { by[x.status] = (by[x.status] || 0) + 1; });
      const signed = WYM_DB.packages.filter(x => x.status === 'signed')
        .sort((a, b) => (b.signed_at || '').localeCompare(a.signed_at || '')).slice(0, 4);
      return ok({
        by_status: Object.keys(by).map(k => ({ status: k, num: by[k] })),
        transporting_num: by.transporting || 0,
        signed_recent: signed,
        total: WYM_DB.packages.length
      });
    }
    if (p === '/packages/list') {
      let arr = WYM_DB.packages.slice();
      if (q.status) arr = arr.filter(x => x.status === q.status);
      arr.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
      return ok(pager(q, arr));
    }
    if (p === '/packages/search') {
      const kw = (q.kw || '').trim();
      let arr = WYM_DB.packages.filter(x => !kw || x.tracking_no.includes(kw) || x.company.includes(kw) || (x.phone_tail || '').includes(kw));
      arr.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
      return ok(pager(q, arr));
    }
    if (p.startsWith('/packages/detail')) {
      const pkg = WYM_DB.packages.find(x => x.id === parseInt(q.id));
      if (!pkg) return fail(404, '包裹不存在');
      const u = WYM_DB.users.find(x => x.id === pkg.user_id);
      const track = [];
      track.push({ text: '包裹已入库 ' + pkg.station, time: pkg.created_at.replace('T', ' ').slice(5, 16) });
      if (pkg.status === 'transporting') track.unshift({ text: pkg.status_desc, time: '' });
      if (pkg.status === 'pending') track.unshift({ text: '包裹已到站待取，凭取件码取件', time: '' });
      if (pkg.status === 'signed') track.unshift({ text: pkg.status_desc, time: (pkg.signed_at || '').replace('T', ' ').slice(5, 16) });
      if (pkg.status === 'returned') track.unshift({ text: pkg.status_desc, time: (pkg.signed_at || '').replace('T', ' ').slice(5, 16) });
      return ok(Object.assign({}, pkg, { username: u ? u.username : '-', track: track }));
    }

    // ---------- 订单 ----------
    if (method === 'POST' && p === '/orders/create') {
      const order = {
        id: ++WYM_DB.seq, user_id: uid, order_no: 'WY' + Date.now(),
        type: body.type || '特惠寄', from_addr: body.from_addr || '', to_addr: body.to_addr || '',
        weight: Number(body.weight) || 1.0, price: Number(body.price) || 8.5,
        status: 'pending', created_at: now_iso()
      };
      WYM_DB.orders.push(order); wym_save();
      return ok({ id: order.id, order_no: order.order_no, price: order.price }, '下单成功');
    }
    if (p === '/orders/list') {
      const arr = WYM_DB.orders.filter(o => o.user_id === uid)
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
      return ok(pager(q, arr));
    }

    // ---------- 后台管理 ----------
    if (p === '/admin/stats') {
      const by = {};
      WYM_DB.packages.forEach(x => { by[x.status] = (by[x.status] || 0) + 1; });
      const daily = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        daily.push({ date: key.slice(5), num: WYM_DB.packages.filter(x => (x.created_at || '').slice(0, 10) === key).length });
      }
      const ot = {};
      WYM_DB.orders.forEach(o => { ot[o.type] = (ot[o.type] || 0) + 1; });
      const today_key = new Date().toISOString().slice(0, 10);
      const pending_list = WYM_DB.packages.filter(x => x.status === 'pending')
        .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')).slice(0, 3);
      return ok({
        pkg_status: Object.keys(by).map(k => ({ status: k, num: by[k] })),
        daily_packages: daily,
        user_num: WYM_DB.users.length,
        order_num: WYM_DB.orders.length,
        revenue: Math.round(WYM_DB.orders.reduce((s, o) => s + (Number(o.price) || 0), 0) * 10) / 10,
        order_type: Object.keys(ot).map(k => ({ type: k, num: ot[k] })),
        today_in: WYM_DB.packages.filter(x => (x.created_at || '').slice(0, 10) === today_key).length,
        today_out: WYM_DB.packages.filter(x => x.status === 'signed' && (x.signed_at || '').slice(0, 10) === today_key).length,
        pending_num: by.pending || 0,
        pkg_total: WYM_DB.packages.length,
        recent_pending: pending_list
      });
    }
    const m_admin_list = method === 'GET' && p.match(/^\/admin\/(packages|users|orders)$/);
    if (m_admin_list) {
      const ent = m_admin_list[1];
      const kw = (q.kw || '').trim();
      let arr = WYM_DB[ent].slice().reverse();
      if (kw) {
        arr = arr.filter(x => Object.values(x).some(v => String(v === null || v === undefined ? '' : v).includes(kw)));
      }
      return ok(pager(q, arr));
    }
    const m_admin_add = method === 'POST' && p.match(/^\/admin\/(packages|users|orders)$/);
    if (m_admin_add) {
      const ent = m_admin_add[1];
      const item = Object.assign({ id: ++WYM_DB.seq, created_at: now_iso() }, body);
      if (ent === 'packages' && !item.status) item.status = 'pending';
      if (ent === 'packages') { item.signed_at = item.status === 'signed' ? now_iso() : null; item.station = item.station || '邻里驿站'; }
      WYM_DB[ent].push(item); wym_save();
      return ok({ id: item.id }, '新增成功');
    }
    const m_admin_put = method === 'PUT' && p.match(/^\/admin\/(packages|users|orders)\/(\d+)$/);
    if (m_admin_put) {
      const item = WYM_DB[m_admin_put[1]].find(x => x.id === parseInt(m_admin_put[2]));
      if (!item) return fail(404, '数据不存在');
      ['phone', 'points', 'coupons', 'company', 'status', 'status_desc', 'phone_tail', 'station', 'type', 'price', 'from_addr', 'to_addr', 'weight'].forEach(k => {
        if (body[k] !== undefined) item[k] = body[k];
      });
      if (m_admin_put[1] === 'packages' && body.status === 'signed' && !item.signed_at) item.signed_at = now_iso();
      wym_save();
      return ok({ id: item.id }, '修改成功');
    }
    const m_admin_del = method === 'DELETE' && p.match(/^\/admin\/(packages|users|orders)\/(\d+)$/);
    if (m_admin_del) {
      const ent = m_admin_del[1], id = parseInt(m_admin_del[2]);
      const idx = WYM_DB[ent].findIndex(x => x.id === id);
      if (idx < 0) return fail(404, '数据不存在');
      WYM_DB[ent].splice(idx, 1); wym_save();
      return ok({ id: id }, '删除成功');
    }

    // ---------- AI 四方向 ----------
    if (method === 'POST' && p === '/ai/chat') {
      const content = (body.content || '').trim();
      if (!content) return fail(1, '请输入内容');
      let sid = parseInt(body.sessionId) || 0;
      let session = WYM_DB.sessions.find(s => s.id === sid && s.user_id === uid);
      if (!session) {
        session = { id: ++WYM_DB.seq, user_id: uid, title: content.slice(0, 12), created_at: now_iso() };
        WYM_DB.sessions.unshift(session);
        WYM_DB.chatmsgs[session.id] = [];
      }
      WYM_DB.chatmsgs[session.id] = WYM_DB.chatmsgs[session.id] || [];
      WYM_DB.chatmsgs[session.id].push({ role: 'user', content: content, created_at: now_iso() });
      const reply = wym_local_reply(content);
      WYM_DB.chatmsgs[session.id].push({ role: 'assistant', content: reply, created_at: now_iso() });
      wym_log('chat', 'request', { mode: 'llm', sessionId: session.id, messages: [{ role: 'user', content: content.slice(0, 120) }] });
      wym_log('chat', 'response', { mode: 'fallback', sessionId: session.id, reply: reply.slice(0, 200) });
      wym_save();
      return ok({ sessionId: session.id, reply: reply });
    }
    if (p === '/ai/sessions' && method === 'GET') {
      return ok({ list: WYM_DB.sessions.filter(s => s.user_id === uid) });
    }
    const m_sess_del = method === 'DELETE' && p.match(/^\/ai\/sessions\/(\d+)$/);
    if (m_sess_del) {
      const id = parseInt(m_sess_del[1]);
      WYM_DB.sessions = WYM_DB.sessions.filter(s => !(s.id === id && s.user_id === uid));
      delete WYM_DB.chatmsgs[id];
      wym_save();
      return ok({ id: id }, '会话已删除');
    }
    if (p === '/ai/messages' && method === 'GET') {
      const sid = parseInt(q.sessionId) || 0;
      return ok({ list: WYM_DB.chatmsgs[sid] || [] });
    }
    if (method === 'POST' && p === '/ai/kb/upload') {
      const doc = {
        id: ++WYM_DB.seq, user_id: uid,
        filename: body.filename || '未命名.txt',
        content: body.content || '',
        chars: (body.content || '').length,
        created_at: now_iso()
      };
      WYM_DB.kb.push(doc); wym_save();
      return ok({ id: doc.id, filename: doc.filename }, '上传成功');
    }
    if (p === '/ai/kb/list' && method === 'GET') {
      return ok({ list: WYM_DB.kb.filter(d => d.user_id === uid).map(d => ({ id: d.id, filename: d.filename, chars: d.chars, created_at: d.created_at })) });
    }
    const m_kb_del = method === 'DELETE' && p.match(/^\/ai\/kb\/(\d+)$/);
    if (m_kb_del) {
      WYM_DB.kb = WYM_DB.kb.filter(d => !(d.id === parseInt(m_kb_del[1]) && d.user_id === uid));
      wym_save();
      return ok({ id: parseInt(m_kb_del[1]) }, '文档已删除');
    }
    if (method === 'POST' && p === '/ai/kb/query') {
      const question = (body.question || '').trim();
      const top = wym_kb_search(question).filter(x => x.score > 0);
      wym_log('rag', 'request', { question: question, hits: top.map(x => x.doc.filename) });
      let answer, sources;
      if (top.length) {
        answer = '根据知识库：' + top[0].doc.content + '（来源：' + top[0].doc.filename + '）';
        sources = top.map(x => ({ doc: x.doc.filename, text: x.doc.content.slice(0, 60) + '…' }));
      } else {
        answer = '知识库中暂无相关内容，您可以先在上方上传与问题相关的文档。';
        sources = [];
      }
      wym_log('rag', 'response', { mode: 'fallback', answer: answer.slice(0, 200) });
      wym_save();
      return ok({ answer: answer, sources: sources });
    }
    if (method === 'POST' && p === '/ai/analyze') {
      const result = wym_local_analyze(body.text);
      wym_log('analyze', 'request', { text: (body.text || '').slice(0, 120), result: result });
      wym_log('analyze', 'response', { mode: 'fallback', sentiment: result.sentiment });
      wym_save();
      return ok(result);
    }
    if (method === 'POST' && p === '/ai/address') {
      const result = wym_local_address(body.text);
      wym_log('address', 'request', { text: (body.text || '').slice(0, 120), result: result });
      wym_log('address', 'response', { mode: 'fallback', province: result.province });
      wym_save();
      return ok(result);
    }
    if (p === '/ai/logs' && method === 'GET') {
      let list = (q.tag && q.tag !== 'all') ? WYM_DB.logs.filter(l => l.tag === q.tag) : WYM_DB.logs.slice();
      list = list.reverse().slice(0, parseInt(q.limit) || 60);
      return ok({ total: WYM_DB.logs.length, list: list });
    }

    return fail(404, '演示模式暂未实现该接口：' + method + ' ' + p);
  }

  window.wym_demo_route = route;
  console.log('wym: 演示数据引擎已就绪（后端不可达时自动接管全部接口）');
})();
