const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, isApproved } = require("./_shared/auth");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "未登录");
    }
    if (!isApproved(user)) {
      return fail(40301, "注册审核未通过");
    }
    const page = Math.max(1, Number(event.page) || 1);
    const pageSize = Math.min(100, Math.max(5, Number(event.pageSize) || 30));
    const skip = (page - 1) * pageSize;
    const res = await db
      .collection("notices")
      .where({ status: 1 })
      .orderBy("publishAt", "desc")
      .skip(skip)
      .limit(pageSize)
      .get();
    const countRes = await db.collection("notices").where({ status: 1 }).count();
    const list = (res.data || []).map((x) => ({
      id: x._id,
      tag: x.tag,
      title: x.title,
      meta: `${x.publisherName || "管理员"} · ${new Date(x.publishAt).toISOString().slice(0, 10)}`
    }));
    return ok({
      list,
      total: (countRes && countRes.total) || 0,
      page,
      pageSize
    });
  } catch (err) {
    logger.error("listNotices", err);
    return fail(50000, err.message || "加载失败");
  }
};
