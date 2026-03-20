const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, isApproved } = require("./_shared/auth");
const { required } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  try {
    required(event.noticeId, "noticeId");
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "未登录");
    }
    if (!isApproved(user)) {
      return fail(40301, "注册审核未通过");
    }
    const doc = await db.collection("notices").doc(event.noticeId).get();
    if (!doc.data) {
      return fail(40401, "通知不存在");
    }
    const x = doc.data;
    if (x.status !== 1) {
      return fail(40401, "通知不存在或已下线");
    }
    const pub = x.publishAt ? new Date(x.publishAt).toISOString().slice(0, 10) : "";
    return ok({
      id: x._id || event.noticeId,
      tag: x.tag,
      title: x.title,
      content: x.content || "",
      publisherName: x.publisherName || "管理员",
      publishAt: pub
    });
  } catch (err) {
    logger.error("getNotice", err);
    return fail(50000, err.message || "加载失败");
  }
};
