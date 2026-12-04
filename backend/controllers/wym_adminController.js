/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 后台管理控制器：包裹 / 分类 / 用户 三实体的增删改查（通过数据访问层，支持双数据源）
 * 所有接口均需登录（路由层挂 wym_requireLogin）
 */
const wym_store = require('../models/wym_store');
const { wym_hashPassword } = require('../utils/wym_auth');

// 分页与搜索参数
function wym_parsePage(query, defSize) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const size = Math.min(50, Math.max(1, parseInt(query.size) || defSize));
  return { page, size, offset: (page - 1) * size };
}

// ============ 包裹管理 ============

// GET /api/admin/parcel/list?kw=&page=&size=
async function wym_parcelList(req, res) {
  const { page, size, offset } = wym_parsePage(req.query, 8);
  const kw = (req.query.kw || '').trim();
  try {
    const data = await wym_store.adminParcelList(kw, { offset, limit: size });
    res.json({ code: 0, msg: 'ok', data: { total: data.total, page, size, list: data.list } });
  } catch (err) {
    res.json({ code: 1, msg: '查询失败: ' + err.message, data: null });
  }
}

// POST /api/admin/parcel/add
async function wym_parcelAdd(req, res) {
  const { title, category_id, sender, pickup_code, weight, price, status, image, description } = req.body || {};
  if (!title || !category_id) {
    return res.json({ code: 1, msg: '包裹名称和分类不能为空', data: null });
  }
  try {
    const id = await wym_store.insertParcel({ title, category_id, sender, pickup_code, weight, price, status, image, description });
    res.json({ code: 0, msg: '新增成功', data: { id } });
  } catch (err) {
    res.json({ code: 1, msg: '新增失败: ' + err.message, data: null });
  }
}

// PUT /api/admin/parcel/update
async function wym_parcelUpdate(req, res) {
  const { id, title, category_id, sender, pickup_code, weight, price, status, image, description } = req.body || {};
  if (!id || !title || !category_id) {
    return res.json({ code: 1, msg: 'id、包裹名称和分类不能为空', data: null });
  }
  try {
    const ok = await wym_store.updateParcel(Number(id), { title, category_id, sender, pickup_code, weight, price, status, image, description });
    if (!ok) return res.json({ code: 1, msg: '包裹不存在', data: null });
    res.json({ code: 0, msg: '修改成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: '修改失败: ' + err.message, data: null });
  }
}

// DELETE /api/admin/parcel/delete?id=1（同时删除其评论）
async function wym_parcelDelete(req, res) {
  const id = parseInt(req.query.id);
  if (!id) return res.json({ code: 1, msg: '缺少参数 id', data: null });
  try {
    const ok = await wym_store.deleteParcel(id);
    if (!ok) return res.json({ code: 1, msg: '包裹不存在', data: null });
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: '删除失败: ' + err.message, data: null });
  }
}

// ============ 分类管理 ============

// GET /api/admin/category/list?kw=&page=&size=
async function wym_categoryList(req, res) {
  const { page, size, offset } = wym_parsePage(req.query, 8);
  const kw = (req.query.kw || '').trim();
  try {
    const data = await wym_store.adminCategoryList(kw, { offset, limit: size });
    res.json({ code: 0, msg: 'ok', data: { total: data.total, page, size, list: data.list } });
  } catch (err) {
    res.json({ code: 1, msg: '查询失败: ' + err.message, data: null });
  }
}

// POST /api/admin/category/add
async function wym_categoryAdd(req, res) {
  const { name, icon, sort } = req.body || {};
  if (!name) return res.json({ code: 1, msg: '分类名称不能为空', data: null });
  try {
    const id = await wym_store.insertCategory({ name, icon, sort });
    res.json({ code: 0, msg: '新增成功', data: { id } });
  } catch (err) {
    res.json({ code: 1, msg: '新增失败: ' + err.message, data: null });
  }
}

