const { callCloud } = require("./cloud");

function loginByCode(code, opts = {}) {
  return callCloud("loginByCode", { code }, { loadingText: "登录中...", ...opts });
}

function submitRegistration(payload) {
  return callCloud("submitRegistration", payload, { loadingText: "提交中..." });
}

function listPendingRegistrations() {
  return callCloud("listPendingRegistrations", {}, { loadingText: "加载中..." });
}

function auditRegistration(payload) {
  return callCloud("auditRegistration", payload, { loadingText: "审核中..." });
}

function getProfileSummary(opts = {}) {
  return callCloud("getProfileSummary", {}, { loadingText: "加载中...", ...opts });
}

/** 当前会话 OpenID，用于在云数据库 users 中配置 _openid（与超级管理员身份绑定） */
function getOpenId() {
  return callCloud("getOpenId", {}, { skipLoading: true });
}

function listUsers() {
  return callCloud("listUsers", {}, { loadingText: "加载中..." });
}

function adminUpdateUser(payload) {
  return callCloud("adminUpdateUser", payload, { loadingText: "保存中..." });
}

module.exports = {
  loginByCode,
  submitRegistration,
  listPendingRegistrations,
  auditRegistration,
  getProfileSummary,
  getOpenId,
  listUsers,
  adminUpdateUser
};
