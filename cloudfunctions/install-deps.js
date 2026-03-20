/**
 * 在每个云函数目录执行 npm install（生产依赖），便于本地校验 package.json；
 * 上传时仍建议在开发者工具中选「上传并部署：云端安装依赖」。
 */
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = __dirname;
for (const name of fs.readdirSync(root)) {
  const dir = path.join(root, name);
  if (!fs.statSync(dir).isDirectory()) continue;
  if (!fs.existsSync(path.join(dir, "package.json"))) continue;
  console.log("npm install --omit=dev in", name);
  execSync("npm install --omit=dev", { cwd: dir, stdio: "inherit" });
}
