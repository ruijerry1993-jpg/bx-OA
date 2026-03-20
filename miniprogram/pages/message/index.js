const { listMessages, readMessages } = require("../../services/message");

Page({
  data: {
    tabs: ["all", "todo", "done", "notice"],
    tabLabels: {
      all: "全部",
      todo: "待办",
      done: "已办",
      notice: "通知"
    },
    currentTab: "all",
    list: [],
    pageNo: 1,
    pageSize: 20,
    total: 0
  },
  onShow() {
    const app = getApp();
    app.ensureUserReady().then((ready) => {
      if (ready) {
        this.fetchList();
      }
    });
  },
  async fetchList() {
    const { currentTab, pageNo, pageSize } = this.data;
    try {
      const data = await listMessages({ tab: currentTab, pageNo, pageSize });
      this.setData({
        list: data.list || [],
        total: data.total || 0
      });
    } catch (err) {}
  },
  onSwitchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab, pageNo: 1 });
    this.fetchList();
  },
  async onReadAll() {
    const ids = this.data.list.filter((x) => x.unread).map((x) => x.id);
    if (!ids.length) {
      wx.showToast({ title: "没有未读消息", icon: "none" });
      return;
    }
    try {
      await readMessages(ids);
      this.fetchList();
    } catch (err) {}
  }
});
