const { listUsers, adminUpdateUser } = require("../../services/auth");

const STATUS_OPTIONS = [
  { value: "APPROVED", label: "已通过" },
  { value: "PENDING", label: "待审核" },
  { value: "REJECTED", label: "已驳回" },
  { value: "UNREGISTERED", label: "未注册" }
];

Page({
  data: {
    list: [],
    loading: true,
    showEdit: false,
    statusLabels: STATUS_OPTIONS.map((x) => x.label),
    editForm: {
      userId: "",
      realName: "",
      registrationStatus: "APPROVED",
      statusIndex: 0,
      isSuperAdmin: false,
      baseRoleCodes: [],
      noticePublisher: false,
      isChef: false,
      isAccountingSupervisor: false
    }
  },
  async onShow() {
    const app = getApp();
    const ready = await app.ensureUserReady();
    if (!ready) {
      return;
    }
    const s = app.globalData.authState || {};
    if (!s.isSuperAdmin) {
      wx.showToast({ title: "仅超级管理员可访问", icon: "none" });
      setTimeout(() => wx.navigateBack(), 400);
      return;
    }
    this.setData({ loading: true });
    try {
      const res = await listUsers();
      this.setData({ list: res.list || [], loading: false });
    } catch (err) {
      this.setData({ loading: false });
    }
  },
  onPullDownRefresh() {
    this.reloadList().finally(() => wx.stopPullDownRefresh());
  },
  async reloadList() {
    try {
      const res = await listUsers();
      this.setData({ list: res.list || [] });
    } catch (err) {}
  },
  onOpenEdit(e) {
    const id = e.currentTarget.dataset.id;
    const item = (this.data.list || []).find((x) => x.userId === id);
    if (!item) return;
    let statusIndex = STATUS_OPTIONS.findIndex((x) => x.value === item.registrationStatus);
    if (statusIndex < 0) {
      statusIndex = 0;
    }
    this.setData({
      showEdit: true,
      editForm: {
        userId: item.userId,
        realName: item.realName,
        registrationStatus: STATUS_OPTIONS[statusIndex].value,
        statusIndex,
        isSuperAdmin: !!item.isSuperAdmin,
        baseRoleCodes: Array.isArray(item.roleCodes) ? [...item.roleCodes] : [],
        noticePublisher: !!item.noticePublisher,
        isChef: !!item.isChef,
        isAccountingSupervisor: !!item.isAccountingSupervisor
      }
    });
  },
  onCloseEdit() {
    this.setData({ showEdit: false });
  },
  onPickStatus(e) {
    const idx = Number(e.detail.value);
    const opt = STATUS_OPTIONS[idx];
    if (!opt) return;
    this.setData({
      "editForm.statusIndex": idx,
      "editForm.registrationStatus": opt.value
    });
  },
  onToggleSuper(e) {
    this.setData({ "editForm.isSuperAdmin": e.detail.value });
  },
  onToggleNoticePublisher(e) {
    this.setData({ "editForm.noticePublisher": e.detail.value });
  },
  onToggleChef(e) {
    this.setData({ "editForm.isChef": e.detail.value });
  },
  onToggleAccounting(e) {
    this.setData({ "editForm.isAccountingSupervisor": e.detail.value });
  },
  async onSaveEdit() {
    const { editForm } = this.data;
    let roles = (editForm.baseRoleCodes || []).filter(
      (c) => c !== "super_admin" && c !== "chef" && c !== "accounting_supervisor"
    );
    if (!roles.includes("staff")) {
      roles.unshift("staff");
    }
    if (editForm.isChef) {
      roles.push("chef");
    }
    if (editForm.isAccountingSupervisor) {
      roles.push("accounting_supervisor");
    }
    if (editForm.isSuperAdmin) {
      roles.push("super_admin");
    }
    const roleCodes = roles;
    try {
      await adminUpdateUser({
        targetUserId: editForm.userId,
        registrationStatus: editForm.registrationStatus,
        roleCodes,
        noticePublisher: !!editForm.noticePublisher
      });
      wx.showToast({ title: "已保存", icon: "success" });
      this.setData({ showEdit: false });
      await this.reloadList();
    } catch (err) {
      console.error("[bx-oa] adminUpdateUser", err && (err.message || err.errMsg || err));
    }
  },
  noop() {}
});
