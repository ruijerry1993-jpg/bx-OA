const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, isApproved } = require("./_shared/auth");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async () => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "用户未注册");
    }
    if (!isApproved(user)) {
      return fail(40301, "注册审核未通过");
    }
    return ok({
      userId: user._id,
      name: user.realName,
      dept: user.deptName,
      employeeNo: user.userNo,
      avatarUrl: user.avatarUrl || "",
      version: "1.0.0"
    });
  } catch (err) {
    logger.error("getUserProfile", err);
    return fail(50000, "用户信息查询失败");
  }
};
