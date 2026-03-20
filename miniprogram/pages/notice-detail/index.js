const { getNotice } = require("../../services/notices");

Page({
  data: {
    detail: null,
    loading: true
  },
  onLoad(options) {
    const id = options.id;
    if (!id) {
      this.setData({ loading: false });
      return;
    }
    this.load(id);
  },
  async load(id) {
    try {
      const detail = await getNotice({ noticeId: id });
      this.setData({ detail, loading: false });
    } catch (err) {
      this.setData({ loading: false });
    }
  }
});
