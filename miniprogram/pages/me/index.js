const { getUserProfile } = require("../../services/user");

Page({
  data: {
    isSuperAdmin: false,
    canPublishNotice: false,
    canEditMenu: false,
    profile: {
      name: "",
      dept: "",
      employeeNo: "",
      avatarUrl: "",
      version: "1.0.0"
    }
  },
  onShow() {
    const app = getApp();
    app.ensureUserReady().then((ready) => {
      const s = app.globalData.authState || {};
      this.setData({
        isSuperAdmin: !!s.isSuperAdmin,
        canPublishNotice: !!s.canPublishNotice,
        canEditMenu: !!s.canEditMenu
      });
      if (ready) {
        this.fetchProfile();
      }
    });
  },
  goRegisterAudit() {
    wx.navigateTo({ url: "/pages/register/index?audit=1" });
  },
  goUsersManage() {
    wx.navigateTo({ url: "/pages/users-manage/index" });
  },
  goPublishNotice() {
    wx.navigateTo({ url: "/pages/notice-publish/index" });
  },
  goMenuEdit() {
    wx.navigateTo({ url: "/pages/menu-edit/index" });
  },
  async fetchProfile() {
    try {
      const data = await getUserProfile();
      this.setData({ profile: data || {} });
    } catch (err) {}
  }
});
