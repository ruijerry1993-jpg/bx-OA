# bx-OA（微信小程序 · 云开发）

办公类小程序，依赖微信云开发与云数据库。

## 快速检查清单

| 项目 | 说明 |
|------|------|
| 环境 ID | `miniprogram/app.js` 中 `globalData.envId` 与微信云开发控制台一致 |
| 云函数 | 右键各函数 → **上传并部署：云端安装依赖**（缺 `wx-server-sdk` 多为未选此项）；修改 `_shared` 后运行 `node cloudfunctions/sync-shared.js`；可选本地 `node cloudfunctions/install-deps.js` |
| 管理员 | `users` 集合中管理员记录的 `_openid` 为真实 OpenID，且含 `super_admin` |

详细导入与 OpenID 配置见 **[database/README.md](database/README.md)**。
