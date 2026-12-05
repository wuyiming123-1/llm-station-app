/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 用户控制器：注册 / 登录 / 个人信息（通过数据访问层读写，支持 MySQL/内存双数据源）
 */
const wym_store = require('../models/wym_store');
const { wym_hashPassword, wym_signToken } = require('../utils/wym_auth');

// POST /api/user/register 注册（校验用户名唯一性）
async function wym_register(req, res) {
  const { username, password, phone, nickname } = req.body || {};
  if (!username || !password) {
    return res.json({ code: 1, msg: '用户名和密码不能为空', data: null });
  }
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return res.json({ code: 1, msg: '用户名须为3-20位字母、数字或下划线', data: null });
  }
  if (password.length < 6 || password.length > 20) {
    return res.json({ code: 1, msg: '密码长度须为6-20位', data: null });
  }
  try {
    const exist = await wym_store.findUserByUsername(username);
    if (exist) {
      return res.json({ code: 1, msg: '用户名已存在', data: null });
    }
    const id = await wym_store.createUser({
      username, passwordHash: wym_hashPassword(password), phone: phone || '', nickname: nickname || username
    });
    res.json({
      code: 0, msg: '注册成功',
      data: { id, username, nickname: nickname || username }
    });
  } catch (err) {
    res.json({ code: 1, msg: '注册失败: ' + err.message, data: null });
  }
}

// POST /api/user/login 登录（返回 token 与用户信息）
async function wym_login(req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.json({ code: 1, msg: '用户名和密码不能为空', data: null });
  }
  try {
    const user = await wym_store.findUserByUsername(username);
    if (!user) {
      return res.json({ code: 1, msg: '用户不存在', data: null });
    }
    if (user.password !== wym_hashPassword(password)) {
      return res.json({ code: 1, msg: '密码错误', data: null });
    }
    res.json({
      code: 0, msg: '登录成功',
      data: {
        token: wym_signToken(user.id),
        user: { id: user.id, username: user.username, nickname: user.nickname, role: user.role }
      }
    });
  } catch (err) {
    res.json({ code: 1, msg: '登录失败: ' + err.message, data: null });
  }
}

// GET /api/user/profile 个人信息（需登录）
async function wym_profile(req, res) {
  try {
    const user = await wym_store.findUserById(req.wym_userId);
    if (!user) {
      return res.json({ code: 1, msg: '用户不存在', data: null });
    }
    res.json({ code: 0, msg: 'ok', data: user });
  } catch (err) {
    res.json({ code: 1, msg: '获取失败: ' + err.message, data: null });
  }
}

module.exports = { wym_register, wym_login, wym_profile };
