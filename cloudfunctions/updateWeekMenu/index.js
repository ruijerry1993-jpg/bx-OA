const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser, canEditMenu } = require("./_shared/auth");
const { required } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  try {
    required(event.menuRange, "menuRange");
    if (!Array.isArray(event.weekMenu) || !event.weekMenu.length) {
      return fail(40001, "weekMenu须为非空数组");
    }
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "未登录");
    }
    if (!canEditMenu(user)) {
      return fail(40301, "仅厨师、会计主管或管理员可编辑菜单");
    }
    const now = new Date();
    const menuVersion = now.toISOString();
    const configValue = {
      menuRange: String(event.menuRange).slice(0, 200),
      weekMenu: event.weekMenu.map((row) => ({
        day: String(row.day || "").slice(0, 32),
        dish: String(row.dish || "").slice(0, 500)
      })),
      menuVersion
    };
    const exist = await db.collection("configs").where({ configKey: "week_menu" }).limit(1).get();
    if (exist.data && exist.data.length) {
      const id = exist.data[0]._id;
      await db.collection("configs").doc(id).update({
        data: {
          configValue,
          updatedAt: now
        }
      });
    } else {
      await db.collection("configs").add({
        data: {
          configKey: "week_menu",
          configValue,
          createdAt: now,
          updatedAt: now
        }
      });
    }
    return ok({ menuVersion });
  } catch (err) {
    logger.error("updateWeekMenu", err);
    return fail(40001, err.message || "保存失败");
  }
};
