const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser } = require("./_shared/auth");
const { oneOf, pageLimit } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function formatTime(d) {
  const date = new Date(d);
  return `${date.getMonth() + 1}-${date.getDate()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

exports.main = async (event) => {
  try {
    const tab = event.tab || "all";
    const pageNo = Number(event.pageNo || 1);
    const pageSize = Number(event.pageSize || 20);
    oneOf(tab, ["all", "todo", "done", "notice"], "tab");
    pageLimit(pageSize);
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "用户未注册");
    }
    let query = db.collection("messages").where({ receiverId: user._id });
    if (tab !== "all") {
      query = db.collection("messages").where({ receiverId: user._id, msgType: tab });
    }
    const totalRes = await query.count();
    const listRes = await query.orderBy("sentAt", "desc").skip((pageNo - 1) * pageSize).limit(pageSize).get();
    const list = (listRes.data || []).map((x) => ({
      id: x._id,
      type: x.msgType,
      title: x.title,
      time: formatTime(x.sentAt),
      unread: !x.isRead,
      bizCode: x.bizCode,
      bizId: x.bizId
    }));
    return ok({
      list,
      total: totalRes.total || 0,
      pageNo,
      pageSize
    });
  } catch (err) {
    logger.error("listMessages", err);
    return fail(40001, err.message || "参数错误");
  }
};
