/**
 * 微信云函数仅打包各函数子目录，父级 _shared 不会上传。
 * 修改 cloudfunctions/_shared 后请运行: node sync-shared.js
 */
const fs = require("fs");
const path = require("path");

const root = __dirname;
const sharedSrc = path.join(root, "_shared");

const targets = [
  "loginByCode",
  "getProfileSummary",
  "getUserProfile",
  "auditRegistration",
  "listPendingRegistrations",
  "submitRegistration",
  "auditApplyOrder",
  "submitApplyOrder",
  "readMessages",
  "listMessages",
  "listServices",
  "homeDashboard",
  "getOpenId",
  "listUsers",
  "adminUpdateUser",
  "listNotices",
  "getNotice",
  "publishNotice",
  "updateWeekMenu",
  "submitMenuRating"
];

function rmrf(p) {
  if (!fs.existsSync(p)) return;
  fs.rmSync(p, { recursive: true, force: true });
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    const s = path.join(src, name);
    const d = path.join(dest, name);
    if (fs.statSync(s).isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

if (!fs.existsSync(sharedSrc)) {
  console.error("Missing", sharedSrc);
  process.exit(1);
}

for (const name of targets) {
  const fnRoot = path.join(root, name);
  if (!fs.existsSync(path.join(fnRoot, "index.js"))) {
    console.warn("skip (no index.js):", name);
    continue;
  }
  const dest = path.join(fnRoot, "_shared");
  rmrf(dest);
  copyDir(sharedSrc, dest);
  console.log("synced _shared ->", name);
}