// PUT /api/admin/category/update
async function wym_categoryUpdate(req, res) {
  const { id, name, icon, sort } = req.body || {};
  if (!id || !name) return res.json({ code: 1, msg: 'id和分类名称不能为空', data: null });
  try {
    const ok = await wym_store.updateCategory(Number(id), { name, icon, sort });
    if (!ok) return res.json({ code: 1, msg: '分类不存在', data: null });
    res.json({ code: 0, msg: '修改成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: '修改失败: ' + err.message, data: null });
  }
}

// DELETE /api/admin/category/delete?id=1
async function wym_categoryDelete(req, res) {
  const id = parseInt(req.query.id);
  if (!id) return res.json({ code: 1, msg: '缺少参数 id', data: null });
  try {
    const used = await wym_store.categoryInUse(id);
    if (used > 0) {
      return res.json({ code: 1, msg: '该分类下有 ' + used + ' 个包裹，无法删除', data: null });
    }
    const ok = await wym_store.deleteCategory(id);
    if (!ok) return res.json({ code: 1, msg: '分类不存在', data: null });
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: '删除失败: ' + err.message, data: null });
  }
}

// ============ 用户管理 ============

// GET /api/admin/user/list?kw=&page=&size=
async function wym_userList(req, res) {
  const { page, size, offset } = wym_parsePage(req.query, 8);
  const kw = (req.query.kw || '').trim();
  try {
    const data = await wym_store.adminUserList(kw, { offset, limit: size });
    res.json({ code: 0, msg: 'ok', data: { total: data.total, page, size, list: data.list } });
  } catch (err) {
    res.json({ code: 1, msg: '查询失败: ' + err.message, data: null });
  }
}

// POST /api/admin/user/add
async function wym_userAdd(req, res) {
  const { username, password, phone, nickname, role } = req.body || {};
  if (!username || !password) return res.json({ code: 1, msg: '用户名和密码不能为空', data: null });
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return res.json({ code: 1, msg: '用户名须为3-20位字母、数字或下划线', data: null });
  }
  try {
    const exist = await wym_store.findUserByUsername(username);
    if (exist) return res.json({ code: 1, msg: '用户名已存在', data: null });
    const id = await wym_store.createUser({
      username, passwordHash: wym_hashPassword(password), phone, nickname, role: role === 1 ? 1 : 0
    });
    res.json({ code: 0, msg: '新增成功', data: { id } });
  } catch (err) {
    res.json({ code: 1, msg: '新增失败: ' + err.message, data: null });
  }
}

// PUT /api/admin/user/update（password 留空表示不修改密码）
async function wym_userUpdate(req, res) {
  const { id, phone, nickname, role, password } = req.body || {};
  if (!id) return res.json({ code: 1, msg: '缺少参数 id', data: null });
  try {
    const ok = await wym_store.updateUser(Number(id), {
      phone, nickname, role: role === 1 ? 1 : 0,
      passwordHash: password ? wym_hashPassword(password) : null
    });
    if (!ok) return res.json({ code: 1, msg: '用户不存在', data: null });
    res.json({ code: 0, msg: '修改成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: '修改失败: ' + err.message, data: null });
  }
}

// DELETE /api/admin/user/delete?id=1
async function wym_userDelete(req, res) {
  const id = parseInt(req.query.id);
  if (!id) return res.json({ code: 1, msg: '缺少参数 id', data: null });
  if (id === Number(req.wym_userId)) {
    return res.json({ code: 1, msg: '不能删除当前登录账号', data: null });
  }
  try {
    const ok = await wym_store.deleteUser(id);
    if (!ok) return res.json({ code: 1, msg: '用户不存在', data: null });
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: '删除失败: ' + err.message, data: null });
  }
}

module.exports = {
  wym_parcelList, wym_parcelAdd, wym_parcelUpdate, wym_parcelDelete,
  wym_categoryList, wym_categoryAdd, wym_categoryUpdate, wym_categoryDelete,
  wym_userList, wym_userAdd, wym_userUpdate, wym_userDelete
};
