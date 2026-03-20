const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { canPublishNotice, canEditMenu } = require("./_shared/auth");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async () => {
  try {
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;
    const res = await db.collection("users").where({ _openid: openid }).limit(1).get();
    const user = res.data[0];
    if (!user) {
      return ok({
        registrationStatus: "UNREGISTERED",
        isSuperAdmin: false
      });
    }
    return ok({
      registrationStatus: user.registrationStatus || "UNREGISTERED",
      isSuperAdmin: (user.roleCodes || []).includes("super_admin"),
      userId: user._id,
      canPublishNotice: canPublishNotice(user),
      canEditMenu: canEditMenu(user)
    });
  } catch (err) {
    logger.error("loginByCode", err);
    return fail(50000, "登录失败");
  }
};
