const { listNotices } = require("../../services/notices");

Page({
  data: {
    list: [],
    total: 0,
    page: 1,
    pageSize: 30,
    loading: true,
    hasMore: false
  },
  onShow() {
    const app = getApp();
    app.ensureUserReady().then((ready) => {
      if (ready) {
        this.setData({ page: 1, list: [] });
        this.loadPage(1);
      }
    });
  },
  async loadPage(page) {
    this.setData({ loading: true });
    try {
      const res = await listNotices({ page, pageSize: this.data.pageSize });
      const chunk = res.list || [];
      const list = page === 1 ? chunk : (this.data.list || []).concat(chunk);
      const total = res.total || 0;
      this.setData({
        list,
        total,
        page,
        hasMore: list.length < total,
        loading: false
      });
    } catch (err) {
      this.setData({ loading: false });
    }
  },
  onReachBottom() {
    if (!this.data.hasMore || this.data.loading) return;
    const next = this.data.page + 1;
    this.loadPage(next);
  },
  onNoticeTap(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/notice-detail/index?id=${id}` });
  }
});
