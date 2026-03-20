const { loginByCode, getProfileSummary } = require("./services/auth");

App({
  globalData: {
    envId: "cloud1-3gxwknwg0496eb51",
    appName: "bx-oa",
    version: "1.0.0",
    userInfo: null,
    authState: {
      registrationStatus: "UNREGISTERED",
      isSuperAdmin: false,
      canPublishNotice: false,
      canEditMenu: false
    }
  },
  loginReadyPromise: Promise.resolve(),
  navigatingToRegister: false,
  onLaunch() {
    if (!wx.cloud) {
      console.error("当前基础库不支持云开发，请升级微信基础库");
      return;
    }
    wx.cloud.init({
      env: this.globalData.envId,
      traceUser: true
    });
    this.loginReadyPromise = this.refreshAuthState();
  },
  /**
   * 重新用 wx.login + loginByCode 拉取云端身份（改库后需调用，否则仍可能是启动时的旧状态）
   */
  refreshAuthState() {
    return new Promise((resolve) => {
      wx.login({
        success: async (res) => {
          if (!res.code) {
            resolve();
            return;
          }
          try {
            const data = await loginByCode(res.code, { skipLoading: true });
            this.globalData.authState = {
              registrationStatus: data.registrationStatus || "UNREGISTERED",
              isSuperAdmin: !!data.isSuperAdmin,
              canPublishNotice: !!data.canPublishNotice,
              canEditMenu: !!data.canEditMenu
            };
          } catch (err) {
            console.error(
              "[bx-oa] 云登录失败，请检查云环境 ID、云函数是否已部署、网络是否正常",
              err && (err.message || err.errMsg || err)
            );
          }
          resolve();
        },
        fail: () => resolve()
      });
    });
  },
  async ensureUserReady() {
    await this.loginReadyPromise;
    const s = this.globalData.authState;
    if (s.registrationStatus === "APPROVED" || s.isSuperAdmin) {
      return true;
    }
    try {
      const data = await getProfileSummary({ skipLoading: true });
      this.globalData.authState = {
        registrationStatus: data.registrationStatus || "UNREGISTERED",
        isSuperAdmin: !!data.isSuperAdmin,
        canPublishNotice: !!data.canPublishNotice,
        canEditMenu: !!data.canEditMenu
      };
    } catch (err) {
      console.error("[bx-oa] getProfileSummary 失败", err && (err.message || err.errMsg || err));
    }
    const next = this.globalData.authState;
    if (next.registrationStatus === "APPROVED" || next.isSuperAdmin) {
      return true;
    }
    const pages = getCurrentPages();
    const current = pages.length ? pages[pages.length - 1].route : "";
    if (current === "pages/register/index" || this.navigatingToRegister) {
      return false;
    }
    this.navigatingToRegister = true;
    wx.navigateTo({
      url: "/pages/register/index",
      complete: () => {
        this.navigatingToRegister = false;
      }
    });
    return false;
  }
});
