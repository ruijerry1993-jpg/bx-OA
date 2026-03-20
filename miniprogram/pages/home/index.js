const { getHomeDashboard } = require("../../services/home");
const { submitMenuRating } = require("../../services/menu");
const { submitApplyOrder } = require("../../services/apply");

Page({
  data: {
    greeting: "",
    quickList: [],
    noticeList: [],
    noticeTotal: 0,
    menuRange: "",
    menuDishes: [],
    menuVersion: "",
    stars: [1, 2, 3, 4, 5],
    canEditMenu: false,
    showRatingModal: false,
    ratingModalDishIndex: -1,
    ratingModalTitle: "",
    ratingModalSelected: 5
  },
  onShow() {
    const app = getApp();
    app.ensureUserReady().then((ready) => {
      this.setData({
        canEditMenu: !!(app.globalData.authState && app.globalData.authState.canEditMenu)
      });
      if (ready) {
        this.fetchData();
      }
    });
  },
  async fetchData() {
    try {
      const data = await getHomeDashboard();
      this.setData({
        greeting: data.greeting || "",
        quickList: data.quickList || [],
        noticeList: data.noticeList || [],
        noticeTotal: data.noticeTotal || 0,
        menuRange: data.menuRange || "",
        menuDishes: data.menuDishes || [],
        menuVersion: data.menuVersion || ""
      });
    } catch (err) {}
  },
  goNoticeMore() {
    wx.navigateTo({ url: "/pages/notices-list/index" });
  },
  goNoticeDetail(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/notice-detail/index?id=${id}` });
  },
  onDishTap(e) {
    const dishIndex = Number(e.currentTarget.dataset.dishIndex);
    const item = (this.data.menuDishes || []).find((x) => x.dishIndex === dishIndex);
    if (!item) {
      return;
    }
    if (item.myScore > 0) {
      wx.showToast({ title: "已评分，不可修改", icon: "none" });
      return;
    }
    if (!this.data.menuVersion) {
      wx.showToast({ title: "暂无可评菜单", icon: "none" });
      return;
    }
    const title = `「${item.day || "餐次"}」${(item.dish || "").slice(0, 40)}`;
    this.setData({
      showRatingModal: true,
      ratingModalDishIndex: dishIndex,
      ratingModalTitle: title,
      ratingModalSelected: 5
    });
  },
  onModalStarTap(e) {
    const score = Number(e.currentTarget.dataset.score);
    if (score >= 1 && score <= 5) {
      this.setData({ ratingModalSelected: score });
    }
  },
  onCloseRatingModal() {
    this.setData({ showRatingModal: false });
  },
  noop() {},
  async onConfirmRating() {
    const { ratingModalDishIndex, ratingModalSelected } = this.data;
    if (ratingModalDishIndex < 0) {
      return;
    }
    try {
      await submitMenuRating({
        dishIndex: ratingModalDishIndex,
        score: ratingModalSelected
      });
      this.setData({ showRatingModal: false });
      wx.showToast({ title: "已提交", icon: "success" });
      await this.fetchData();
    } catch (err) {}
  },
  goMenuEdit() {
    wx.navigateTo({ url: "/pages/menu-edit/index" });
  },
  async onQuickServiceTap(e) {
    const item = e.currentTarget.dataset.item;
    if (!item || item.status === "disabled") {
      wx.showToast({ title: "该服务暂不可用", icon: "none" });
      return;
    }
    try {
      const data = await submitApplyOrder({
        serviceCode: item.code,
        title: `${item.name}申请`,
        formData: { remark: "小程序快捷提交" }
      });
      wx.showToast({ title: `已提交 ${data.orderNo}`, icon: "none" });
    } catch (err) {}
  }
});
