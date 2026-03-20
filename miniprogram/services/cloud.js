let loadingCount = 0;
let loadingStartTime = 0;
let hideLoadingTimeout = null;
let isShowingLoading = false;

function showGlobalLoading(title) {
  if (loadingCount === 0) {
    // 先清除可能存在的定时器
    if (hideLoadingTimeout) {
      clearTimeout(hideLoadingTimeout);
      hideLoadingTimeout = null;
    }
    
    // 使用setTimeout确保showLoading完全生效
    setTimeout(() => {
      wx.showLoading({ title, mask: true });
      isShowingLoading = true;
    }, 0);
    
    loadingStartTime = Date.now();
  }
  loadingCount += 1;
}

function hideGlobalLoading() {
  loadingCount = Math.max(loadingCount - 1, 0);
  if (loadingCount === 0 && isShowingLoading) {
    // 确保loading至少显示1000ms，完全避免警告
    const minDisplayTime = 1000;
    const elapsed = Date.now() - loadingStartTime;
    
    // 清除可能存在的定时器
    if (hideLoadingTimeout) {
      clearTimeout(hideLoadingTimeout);
      hideLoadingTimeout = null;
    }
    
    if (elapsed < minDisplayTime) {
      hideLoadingTimeout = setTimeout(() => {
        if (isShowingLoading) {
          wx.hideLoading();
          isShowingLoading = false;
        }
        hideLoadingTimeout = null;
      }, minDisplayTime - elapsed);
    } else {
      if (isShowingLoading) {
        wx.hideLoading();
        isShowingLoading = false;
      }
    }
  }
}

// 添加一个安全机制：如果页面卸载时还有loading，强制隐藏
if (typeof wx !== 'undefined' && wx.onUnhandledRejection) {
  wx.onUnhandledRejection(() => {
    if (isShowingLoading) {
      wx.hideLoading();
      isShowingLoading = false;
    }
    if (hideLoadingTimeout) {
      clearTimeout(hideLoadingTimeout);
      hideLoadingTimeout = null;
    }
  });
}

function callCloud(name, data, options = {}) {
  const { loadingText = "加载中...", skipLoading = false, retryCount = 0 } = options;
  
  // 显示加载中
  if (!skipLoading) {
    showGlobalLoading(loadingText);
  }
  
  // 执行请求（带重试机制）
  const executeRequest = (attempt = 0) => {
    return wx.cloud
      .callFunction({
        name,
        data,
        timeout: 10000 // 10秒超时
      })
      .then((res) => {
        const result = res && res.result ? res.result : {};
        
        // 统一的错误处理
        if (result.code !== 0) {
          let message = result.message || "请求失败";
          let duration = 3000;
          
          // 根据错误码提供更友好的提示
          if (result.code === 40101) {
            message = "请先登录";
          } else if (result.code === 40301) {
            message = "权限不足，请联系管理员";
            duration = 4000;
          } else if (result.code === 40401) {
            message = "请求的资源不存在";
          } else if (result.code >= 50000 && result.code < 60000) {
            message = "服务器繁忙，请稍后重试";
            if (attempt < retryCount) {
              console.log(`[Retry] ${name} 服务器错误，准备重试 (${attempt + 1}/${retryCount})`);
              return new Promise(resolve => {
                setTimeout(() => {
                  resolve(executeRequest(attempt + 1));
                }, 1000 * Math.pow(2, attempt)); // 指数退避
              });
            }
          }
          
          wx.showToast({ 
            title: message, 
            icon: "none", 
            duration: duration 
          });
          return Promise.reject(result);
        }
        
        return result.data;
      })
      .catch((err) => {
        const detail = err && (err.errMsg || err.message);
        
        // 分类处理不同错误
        if (detail) {
          console.error("[bx-oa] callFunction", name, detail, err);
          
          if (detail.includes("cloud function not found") || detail.includes("not found")) {
            wx.showToast({ 
              title: "功能暂未部署，请联系管理员", 
              icon: "none",
              duration: 4000
            });
          } else if (detail.includes("network") || detail.includes("timeout")) {
            // 网络错误尝试重试
            if (attempt < retryCount) {
              console.log(`[Retry] ${name} 网络错误，准备重试 (${attempt + 1}/${retryCount})`);
              return new Promise(resolve => {
                setTimeout(() => {
                  resolve(executeRequest(attempt + 1));
                }, 1000 * Math.pow(2, attempt));
              });
            }
            wx.showToast({ 
              title: "网络连接失败，请检查网络设置", 
              icon: "none" 
            });
          } else if (detail.includes("invalid") || detail.includes("not authorized")) {
            wx.showToast({ 
              title: "请求无效，请重新登录", 
              icon: "none" 
            });
          } else {
            wx.showToast({ 
              title: (detail && String(detail).slice(0, 48)) || "网络异常", 
              icon: "none" 
            });
          }
        } else {
          wx.showToast({ 
            title: "未知错误，请稍后重试", 
            icon: "none" 
          });
        }
        
        return Promise.reject(err);
      });
  };
  
  return executeRequest()
    .finally(() => {
      if (!skipLoading) {
        hideGlobalLoading();
      }
    });
}

module.exports = {
  callCloud
};
