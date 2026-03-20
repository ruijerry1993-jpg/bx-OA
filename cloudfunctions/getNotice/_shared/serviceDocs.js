/**
 * 办事服务集合 `services` 的读库归一化（兼容控制台导入字段名 / status 写法差异）
 */

function sortBySortNo(rows) {
  return (rows || []).slice().sort((a, b) => (Number(a.sortNo) || 0) - (Number(b.sortNo) || 0));
}

function isExplicitlyDisabled(x) {
  const s = x.status;
  if (s === undefined || s === null) return false;
  if (s === false || s === 0 || s === "0") return true;
  if (typeof s === "string" && s.toLowerCase() === "disabled") return true;
  return false;
}

function toServicePayload(x, i) {
  const code = x.serviceCode != null ? x.serviceCode : x.code;
  const safeCode =
    code != null && String(code).trim() !== "" ? String(code).trim() : `svc_${x._id || i}`;
  return {
    code: safeCode,
    name: String(x.serviceName != null ? x.serviceName : x.name || "未命名服务").trim(),
    icon: x.icon || "📌",
    desc: String(x.description != null ? x.description : x.desc || "").trim(),
    status: isExplicitlyDisabled(x) ? "disabled" : "enabled"
  };
}

/** 办事大厅列表：排序后排除明确禁用的项 */
function listServicesForApi(rawRows) {
  return sortBySortNo(rawRows)
    .map((x, i) => toServicePayload(x, i))
    .filter((x) => x.status !== "disabled");
}

function quickListFromRows(rawRows, limit) {
  return listServicesForApi(rawRows).slice(0, limit || 3);
}

module.exports = {
  listServicesForApi,
  quickListFromRows
};
