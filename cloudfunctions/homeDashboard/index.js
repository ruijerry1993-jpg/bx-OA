const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser } = require("./_shared/auth");
const logger = require("./_shared/logger");
const { quickListFromRows } = require("./_shared/serviceDocs");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function buildGreeting() {
  const h = new Date().getHours();
  if (h < 5) return "夜深了，注意休息";
  if (h < 9) return "早上好";
  if (h < 12) return "上午好";
  if (h < 14) return "中午好";
  if (h < 18) return "下午好";
  return "晚上好";
}

exports.main = async () => {
  try {
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;
    const user = await getCurrentUser();
    const [noticeRes, noticeCountRes, configRes, servicesRes] = await Promise.all([
      db.collection("notices").where({ status: 1 }).orderBy("publishAt", "desc").limit(5).get(),
      db.collection("notices").where({ status: 1 }).count(),
      db.collection("configs").where({ configKey: "week_menu" }).limit(1).get(),
      db.collection("services").limit(100).get()
    ]);
    const config = configRes.data[0] || {};
    const cv = config.configValue || {};
    const noticeList = (noticeRes.data || []).map((x) => ({
      id: x._id,
      tag: x.tag,
      title: x.title,
      meta: `${x.publisherName || "管理员"} · ${new Date(x.publishAt).toISOString().slice(0, 10)}`
    }));
    const noticeTotal = (noticeCountRes && noticeCountRes.total) || 0;
    const quickList = quickListFromRows(servicesRes.data, 3);
    const menuVersion = cv.menuVersion || "";
    const weekMenu = cv.weekMenu || [];
    let menuDishes = [];
    if (menuVersion && weekMenu.length) {
      try {
        const ratingRes = await db.collection("menu_ratings").where({ menuVersion }).get();
        const rows = ratingRes.data || [];
        const byIndex = {};
        for (const r of rows) {
          if (r.dishIndex === undefined || r.dishIndex === null) {
            continue;
          }
          const idx = Number(r.dishIndex);
          if (!Number.isInteger(idx) || idx < 0) {
            continue;
          }
          if (!byIndex[idx]) {
            byIndex[idx] = [];
          }
          byIndex[idx].push({
            score: Number(r.score) || 0,
            openid: r.openid
          });
        }
        menuDishes = weekMenu.map((row, i) => {
          const items = byIndex[i] || [];
          const scores = items.map((x) => x.score).filter((n) => n >= 1 && n <= 5);
          const mine = items.find((x) => x.openid === openid);
          const cnt = scores.length;
          const avg = cnt ? Math.round((scores.reduce((a, b) => a + b, 0) / cnt) * 10) / 10 : 0;
          return {
            dishIndex: i,
            day: row.day || "",
            dish: row.dish || "",
            avgRating: avg,
            ratingCount: cnt,
            myScore: mine ? Number(mine.score) || 0 : 0
          };
        });
      } catch (ratingErr) {
        logger.error("homeDashboard menu_ratings", ratingErr);
        menuDishes = weekMenu.map((row, i) => ({
          dishIndex: i,
          day: row.day || "",
          dish: row.dish || "",
          avgRating: 0,
          ratingCount: 0,
          myScore: 0
        }));
      }
    }
    return ok({
      greeting: `${buildGreeting()}，${(user && user.realName) || "欢迎使用"}`,
      quickList,
      noticeList,
      noticeTotal,
      menuRange: cv.menuRange || "本周菜单",
      weekMenu,
      menuDishes,
      menuVersion
    });
  } catch (err) {
    logger.error("homeDashboard", err);
    return fail(50000, "首页数据加载失败");
  }
};
