# 🔥 JSONL格式上传快速操作指南

## ⚡ 核心问题已解决！
**错误原因**：微信云数据库需要 **JSON Lines格式**，而不是普通JSON数组格式。

## 📁 最终文件位置
所有已转换为JSONL格式的文件位于：
```
c:\Users\shiyongren\Desktop\WeChatAPP\bx-OA\database\ready-to-upload\
```

## 🚀 3分钟快速操作流程

### 第一步：修复OpenID（必须！）
1. 打开文件：`database\ready-to-upload\users-需要修复.json`
2. 找到第二行（李四的记录）
3. 将 `"请替换为普通用户OPENID"` 替换为：
   - **选项A**: 复制第一行的OpenID值（临时测试用）
   - **选项B**: 获取真实用户的OpenID值
4. 保存文件并重命名为 `users.json`

### 第二步：导入顺序（必须按此顺序！）
在微信云控制台按此顺序导入：

| 顺序 | 集合 | 文件 | 记录数 |
|------|------|------|--------|
| 1 | departments | departments.json | 1条 |
| 2 | services | services.json | 4条 |
| 3 | notices | notices.json | 1条 |
| 4 | messages | messages.json | 1条 |
| 5 | configs | configs.json | 1条 |
| 6 | users | users.json | 2条 |

### 第三步：导入操作（每个集合）
1. **选择集合** → 2. **点击"导入"** → 3. **选择文件**
4. **导入类型**：JSON → 5. **导入模式**：新增

## ✅ 验证导入成功

### 方法1：记录数量验证
每个集合的记录数必须完全匹配上表数量。

### 方法2：调试页面验证
打开小程序调试页面：`pages/debug/index`
- 点击"测试服务列表" → 应返回4条服务记录
- 点击"测试通知列表" → 应返回1条通知记录
- 点击"测试菜单配置" → 应返回菜单数据

### 方法3：功能验证
- **办事大厅**：显示4个服务项（就医、外出、休假、证件）
- **通知公告**：显示通知列表
- **每日菜单**：显示菜品信息
- **用户登录**：管理员可正常登录

## 🔧 常见问题快速解决

### ❌ 问题1：导入失败 "格式不正确"
**原因**：文件不是JSONL格式
**解决**：确保使用 `ready-to-upload` 目录下的文件

### ❌ 问题2：users导入失败
**原因**：OpenID格式错误
**解决**：检查并修复OpenID值

### ❌ 问题3：数据显示"未命名服务"
**原因**：services集合结构错误
**解决**：确保使用 `services.json` 文件（已修复结构）

## 📊 JSONL格式示例对比

### ❌ 错误格式（普通JSON数组）
```json
[
  {"_id": "dept_bg", "deptCode": "BG", ...},
  {"_id": "dept_it", "deptCode": "IT", ...}
]
```

### ✅ 正确格式（JSON Lines）
```
{"_id": "dept_bg", "deptCode": "BG", ...}
{"_id": "dept_it", "deptCode": "IT", ...}
```

## ⚡ 快速修复OpenID脚本

如果您想使用第一条记录的OpenID作为临时值，可以运行：

```bash
# 在项目根目录执行
cd "c:\Users\shiyongren\Desktop\WeChatAPP\bx-OA"
node -e "
const fs = require('fs');
const path = require('path');
const filePath = path.join('database', 'ready-to-upload', 'users-需要修复.json');
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\\n').filter(l => l.trim());
const firstLine = JSON.parse(lines[0]);
const adminOpenID = firstLine._openid;
const fixedLines = lines.map(line => {
  const obj = JSON.parse(line);
  if (obj._openid === '请替换为普通用户OPENID') {
    obj._openid = adminOpenID;
    console.log('⚠️  已临时修复李四的OpenID（使用管理员OpenID）');
  }
  return JSON.stringify(obj);
});
const outputPath = path.join('database', 'ready-to-upload', 'users-temp-fixed.json');
fs.writeFileSync(outputPath, fixedLines.join('\\n'), 'utf8');
console.log('✅ 已创建临时修复文件: users-temp-fixed.json');
console.log('💡 请重命名为 users.json 后上传');
"
```

## 🎯 成功标准

完成所有步骤后，系统应具备：

- ✅ 办事大厅：4个服务项正常显示
- ✅ 通知公告：列表正常显示
- ✅ 每日菜单：菜品信息正常显示
- ✅ 用户登录：管理员和普通用户可正常登录
- ✅ 权限控制：不同角色权限正常

## 📞 紧急支持

如果仍然失败：
1. 截图错误信息
2. 确认使用 `ready-to-upload` 目录的文件
3. 检查OpenID是否已修复

---
*生成时间: ${new Date().toLocaleString()}*
*文件位置: database/ready-to-upload/*