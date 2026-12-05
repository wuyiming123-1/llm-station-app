# 接口文档

> 记录格式：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
> 每次创建或修改接口后在此文件追加记录。

## 接口记录

| 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间 |
|---|---|---|---|---|
| /api/wym_health | GET | 无（示例：GET http://localhost:8305/api/wym_health） | `{ "code": 0, "msg": "服务运行正常", "data": { "name": "wym-backend", "time": "2026-12-04T07:41:48.889Z" } }` | 2026-12-04 |
| /api/wym_db_connect | POST | JSON 请求体：`{ "username": "root", "password": "******" }`（密码默认值由前端表单预填） | 成功：`{ "code": 0, "msg": "数据库连接成功", "data": { "user": "root", "version": "8.0.x" } }`；失败：`{ "code": 2, "msg": "数据库连接失败：Access denied for user...", "data": null }` | 2026-12-04 |
| /api/user/register | POST | `{ "username": "wuyiming", "password": "123456", "phone": "13804111234" }` | `{ "code": 0, "msg": "注册成功", "data": { "id": 9, "username": "wuyiming", "token": "..." } }` | 2026-12-04 |
| /api/user/login | POST | `{ "username": "wuyiming", "password": "wuyiming510" }` | `{ "code": 0, "msg": "登录成功", "data": { "id": 1, "username": "wuyiming", "points": 3, "coupons": 4, "token": "02bda2..." } }` | 2026-12-04 |
| /api/user/profile | GET | 请求头 `wym_token: <token>` | `{ "code": 0, "msg": "ok", "data": { "id": 1, "username": "wuyiming", "phone": "13804111234", "points": 3, "coupons": 4 } }` | 2026-12-04 |
| /api/user/messages | GET | 请求头 `wym_token: <token>` | `{ "code": 0, "msg": "ok", "data": { "total": 8, "list": [ { "id": 1, "category": "package", "title": "包裹消息", "summary": "重要！快递员发来一条签收提醒...", "created_at": "..." } ] } }` | 2026-12-04 |
| /api/packages/list | GET | `?page=1&size=5&status=all`（status 可选 transporting/signed/returned/pending） | `{ "code": 0, "msg": "ok", "data": { "total": 12, "page": 1, "size": 5, "list": [ { "id": 1, "tracking_no": "JT2199407771626", "company": "中通快递", "status": "transporting", "status_desc": "..." } ] } }` | 2026-12-04 |
| /api/packages/search | GET | `?kw=中通&page=1`（匹配运单号/快递公司/物流描述） | `{ "code": 0, "msg": "ok", "data": { "total": 3, "kw": "中通", "list": [ ... ] } }` | 2026-12-04 |
| /api/packages/detail | GET | `?id=1` | `{ "code": 0, "msg": "ok", "data": { "id": 1, "tracking_no": "JT2199407771626", "company": "中通快递", "username": "wuyiming", "related": [ ... ], "track": [ { "time": "...", "text": "..." } ] } }` | 2026-12-04 |
| /api/packages/overview | GET | 无 | `{ "code": 0, "msg": "ok", "data": { "by_status": [ { "status": "transporting", "num": 4 } ], "transporting_num": 4, "signed_recent": [ ... ], "total": 12 } }` | 2026-12-04 |
| /api/orders/create | POST | 请求头 token；`{ "type": "特惠寄", "from_addr": "辽宁省大连市...", "to_addr": "北京市海淀区...", "weight": 1.5 }` | `{ "code": 0, "msg": "下单成功，快递员将尽快上门揽收", "data": { "order_no": "WY1762...", "price": 9 } }` | 2026-12-04 |
| /api/orders/list | GET | 请求头 token | `{ "code": 0, "msg": "ok", "data": { "total": 1, "list": [ { "order_no": "WY20261201001", "type": "特惠寄", "price": 8.5, "status": "transporting" } ] } }` | 2026-12-04 |
| /api/admin/stats | GET | 请求头 token（未登录返回 401） | `{ "code": 0, "msg": "ok", "data": { "pkg_status": [ { "status": "signed", "num": 5 } ], "daily_packages": [ { "day": "2026-12-02", "num": 3 } ], "user_num": 8, "order_num": 8, "revenue": 164.5, "order_type": [ ... ] } }` | 2026-12-04 |
| /api/admin/packages | GET/POST | GET `?page=1&size=10&kw=中通`；POST `{ "user_id": 1, "tracking_no": "TEST0001", "company": "测试快递", "status": "pending" }` | GET `{ "code": 0, "data": { "total": 12, "list": [...] } }`；POST `{ "code": 0, "msg": "新增包裹成功" }` | 2026-12-04 |
| /api/admin/packages/:id | PUT/DELETE | PUT `{ "company": "中通快递", "status": "signed" }`；DELETE 无参数 | `{ "code": 0, "msg": "修改包裹成功" }` / `{ "code": 0, "msg": "删除成功" }` | 2026-12-04 |
| /api/admin/users | GET/POST | GET `?page=1&size=10`；POST `{ "username": "newuser", "password": "123456", "phone": "13800000000" }` | GET `{ "code": 0, "data": { "total": 8, "list": [...] } }`；POST `{ "code": 0, "msg": "新增用户成功" }` | 2026-12-04 |
| /api/admin/users/:id | PUT/DELETE | PUT `{ "phone": "...", "points": 10, "coupons": 2 }`；DELETE | `{ "code": 0, "msg": "修改用户成功" }` / `{ "code": 0, "msg": "删除成功" }` | 2026-12-04 |
| /api/admin/orders | GET/POST | GET `?page=1&size=10&kw=特惠寄`；POST `{ "user_id": 1, "type": "到站寄", "from_addr": "...", "to_addr": "...", "weight": 2, "price": 12 }` | GET/POST 同上格式 | 2026-12-04 |
| /api/admin/orders/:id | PUT/DELETE | PUT `{ "type": "特惠寄", "status": "delivered", "price": 9 }`；DELETE | `{ "code": 0, "msg": "修改订单成功" }` / `{ "code": 0, "msg": "删除成功" }` | 2026-12-04 |
| /api/ai/chat | POST | 请求头 token；`{ "sessionId": 9, "content": "包裹到了怎么取件" }`（sessionId 可空，自动新建会话） | `{ "code": 0, "msg": "ok", "data": { "sessionId": 9, "reply": "您可以在首页「查收」列表查看包裹状态..." } }` | 2026-12-04 |
| /api/ai/sessions | GET/DELETE | GET 请求头 token；DELETE `/:id` | GET `{ "code": 0, "data": { "list": [ { "id": 1, "title": "取件咨询" } ] } }` | 2026-12-04 |
| /api/ai/messages | GET | `?sessionId=1`，请求头 token | `{ "code": 0, "data": { "sessionId": 1, "list": [ { "role": "user", "content": "..." } ] } }` | 2026-12-04 |
| /api/ai/kb/upload | POST | 请求头 token；`{ "filename": "驿站服务须知.txt", "content": "文本内容..." }`（仅 txt/md/json） | `{ "code": 0, "msg": "文件解析并入库成功", "data": { "id": 9, "filename": "...", "chars": 30 } }` | 2026-12-04 |
| /api/ai/kb/list | GET | 请求头 token | `{ "code": 0, "data": { "list": [ { "id": 1, "filename": "驿站服务须知.txt", "preview": "...", "chars": 62 } ] } }` | 2026-12-04 |
| /api/ai/kb/query | POST | 请求头 token；`{ "question": "超期保管费怎么收" }` | `{ "code": 0, "data": { "answer": "根据知识库：超期每天加收 0.5 元（来源：驿站服务须知.txt）", "sources": [ { "doc": "驿站服务须知.txt", "text": "..." } ] } }` | 2026-12-04 |
| /api/ai/analyze | POST | 请求头 token；`{ "text": "快递三天就到了，包装完好，就是客服回复慢" }` | `{ "code": 0, "data": { "sentiment": "positive", "confidence": 0.76, "aspects": ["物流","包装","服务"], "entities": [], "summary": "...", "need_review": false } }` | 2026-12-04 |
| /api/ai/address | POST | 请求头 token；`{ "text": "张三 13804111234 辽宁省大连市甘井子区黄浦路502号" }` | `{ "code": 0, "data": { "province": "辽宁省", "city": "大连市", "district": "甘井子区", "detail": "...", "name": "张三", "phone": "13804111234", "type": "寄 国内" } }` | 2026-12-04 |

