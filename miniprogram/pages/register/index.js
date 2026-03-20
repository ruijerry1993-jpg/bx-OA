const {
  submitRegistration,
  listPendingRegistrations,
  auditRegistration,
  getProfileSummary,
  getOpenId
} = require("../../services/auth");

const IDENTITY_OPTIONS = ["馆领导", "部门负责人", "会计主管", "会计", "普通馆员", "厨师", "招待", "内聘", "随任家属"];
const DEPT_OPTIONS = ["使馆", "ZZ处", "XG处", "JS处", "KJ处", "WH处", "WG处", "LQ处", "BG室", "D办", "其他"];

Page({
  data: {
    form: {
      realName: "",
      birthDate: "",
      passportNo: "",
      deptName: DEPT_OPTIONS[0],
      identity: IDENTITY_OPTIONS[0]
    },
    deptOptions: DEPT_OPTIONS,
    identityOptions: IDENTITY_OPTIONS,
    pendingList: [],
    registrationStatus: "UNREGISTERED",
    isSuperAdmin: false,
    showDevOpenidHint: false
  },
  async onLoad(options) {
    // 从「我的 → 注册审核」进入时保留在本页，不自动跳首页
    this.enteredForAudit = options && options.audit === "1";
    try {
      const env = wx.getAccountInfoSync().miniProgram.envVersion;
      this.setData({ showDevOpenidHint: env === "develop" || env === "trial" });
    } catch (e) {
      this.setData({ showDevOpenidHint: false });
    }
    await this.refreshAfterDbChange();
  },
  /** 重新 wx.login + 拉资料（改库后或登录态异常时点「刷新登录状态」） */
  async refreshAfterDbChange() {
    const app = getApp();
    if (app.refreshAuthState) {
      await app.refreshAuthState();
    }
    await this.loadProfile({ skipLoading: true });
  },
  async onCopyDevOpenId() {
    try {
      const data = await getOpenId();
      const openid = data && data.openid;
      if (!openid) {
        wx.showToast({ title: "未获取到 OpenID", icon: "none" });
        return;
      }
      await new Promise((resolve, reject) => {
        wx.setClipboardData({
          data: openid,
          success: resolve,
          fail: reject
        });
      });
      wx.showToast({ title: "已复制，请到云数据库 users 更新 _openid", icon: "none", duration: 3500 });
    } catch (err) {
      console.error("[bx-oa] getOpenId", err && (err.message || err.errMsg || err));
    }
  },
  async onShow() {
    if (this.enteredForAudit && this.data.isSuperAdmin) {
      await this.loadPendingList();
    }
  },
  async loadProfile(opts = {}) {
    try {
      const data = await getProfileSummary(opts);
      this.setData({
        registrationStatus: data.registrationStatus || "UNREGISTERED",
        isSuperAdmin: !!data.isSuperAdmin
      });
      if (data.isSuperAdmin) {
        await this.loadPendingList();
      }
      // 已通过或超级管理员：首次进入注册页时跳到带 Tab 的首页；从「注册审核」入口进入则不跳转
      if ((data.registrationStatus === "APPROVED" || data.isSuperAdmin) && !this.enteredForAudit) {
        wx.switchTab({ url: "/pages/home/index" });
      }
    } catch (err) {
      console.error("[bx-oa] getProfileSummary", err && (err.message || err.errMsg || err));
    }
  },
  async loadPendingList() {
    try {
      const list = await listPendingRegistrations();
      this.setData({ pendingList: list || [] });
    } catch (err) {
      console.error("[bx-oa] listPendingRegistrations", err && (err.message || err.errMsg || err));
    }
  },
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({
      [`form.${field}`]: e.detail.value
    });
  },
  onPickDept(e) {
    this.setData({ "form.deptName": DEPT_OPTIONS[e.detail.value] });
  },
  onPickIdentity(e) {
    this.setData({ "form.identity": IDENTITY_OPTIONS[e.detail.value] });
  },
  async onSubmit() {
    const { form } = this.data;
    if (!form.realName || !form.birthDate || !form.passportNo) {
      wx.showToast({ title: "请完整填写信息", icon: "none" });
      return;
    }
    try {
      await submitRegistration(form);
      wx.showToast({ title: "提交成功，等待审核", icon: "none" });
      this.setData({ registrationStatus: "PENDING" });
    } catch (err) {
      console.error("[bx-oa] submitRegistration", err && (err.message || err.errMsg || err));
    }
  },
  async onAudit(e) {
    const id = e.currentTarget.dataset.id;
    const action = e.currentTarget.dataset.action;
    try {
      await auditRegistration({
        targetUserId: id,
        action
      });
      await this.loadPendingList();
    } catch (err) {
      console.error("[bx-oa] auditRegistration", err && (err.message || err.errMsg || err));
    }
  }
});
