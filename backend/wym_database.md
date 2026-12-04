<!--
姓名：吴一鸣 | 学号：24002120305
时间：2026-12-04 | 大模型：GLM-5.3-FlashX
-->

# wym_database.md —— 数据库变更记录（追加写入，禁止覆盖）

> 记录格式：按执行顺序追加建表 / 改表 / 插入数据的 SQL 语句（含测试数据的 INSERT），
> 要求仅凭此文件即可在新机器上完整重建数据库。
>
> 连接信息：MySQL，库名 wym_lnyz（用户名/密码见 backend/.env）

```sql
-- 1. 创建项目数据库（2026-12-04）
CREATE DATABASE IF NOT EXISTS wym_lnyz DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

```sql
-- 2. 建表：用户表（2026-12-04）
CREATE TABLE wym_user (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
  username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  password VARCHAR(64) NOT NULL COMMENT '密码(sha256加密)',
  phone VARCHAR(20) DEFAULT '' COMMENT '手机号',
  nickname VARCHAR(50) DEFAULT '' COMMENT '昵称',
  role TINYINT DEFAULT 0 COMMENT '角色 0普通用户 1管理员',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 3. 建表：包裹分类表（2026-12-04）
CREATE TABLE wym_category (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '分类ID',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(50) DEFAULT '' COMMENT '分类图标',
  sort INT DEFAULT 0 COMMENT '排序权重',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='包裹分类表';

-- 4. 建表：包裹表（2026-12-04）
CREATE TABLE wym_parcel (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '包裹ID',
  title VARCHAR(100) NOT NULL COMMENT '包裹名称',
  category_id INT NOT NULL COMMENT '分类ID(关联wym_category)',
  sender VARCHAR(50) DEFAULT '' COMMENT '寄件人/商家',
  pickup_code VARCHAR(10) DEFAULT '' COMMENT '取件码',
  weight DECIMAL(6,2) DEFAULT 0 COMMENT '重量(kg)',
  price DECIMAL(10,2) DEFAULT 0 COMMENT '代收/运费(元)',
  status TINYINT DEFAULT 0 COMMENT '状态 0待取件 1已取件',
  image VARCHAR(255) DEFAULT '' COMMENT '图片(本地路径)',
  description TEXT COMMENT '详情描述',
  views INT DEFAULT 0 COMMENT '浏览量',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='包裹表';

-- 5. 建表：评论表（2026-12-04）
CREATE TABLE wym_comment (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '评论ID',
  parcel_id INT NOT NULL COMMENT '包裹ID(关联wym_parcel)',
  user_id INT NOT NULL COMMENT '用户ID(关联wym_user)',
  content VARCHAR(255) NOT NULL COMMENT '评论内容',
  rating TINYINT DEFAULT 5 COMMENT '评分1-5',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';

-- 6. 插入用户测试数据 8 条（密码均为 sha256('wym_lnyz_salt_2026'+明文)，2026-12-04）
-- 默认管理员：wymadmin / admin123456；普通用户：wuyiming / wym123456
INSERT INTO wym_user (username, password, phone, nickname, role) VALUES
('wymadmin', SHA2(CONCAT('wym_lnyz_salt_2026','admin123456'),256), '13800000001', '驿站管理员', 1),
('wuyiming', SHA2(CONCAT('wym_lnyz_salt_2026','wym123456'),256), '13800000002', '吴一鸣', 0),
('zhangsan', SHA2(CONCAT('wym_lnyz_salt_2026','zs123456'),256), '13800000003', '张三', 0),
('lisi', SHA2(CONCAT('wym_lnyz_salt_2026','ls123456'),256), '13800000004', '李四', 0),
('wangwu', SHA2(CONCAT('wym_lnyz_salt_2026','ww123456'),256), '13800000005', '王五', 0),
('zhaoliu', SHA2(CONCAT('wym_lnyz_salt_2026','zl123456'),256), '13800000006', '赵六', 0),
('sunqi', SHA2(CONCAT('wym_lnyz_salt_2026','sq123456'),256), '13800000007', '孙七', 0),
('zhouba', SHA2(CONCAT('wym_lnyz_salt_2026','zb123456'),256), '13800000008', '周八', 0);

-- 7. 插入分类测试数据 8 条（2026-12-04）
INSERT INTO wym_category (name, icon, sort) VALUES
('日用百货', 'wym-cat-daily', 1),
('数码配件', 'wym-cat-digital', 2),
('服饰鞋包', 'wym-cat-cloth', 3),
('美妆个护', 'wym-cat-beauty', 4),
('食品饮料', 'wym-cat-food', 5),
('图书文具', 'wym-cat-book', 6),
('母婴用品', 'wym-cat-baby', 7),
('运动户外', 'wym-cat-sport', 8);

-- 8. 插入包裹测试数据 10 条（2026-12-04）
INSERT INTO wym_parcel (title, category_id, sender, pickup_code, weight, price, status, image, description, views, created_at) VALUES
('日本玻尿酸面膜 保湿补水 5片装', 4, '邻里美妆旗舰店', 'A-1-1001', 0.30, 39.00, 0, 'images/mask.jpg', '明星推荐款，玻尿酸精华面膜，敏感肌适用，补水保湿，独立包装5片。驿站存放于冷藏架，请尽快取件。', 328, '2026-11-28 09:15:00'),
('日本定型保湿护发套装 发蜡100g', 4, '邻里美妆旗舰店', 'A-1-1002', 0.45, 39.00, 0, 'images/wax.jpg', '热销89万+的定型发蜡，持久定型不伤发，附赠洗发体验装。外包装完好，取件时请当面验货。', 256, '2026-11-28 10:30:00'),
('WASSUP ERIKA 彩色格子连衣裙', 3, 'WASSUP官方店', 'B-2-2001', 0.60, 138.00, 0, 'images/dress.jpg', '彩色格子连衣裙，纯棉面料，S/M/L 三码可选。不支持试穿，支持7天无理由退换（需保持吊牌完整）。', 189, '2026-11-29 14:20:00'),
('桃子花香氛香水 50ml', 4, '邻里优选', 'B-2-2002', 0.35, 130.00, 1, 'images/perfume.jpg', '比香水还好闻的桃子花香，前调蜜桃中调茉莉尾调雪松，持久留香6-8小时。玻璃瓶身，已放置易碎品货架。', 402, '2026-11-29 16:45:00'),
('新年红包礼盒 限定款 36枚', 1, '邻里文创', 'C-3-3001', 0.50, 25.00, 0, 'images/redpacket1.jpg', '2026新年限定红包，烫金工艺，一盒36枚含6种款式。年货节特惠，适合家庭采购。', 156, '2026-11-30 11:00:00'),
('新春对联福字大礼包', 1, '邻里文创', 'C-3-3002', 0.80, 18.00, 0, 'images/redpacket2.jpg', '对联+福字+窗花+红包四件套，加厚绒面材质，喜庆大气。驿站大件区存放，取件记得带码。', 98, '2026-12-01 09:40:00'),
('便携蓝牙耳机 Pro版', 2, '数码严选', 'D-4-4001', 0.20, 199.00, 0, 'images/bird.jpg', '真无线蓝牙5.3耳机，主动降噪，单次续航8小时，附充电仓共32小时。贵重物品，请凭取件码+手机尾号领取。', 517, '2026-12-01 15:25:00'),
('桌面静音小风扇 USB款', 2, '数码严选', 'D-4-4002', 0.55, 49.00, 1, 'images/mascot.jpg', '四档风力调节，噪音低于30分贝，USB供电即插即用，适合宿舍办公。已取件包裹保留7天记录。', 143, '2026-12-02 10:10:00'),
('Web前端技术教程(第2版) 教材', 6, '东软电子出版社', 'E-5-5001', 0.90, 59.00, 0, 'images/bird.jpg', 'Web前端技术教程第2版，HTML5+CSS3+JavaScript ES6入门到实战，教材配套案例源码可下载。', 87, '2026-12-02 13:50:00'),
('酸奶果粒麦片 500g家庭装', 5, '邻里超市', 'E-5-5002', 0.75, 32.00, 0, 'images/mascot.jpg', '酸奶块+冻干水果+燕麦片，早餐代餐即食，独立小包装方便携带。临期提醒：保质期至2027年6月。', 201, '2026-12-03 08:30:00');

-- 9. 插入评论测试数据 8 条（2026-12-04）
INSERT INTO wym_comment (parcel_id, user_id, content, rating, created_at) VALUES
(1, 2, '面膜包装完好，取件很快，驿站服务不错！', 5, '2026-11-29 12:00:00'),
(1, 3, '补水效果很好，下次还买。', 4, '2026-11-29 18:30:00'),
(3, 4, '裙子和描述一致，格子颜色很好看。', 5, '2026-11-30 09:15:00'),
(4, 5, '香味很自然，留香时间够长。', 5, '2026-11-30 20:05:00'),
(5, 6, '红包质感不错，烫金很精致。', 4, '2026-12-01 10:40:00'),
(7, 2, '耳机降噪效果惊喜，取件码取货很方便。', 5, '2026-12-02 16:20:00'),
(9, 7, '教材是正版，印刷清晰，配送也快。', 5, '2026-12-03 11:35:00'),
(10, 8, '麦片酸奶块很多，当早餐很方便。', 4, '2026-12-03 19:00:00');
```

> 完整可重建 SQL 导出文件见 `backend/sql/wym_lnyz.sql`（含以上全部语句）。

