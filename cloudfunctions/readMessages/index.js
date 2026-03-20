const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser } = require("./_shared/auth");
const { required } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event) => {
  try {
    required(event.ids, "ids");
    const ids = event.ids || [];
    if (!Array.isArray(ids) || !ids.length) {
      return fail(40001, "ids不能为空");
    }
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "用户未注册");
    }
    const res = await db
      .collection("messages")
      .where({
        _id: _.in(ids),
        receiverId: user._id
      })
      .update({
        data: {
          isRead: true,
          readAt: new Date(),
          updatedAt: new Date()
        }
      });
    return ok({ successCount: res.stats.updated || 0 });
  } catch (err) {
    logger.error("readMessages", err);
    return fail(40001, err.message || "参数错误");
  }
};
