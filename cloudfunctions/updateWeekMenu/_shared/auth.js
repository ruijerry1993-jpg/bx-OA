const cloud = require("wx-server-sdk");

/** 须在 cloud.init() 之后调用；不得在模块顶层 cloud.database()，否则 require 顺序会导致未初始化即访问库 */
function getDb() {
  return cloud.database();
}

async function getCurrentUser() {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const res = await getDb()
    .collection("users")
    .where({ _openid: openid })
    .limit(1)
    .get();
  if (res.data && res.data.length) {
    return res.data[0];
  }
  return null;
}

function assertRole(user, roleCode) {
  const roles = (user && user.roleCodes) || [];
  if (!roles.includes(roleCode)) {
    throw new Error("无权限");
  }
}

function isSuperAdmin(user) {
  const roles = (user && user.roleCodes) || [];
  return Array.isArray(roles) && roles.includes("super_admin");
}

function hasRole(user, roleCode) {
  const roles = (user && user.roleCodes) || [];
  return Array.isArray(roles) && roles.includes(roleCode);
}

/** 管理员指定可发布通知的用户，或超级管理员 */
function canPublishNotice(user) {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return user.noticePublisher === true;
}

/** 厨师、会计主管、超级管理员可编辑每周菜单 */
function canEditMenu(user) {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return hasRole(user, "chef") || hasRole(user, "accounting_supervisor");
}

/** 普通员工以审核通过为准；超级管理员等同已具备普通用户业务权限 */
function isApproved(user) {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return user.registrationStatus === "APPROVED";
}

module.exports = {
  getCurrentUser,
  assertRole,
  isApproved,
  isSuperAdmin,
  hasRole,
  canPublishNotice,
  canEditMenu
};