| /api/packages/overview | GET | 无参数（首页概览） | `{ "code": 0, "data": { "total": 46, "transporting_num": 1, "by_status": [...], "signed_recent": [ { "id": 1, "company": "中通快递", "phone_tail": "5326", "station": "...", "signed_at": "..." } ] } }`（本次修改：signed_recent 增加 phone_tail、station 字段，供首页近日签收卡片渲染） | 2026-12-04 |
| /api/packages/list | GET | `?page=1&size=3&status=`（status 为空或 all 表示全部包裹） | `{ "code": 0, "data": { "total": 46, "list": [ { "id": 1, "tracking_no": "ZT...", "company": "中通快递", "status": "signed", "status_desc": "已签收", "phone_tail": "5326", "station": "..." } ] } }`（首页全部包裹分组调用） | 2026-12-04 |
| /api/user/register | POST | `{ "username": "小明2024", "password": "123456" }`（本次修改：用户名规则放宽为 2-20 位字母/数字/下划线/中文；手机号字段已从前端注册表单移除，接口仍兼容选填） | `{ "code": 0, "msg": "注册成功", "data": { "id": 9, "username": "小明2024", "phone": "", "points": 0, "coupons": 0, "token": "..." } }` | 2026-12-04 |
| /api/user/login | POST | `{ "username": "任意用户名", "password": "任意密码" }`（本次修改：极简演示模式——账号不存在自动注册并登录，已存在账号不再校验密码，任意密码均可登录） | `{ "code": 0, "msg": "登录成功", "data": { "id": 10, "username": "任意用户名", "phone": "", "points": 0, "coupons": 0, "token": "..." } }` | 2026-12-04 |
| /api/ai/logs | GET | `?tag=all|chat|rag|analyze|address&limit=60`，请求头 token（新增接口） | `{ "code": 0, "data": { "total": 12, "list": [ { "id": "lg_...", "time": "2026/12/4 14:00:00", "type": "request", "tag": "chat", "payload": { ... } } ] } }`（内存环形缓冲，最多 300 条，最新在前） | 2026-12-04 |
| /api/admin/stats | GET | 无参数，请求头 token（本次修改：新增 today_in/today_out/pending_num/pkg_total/recent_pending 字段，供手机版后台四宫格与最近待取件表渲染） | `{ "code": 0, "data": { "today_in": 3, "today_out": 1, "pending_num": 2, "pkg_total": 12, "recent_pending": [ { "id": 5, "tracking_no": "...", "company": "圆通速递", "status": "pending" } ], "pkg_status": [...], "daily_packages": [...], "user_num": 9, "order_num": 8, "revenue": 164.5, "order_type": [...] } }` | 2026-12-04 |
