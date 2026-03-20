const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { getCurrentUser } = require("./_shared/auth");
const { required, oneOf } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  try {
    required(event.orderId, "orderId");
    required(event.action, "action");
    oneOf(event.action, ["approve", "reject"], "action");
    const user = await getCurrentUser();
    if (!user) {
      return fail(40101, "用户未注册");
    }
    const orderRes = await db.collection("apply_orders").doc(event.orderId).get();
    const order = orderRes.data;
    if (!order) {
      return fail(40401, "申请单不存在");
    }
    if (!["submitted", "processing"].includes(order.status)) {
      return fail(40901, "当前状态不可审批");
    }
    const now = new Date();
    const nextStatus = event.action === "approve" ? "approved" : "rejected";
    await db.collection("apply_orders").doc(event.orderId).update({
      data: {
        status: nextStatus,
        finishedAt: now,
        updatedAt: now
      }
    });
    await db.collection("apply_flow_logs").add({
      data: {
        orderId: event.orderId,
        action: event.action,
        operatorId: user._id,
        comment: event.comment || "",
        extData: {},
        createdAt: now
      }
    });
    await db.collection("messages").add({
      data: {
        msgNo: `MSG_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        receiverId: order.applicantId,
        msgType: "done",
        title: `${order.title}已${event.action === "approve" ? "通过" : "驳回"}`,
        content: event.comment || "",
        bizCode: "apply_order",
        bizId: order._id,
        isRead: false,
        sentAt: now,
        createdAt: now,
        updatedAt: now
      }
    });
    return ok({ orderId: order._id, status: nextStatus });
  } catch (err) {
    logger.error("auditApplyOrder", err);
    return fail(40001, err.message || "参数错误");
  }
};
