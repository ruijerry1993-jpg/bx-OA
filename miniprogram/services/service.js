const { callCloud } = require("./cloud");

function listServices() {
  return callCloud("listServices", {}, { loadingText: "服务加载中..." });
}

module.exports = {
  listServices
};
