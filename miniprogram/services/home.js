const { callCloud } = require("./cloud");

function getHomeDashboard() {
  return callCloud("homeDashboard", {}, { loadingText: "首页加载中..." });
}

module.exports = {
  getHomeDashboard
};
