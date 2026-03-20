const { callCloud } = require("./cloud");

function updateWeekMenu(payload) {
  return callCloud("updateWeekMenu", payload, { loadingText: "保存中..." });
}

function submitMenuRating(payload) {
  return callCloud("submitMenuRating", payload, { loadingText: "提交中..." });
}

module.exports = {
  updateWeekMenu,
  submitMenuRating
};
