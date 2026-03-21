# bx-OA（微信小程序 · 云开发）

办公类小程序，依赖微信云开发与云数据库。

## 快速检查清单

| 项目 | 说明 |
|------|------|
| 环境 ID | `miniprogram/app.js` 中 `globalData.envId` 与微信云开发控制台一致 |
| 云函数 | 右键各函数 → **上传并部署：云端安装依赖**（缺 `wx-server-sdk` 多为未选此项）；修改 `_shared` 后运行 `node cloudfunctions/sync-shared.js`；可选本地 `node cloudfunctions/install-deps.js` |
| 管理员 | `users` 集合中管理员记录的 `_openid` 为真实 OpenID，且含 `super_admin` |

详细导入与 OpenID 配置见 **[database/README.md](database/README.md)**。

## 部署说明

### 1. 导入项目

1. 打开微信开发者工具，导入本目录，`miniprogram` 设为小程序根目录。
2. 在云开发控制台创建环境（例如 `bx-oa-dev`）。
3. 把 `miniprogram/app.js` 中 `envId` 改成你的云环境 ID。

### 2. 创建云数据库集合

按文档创建以下集合：

- `users`
- `departments`
- `services`
- `apply_orders`
- `apply_flow_logs`
- `messages`
- `notices`
- `configs`
- `audit_logs`

将 `database/seed-data.json` 的内容按集合拆分后导入。

### 3. 创建索引（重点）

- `messages`: `receiverId + msgType + isRead + sentAt`
- `messages`: `receiverId + sentAt`
- `apply_orders`: `applicantId + status + createdAt`
- `apply_orders`: `currentApproverId + status + updatedAt`
- `services`: `status + sortNo`
- `notices`: `status + publishAt`

### 4. 部署云函数

逐个进入 `cloudfunctions` 子目录并安装依赖、上传部署：

- `homeDashboard`
- `listServices`
- `listMessages`
- `readMessages`
- `getUserProfile`
- `submitApplyOrder`
- `auditApplyOrder`
- `loginByCode`
- `submitRegistration`
- `listPendingRegistrations`
- `auditRegistration`
- `getProfileSummary`

### 5. 权限与使用说明

1. 首次运行前，先在 `users` 集合中插入一条测试用户，并保证 `_openid` 对应你的微信开发者账号。
2. 当前版本全部写操作都经由云函数，前端不直接写关键业务集合。
3. 消息列表按当前登录用户 `receiverId` 查询，确保数据隔离。
4. 首登用户会进入注册页，状态为 `PENDING`，仅超级管理员可审核为 `APPROVED`。

### 6. 当前已实现能力

- 小程序四大模块：首页/办事大厅/消息/个人中心
- 云函数统一响应结构（`code/message/data/requestId/timestamp`）
- 消息分页、批量已读
- 办事申请提交与审批
- 审批后回写消息通知
- 微信首登注册、待审核、管理员审批全流程

## 开发文档

完整的开发技术文档请参考 **[系统开发说明.md](系统开发说明.md)**。
