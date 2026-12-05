/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 * 说明：数据库初始化脚本 —— 创建 wym_db 及全部数据表并插入测试数据
 * 运行：node scripts/wym_init_db.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const crypto = require('crypto');

function wym_sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

const WYM_DB_NAME = process.env.DB_NAME || 'wym_db';

const wym_create_sql = `
CREATE DATABASE IF NOT EXISTS ${WYM_DB_NAME} DEFAULT CHARSET utf8mb4;
USE ${WYM_DB_NAME};

CREATE TABLE IF NOT EXISTS wym_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  password CHAR(64) NOT NULL COMMENT 'SHA-256 加密后的密码',
  phone VARCHAR(20) DEFAULT '' COMMENT '手机号',
  points INT DEFAULT 3 COMMENT '裹酱积分',
  coupons INT DEFAULT 4 COMMENT '红包卡券数',
  token VARCHAR(64) DEFAULT '' COMMENT '登录令牌',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

CREATE TABLE IF NOT EXISTS wym_packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '所属用户',
  tracking_no VARCHAR(30) NOT NULL UNIQUE COMMENT '运单号',
  company VARCHAR(20) NOT NULL COMMENT '快递公司',
  status VARCHAR(12) NOT NULL DEFAULT 'transporting' COMMENT '状态: transporting运输中/signed已签收/returned已寄退/pending待取件',
  status_desc VARCHAR(120) DEFAULT '' COMMENT '物流描述',
  phone_tail CHAR(4) DEFAULT '' COMMENT '手机尾号',
  station VARCHAR(60) DEFAULT '邻里驿站' COMMENT '所在驿站',
  signed_at DATETIME DEFAULT NULL COMMENT '签收时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='包裹表';

CREATE TABLE IF NOT EXISTS wym_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '下单用户',
  order_no VARCHAR(30) NOT NULL UNIQUE COMMENT '订单号',
  type VARCHAR(20) NOT NULL DEFAULT '特惠寄' COMMENT '寄件类型',
  from_addr VARCHAR(120) NOT NULL COMMENT '寄件地址',
  to_addr VARCHAR(120) NOT NULL COMMENT '收件地址',
  weight DECIMAL(5,2) DEFAULT 1.00 COMMENT '重量kg',
  price DECIMAL(8,2) DEFAULT 0 COMMENT '运费',
  status VARCHAR(12) NOT NULL DEFAULT 'pending' COMMENT '状态: pending待揽收/picked已揽收/transporting运输中/delivered已签收/cancelled已取消',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '下单时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='寄件订单表';

CREATE TABLE IF NOT EXISTS wym_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '所属用户',
  category VARCHAR(20) NOT NULL DEFAULT 'package' COMMENT '分类: package包裹/ask问问/activity活动/sauce裹酱',
  icon VARCHAR(10) DEFAULT 'box' COMMENT '图标类型',
  title VARCHAR(60) NOT NULL COMMENT '标题',
  summary VARCHAR(200) DEFAULT '' COMMENT '摘要',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息中心表';

CREATE TABLE IF NOT EXISTS wym_ai_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '所属用户',
  title VARCHAR(100) DEFAULT '新会话' COMMENT '会话标题',
  summary TEXT COMMENT '早期消息压缩摘要',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI 会话表';

CREATE TABLE IF NOT EXISTS wym_ai_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL COMMENT '所属会话',
  role VARCHAR(10) NOT NULL COMMENT '角色: user/assistant',
  content TEXT NOT NULL COMMENT '消息内容',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI 消息表';

CREATE TABLE IF NOT EXISTS wym_kb_docs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL COMMENT '上传用户',
  filename VARCHAR(100) NOT NULL COMMENT '文件名',
  content MEDIUMTEXT NOT NULL COMMENT '解析后的文本内容',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI 知识库文档表';
`;

