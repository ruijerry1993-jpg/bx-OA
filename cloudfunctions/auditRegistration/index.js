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
    required(event.action, "action");
    oneOf(event.action, ["approve", "reject"], "action");
    const operator = await getCurrentUser();
    if (!operator) {
      return fail(40101, "未登录");
    }
    assertRole(operator, "super_admin");

    const now = new Date();
    const approved = event.action === "approve";
    const status = approved ? "APPROVED" : "REJECTED";
    await db.collection("users").doc(event.targetUserId).update({
      data: {
        registrationStatus: status,
        updatedAt: now
      }
    });
    await db.collection("audit_logs").add({
      data: {
        userId: operator._id,
        module: "registration",
        action: event.action,
        targetId: event.targetUserId,
        requestId: `req_${Date.now()}`,
        createdAt: now
      }
    });
    return ok({ targetUserId: event.targetUserId, registrationStatus: status });
  } catch (err) {
    logger.error("auditRegistration", err);
    return fail(40001, err.message || "参数错误");
  }
};
