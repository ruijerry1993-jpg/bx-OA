const { callCloud } = require("./cloud");

function getUserProfile() {
  return callCloud("getUserProfile", {}, { loadingText: "个人信息加载中..." });
}

module.exports = {
  getUserProfile
};
