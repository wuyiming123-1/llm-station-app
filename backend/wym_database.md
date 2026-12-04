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

