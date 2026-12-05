/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * 认证工具：密码 sha256 加密存储 + HMAC 无状态 token 签发与校验
 */
const crypto = require('crypto');

// 密码加盐（盐值为固定常量，非数据库凭据）
const WYM_SALT = 'wym_lnyz_salt_2026';
// token 签名密钥（优先读 .env 的 TOKEN_SECRET）
const WYM_SECRET = process.env.TOKEN_SECRET || 'wym_token_secret_2026';
// token 有效期：7 天（毫秒）
const WYM_TOKEN_TTL = 7 * 24 * 60 * 60 * 1000;

// 密码加密
function wym_hashPassword(pwd) {
  return crypto.createHash('sha256').update(WYM_SALT + pwd).digest('hex');
}

// 签发 token：userId.expiry.hmac签名
function wym_signToken(userId) {
  const exp = Date.now() + WYM_TOKEN_TTL;
  const sig = crypto.createHmac('sha256', WYM_SECRET).update(userId + '.' + exp).digest('hex');
  return userId + '.' + exp + '.' + sig;
}

// 校验 token，成功返回 userId，失败返回 null
function wym_verifyToken(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const userId = Number(parts[0]);
  const exp = Number(parts[1]);
  if (!userId || !exp || Date.now() > exp) return null;
  const sig = crypto.createHmac('sha256', WYM_SECRET).update(parts[0] + '.' + parts[1]).digest('hex');
  if (sig !== parts[2]) return null;
  return userId;
}

// 鉴权中间件：要求登录（校验 Authorization: Bearer xxx 或 x-token 头）
function wym_requireLogin(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || req.headers['x-token'];
  const userId = wym_verifyToken(token);
  if (!userId) {
    return res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  req.wym_userId = userId;
  next();
}

module.exports = { wym_hashPassword, wym_signToken, wym_verifyToken, wym_requireLogin };
