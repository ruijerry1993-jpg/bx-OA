const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, assertRole } = require("./_shared/auth");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async () => {
  try {
    const operator = await getCurrentUser();
    if (!operator) {
      return fail(40101, "未登录");
    }
    assertRole(operator, "super_admin");
    const res = await db.collection("users").limit(500).get();
    const rows = res.data || [];
    rows.sort((a, b) => {
      const ta = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const tb = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return tb - ta;
    });
    const list = rows.map((u) => {
      const roleCodes = Array.isArray(u.roleCodes) ? u.roleCodes : [];
      return {
        userId: u._id,
        realName: u.realName || "",
        userNo: u.userNo || "",
        deptName: u.deptName || "",
        identity: u.identity || "",
        registrationStatus: u.registrationStatus || "UNREGISTERED",
        roleCodes,
        isSuperAdmin: roleCodes.includes("super_admin"),
        noticePublisher: u.noticePublisher === true,
        isChef: roleCodes.includes("chef"),
        isAccountingSupervisor: roleCodes.includes("accounting_supervisor")
      };
    });
    return ok({ list });
  } catch (err) {
    logger.error("listUsers", err);
    return fail(40301, err.message || "无权限");
  }
};
