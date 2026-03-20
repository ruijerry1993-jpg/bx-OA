const { callCloud } = require("./cloud");

function submitApplyOrder(payload) {
  return callCloud("submitApplyOrder", payload, { loadingText: "提交中..." });
}

function auditApplyOrder(payload) {
  return callCloud("auditApplyOrder", payload, { loadingText: "审批中..." });
}

module.exports = {
  submitApplyOrder,
  auditApplyOrder
};
