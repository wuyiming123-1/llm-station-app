<!--
姓名：吴一鸣 | 学号：24002120305
时间：2026-12-04 | 大模型：GLM-5.3-FlashX
-->

# wym_interface.md —— 接口文档（追加写入，禁止覆盖）

> 记录格式：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间

| 接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间 |
|---|---|---|---|---|
| /api/health | GET | 无 | `{"code":0,"msg":"服务正常运行","data":{"time":"2026-12-04T00:00:00.000Z"}}` | 2026-12-04 |
| /api/db/connect | POST | JSON：`{"user":"root","password":"123456","host":"localhost","database":"wym_lnyz"}`（database 可留空） | 成功：`{"code":0,"msg":"数据库连接成功","data":{"host":"localhost","user":"root","database":"wym_lnyz","version":"8.0.36","databases":["information_schema","wym_lnyz"]}}`；失败：`{"code":1,"msg":"数据库连接失败: Access denied for user...","data":null}` | 2026-12-04（修复：增加 allowPublicKeyRetrieval 支持 MySQL8 认证） |
| /api/db/connect | POST | 【修改】user/password/host 全部支持留空，留空时后端自动回退使用 backend/.env 中默认凭据（凭据不再写入前端代码）；新增响应字段 `data.credentialsSource`（`"env"` 或 `"input"`）。请求示例：`{}`（全留空）| 成功：`{"code":0,"msg":"数据库连接成功","data":{"host":"localhost","user":"root","database":"wym_lnyz","version":"8.0.30","credentialsSource":"env","databases":[...]}}` | 2026-12-04 |
| /api/user/register | POST | `{"username":"test01","password":"123456","phone":"13800001111","nickname":"测试"}` | `{"code":0,"msg":"注册成功","data":{"id":9,"username":"test01","nickname":"测试"}}`；用户名重复：`{"code":1,"msg":"用户名已存在","data":null}` | 2026-12-04 |
| /api/user/login | POST | `{"username":"wuyiming","password":"wym123456"}` | `{"code":0,"msg":"登录成功","data":{"token":"2.1733...hmac","user":{"id":2,"username":"wuyiming","nickname":"吴一鸣","role":0}}}`；密码错误：`{"code":1,"msg":"密码错误","data":null}` | 2026-12-04 |
| /api/user/profile | GET（需 Authorization: Bearer token） | 无 | `{"code":0,"msg":"ok","data":{"id":2,"username":"wuyiming","phone":"13800000002","nickname":"吴一鸣","role":0,"created_at":"..."}}`；未登录返回 HTTP 401 | 2026-12-04 |
| /api/parcel/list | GET | `?categoryId=2&page=1&size=6`（均可选） | `{"code":0,"msg":"ok","data":{"total":10,"page":1,"size":6,"list":[{"id":7,"title":"便携蓝牙耳机 Pro版","category_name":"数码配件","status":0,...}]}}` | 2026-12-04 |
| /api/parcel/detail | GET | `?id=1`（必填，URL传参） | `{"code":0,"msg":"ok","data":{"parcel":{...含description/views/comments之外字段},"comments":[{"nickname":"吴一鸣","content":"面膜包装完好","rating":5}],"related":[同分类4条]}}`；不存在：`{"code":1,"msg":"包裹不存在","data":null}` | 2026-12-04 |
| /api/parcel/search | GET | `?kw=面膜&page=1&size=6` | `{"code":0,"msg":"ok","data":{"total":2,"page":1,"size":6,"kw":"面膜","list":[...]}}`；空关键词：`{"code":1,"msg":"请输入搜索关键词","data":null}` | 2026-12-04 |
| /api/category/list | GET | 无 | `{"code":0,"msg":"ok","data":{"list":[{"id":1,"name":"日用百货","icon":"wym-cat-daily","sort":1},...]}}` | 2026-12-04 |
| /api/admin/parcel/list | GET（需token） | `?kw=面膜&page=1&size=8` | `{"code":0,"msg":"ok","data":{"total":10,"page":1,"size":8,"list":[完整字段]}}`；未登录：HTTP 401 `{"code":401,"msg":"未登录或登录已过期","data":null}` | 2026-12-04 |
| /api/admin/parcel/add | POST（需token） | `{"title":"新包裹","category_id":1,"sender":"测试商家","pickup_code":"F-6-6001","weight":1.2,"price":20,"status":0,"image":"images/mask.jpg","description":"测试描述"}` | `{"code":0,"msg":"新增成功","data":{"id":11}}` | 2026-12-04 |
| /api/admin/parcel/update | PUT（需token） | `{"id":11,"title":"改名包裹","category_id":2,...同上}` | `{"code":0,"msg":"修改成功","data":null}` | 2026-12-04 |
| /api/admin/parcel/delete | DELETE（需token） | `?id=11` | `{"code":0,"msg":"删除成功","data":null}` | 2026-12-04 |
| /api/admin/category/list | GET（需token） | `?kw=日用&page=1&size=8` | `{"code":0,"msg":"ok","data":{"total":8,"page":1,"size":8,"list":[...]}}` | 2026-12-04 |
| /api/admin/category/add | POST（需token） | `{"name":"宠物用品","icon":"wym-cat-pet","sort":9}` | `{"code":0,"msg":"新增成功","data":{"id":9}}` | 2026-12-04 |
| /api/admin/category/update | PUT（需token） | `{"id":9,"name":"宠物用品","icon":"wym-cat-pet","sort":10}` | `{"code":0,"msg":"修改成功","data":null}` | 2026-12-04 |
| /api/admin/category/delete | DELETE（需token） | `?id=9` | `{"code":0,"msg":"删除成功","data":null}`；分类下有包裹：`{"code":1,"msg":"该分类下有 2 个包裹，无法删除","data":null}` | 2026-12-04 |
| /api/admin/user/list | GET（需token） | `?kw=wu&page=1&size=8` | `{"code":0,"msg":"ok","data":{"total":8,"page":1,"size":8,"list":[{"id":2,"username":"wuyiming",...}]}}` | 2026-12-04 |
| /api/admin/user/add | POST（需token） | `{"username":"newuser","password":"123456","nickname":"新用户","phone":"13900000000","role":0}` | `{"code":0,"msg":"新增成功","data":{"id":9}}` | 2026-12-04 |
| /api/admin/user/update | PUT（需token） | `{"id":9,"nickname":"改名","phone":"","role":0,"password":"654321"(留空不改)}` | `{"code":0,"msg":"修改成功","data":null}` | 2026-12-04 |
| /api/admin/user/delete | DELETE（需token） | `?id=9` | `{"code":0,"msg":"删除成功","data":null}`；删自己：`{"code":1,"msg":"不能删除当前登录账号","data":null}` | 2026-12-04 |
| /api/admin/stat/overview | GET（需token） | 无 | `{"code":0,"msg":"ok","data":{"userCount":8,"parcelCount":10,"commentCount":8,"categoryCount":8,"categoryCounts":[{"name":"日用百货","count":2},...],"weekAdds":[{"day":"11-28","count":2},...],"statusCounts":[{"status":0,"count":8},{"status":1,"count":2}]}}` | 2026-12-04 |
| /api/ai/chat | POST | `{"message":"包裹能存放几天？","history":[{"role":"user","content":"..."},{"role":"assistant","content":"..."}]}`（history 可选，最多10条） | `{"code":0,"msg":"ok","data":{"reply":"您好，包裹免费保管3天...","model":"Qwen/Qwen2.5-7B-Instruct"}}`；未配置Key：`{"code":1,"msg":"LLM_API_KEY 未配置...","data":null}` | 2026-12-04 |
