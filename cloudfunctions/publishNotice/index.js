const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, canPublishNotice } = require("./_shared/auth");
const { required } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function makeNo() {
  return `N_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

exports.main = async (event) => {
  try {
    required(event.title, "title");
    required(event.content, "content");
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "未登录");
    }
    if (!canPublishNotice(user)) {
      return fail(40301, "无发布权限");
    }
    const now = new Date();
    const tag = (event.tag && String(event.tag).slice(0, 16)) || "通知";
    const addRes = await db.collection("notices").add({
      data: {
        noticeNo: makeNo(),
        tag,
        title: String(event.title).slice(0, 200),
        content: String(event.content).slice(0, 8000),
        publisherId: user._id,
        publisherName: user.realName || "用户",
        publishAt: now,
        status: 1,
        createdAt: now,
        updatedAt: now
      }
    });
    return ok({ noticeId: addRes._id });
  } catch (err) {
    logger.error("publishNotice", err);
    return fail(40001, err.message || "发布失败");
  }
};
