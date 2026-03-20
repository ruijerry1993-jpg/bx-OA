const cloud = require("wx-server-sdk");
const { ok } = require("./_shared/response");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

/**
 * 返回当前调用者在云环境下的 OPENID，便于在「数据库」中配置管理员 users._openid。
 * 部署后在开发者工具「云函数」中右键测试即可看到返回结果。
 */
exports.main = async () => {
  const ctx = cloud.getWXContext();
  return ok({
    openid: ctx.OPENID,
    appid: ctx.APPID,
    unionid: ctx.UNIONID || ""
  });
};
