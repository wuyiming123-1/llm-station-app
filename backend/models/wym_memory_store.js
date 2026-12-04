/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 内存数据源实现（WYM_DATA_SOURCE=memory 时启用）：
 * 内置与 MySQL 相同的测试数据，接口语义完全一致，用于无 MySQL 的云端部署环境。
 */
const { wym_hashPassword } = require('../utils/wym_auth');

// ===== 种子数据（与 wym_database.md / wym_lnyz.sql 一致） =====
const wym_now = Date.now();
const WYM_DAY = 24 * 60 * 60 * 1000;
function daysAgo(n, hourOffset) {
  return new Date(wym_now - n * WYM_DAY + (hourOffset || 0) * 60 * 60 * 1000);
}

const users = [
  { id: 1, username: 'wymadmin', password: wym_hashPassword('admin123456'), phone: '13800000001', nickname: '驿站管理员', role: 1, created_at: daysAgo(30) },
  { id: 2, username: 'wuyiming', password: wym_hashPassword('wym123456'), phone: '13800000002', nickname: '吴一鸣', role: 0, created_at: daysAgo(29) },
  { id: 3, username: 'zhangsan', password: wym_hashPassword('zs123456'), phone: '13800000003', nickname: '张三', role: 0, created_at: daysAgo(28) },
  { id: 4, username: 'lisi', password: wym_hashPassword('ls123456'), phone: '13800000004', nickname: '李四', role: 0, created_at: daysAgo(27) },
  { id: 5, username: 'wangwu', password: wym_hashPassword('ww123456'), phone: '13800000005', nickname: '王五', role: 0, created_at: daysAgo(26) },
  { id: 6, username: 'zhaoliu', password: wym_hashPassword('zl123456'), phone: '13800000006', nickname: '赵六', role: 0, created_at: daysAgo(25) },
  { id: 7, username: 'sunqi', password: wym_hashPassword('sq123456'), phone: '13800000007', nickname: '孙七', role: 0, created_at: daysAgo(24) },
  { id: 8, username: 'zhouba', password: wym_hashPassword('zb123456'), phone: '13800000008', nickname: '周八', role: 0, created_at: daysAgo(23) }
];

const categories = [
  { id: 1, name: '日用百货', icon: 'wym-cat-daily', sort: 1, created_at: daysAgo(30) },
  { id: 2, name: '数码配件', icon: 'wym-cat-digital', sort: 2, created_at: daysAgo(30) },
  { id: 3, name: '服饰鞋包', icon: 'wym-cat-cloth', sort: 3, created_at: daysAgo(30) },
  { id: 4, name: '美妆个护', icon: 'wym-cat-beauty', sort: 4, created_at: daysAgo(30) },
  { id: 5, name: '食品饮料', icon: 'wym-cat-food', sort: 5, created_at: daysAgo(30) },
  { id: 6, name: '图书文具', icon: 'wym-cat-book', sort: 6, created_at: daysAgo(30) },
  { id: 7, name: '母婴用品', icon: 'wym-cat-baby', sort: 7, created_at: daysAgo(30) },
  { id: 8, name: '运动户外', icon: 'wym-cat-sport', sort: 8, created_at: daysAgo(30) }
];

