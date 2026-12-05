/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * MySQL 数据源实现（默认）：封装全部业务查询，供控制器调用
 */
const wym_db = require('../config/wym_db');

function wym_page(offset, limit) {
  return [Number(limit) || 6, Number(offset) || 0];
}

module.exports = {
  name: 'mysql',

  // ===== 用户 =====
  async createUser(f) {
    const [r] = await wym_db.query(
      'INSERT INTO wym_user (username, password, phone, nickname, role) VALUES (?, ?, ?, ?, ?)',
      [f.username, f.passwordHash, f.phone || '', f.nickname || f.username, f.role || 0]);
    return r.insertId;
  },
  async findUserByUsername(username) {
    const [rows] = await wym_db.query(
      'SELECT id, username, password, nickname, role FROM wym_user WHERE username = ?', [username]);
    return rows[0] || null;
  },
  async findUserById(id) {
    const [rows] = await wym_db.query(
      'SELECT id, username, phone, nickname, role, created_at FROM wym_user WHERE id = ?', [id]);
    return rows[0] || null;
  },

  // ===== 包裹（前台） =====
  async listParcels(f) {
    const where = f.categoryId > 0 ? 'WHERE p.category_id = ' + Number(f.categoryId) : '';
    const [totalRows] = await wym_db.query('SELECT COUNT(*) AS total FROM wym_parcel p ' + where);
    const [list] = await wym_db.query(
      `SELECT p.id, p.title, p.sender, p.pickup_code, p.weight, p.price, p.status,
              p.image, p.views, p.created_at, c.name AS category_name
       FROM wym_parcel p LEFT JOIN wym_category c ON p.category_id = c.id
       ${where} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`, wym_page(f.offset, f.limit));
    return { total: totalRows[0].total, list };
  },
  async parcelById(id) {
    const [rows] = await wym_db.query(
      `SELECT p.*, c.name AS category_name FROM wym_parcel p
       LEFT JOIN wym_category c ON p.category_id = c.id WHERE p.id = ?`, [id]);
    return rows[0] || null;
  },
  async parcelComments(parcelId) {
    const [rows] = await wym_db.query(
      `SELECT m.id, m.content, m.rating, m.created_at, u.nickname
       FROM wym_comment m LEFT JOIN wym_user u ON m.user_id = u.id
       WHERE m.parcel_id = ? ORDER BY m.created_at DESC`, [parcelId]);
    return rows;
  },
  async relatedParcels(categoryId, excludeId) {
    const [rows] = await wym_db.query(
      `SELECT id, title, image, price FROM wym_parcel
       WHERE category_id = ? AND id != ? ORDER BY views DESC LIMIT 4`, [categoryId, excludeId]);
    return rows;
  },
  async incrementViews(id) {
    await wym_db.query('UPDATE wym_parcel SET views = views + 1 WHERE id = ?', [id]);
  },
  async searchParcels(kw, f) {
    const like = '%' + kw + '%';
    const [totalRows] = await wym_db.query(
      `SELECT COUNT(*) AS total FROM wym_parcel
       WHERE title LIKE ? OR description LIKE ? OR sender LIKE ?`, [like, like, like]);
    const [list] = await wym_db.query(
      `SELECT p.id, p.title, p.sender, p.pickup_code, p.price, p.status,
              p.image, p.views, p.created_at, c.name AS category_name
       FROM wym_parcel p LEFT JOIN wym_category c ON p.category_id = c.id
       WHERE p.title LIKE ? OR p.description LIKE ? OR p.sender LIKE ?
       ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [like, like, like].concat(wym_page(f.offset, f.limit)));
    return { total: totalRows[0].total, list };
  },

  // ===== 分类 =====
  async listCategories() {
    const [rows] = await wym_db.query('SELECT id, name, icon, sort FROM wym_category ORDER BY sort ASC');
    return rows;
  },

  // ===== 后台：包裹 =====
  async adminParcelList(kw, f) {
    const where = kw ? 'WHERE p.title LIKE ? OR p.sender LIKE ?' : '';
    const params = kw ? ['%' + kw + '%', '%' + kw + '%'] : [];
    const [totalRows] = await wym_db.query(
      'SELECT COUNT(*) AS total FROM wym_parcel p ' + where, params);
    const [list] = await wym_db.query(
      `SELECT p.*, c.name AS category_name FROM wym_parcel p
       LEFT JOIN wym_category c ON p.category_id = c.id
       ${where} ORDER BY p.id DESC LIMIT ? OFFSET ?`, params.concat(wym_page(f.offset, f.limit)));
    return { total: totalRows[0].total, list };
  },
  async insertParcel(f) {
    const [r] = await wym_db.query(
      `INSERT INTO wym_parcel (title, category_id, sender, pickup_code, weight, price, status, image, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [f.title, f.category_id, f.sender || '', f.pickup_code || '', f.weight || 0,
       f.price || 0, f.status || 0, f.image || '', f.description || '']);
    return r.insertId;
  },
  async updateParcel(id, f) {
    const [r] = await wym_db.query(
      `UPDATE wym_parcel SET title=?, category_id=?, sender=?, pickup_code=?, weight=?, price=?, status=?, image=?, description=? WHERE id = ?`,
      [f.title, f.category_id, f.sender || '', f.pickup_code || '', f.weight || 0,
       f.price || 0, f.status || 0, f.image || '', f.description || '', id]);
    return r.affectedRows > 0;
  },
  async deleteParcel(id) {
    await wym_db.query('DELETE FROM wym_comment WHERE parcel_id = ?', [id]);
    const [r] = await wym_db.query('DELETE FROM wym_parcel WHERE id = ?', [id]);
    return r.affectedRows > 0;
  },

  // ===== 后台：分类 =====
  async adminCategoryList(kw, f) {
    const where = kw ? 'WHERE name LIKE ?' : '';
    const params = kw ? ['%' + kw + '%'] : [];
    const [totalRows] = await wym_db.query('SELECT COUNT(*) AS total FROM wym_category ' + where, params);
    const [list] = await wym_db.query(
      'SELECT * FROM wym_category ' + where + ' ORDER BY sort ASC LIMIT ? OFFSET ?',
      params.concat(wym_page(f.offset, f.limit)));
    return { total: totalRows[0].total, list };
  },
  async insertCategory(f) {
    const [r] = await wym_db.query(
      'INSERT INTO wym_category (name, icon, sort) VALUES (?, ?, ?)',
      [f.name, f.icon || '', Number(f.sort) || 0]);
    return r.insertId;
  },
  async updateCategory(id, f) {
    const [r] = await wym_db.query(
      'UPDATE wym_category SET name=?, icon=?, sort=? WHERE id = ?',
      [f.name, f.icon || '', Number(f.sort) || 0, id]);
    return r.affectedRows > 0;
  },
  async categoryInUse(id) {
    const [rows] = await wym_db.query('SELECT COUNT(*) AS n FROM wym_parcel WHERE category_id = ?', [id]);
    return rows[0].n;
  },
  async deleteCategory(id) {
    const [r] = await wym_db.query('DELETE FROM wym_category WHERE id = ?', [id]);
    return r.affectedRows > 0;
  },

  // ===== 后台：用户 =====
  async adminUserList(kw, f) {
    const where = kw ? 'WHERE username LIKE ? OR nickname LIKE ?' : '';
    const params = kw ? ['%' + kw + '%', '%' + kw + '%'] : [];
    const [totalRows] = await wym_db.query('SELECT COUNT(*) AS total FROM wym_user ' + where, params);
    const [list] = await wym_db.query(
      `SELECT id, username, phone, nickname, role, created_at FROM wym_user
       ${where} ORDER BY id ASC LIMIT ? OFFSET ?`, params.concat(wym_page(f.offset, f.limit)));
    return { total: totalRows[0].total, list };
  },
  async updateUser(id, f) {
    let sql = 'UPDATE wym_user SET phone=?, nickname=?, role=?';
    const params = [f.phone || '', f.nickname || '', f.role || 0];
    if (f.passwordHash) { sql += ', password=?'; params.push(f.passwordHash); }
    sql += ' WHERE id = ?';
    params.push(id);
    const [r] = await wym_db.query(sql, params);
    return r.affectedRows > 0;
  },
  async deleteUser(id) {
    await wym_db.query('DELETE FROM wym_comment WHERE user_id = ?', [id]);
    const [r] = await wym_db.query('DELETE FROM wym_user WHERE id = ?', [id]);
    return r.affectedRows > 0;
  },

  // ===== 统计 =====
  async stats() {
    const [counts] = await wym_db.query(
      `SELECT (SELECT COUNT(*) FROM wym_user) AS userCount,
              (SELECT COUNT(*) FROM wym_parcel) AS parcelCount,
              (SELECT COUNT(*) FROM wym_comment) AS commentCount,
              (SELECT COUNT(*) FROM wym_category) AS categoryCount`);
    const [categoryCounts] = await wym_db.query(
      `SELECT c.name, COUNT(p.id) AS count FROM wym_category c
       LEFT JOIN wym_parcel p ON p.category_id = c.id
       GROUP BY c.id, c.name ORDER BY c.sort ASC`);
    const [weekAdds] = await wym_db.query(
      `SELECT DATE_FORMAT(created_at, '%m-%d') AS day, COUNT(*) AS count FROM wym_parcel
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY day ORDER BY day ASC`);
    const [statusCounts] = await wym_db.query(
      'SELECT status, COUNT(*) AS count FROM wym_parcel GROUP BY status');
    return {
      userCount: counts[0].userCount, parcelCount: counts[0].parcelCount,
      commentCount: counts[0].commentCount, categoryCount: counts[0].categoryCount,
      categoryCounts, weekAdds, statusCounts
    };
  }
};
