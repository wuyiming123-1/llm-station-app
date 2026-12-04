# wym_interface.md —— 接口文档（追加写入，禁止覆盖）

> 记录格式：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间

| 接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间 |
|---|---|---|---|---|
| /api/health | GET | 无 | `{"code":0,"msg":"服务正常运行","data":{"time":"2026-12-04T00:00:00.000Z"}}` | 2026-12-04 |
| /api/db/connect | POST | JSON：`{"user":"root","password":"123456","host":"localhost","database":"wym_lnyz"}`（database 可留空） | 成功：`{"code":0,"msg":"数据库连接成功","data":{"host":"localhost","user":"root","database":"wym_lnyz","version":"8.0.30","databases":["information_schema","wym_lnyz"]}}`；失败：`{"code":1,"msg":"数据库连接失败: Access denied for user...","data":null}` | 2026-12-04（修复：增加 allowPublicKeyRetrieval 支持 MySQL8 认证） |