const parcels = [
  { id: 1, title: '日本玻尿酸面膜 保湿补水 5片装', category_id: 4, sender: '邻里美妆旗舰店', pickup_code: 'A-1-1001', weight: 0.30, price: 39.00, status: 0, image: 'images/mask.jpg', description: '明星推荐款，玻尿酸精华面膜，敏感肌适用，补水保湿，独立包装5片。驿站存放于冷藏架，请尽快取件。', views: 328, created_at: daysAgo(6, 9) },
  { id: 2, title: '日本定型保湿护发套装 发蜡100g', category_id: 4, sender: '邻里美妆旗舰店', pickup_code: 'A-1-1002', weight: 0.45, price: 39.00, status: 0, image: 'images/wax.jpg', description: '热销89万+的定型发蜡，持久定型不伤发，附赠洗发体验装。外包装完好，取件时请当面验货。', views: 256, created_at: daysAgo(6, 10) },
  { id: 3, title: 'WASSUP ERIKA 彩色格子连衣裙', category_id: 3, sender: 'WASSUP官方店', pickup_code: 'B-2-2001', weight: 0.60, price: 138.00, status: 0, image: 'images/dress.jpg', description: '彩色格子连衣裙，纯棉面料，S/M/L 三码可选。不支持试穿，支持7天无理由退换（需保持吊牌完整）。', views: 189, created_at: daysAgo(5, 14) },
  { id: 4, title: '桃子花香氛香水 50ml', category_id: 4, sender: '邻里优选', pickup_code: 'B-2-2002', weight: 0.35, price: 130.00, status: 1, image: 'images/perfume.jpg', description: '比香水还好闻的桃子花香，前调蜜桃中调茉莉尾调雪松，持久留香6-8小时。玻璃瓶身，已放置易碎品货架。', views: 402, created_at: daysAgo(5, 16) },
  { id: 5, title: '新年红包礼盒 限定款 36枚', category_id: 1, sender: '邻里文创', pickup_code: 'C-3-3001', weight: 0.50, price: 25.00, status: 0, image: 'images/redpacket1.jpg', description: '2026新年限定红包，烫金工艺，一盒36枚含6种款式。年货节特惠，适合家庭采购。', views: 156, created_at: daysAgo(4, 11) },
  { id: 6, title: '新春对联福字大礼包', category_id: 1, sender: '邻里文创', pickup_code: 'C-3-3002', weight: 0.80, price: 18.00, status: 0, image: 'images/redpacket2.jpg', description: '对联+福字+窗花+红包四件套，加厚绒面材质，喜庆大气。驿站大件区存放，取件记得带码。', views: 98, created_at: daysAgo(3, 9) },
  { id: 7, title: '便携蓝牙耳机 Pro版', category_id: 2, sender: '数码严选', pickup_code: 'D-4-4001', weight: 0.20, price: 199.00, status: 0, image: 'images/bird.jpg', description: '真无线蓝牙5.3耳机，主动降噪，单次续航8小时，附充电仓共32小时。贵重物品，请凭取件码+手机尾号领取。', views: 517, created_at: daysAgo(3, 15) },
  { id: 8, title: '桌面静音小风扇 USB款', category_id: 2, sender: '数码严选', pickup_code: 'D-4-4002', weight: 0.55, price: 49.00, status: 1, image: 'images/mascot.jpg', description: '四档风力调节，噪音低于30分贝，USB供电即插即用，适合宿舍办公。已取件包裹保留7天记录。', views: 143, created_at: daysAgo(2, 10) },
  { id: 9, title: 'Web前端技术教程(第2版) 教材', category_id: 6, sender: '东软电子出版社', pickup_code: 'E-5-5001', weight: 0.90, price: 59.00, status: 0, image: 'images/bird.jpg', description: 'Web前端技术教程第2版，HTML5+CSS3+JavaScript ES6入门到实战，教材配套案例源码可下载。', views: 87, created_at: daysAgo(2, 13) },
  { id: 10, title: '酸奶果粒麦片 500g家庭装', category_id: 5, sender: '邻里超市', pickup_code: 'E-5-5002', weight: 0.75, price: 32.00, status: 0, image: 'images/mascot.jpg', description: '酸奶块+冻干水果+燕麦片，早餐代餐即食，独立小包装方便携带。临期提醒：保质期至2027年6月。', views: 201, created_at: daysAgo(1, 8) }
];

const comments = [
  { id: 1, parcel_id: 1, user_id: 2, content: '面膜包装完好，取件很快，驿站服务不错！', rating: 5, created_at: daysAgo(5, 12) },
  { id: 2, parcel_id: 1, user_id: 3, content: '补水效果很好，下次还买。', rating: 4, created_at: daysAgo(5, 18) },
  { id: 3, parcel_id: 3, user_id: 4, content: '裙子和描述一致，格子颜色很好看。', rating: 5, created_at: daysAgo(4, 9) },
  { id: 4, parcel_id: 4, user_id: 5, content: '香味很自然，留香时间够长。', rating: 5, created_at: daysAgo(4, 20) },
  { id: 5, parcel_id: 5, user_id: 6, content: '红包质感不错，烫金很精致。', rating: 4, created_at: daysAgo(3, 10) },
  { id: 6, parcel_id: 7, user_id: 2, content: '耳机降噪效果惊喜，取件码取货很方便。', rating: 5, created_at: daysAgo(2, 16) },
  { id: 7, parcel_id: 9, user_id: 7, content: '教材是正版，印刷清晰，配送也快。', rating: 5, created_at: daysAgo(1, 11) },
  { id: 8, parcel_id: 10, user_id: 8, content: '麦片酸奶块很多，当早餐很方便。', rating: 4, created_at: daysAgo(1, 19) }
];

