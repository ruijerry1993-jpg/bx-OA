const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, assertRole } = require("./_shared/auth");
const { required, oneOf } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  try {
    required(event.targetUserId, "targetUserId");
    const operator = await getCurrentUser();
    if (!operator) {
      return fail(40101, "未登录");
    }
    assertRole(operator, "super_admin");

    const patch = { updatedAt: new Date() };
    if (event.registrationStatus !== undefined && event.registrationStatus !== null) {
      oneOf(event.registrationStatus, ["APPROVED", "PENDING", "REJECTED", "UNREGISTERED"], "registrationStatus");
      patch.registrationStatus = event.registrationStatus;
    }
    if (event.roleCodes !== undefined) {
      if (!Array.isArray(event.roleCodes) || !event.roleCodes.length) {
        return fail(40001, "roleCodes须为非空数组");
      }
      patch.roleCodes = event.roleCodes;
    }
    if (event.noticePublisher !== undefined && event.noticePublisher !== null) {
      patch.noticePublisher = !!event.noticePublisher;
    }
    if (Object.keys(patch).length <= 1) {
      return fail(40001, "请至少提供 registrationStatus、roleCodes 或 noticePublisher");
    }

    await db.collection("users").doc(event.targetUserId).update({ data: patch });
    return ok({ targetUserId: event.targetUserId });
  } catch (err) {
    logger.error("adminUpdateUser", err);
    return fail(40001, err.message || "更新失败");
  }
};