const wym_test_data = `
INSERT INTO wym_users (username, password, phone, points, coupons, created_at) VALUES
('wuyiming', '${wym_sha256('wuyiming510')}', '13804111234', 3, 4, '2026-11-20 09:30:00'),
('wangfang', '${wym_sha256('123456')}', '13904221145', 12, 2, '2026-11-21 10:15:00'),
('lilei', '${wym_sha256('123456')}', '13604318876', 8, 6, '2026-11-22 14:20:00'),
('hanmeimei', '${wym_sha256('123456')}', '13504996633', 25, 9, '2026-11-23 08:40:00'),
('zhangwei', '${wym_sha256('123456')}', '13404557788', 6, 1, '2026-11-24 19:05:00'),
('liuyang', '${wym_sha256('123456')}', '13304889912', 15, 3, '2026-11-25 12:30:00'),
('chenjing', '${wym_sha256('123456')}', '13204665521', 9, 5, '2026-11-26 16:45:00'),
('yangfan', '${wym_sha256('123456')}', '13104773389', 1, 7, '2026-11-27 11:10:00');

INSERT INTO wym_packages (user_id, tracking_no, company, status, status_desc, phone_tail, station, signed_at, created_at) VALUES
(1, 'JT2199407771626', '中通快递', 'transporting', '快件已在 郑州中转部 装车发往大连分拨中心', '5326', '邻里驿站', NULL, '2026-12-01 09:00:00'),
(1, 'ZT4388120094567', '中通快递', 'signed', '已从邻里驿站取出 | 手机尾号5326', '5326', '邻里驿站', '2026-12-01 11:26:00', '2026-11-30 15:30:00'),
(1, 'YT7721563348910', '圆通速递', 'signed', '已签收 | 从邻里驿站取出', '3361', '邻里驿站', '2026-11-30 18:02:00', '2026-11-29 10:10:00'),
(2, 'ST5566778899231', '申通快递', 'transporting', '运输中 | 已到达大连转运中心', '9012', '邻里驿站', NULL, '2026-12-02 08:45:00'),
(3, 'YD6655443322110', '韵达快递', 'pending', '已到站，请凭取件码 3-2-1001 到驿站取件', '7789', '邻里驿站', NULL, '2026-12-03 07:30:00'),
(4, 'SF1029384756102', '顺丰速运', 'signed', '已签收 | 感谢使用顺丰速运', '2201', '邻里驿站', '2026-12-02 13:18:00', '2026-12-01 16:20:00'),
(5, 'JD8837465120093', '京东物流', 'transporting', '您的包裹正在派送途中，请保持电话畅通', '6650', '邻里驿站', NULL, '2026-12-02 21:10:00'),
(6, 'JT5599881122334', '中通快递', 'returned', '包裹已退回商家 | 寄退完成', '4417', '邻里驿站', '2026-11-28 09:00:00', '2026-11-25 14:00:00'),
(7, 'YT9988776655443', '圆通速递', 'pending', '已到站，请凭取件码 2-1-0836 到驿站取件', '8890', '邻里驿站', NULL, '2026-12-03 12:00:00'),
(8, 'ST1122334455667', '申通快递', 'signed', '已签收 | 从邻里驿站取出', '1234', '邻里驿站', '2026-11-29 17:30:00', '2026-11-28 11:25:00'),
(1, 'YD4455667788990', '韵达快递', 'signed', '已签收 | 手机尾号5326的包裹', '5326', '邻里驿站', '2026-11-27 15:40:00', '2026-11-26 09:50:00'),
(2, 'SF5566778899001', '顺丰速运', 'transporting', '快件从深圳发出，预计 12-05 送达', '3358', '邻里驿站', NULL, '2026-12-03 18:30:00'),
(1, 'ZT9911887766552', '中通快递', 'signed', '已签收 | 从邻里驿站取出', '5326', '邻里驿站', '2026-12-05 10:20:00', '2026-12-04 09:10:00'),
(3, 'SF2200331144556', '顺丰速运', 'transporting', '快件已到达大连航空部，正在分拣', '3361', '邻里驿站', NULL, '2026-12-05 08:05:00'),
(4, 'JD5500116677889', '京东物流', 'transporting', '您的包裹预计今日 18:00 前送达邻里驿站', '6650', '邻里驿站', NULL, '2026-12-05 10:40:00'),
(2, 'YD8877661122334', '韵达快递', 'pending', '已到站，请凭取件码 1-4-2277 到驿站取件', '9012', '邻里驿站', NULL, '2026-12-05 09:15:00');

INSERT INTO wym_orders (user_id, order_no, type, from_addr, to_addr, weight, price, status, created_at) VALUES
(1, 'WY20261201001', '特惠寄', '辽宁省大连市甘井子区大连东软信息学院', '河南省郑州市金水区文化路 66 号', 1.5, 8.50, 'transporting', '2026-12-01 10:05:00'),
(2, 'WY20261201002', '到站寄', '辽宁省大连市甘井子区大连东软信息学院', '北京市海淀区中关村大街 1 号', 2.0, 12.00, 'picked', '2026-12-01 15:20:00'),
(3, 'WY20261129003', '寄大件', '辽宁省大连市甘井子区黄浦路 502 号', '上海市浦东新区张江高科 88 号', 15.0, 45.00, 'delivered', '2026-11-29 09:40:00'),
(4, 'WY20261128004', '到柜寄', '辽宁省大连市甘井子区大连东软信息学院', '广东省深圳市南山区科技园 3 栋', 0.8, 6.50, 'delivered', '2026-11-28 14:10:00'),
(5, 'WY20261202005', '特惠寄', '辽宁省大连市甘井子区大连东软信息学院', '四川省成都市武侯区天府大道 200 号', 3.2, 18.00, 'pending', '2026-12-02 11:30:00'),
(6, 'WY20261127006', '到站寄', '辽宁省大连市沙河口区黄河路 100 号', '湖北省武汉市洪山区珞瑜路 152 号', 1.0, 9.00, 'cancelled', '2026-11-27 16:45:00'),
(7, 'WY20261126007', '寄大件', '辽宁省大连市甘井子区大连东软信息学院', '陕西省西安市雁塔区小寨西路 7 号', 22.0, 60.00, 'transporting', '2026-11-26 10:15:00'),
(8, 'WY20261203008', '特惠寄', '辽宁省大连市甘井子区 大连东软信息学院', '江苏省南京市鼓楼区中山北路 8 号', 2.5, 14.50, 'pending', '2026-12-03 09:00:00');

INSERT INTO wym_messages (user_id, category, icon, title, summary, created_at) VALUES
(1, 'package', 'box', '包裹消息', '重要！快递员发来一条签收提醒，点击核对 >>', '2026-12-01 11:55:00'),
(1, 'ask', 'robot', '邻里问问', '收到一条新的问问消息，点击查看 >', '2026-11-24 09:47:00'),
(1, 'activity', 'gift', '活动与权益', '露营车、帆布袋等惊喜好礼等你来拿 ~', '2026-11-01 09:01:00'),
(1, 'sauce', 'smile', '裹酱消息', '近一个月内暂无新消息', '2026-09-24 13:29:00'),
(1, 'package', 'truck', '运单号 JT2199407771626', '暂无沟通记录', '2026-08-04 16:37:00'),
(1, 'ask', 'robot', '邻里问问', '您的取件码已生成，请及时查收', '2026-12-03 08:30:00'),
(1, 'activity', 'gift', '会员福利', '周三领 8 元券包，会员折上折 >', '2026-11-29 10:00:00'),
(1, 'package', 'box', '包裹消息', '您有 1 个包裹已到站，凭取件码 3-2-1001 取件', '2026-12-03 07:35:00');

INSERT INTO wym_ai_sessions (user_id, title, summary, created_at) VALUES
(1, '取件咨询', '用户咨询了取件码获取方式与驿站营业时间，已得到解答。', '2026-12-01 09:00:00'),
(1, '寄件资费', '', '2026-12-02 14:00:00'),
(2, '包裹丢失怎么办', '', '2026-12-02 10:00:00'),
(3, '退货流程', '', '2026-11-30 16:00:00'),
(4, '会员权益', '', '2026-11-29 11:00:00'),
(5, '地址修改', '', '2026-11-28 15:00:00'),
(6, '夜间取件', '', '2026-11-27 20:00:00'),
(7, '大件寄送', '', '2026-11-26 13:00:00');

INSERT INTO wym_ai_messages (session_id, role, content, created_at) VALUES
(1, 'user', '请问包裹到了怎么查取件码？', '2026-12-01 09:01:00'),
(1, 'assistant', '包裹到站后系统会自动发送取件码短信，您也可以在首页「查收」列表或包裹详情页查看取件码。', '2026-12-01 09:01:10'),
(1, 'user', '驿站几点关门？', '2026-12-01 09:02:00'),
(1, 'assistant', '邻里驿站营业时间为每天 8:00-21:00，节假日不休。', '2026-12-01 09:02:10'),
(2, 'user', '寄到北京多少钱？', '2026-12-02 14:01:00'),
(2, 'assistant', '特惠寄首重 1kg 约 8.5 元起，续重每公斤 2 元，具体以下单页为准。', '2026-12-02 14:01:10'),
(3, 'user', '包裹显示已签收但我没收到怎么办？', '2026-12-02 10:01:00'),
(3, 'assistant', '请先核对取件码与手机尾号，若确认未收到请联系驿站客服或在「我的客服」提交申诉，我们会在 24 小时内处理。', '2026-12-02 10:01:10');

INSERT INTO wym_kb_docs (user_id, filename, content, created_at) VALUES
(1, '驿站服务须知.txt', '邻里驿站服务须知：一、营业时间为每天 8:00-21:00。二、取件需凭取件码或手机尾号后四位。三、包裹免费保管 3 天，超期每天加收 0.5 元。四、贵重物品请当面验收。', '2026-12-01 09:00:00'),
(1, '寄件资费说明.txt', '寄件资费：特惠寄首重 1kg 8.5 元起，续重 2 元/kg；到站寄首重 10 元起；寄大件 15kg 以上按 3 元/kg 计费；到柜寄 6.5 元起。会员享折上折优惠。', '2026-12-01 09:05:00'),
(1, '退换货政策.txt', '退换货政策：网购退货可在寄件页选择「网购退货」，快递员上门取件，运费 6 元起；寄退包裹需在签收后 7 天内发起。', '2026-12-02 10:00:00'),
(2, '营业时间安排.txt', '驿站营业时间：周一至周五 8:00-21:00，周六周日 9:00-20:00，法定节假日 10:00-18:00。夜间取件可使用自助柜。', '2026-12-02 11:00:00'),
(3, '会员权益说明.txt', '会员权益：普通会员每周三可领 8 元券包；V3 达人会员最高领 15 元话费，寄件享 9.5 折，积分兑换商城好物。', '2026-12-03 09:00:00'),
(4, '地址簿使用帮助.txt', '地址簿：在「我的-地址簿」可保存常用寄件与收件地址，最多 20 条；下单时可直接选择，支持默认地址设置。', '2026-12-03 10:00:00'),
(5, '包裹保管规定.txt', '包裹保管：到站包裹免费保管 3 天；易腐品保管 1 天；超期包裹将退回仓库，请及时取件。代取件需出示取件码与本人授权。', '2026-12-03 11:00:00'),
(6, '同城闪送说明.txt', '同城闪送：大连市内当日达，10kg 内 12 元起，1 小时内揽收，全程可实时查看骑手位置。', '2026-12-03 12:00:00');
`;

