const { listServices } = require("../../services/service");
const { submitApplyOrder } = require("../../services/apply");

function findServiceByCode(list, code) {
  if (!code || !list || !list.length) return null;
  return list.find((x) => x.code === code) || null;
}

Page({
  data: {
    services: [],
    loading: false,
    error: null,
    isEmpty: false,
    retryCount: 0,
    maxRetries: 3
  },
  
  onShow() {
    this.loadServices();
  },
  
  onPullDownRefresh() {
    // 下拉刷新
    this.loadServices().finally(() => {
      wx.stopPullDownRefresh();
    });
  },
  
  async loadServices() {
    // 如果已经在加载中，避免重复加载
    if (this.data.loading && this.data.retryCount === 0) {
      return;
    }
    
    this.setData({ 
      loading: true, 
      error: null,
      isEmpty: false 
    });
    
    try {
      const app = getApp();
      const userReady = await app.ensureUserReady();
      
      if (!userReady) {
        wx.showToast({ 
          title: "请先完成用户认证", 
          icon: "none",
          duration: 3000
        });
        this.setData({ 
          loading: false,
          error: "用户未认证，请先登录"
        });
        return;
      }
      
      // 添加重试机制
      const list = await listServices();
      
      if (!list || list.length === 0) {
        this.setData({ 
          services: [],
          isEmpty: true,
          loading: false,
          retryCount: 0
        });
        
        // 空状态提示
        setTimeout(() => {
          if (this.data.isEmpty) {
            wx.showToast({
              title: "暂无可用服务",
              icon: "none"
            });
          }
        }, 500);
        
        return;
      }
      
      this.setData({ 
        services: list,
        loading: false,
        isEmpty: false,
        retryCount: 0
      });
      
    } catch (err) {
      console.error("[hall] loadServices", err);
      
      const retryCount = this.data.retryCount + 1;
      const maxRetries = this.data.maxRetries;
      
      if (retryCount < maxRetries) {
        // 自动重试
        this.setData({ 
          loading: false,
          error: `加载失败，${maxRetries - retryCount}秒后重试...`,
          retryCount
        });
        
        setTimeout(() => {
          this.loadServices();
        }, 3000);
        
      } else {
        // 达到最大重试次数，显示错误
        this.setData({ 
          loading: false,
          error: err.message || "服务加载失败，请检查网络或联系管理员",
          retryCount: 0
        });
        
        // 显示重试按钮
        setTimeout(() => {
          if (this.data.error) {
            wx.showModal({
              title: "加载失败",
              content: this.data.error,
              confirmText: "重试",
              cancelText: "取消",
              success: (res) => {
                if (res.confirm) {
                  this.loadServices();
                }
              }
            });
          }
        }, 1000);
      }
    }
  },
  
  // 手动重试
  onRetryTap() {
    this.loadServices();
  },
  async onServiceTap(e) {
    const code = e.currentTarget.dataset.code;
    const item = findServiceByCode(this.data.services, code);
    if (!item || item.status === "disabled") {
      wx.showToast({ title: "该服务暂不可用", icon: "none" });
      return;
    }
    try {
      const data = await submitApplyOrder({
        serviceCode: item.code,
        title: `${item.name}申请`,
        formData: {
          remark: "小程序快捷提交"
        }
      });
      wx.showToast({ title: `已提交 ${data.orderNo}`, icon: "none" });
    } catch (err) {}
  }
});
