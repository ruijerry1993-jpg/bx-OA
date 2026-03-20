const { callCloud } = require("./cloud");

function listMessages(params) {
  return callCloud("listMessages", params, { loadingText: "消息加载中..." });
}

function readMessages(ids) {
  return callCloud("readMessages", { ids }, { loadingText: "更新中..." });
}

module.exports = {
  listMessages,
  readMessages
};