// 建立数据库连接（统一带 allowPublicKeyRetrieval，兼容 MySQL 8 认证）
function wym_make_conn(with_db) {
  return mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: with_db ? WYM_DB_NAME : undefined,
    multipleStatements: true,
    allowPublicKeyRetrieval: true
  });
}

async function wym_main() {
  const wym_conn = await wym_make_conn(false);

  await wym_conn.query(wym_create_sql);

  // tracking_no 唯一索引（已存在则忽略，供包裹自动补货去重用）
  try {
    await wym_conn.query(
      `ALTER TABLE ${WYM_DB_NAME}.wym_packages ADD UNIQUE KEY wym_uk_tracking (tracking_no)`
    );
    console.log('wym: 已添加 tracking_no 唯一索引');
  } catch (wym_err) {
    if (!/Duplicate key name/.test(wym_err.message)) {
      console.log('wym: tracking_no 索引 =', wym_err.message);
    }
  }

  // 每张表为空时才插入测试数据，保证脚本可重复执行；
  // 包裹表特殊：按 tracking_no 唯一索引自动补货（缺哪些单号补哪些，保证驿站一直有包裹）
  const wym_tables = ['wym_users', 'wym_packages', 'wym_orders', 'wym_messages',
    'wym_ai_sessions', 'wym_ai_messages', 'wym_kb_docs'];
  for (const wym_t of wym_tables) {
    const [wym_rows] = await wym_conn.query(`SELECT COUNT(*) AS c FROM ${WYM_DB_NAME}.${wym_t}`);

    // 包裹表：始终补货（INSERT IGNORE + tracking_no 唯一索引去重）
    if (wym_t === 'wym_packages') {
      const wym_conn2 = await wym_make_conn(true);
      const [wym_before] = await wym_conn2.query('SELECT COUNT(*) AS c FROM wym_packages');
      const wym_pkg_stmts = wym_test_data.split(';').map(s => s.trim())
        .filter(s => s.toUpperCase().startsWith('INSERT INTO WYM_PACKAGES'))
        .map(s => s.replace(/^INSERT INTO wym_packages/i, 'INSERT IGNORE INTO wym_packages'));
      await wym_conn2.query(wym_pkg_stmts.join(';\n'));
      const [wym_after] = await wym_conn2.query('SELECT COUNT(*) AS c FROM wym_packages');
      await wym_conn2.end();
      console.log(`wym: 包裹补货完成 ${wym_before[0].c} → ${wym_after[0].c} 条`);
      continue;
    }

    if (wym_rows[0].c === 0) {
      const wym_stmts = wym_test_data.split(';').map(s => s.trim()).filter(s => s.toUpperCase().startsWith('INSERT'));
      const wym_conn2 = await wym_make_conn(true);
      await wym_conn2.query(wym_stmts.join(';\n'));
      await wym_conn2.end();
      console.log(`wym: 表 ${wym_t} 已插入测试数据`);
    } else {
      console.log(`wym: 表 ${wym_t} 已有 ${wym_rows[0].c} 条数据，跳过插入`);
    }
  }

  // 输出各表行数
  const [wym_count] = await wym_conn.query(`SELECT table_name, table_rows FROM information_schema.tables WHERE table_schema = '${WYM_DB_NAME}'`);
  console.log('wym: 数据库初始化完成');
  wym_count.forEach(r => console.log(`  ${r.TABLE_NAME || r.table_name}: ${r.TABLE_ROWS || r.table_rows} rows(约)`));
  await wym_conn.end();
}

wym_main().catch(e => { console.error('wym: 初始化失败 =', e.message); process.exit(1); });
