const { callCloud } = require("./cloud");

function listNotices(payload) {
  return callCloud("listNotices", payload || {}, { loadingText: "加载中..." });
}

function getNotice(payload) {
  return callCloud("getNotice", payload, { loadingText: "加载中..." });
}

function publishNotice(payload) {
  return callCloud("publishNotice", payload, { loadingText: "发布中..." });
}

module.exports = {
  listNotices,
  getNotice,
  publishNotice
};