let nextId = { user: 9, category: 9, parcel: 11, comment: 9 };

// ===== 内部工具 =====
function catName(id) {
  const c = categories.find(function (x) { return x.id === id; });
  return c ? c.name : '';
}
function page(arr, offset, limit) {
  return arr.slice(offset, offset + limit);
}
function fmt(d) {
  const p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
    p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}
function serialize(row) {
  // 与 MySQL 返回一致：DATETIME 序列化为字符串
  const out = {};
  for (const k in row) {
    out[k] = row[k] instanceof Date ? fmt(row[k]) : row[k];
  }
  return out;
}
function parcelView(p) {
  return { id: p.id, title: p.title, category_id: p.category_id, sender: p.sender,
    pickup_code: p.pickup_code, weight: p.weight, price: p.price, status: p.status,
    image: p.image, views: p.views, created_at: fmt(p.created_at), category_name: catName(p.category_id) };
}

module.exports = {
  name: 'memory',

  // ===== 用户 =====
  async createUser(f) {
    const user = { id: nextId.user++, username: f.username, password: f.passwordHash,
      phone: f.phone || '', nickname: f.nickname || f.username, role: f.role || 0, created_at: new Date() };
    users.push(user);
    return user.id;
  },
  async findUserByUsername(username) {
    const u = users.find(function (x) { return x.username === username; });
    return u ? { id: u.id, username: u.username, password: u.password, nickname: u.nickname, role: u.role } : null;
  },
  async findUserById(id) {
    const u = users.find(function (x) { return x.id === id; });
    if (!u) return null;
    const s = serialize(u);
    delete s.password;
    return s;
  },

  // ===== 包裹（前台） =====
  async listParcels(f) {
    const filtered = f.categoryId > 0
      ? parcels.filter(function (p) { return p.category_id === f.categoryId; }) : parcels;
    const sorted = filtered.slice().sort(function (a, b) { return b.created_at - a.created_at; });
    return { total: sorted.length, list: page(sorted, f.offset, f.limit).map(parcelView) };
  },
  async parcelById(id) {
    const p = parcels.find(function (x) { return x.id === id; });
    if (!p) return null;
    const v = parcelView(p);
    v.description = p.description;
    return v;
  },
  async parcelComments(parcelId) {
    return comments.filter(function (m) { return m.parcel_id === parcelId; })
      .sort(function (a, b) { return b.created_at - a.created_at; })
      .map(function (m) {
        const u = users.find(function (x) { return x.id === m.user_id; });
        return { id: m.id, content: m.content, rating: m.rating, created_at: fmt(m.created_at),
          nickname: u ? u.nickname : null };
      });
  },
  async relatedParcels(categoryId, excludeId) {
    return parcels.filter(function (p) { return p.category_id === categoryId && p.id !== excludeId; })
      .sort(function (a, b) { return b.views - a.views; }).slice(0, 4)
      .map(function (p) { return { id: p.id, title: p.title, image: p.image, price: p.price }; });
  },
  async incrementViews(id) {
    const p = parcels.find(function (x) { return x.id === id; });
    if (p) p.views += 1;
  },
  async searchParcels(kw, f) {
    const hit = parcels.filter(function (p) {
      return p.title.indexOf(kw) >= 0 || p.description.indexOf(kw) >= 0 || p.sender.indexOf(kw) >= 0;
    });
    const sorted = hit.slice().sort(function (a, b) { return b.created_at - a.created_at; });
    return { total: sorted.length, list: page(sorted, f.offset, f.limit).map(parcelView) };
  },

  // ===== 分类 =====
  async listCategories() {
    return categories.slice().sort(function (a, b) { return a.sort - b.sort; })
      .map(function (c) { const s = serialize(c); delete s.created_at; return s; });
  },

  // ===== 后台：包裹 =====
  async adminParcelList(kw, f) {
    let hit = parcels.slice();
    if (kw) {
      hit = hit.filter(function (p) { return p.title.indexOf(kw) >= 0 || p.sender.indexOf(kw) >= 0; });
    }
    hit.sort(function (a, b) { return b.id - a.id; });
    const rows = page(hit, f.offset, f.limit).map(function (p) {
      const s = serialize(p);
      s.category_name = catName(p.category_id);
      return s;
    });
    return { total: hit.length, list: rows };
  },
  async insertParcel(f) {
    const p = { id: nextId.parcel++, title: f.title, category_id: Number(f.category_id),
      sender: f.sender || '', pickup_code: f.pickup_code || '', weight: Number(f.weight) || 0,
      price: Number(f.price) || 0, status: Number(f.status) || 0, image: f.image || '',
      description: f.description || '', views: 0, created_at: new Date() };
    parcels.push(p);
    return p.id;
  },
  async updateParcel(id, f) {
    const p = parcels.find(function (x) { return x.id === id; });
    if (!p) return false;
    p.title = f.title; p.category_id = Number(f.category_id); p.sender = f.sender || '';
    p.pickup_code = f.pickup_code || ''; p.weight = Number(f.weight) || 0;
    p.price = Number(f.price) || 0; p.status = Number(f.status) || 0;
    p.image = f.image || ''; p.description = f.description || '';
    return true;
  },
  async deleteParcel(id) {
    const idx = parcels.findIndex(function (x) { return x.id === id; });
    if (idx < 0) return false;
    for (let i = comments.length - 1; i >= 0; i--) {
      if (comments[i].parcel_id === id) comments.splice(i, 1);
    }
    parcels.splice(idx, 1);
    return true;
  },

  // ===== 后台：分类 =====
  async adminCategoryList(kw, f) {
    let hit = categories.slice();
    if (kw) hit = hit.filter(function (c) { return c.name.indexOf(kw) >= 0; });
    hit.sort(function (a, b) { return a.sort - b.sort; });
    return { total: hit.length, list: page(hit, f.offset, f.limit).map(serialize) };
  },
  async insertCategory(f) {
    const c = { id: nextId.category++, name: f.name, icon: f.icon || '',
      sort: Number(f.sort) || 0, created_at: new Date() };
    categories.push(c);
    return c.id;
  },
  async updateCategory(id, f) {
    const c = categories.find(function (x) { return x.id === id; });
    if (!c) return false;
    c.name = f.name; c.icon = f.icon || ''; c.sort = Number(f.sort) || 0;
    return true;
  },
  async categoryInUse(id) {
    return parcels.filter(function (p) { return p.category_id === id; }).length;
  },
  async deleteCategory(id) {
    const idx = categories.findIndex(function (x) { return x.id === id; });
    if (idx < 0) return false;
    categories.splice(idx, 1);
    return true;
  },

  // ===== 后台：用户 =====
  async adminUserList(kw, f) {
    let hit = users.slice();
    if (kw) {
      hit = hit.filter(function (u) {
        return u.username.indexOf(kw) >= 0 || u.nickname.indexOf(kw) >= 0;
      });
    }
    hit.sort(function (a, b) { return a.id - b.id; });
    return { total: hit.length, list: page(hit, f.offset, f.limit).map(function (u) {
      const s = serialize(u);
      delete s.password;
      return s;
    }) };
  },
  async updateUser(id, f) {
    const u = users.find(function (x) { return x.id === id; });
    if (!u) return false;
    u.phone = f.phone || ''; u.nickname = f.nickname || ''; u.role = f.role || 0;
    if (f.passwordHash) u.password = f.passwordHash;
    return true;
  },
  async deleteUser(id) {
    const idx = users.findIndex(function (x) { return x.id === id; });
    if (idx < 0) return false;
    for (let i = comments.length - 1; i >= 0; i--) {
      if (comments[i].user_id === id) comments.splice(i, 1);
    }
    users.splice(idx, 1);
    return true;
  },

  // ===== 统计 =====
  async stats() {
    const categoryCounts = categories.slice().sort(function (a, b) { return a.sort - b.sort; })
      .map(function (c) {
        return { name: c.name, count: parcels.filter(function (p) { return p.category_id === c.id; }).length };
      });
    const weekStart = Date.now() - 6 * WYM_DAY;
    const dayMap = {};
    parcels.forEach(function (p) {
      if (p.created_at.getTime() >= weekStart) {
        const d = p.created_at;
        const key = (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1) + '-' +
          (d.getDate() < 10 ? '0' : '') + d.getDate();
        dayMap[key] = (dayMap[key] || 0) + 1;
      }
    });
    const weekAdds = Object.keys(dayMap).sort().map(function (k) { return { day: k, count: dayMap[k] }; });
    const statusCounts = [0, 1].map(function (s) {
      return { status: s, count: parcels.filter(function (p) { return p.status === s; }).length };
    }).filter(function (x) { return x.count > 0; });
    return {
      userCount: users.length, parcelCount: parcels.length,
      commentCount: comments.length, categoryCount: categories.length,
      categoryCounts, weekAdds, statusCounts
    };
  }
};
