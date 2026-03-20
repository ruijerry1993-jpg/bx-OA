const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, isApproved } = require("./_shared/auth");
const { required } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  try {
    required(event.dishIndex, "dishIndex");
    required(event.score, "score");
    const dishIndex = Number(event.dishIndex);
    if (!Number.isInteger(dishIndex) || dishIndex < 0) {
      return fail(40001, "菜品序号无效");
    }
    const score = Number(event.score);
    if (score < 1 || score > 5 || !Number.isFinite(score)) {
      return fail(40001, "评分须为 1～5 的整数");
    }
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "未登录");
    }
    if (!isApproved(user)) {
      return fail(40301, "注册审核未通过");
    }
    const cfgRes = await db.collection("configs").where({ configKey: "week_menu" }).limit(1).get();
    const cv = (cfgRes.data[0] && cfgRes.data[0].configValue) || {};
    const menuVersion = cv.menuVersion || "";
    const weekMenu = cv.weekMenu || [];
    if (!menuVersion) {
      return fail(40001, "暂无当前菜单周期，请稍后再评");
    }
    if (dishIndex >= weekMenu.length) {
      return fail(40001, "菜品不存在");
    }
    const dup = await db
      .collection("menu_ratings")
      .where({ menuVersion, openid, dishIndex })
      .limit(1)
      .get();
    if (dup.data && dup.data.length) {
      return fail(40001, "已评分，不可修改");
    }
    const now = new Date();
    await db.collection("menu_ratings").add({
      data: {
        menuVersion,
        openid,
        dishIndex,
        score: Math.round(score),
        createdAt: now,
        updatedAt: now
      }
    });
    return ok({ dishIndex, myScore: Math.round(score) });
  } catch (err) {
    logger.error("submitMenuRating", err);
    return fail(40001, err.message || "提交失败");
  }
};
