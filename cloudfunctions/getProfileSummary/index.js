const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, canPublishNotice, canEditMenu } = require("./_shared/auth");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async () => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return ok({
        registrationStatus: "UNREGISTERED",
        isSuperAdmin: false,
        canPublishNotice: false,
        canEditMenu: false
      });
    }
    return ok({
      userId: user._id,
      registrationStatus: user.registrationStatus || "UNREGISTERED",
      isSuperAdmin: (user.roleCodes || []).includes("super_admin"),
      canPublishNotice: canPublishNotice(user),
      canEditMenu: canEditMenu(user)
    });
  } catch (err) {
    logger.error("getProfileSummary", err);
    return fail(50000, "查询失败");
  }
};
