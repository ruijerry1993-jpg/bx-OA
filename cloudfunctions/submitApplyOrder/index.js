const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser } = require("./_shared/auth");
const { required } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function makeNo(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

exports.main = async (event) => {
  try {
    required(event.serviceCode, "serviceCode");
    required(event.title, "title");
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "用户未注册");
    }
    const now = new Date();
    const orderNo = makeNo("ORD");
    const addRes = await db.collection("apply_orders").add({
      data: {
        orderNo,
        serviceCode: event.serviceCode,
        applicantId: user._id,
        applicantName: user.realName,
        title: event.title,
        formData: event.formData || {},
        status: "submitted",
        submittedAt: now,
        createdAt: now,
        updatedAt: now
      }
    });
    await db.collection("apply_flow_logs").add({
      data: {
        orderId: addRes._id,
        action: "submit",
        operatorId: user._id,
        comment: "用户提交申请",
        extData: {},
        createdAt: now
      }
    });
    return ok({ orderId: addRes._id, orderNo });
  } catch (err) {
    logger.error("submitApplyOrder", err);
    return fail(40001, err.message || "参数错误");
  }
};
