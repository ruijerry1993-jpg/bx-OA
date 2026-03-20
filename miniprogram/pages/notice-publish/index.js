const { publishNotice } = require("../../services/notices");

Page({
  data: {
    tag: "通知",
    title: "",
    content: ""
  },
  onShow() {
    const app = getApp();
    app.ensureUserReady().then((ready) => {
      if (!ready) return;
      const s = app.globalData.authState || {};
      if (!s.canPublishNotice) {
        wx.showToast({ title: "无发布权限", icon: "none" });
        setTimeout(() => wx.navigateBack(), 400);
      }
    });
  },
  onTagInput(e) {
    this.setData({ tag: e.detail.value });
  },
  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },
  onContentInput(e) {
    this.setData({ content: e.detail.value });
  },
  async onSubmit() {
    const { tag, title, content } = this.data;
    if (!String(title).trim() || !String(content).trim()) {
      wx.showToast({ title: "请填写标题与正文", icon: "none" });
      return;
    }
    try {
      await publishNotice({
        tag: tag || "通知",
        title: title.trim(),
        content: content.trim()
      });
      wx.showToast({ title: "已发布", icon: "success" });
      this.setData({ title: "", content: "" });
      setTimeout(() => wx.navigateBack(), 500);
    } catch (err) {}
  }
});
