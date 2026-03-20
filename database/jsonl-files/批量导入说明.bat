@echo off
echo JSON Lines格式文件批量导入工具
echo =======================================
echo.
echo 📁 文件位置: database\jsonl-files\
echo.
echo 🚀 导入顺序建议:
echo 1. departments.json    - 部门数据
echo 2. services.json       - 服务项目
echo 3. notices.json        - 通知公告
echo 4. messages.json       - 站内消息
echo 5. configs.json        - 系统配置
echo 6. users.json          - 用户数据（最后导入）
echo.
echo 📋 导入步骤:
echo 1. 打开微信开发者工具 -> 云开发控制台
echo 2. 选择对应集合（如departments）
echo 3. 点击"导入"按钮
echo 4. 选择对应JSON文件
echo 5. 导入类型: JSON
echo 6. 导入模式: 新增
echo.
echo ⚠️ 注意事项:
echo - 确保users.json中的OpenID已修复
echo - 如有错误数据请先删除
echo - 导入后验证记录数量
echo.
echo ✅ 导入成功标准:
echo - departments: 1条记录
echo - services: 4条记录
echo - notices: 1条记录
echo - messages: 1条记录
echo - configs: 1条记录
echo - users: 2条记录
echo.
echo 📞 技术支持:
echo 参考 "JSONL格式导入指南.md"
echo.
pause