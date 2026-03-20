const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, assertRole } = require("./_shared/auth");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async () => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "未登录");
    }
    assertRole(user, "super_admin");
    const res = await db.collection("users").where({ registrationStatus: "PENDING" }).orderBy("updatedAt", "asc").get();
    return ok(res.data || []);
  } catch (err) {
    logger.error("listPendingRegistrations", err);
    return fail(40301, err.message || "无权限");
  }
};
