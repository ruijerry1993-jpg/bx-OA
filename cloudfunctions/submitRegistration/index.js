const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const { required } = require("./_shared/validator");
const logger = require("./_shared/logger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  try {
    required(event.realName, "realName");
    required(event.birthDate, "birthDate");
    required(event.passportNo, "passportNo");
    required(event.deptName, "deptName");
    required(event.identity, "identity");

    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;
    const now = new Date();
    const existingRes = await db.collection("users").where({ _openid: openid }).limit(1).get();
    const existing = existingRes.data[0];
    const payload = {
      realName: event.realName,
      birthDate: event.birthDate,
      passportNo: event.passportNo,
      deptName: event.deptName,
      identity: event.identity,
      userNo: (existing && existing.userNo) || `U${Date.now()}`,
      roleCodes: (existing && existing.roleCodes) || ["staff"],
      status: 1,
      registrationStatus: "PENDING",
      updatedAt: now
    };
    if (existing) {
      await db.collection("users").doc(existing._id).update({ data: payload });
      return ok({ userId: existing._id, registrationStatus: "PENDING" });
    }
    const addRes = await db.collection("users").add({
      data: Object.assign({}, payload, {
        _openid: openid,
        createdAt: now
      })
    });
    return ok({ userId: addRes._id, registrationStatus: "PENDING" });
  } catch (err) {
    logger.error("submitRegistration", err);
    return fail(40001, err.message || "参数错误");
  }
};
