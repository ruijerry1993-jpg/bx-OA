# 云数据库与管理员配置

## 1. 环境与代码一致

- 微信开发者工具中开通「云开发」，记下**环境 ID**。
- 将 `miniprogram/app.js` 里 `globalData.envId` 改为该环境 ID（与控制台一致，否则无法连库）。

## 2. 上传并部署云函数

### 2.1 共享模块（避免 `Cannot find module '../_shared/response'`）

微信云函数**只打包当前函数目录**，父目录里的 `cloudfunctions/_shared` **不会**被上传。若未同步，云端会报错 `-504002`、`Cannot find module '../_shared/response'`。

- 修改 `cloudfunctions/_shared` 下任意文件后，在仓库根目录执行：
  `node cloudfunctions/sync-shared.js`
  会把 `_shared` 复制到每个业务云函数目录内。
- 然后在微信开发者工具中对**所有**已修改的云函数执行**上传并部署：云端安装依赖**。

### 2.2 `Cannot find module 'wx-server-sdk'`

云端没有安装到 `node_modules` 时会出现该错误。请按下面**二选一**（推荐 A）：

- **A（推荐）**：在微信开发者工具中右键云函数 → **上传并部署：云端安装依赖**（不要选仅「上传并部署」不带安装依赖的项）。`package.json` 已固定 `wx-server-sdk` 版本为 `3.0.4`，便于云端稳定安装。
- **B**：在电脑项目根目录执行 `node cloudfunctions/install-deps.js`，在每个函数目录生成 `node_modules` 后再上传；若工具仍不带上依赖，仍以 **A** 为准。

### 2.3 部署范围

在「云开发」面板中，对 `cloudfunctions` 下各函数（至少包含 `loginByCode`、`getProfileSummary`、`getOpenId`、`listUsers`、`adminUpdateUser`、`homeDashboard`、`listServices`、`listNotices`、`getNotice`、`publishNotice`、`updateWeekMenu`、`submitMenuRating` 等）执行**上传并部署：云端安装依赖**。办事大厅依赖 `listServices`；修改 `cloudfunctions/_shared` 后须先执行 `node cloudfunctions/sync-shared.js` 再部署相关函数。

未部署时，小程序端 `wx.cloud.callFunction` 会失败，控制台可看到 `[bx-oa] 云登录失败`。

## 3. 创建集合并导入数据

在云控制台「数据库」中创建集合（若不存在）：`users`、`departments`、`services`、`notices`、`messages`、`configs`、`apply_orders`、`apply_flow_logs`、`audit_logs`、`menu_ratings`（每周菜单按**菜品行**匿名评分：字段含 `menuVersion`、`openid`、`dishIndex` 对应 `weekMenu` 下标、`score` 1～5；提交后不可改，由云函数读写）等（可按需与业务云函数一致）。

将 `seed-data.json` 中对应数组导入各集合。**注意**：JSON 为示例，导入前请完成第 4 步中的 `_openid` 配置。

## 4. 配置管理员（关键）

微信云数据库通过 **`users._openid`** 与当前登录用户匹配，**必须与真实 OpenID 一致**，否则永远显示未注册。

推荐步骤：

1. 部署云函数 **`getOpenId`**。
2. 用**将要担任管理员的微信账号**在开发者工具中运行小程序（或真机预览）。
3. 在云开发控制台对 `getOpenId` 进行**云端测试**（或在小程序里临时调用该云函数），复制返回的 `openid`。
4. 在「数据库」→ `users` 集合中，将管理员文档的 **`_openid`** 设为该值；并保留 `roleCodes` 中含 **`super_admin`**、`registrationStatus` 为 **`APPROVED`**（若需与普通员工一致走审核流程，可按业务调整；超级管理员已可在前端跳过未审核拦截）。

**切勿**保留种子数据中的占位文案 `请替换为管理员OPENID`，否则无法匹配。

### 4.1 开发者工具里仍无法以超级管理员登录

常见原因只有一类：**云数据库 `users` 里那条管理员记录的 `_openid`，与当前调试会话的 OpenID 不一致**（种子文件里的示例 OpenID 是别人的或占位符）。

处理步骤：

1. 确认已部署云函数 **`getOpenId`**（与 `loginByCode` 同一环境）。
2. 在**开发版 / 体验版**下打开小程序，进入会自动跳转的 **「注册与审核」** 页，使用页面上的 **「复制当前 OpenID」**（仅开发/体验环境显示）。
3. 打开云开发控制台 → 数据库 → `users`，找到要作为超级管理员的那条记录，将 **`_openid`** 改为刚复制的值；确认 **`roleCodes`** 含 **`super_admin`**，**`registrationStatus`** 为 **`APPROVED`**。
4. 重新编译运行；或在小程序「注册与审核」页点击 **「刷新登录状态」**，否则可能仍使用启动时的登录缓存。

说明：模拟器、真机预览、不同 AppID 下的 OpenID **互不相同**，换环境后需再次对齐 `_openid`。云控制台对云函数做「云端测试」时**无小程序用户上下文**，不要用该方式核对 OpenID；请在小程序内使用 **「复制当前 OpenID」**。

若仍不行，请核对：云环境 ID 与 `app.js` 的 `envId` 一致；`users` 中 `roleCodes` 为**数组**且含 **`super_admin`**。

## 5. 权限与安全规则

请根据业务在云控制台配置数据库权限（例如仅云函数可写、用户可读自身等）。若规则过严导致云函数读失败，请检查「权限设置」与索引。

## 6. 验证

- 重新编译运行小程序，控制台应无 `[bx-oa] 云登录失败`。
- 管理员进入后应能进入首页 Tab；在「我的」中可进入「注册审核」（若已配置 `super_admin`）。
