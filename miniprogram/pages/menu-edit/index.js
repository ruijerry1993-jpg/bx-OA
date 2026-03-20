const { getHomeDashboard } = require("../../services/home");
const { updateWeekMenu } = require("../../services/menu");

Page({
  data: {
    menuRange: "",
    weekMenu: []
  },
  onShow() {
    const app = getApp();
    app.ensureUserReady().then((ready) => {
      if (!ready) return;
      const s = app.globalData.authState || {};
      if (!s.canEditMenu) {
        wx.showToast({ title: "无编辑权限", icon: "none" });
        setTimeout(() => wx.navigateBack(), 400);
        return;
      }
      this.loadMenu();
    });
  },
  async loadMenu() {
    try {
      const data = await getHomeDashboard();
      const weekMenu = (data.weekMenu && data.weekMenu.length
        ? data.weekMenu
        : [{ day: "周一", dish: "" }]) || [{ day: "周一", dish: "" }];
      this.setData({
        menuRange: data.menuRange || "",
        weekMenu
      });
    } catch (err) {}
  },
  onRangeInput(e) {
    this.setData({ menuRange: e.detail.value });
  },
  onDayInput(e) {
    const i = e.currentTarget.dataset.index;
    const key = `weekMenu[${i}].day`;
    this.setData({ [key]: e.detail.value });
  },
  onDishInput(e) {
    const i = e.currentTarget.dataset.index;
    const key = `weekMenu[${i}].dish`;
    this.setData({ [key]: e.detail.value });
  },
  onAddRow() {
    const weekMenu = (this.data.weekMenu || []).concat([{ day: "", dish: "" }]);
    this.setData({ weekMenu });
  },
  onRemoveRow(e) {
    const i = e.currentTarget.dataset.index;
    const weekMenu = (this.data.weekMenu || []).filter((_, j) => j !== i);
    this.setData({ weekMenu: weekMenu.length ? weekMenu : [{ day: "", dish: "" }] });
  },
  async onSave() {
    const { menuRange, weekMenu } = this.data;
    if (!String(menuRange).trim()) {
      wx.showToast({ title: "请填写周期说明", icon: "none" });
      return;
    }
    const rows = (weekMenu || []).filter((r) => String(r.day || "").trim() || String(r.dish || "").trim());
    if (!rows.length) {
      wx.showToast({ title: "请至少填写一行菜品", icon: "none" });
      return;
    }
    try {
      await updateWeekMenu({
        menuRange: menuRange.trim(),
        weekMenu: rows
      });
      wx.showToast({ title: "已保存", icon: "success" });
      setTimeout(() => wx.navigateBack(), 500);
    } catch (err) {}
  }
});
