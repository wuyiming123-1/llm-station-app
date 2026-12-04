/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 * 前端演示模式（Mock 数据源）：
 * 仅当后端接口不可达时（如 GitHub Pages 静态托管）自动启用，
 * 用与数据库一致的测试数据在前端内存中模拟全部接口响应。
 */

(function () {
  'use strict';

  const WYM_SALT_SKIP = true; // 演示模式密码直接比对明文（仅静态演示用）

  // ===== 与 wym_database.md 一致的种子数据 =====
  const users = [
    { id: 1, username: 'wymadmin', password: 'admin123456', nickname: '驿站管理员', role: 1, phone: '13800000001', created_at: '2026-11-04 10:00:00' },
    { id: 2, username: 'wuyiming', password: 'wym123456', nickname: '吴一鸣', role: 0, phone: '13800000002', created_at: '2026-11-05 10:00:00' },
    { id: 3, username: 'zhangsan', password: 'zs123456', nickname: '张三', role: 0, phone: '13800000003', created_at: '2026-11-06 10:00:00' },
    { id: 4, username: 'lisi', password: 'ls123456', nickname: '李四', role: 0, phone: '13800000004', created_at: '2026-11-07 10:00:00' },
    { id: 5, username: 'wangwu', password: 'ww123456', nickname: '王五', role: 0, phone: '13800000005', created_at: '2026-11-08 10:00:00' },
    { id: 6, username: 'zhaoliu', password: 'zl123456', nickname: '赵六', role: 0, phone: '13800000006', created_at: '2026-11-09 10:00:00' },
    { id: 7, username: 'sunqi', password: 'sq123456', nickname: '孙七', role: 0, phone: '13800000007', created_at: '2026-11-10 10:00:00' },
    { id: 8, username: 'zhouba', password: 'zb123456', nickname: '周八', role: 0, phone: '13800000008', created_at: '2026-11-11 10:00:00' }
  ];

  const categories = [
    { id: 1, name: '日用百货', icon: 'wym-cat-daily', sort: 1 },
    { id: 2, name: '数码配件', icon: 'wym-cat-digital', sort: 2 },
    { id: 3, name: '服饰鞋包', icon: 'wym-cat-cloth', sort: 3 },
    { id: 4, name: '美妆个护', icon: 'wym-cat-beauty', sort: 4 },
    { id: 5, name: '食品饮料', icon: 'wym-cat-food', sort: 5 },
    { id: 6, name: '图书文具', icon: 'wym-cat-book', sort: 6 },
    { id: 7, name: '母婴用品', icon: 'wym-cat-baby', sort: 7 },
    { id: 8, name: '运动户外', icon: 'wym-cat-sport', sort: 8 }
  ];

  const parcels = [
    { id: 1, title: '日本玻尿酸面膜 保湿补水 5片装', category_id: 4, sender: '邻里美妆旗舰店', pickup_code: 'A-1-1001', weight: 0.30, price: 39.00, status: 0, image: 'images/mask.jpg', description: '明星推荐款，玻尿酸精华面膜，敏感肌适用，补水保湿，独立包装5片。驿站存放于冷藏架，请尽快取件。', views: 328, created_at: '2026-11-28 09:15:00' },
    { id: 2, title: '日本定型保湿护发套装 发蜡100g', category_id: 4, sender: '邻里美妆旗舰店', pickup_code: 'A-1-1002', weight: 0.45, price: 39.00, status: 0, image: 'images/wax.jpg', description: '热销89万+的定型发蜡，持久定型不伤发，附赠洗发体验装。外包装完好，取件时请当面验货。', views: 256, created_at: '2026-11-28 10:30:00' },
    { id: 3, title: 'WASSUP ERIKA 彩色格子连衣裙', category_id: 3, sender: 'WASSUP官方店', pickup_code: 'B-2-2001', weight: 0.60, price: 138.00, status: 0, image: 'images/dress.jpg', description: '彩色格子连衣裙，纯棉面料，S/M/L 三码可选。不支持试穿，支持7天无理由退换（需保持吊牌完整）。', views: 189, created_at: '2026-11-29 14:20:00' },
    { id: 4, title: '桃子花香氛香水 50ml', category_id: 4, sender: '邻里优选', pickup_code: 'B-2-2002', weight: 0.35, price: 130.00, status: 1, image: 'images/perfume.jpg', description: '比香水还好闻的桃子花香，前调蜜桃中调茉莉尾调雪松，持久留香6-8小时。玻璃瓶身，已放置易碎品货架。', views: 402, created_at: '2026-11-29 16:45:00' },
    { id: 5, title: '新年红包礼盒 限定款 36枚', category_id: 1, sender: '邻里文创', pickup_code: 'C-3-3001', weight: 0.50, price: 25.00, status: 0, image: 'images/redpacket1.jpg', description: '2026新年限定红包，烫金工艺，一盒36枚含6种款式。年货节特惠，适合家庭采购。', views: 156, created_at: '2026-11-30 11:00:00' },
    { id: 6, title: '新春对联福字大礼包', category_id: 1, sender: '邻里文创', pickup_code: 'C-3-3002', weight: 0.80, price: 18.00, status: 0, image: 'images/redpacket2.jpg', description: '对联+福字+窗花+红包四件套，加厚绒面材质，喜庆大气。驿站大件区存放，取件记得带码。', views: 98, created_at: '2026-12-01 09:40:00' },
    { id: 7, title: '便携蓝牙耳机 Pro版', category_id: 2, sender: '数码严选', pickup_code: 'D-4-4001', weight: 0.20, price: 199.00, status: 0, image: 'images/bird.jpg', description: '真无线蓝牙5.3耳机，主动降噪，单次续航8小时，附充电仓共32小时。贵重物品，请凭取件码+手机尾号领取。', views: 517, created_at: '2026-12-01 15:25:00' },
    { id: 8, title: '桌面静音小风扇 USB款', category_id: 2, sender: '数码严选', pickup_code: 'D-4-4002', weight: 0.55, price: 49.00, status: 1, image: 'images/mascot.jpg', description: '四档风力调节，噪音低于30分贝，USB供电即插即用，适合宿舍办公。已取件包裹保留7天记录。', views: 143, created_at: '2026-12-02 10:10:00' },
    { id: 9, title: 'Web前端技术教程(第2版) 教材', category_id: 6, sender: '东软电子出版社', pickup_code: 'E-5-5001', weight: 0.90, price: 59.00, status: 0, image: 'images/bird.jpg', description: 'Web前端技术教程第2版，HTML5+CSS3+JavaScript ES6入门到实战，教材配套案例源码可下载。', views: 87, created_at: '2026-12-02 13:50:00' },
    { id: 10, title: '酸奶果粒麦片 500g家庭装', category_id: 5, sender: '邻里超市', pickup_code: 'E-5-5002', weight: 0.75, price: 32.00, status: 0, image: 'images/mascot.jpg', description: '酸奶块+冻干水果+燕麦片，早餐代餐即食，独立小包装方便携带。临期提醒：保质期至2027年6月。', views: 201, created_at: '2026-12-03 08:30:00' }
  ];

  const comments = [
    { parcel_id: 1, user_id: 2, content: '面膜包装完好，取件很快，驿站服务不错！', rating: 5, created_at: '2026-11-29 12:00:00' },
    { parcel_id: 1, user_id: 3, content: '补水效果很好，下次还买。', rating: 4, created_at: '2026-11-29 18:30:00' },
    { parcel_id: 3, user_id: 4, content: '裙子和描述一致，格子颜色很好看。', rating: 5, created_at: '2026-11-30 09:15:00' },
    { parcel_id: 4, user_id: 5, content: '香味很自然，留香时间够长。', rating: 5, created_at: '2026-11-30 20:05:00' },
    { parcel_id: 5, user_id: 6, content: '红包质感不错，烫金很精致。', rating: 4, created_at: '2026-12-01 10:40:00' },
    { parcel_id: 7, user_id: 2, content: '耳机降噪效果惊喜，取件码取货很方便。', rating: 5, created_at: '2026-12-02 16:20:00' },
    { parcel_id: 9, user_id: 7, content: '教材是正版，印刷清晰，配送也快。', rating: 5, created_at: '2026-12-03 11:35:00' },
    { parcel_id: 10, user_id: 8, content: '麦片酸奶块很多，当早餐很方便。', rating: 4, created_at: '2026-12-03 19:00:00' }
  ];

  let seq = { user: 9, parcel: 11 };

  // ===== 工具 =====
  const ok = (data) => Promise.resolve({ code: 0, msg: 'ok', data });
  const fail = (msg) => Promise.resolve({ code: 1, msg, data: null });
  const catName = (id) => (categories.find(c => c.id === id) || {}).name || '';
  const parcelView = (p) => Object.assign({}, p, { category_name: catName(p.category_id) });
  const pager = (arr, q) => {
    const page = Math.max(1, parseInt(q.get('page')) || 1);
    const size = Math.min(50, Math.max(1, parseInt(q.get('size')) || 6));
    return { total: arr.length, page, size, list: arr.slice((page - 1) * size, page * size) };
  };

  // ===== 接口模拟 =====
  async function wym_mock_handle(path, options) {
    const url = new URL(path, location.origin);
    const q = url.searchParams;
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    console.log('[演示模式]', method, path);

    if (url.pathname === '/api/health') return ok({ time: new Date().toISOString(), mock: true });
    if (url.pathname === '/api/db/connect') return fail('演示模式下不连接数据库（静态托管无后端）');
    if (url.pathname === '/api/ai/chat') {
      return ok({ reply: '【演示模式】当前为 GitHub Pages 静态托管，AI 客服需本地或云端后端（配置有效 API Key）后可用。驿站常见问题：包裹免费保管3天，取件凭取件码，营业时间 8:00-21:00。', model: 'mock' });
    }

    // 分类
    if (url.pathname === '/api/category/list') return ok({ list: categories.slice().sort((a, b) => a.sort - b.sort) });

    // 包裹
    if (url.pathname === '/api/parcel/list') {
      const cid = parseInt(q.get('categoryId')) || 0;
      const arr = (cid > 0 ? parcels.filter(p => p.category_id === cid) : parcels)
        .slice().sort((a, b) => b.created_at.localeCompare(a.created_at)).map(parcelView);
      return ok(pager(arr, q));
    }
    if (url.pathname === '/api/parcel/detail') {
      const p = parcels.find(x => x.id === parseInt(q.get('id')));
      if (!p) return fail('包裹不存在');
      p.views += 1;
      const cmts = comments.filter(m => m.parcel_id === p.id).map(m => {
        const u = users.find(x => x.id === m.user_id);
        return { content: m.content, rating: m.rating, created_at: m.created_at, nickname: u ? u.nickname : null };
      }).reverse();
      const related = parcels.filter(x => x.category_id === p.category_id && x.id !== p.id)
        .sort((a, b) => b.views - a.views).slice(0, 4)
        .map(x => ({ id: x.id, title: x.title, image: x.image, price: x.price }));
      return ok({ parcel: parcelView(p), comments: cmts, related });
    }
    if (url.pathname === '/api/parcel/search') {
      const kw = (q.get('kw') || '').trim();
      if (!kw) return fail('请输入搜索关键词');
      const arr = parcels.filter(p => p.title.includes(kw) || p.description.includes(kw) || p.sender.includes(kw))
        .sort((a, b) => b.created_at.localeCompare(a.created_at)).map(parcelView);
      return ok(pager(arr, q));
    }

    // 用户
    if (url.pathname === '/api/user/register') {
      if (!body.username || !body.password) return fail('用户名和密码不能为空');
      if (users.some(u => u.username === body.username)) return fail('用户名已存在');
      const u = { id: seq.user++, username: body.username, password: body.password, nickname: body.nickname || body.username, phone: body.phone || '', role: 0, created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') };
      users.push(u);
      return ok({ id: u.id, username: u.username, nickname: u.nickname });
    }
    if (url.pathname === '/api/user/login') {
      const u = users.find(x => x.username === body.username);
      if (!u) return fail('用户不存在');
      if (u.password !== body.password) return fail('密码错误');
      return ok({
        token: 'mock.' + u.id, // 演示模式令牌（仅前端内存有效）
        user: { id: u.id, username: u.username, nickname: u.nickname, role: u.role }
      });
    }
    if (url.pathname === '/api/user/profile') {
      const token = (options.headers && options.headers.Authorization || '').replace('Bearer ', '');
      const uid = parseInt(token.split('.')[1]);
      const u = users.find(x => x.id === uid);
      return u ? ok({ id: u.id, username: u.username, nickname: u.nickname, role: u.role, phone: u.phone, created_at: u.created_at }) : fail('用户不存在');
    }

    // 后台管理
    if (url.pathname.startsWith('/api/admin/')) {
      const token = (options.headers && options.headers.Authorization || '').replace('Bearer ', '');
      const uid = parseInt((token || '').split('.')[1]);
      const me = users.find(x => x.id === uid);
      if (!me) return { code: 401, msg: '未登录或登录已过期', data: null };

      const p = url.pathname;
      if (p === '/api/admin/stat/overview') {
        return ok({
          userCount: users.length, parcelCount: parcels.length,
          commentCount: comments.length, categoryCount: categories.length,
          categoryCounts: categories.slice().sort((a, b) => a.sort - b.sort)
            .map(c => ({ name: c.name, count: parcels.filter(x => x.category_id === c.id).length })),
          weekAdds: [{ day: '11-28', count: 2 }, { day: '11-29', count: 2 }, { day: '11-30', count: 1 }, { day: '12-01', count: 2 }, { day: '12-02', count: 2 }, { day: '12-03', count: 1 }],
          statusCounts: [{ status: 0, count: parcels.filter(x => x.status === 0).length }, { status: 1, count: parcels.filter(x => x.status === 1).length }]
        });
      }
      if (p === '/api/admin/parcel/list') {
        const kw = (q.get('kw') || '').trim();
        const arr = parcels.slice().sort((a, b) => b.id - a.id).map(v => Object.assign(parcelView(v), { description: v.description }));
        const hit = kw ? arr.filter(x => x.title.includes(kw) || x.sender.includes(kw)) : arr;
        return ok(pager(hit, q));
      }
      if (p === '/api/admin/parcel/add' && method === 'POST') {
        if (!body.title || !body.category_id) return fail('包裹名称和分类不能为空');
        const np = Object.assign({ id: seq.parcel++, views: 0, created_at: new Date().toISOString().slice(0, 19).replace('T', ' '), sender: '', pickup_code: '', weight: 0, price: 0, status: 0, image: '', description: '' }, body, { category_id: Number(body.category_id), weight: Number(body.weight) || 0, price: Number(body.price) || 0, status: Number(body.status) || 0 });
        parcels.push(np);
        return ok({ id: np.id });
      }
      if (p === '/api/admin/parcel/update' && method === 'PUT') {
        const t = parcels.find(x => x.id === Number(body.id));
        if (!t) return fail('包裹不存在');
        Object.assign(t, body, { category_id: Number(body.category_id), weight: Number(body.weight) || 0, price: Number(body.price) || 0, status: Number(body.status) || 0 });
        return ok(null);
      }
      if (p === '/api/admin/parcel/delete' && method === 'DELETE') {
        const id = parseInt(q.get('id'));
        const i = parcels.findIndex(x => x.id === id);
        if (i < 0) return fail('包裹不存在');
        parcels.splice(i, 1);
        for (let j = comments.length - 1; j >= 0; j--) if (comments[j].parcel_id === id) comments.splice(j, 1);
        return ok(null);
      }
      if (p === '/api/admin/category/list') {
        const kw = (q.get('kw') || '').trim();
        const arr = categories.slice().sort((a, b) => a.sort - b.sort).map(c => Object.assign({ created_at: '2026-11-04 10:00:00' }, c));
        return ok(pager(kw ? arr.filter(c => c.name.includes(kw)) : arr, q));
      }
      if (p === '/api/admin/category/add' && method === 'POST') {
        if (!body.name) return fail('分类名称不能为空');
        categories.push({ id: Math.max.apply(null, categories.map(c => c.id)) + 1, name: body.name, icon: body.icon || '', sort: Number(body.sort) || 0 });
        return ok({ id: categories[categories.length - 1].id });
      }
      if (p === '/api/admin/category/update' && method === 'PUT') {
        const c = categories.find(x => x.id === Number(body.id));
        if (!c) return fail('分类不存在');
        c.name = body.name; c.icon = body.icon || ''; c.sort = Number(body.sort) || 0;
        return ok(null);
      }
      if (p === '/api/admin/category/delete' && method === 'DELETE') {
        const id = parseInt(q.get('id'));
        const used = parcels.filter(x => x.category_id === id).length;
        if (used > 0) return fail('该分类下有 ' + used + ' 个包裹，无法删除');
        const i = categories.findIndex(x => x.id === id);
        if (i < 0) return fail('分类不存在');
        categories.splice(i, 1);
        return ok(null);
      }
      if (p === '/api/admin/user/list') {
        const kw = (q.get('kw') || '').trim();
        const arr = users.slice().sort((a, b) => a.id - b.id).map(u => ({ id: u.id, username: u.username, nickname: u.nickname, phone: u.phone, role: u.role, created_at: u.created_at }));
        return ok(pager(kw ? arr.filter(u => u.username.includes(kw) || u.nickname.includes(kw)) : arr, q));
      }
      if (p === '/api/admin/user/add' && method === 'POST') {
        if (!body.username || !body.password) return fail('用户名和密码不能为空');
        if (users.some(u => u.username === body.username)) return fail('用户名已存在');
        const u = { id: seq.user++, username: body.username, password: body.password, nickname: body.nickname || body.username, phone: body.phone || '', role: body.role === '1' || body.role === 1 ? 1 : 0, created_at: new Date().toISOString().slice(0, 19).replace('T', ' ') };
        users.push(u);
        return ok({ id: u.id });
      }
      if (p === '/api/admin/user/update' && method === 'PUT') {
        const u = users.find(x => x.id === Number(body.id));
        if (!u) return fail('用户不存在');
        u.phone = body.phone || ''; u.nickname = body.nickname || ''; u.role = body.role === '1' || body.role === 1 ? 1 : 0;
        if (body.password) u.password = body.password;
        return ok(null);
      }
      if (p === '/api/admin/user/delete' && method === 'DELETE') {
        const id = parseInt(q.get('id'));
        if (id === uid) return fail('不能删除当前登录账号');
        const i = users.findIndex(x => x.id === id);
        if (i < 0) return fail('用户不存在');
        users.splice(i, 1);
        return ok(null);
      }
    }
    return fail('演示模式未覆盖该接口: ' + url.pathname);
  }

  window.wym_mock_handle = wym_mock_handle;
})();
