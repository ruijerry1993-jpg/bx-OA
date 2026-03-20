// 云函数调试页面
const { callCloud } = require('../../services/cloud');
const cache = require('../../services/cache');

Page({
  data: {
    testResults: [],
    loading: false,
    cacheStats: null,
    currentTab: 'cloud' // cloud, cache, performance
  },

  onLoad() {
    console.log('[debug] 调试页面加载');
    this.loadCacheStats();
  },

  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
    
    if (tab === 'cache') {
      this.loadCacheStats();
    }
  },

  // 加载缓存统计
  loadCacheStats() {
    const stats = cache.getStats();
    this.setData({ cacheStats: stats });
  },

  // 测试云函数
  async testCloudFunctions() {
    this.setData({ loading: true, testResults: [] });
    console.log('[debug] 开始测试云函数');

    const functionsToTest = [
      { name: 'loginByCode', params: {}, cacheKey: 'login_status' },
      { name: 'listServices', params: { page: 1, pageSize: 10 }, cacheKey: 'services_page_1' },
      { name: 'listNotices', params: { page: 1, pageSize: 10 }, cacheKey: 'notices_page_1' },
      { name: 'homeDashboard', params: {}, cacheKey: 'dashboard_data' }
    ];

    for (const func of functionsToTest) {
      try {
        console.log(`[debug] 测试 ${func.name}...`);
        
        // 测试缓存获取
        const cached = cache.get(func.cacheKey);
        const cacheStatus = cached ? '✅ 缓存命中' : '⭕ 缓存未命中';
        
        // 执行云函数调用
        const result = await callCloud(func.name, func.params, { 
          loadingText: `测试${func.name}...`,
          skipLoading: true,
          retryCount: 1
        });
        
        // 缓存结果
        if (result) {
          cache.set(func.cacheKey, result, 2 * 60 * 1000); // 2分钟缓存
        }
        
        const resultText = Array.isArray(result) 
          ? `成功: ${result.length} 条数据 (${cacheStatus})` 
          : `成功: ${JSON.stringify(result).slice(0, 100)}... (${cacheStatus})`;
        
        this.data.testResults.push({
          name: func.name,
          status: '✅ 成功',
          result: resultText,
          time: new Date().toLocaleTimeString()
        });
        
      } catch (error) {
        console.error(`[debug] ${func.name} 失败:`, error);
        
        const errorMsg = error.errMsg || error.message || JSON.stringify(error);
        this.data.testResults.push({
          name: func.name,
          status: '❌ 失败',
          result: errorMsg.slice(0, 200),
          time: new Date().toLocaleTimeString()
        });
      }
      
      this.setData({ testResults: this.data.testResults });
    }
    
    this.setData({ loading: false });
    this.loadCacheStats();
    console.log('[debug] 测试完成', this.data.testResults);
  },

  // 缓存操作
  clearCache() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有缓存吗？',
      success: (res) => {
        if (res.confirm) {
          cache.clear();
          this.loadCacheStats();
          wx.showToast({ title: '缓存已清空' });
        }
      }
    });
  },

  testCachePerformance() {
    const testData = {
      string: '测试字符串数据',
      number: 12345,
      array: [1, 2, 3, 4, 5],
      object: { name: '测试', value: '数据' },
      nested: { level1: { level2: { level3: '深层数据' } } }
    };

    // 测试写入性能
    const writeStart = Date.now();
    for (let i = 0; i < 10; i++) {
      cache.set(`test_key_${i}`, testData, 60000);
    }
    const writeTime = Date.now() - writeStart;

    // 测试读取性能
    const readStart = Date.now();
    for (let i = 0; i < 10; i++) {
      cache.get(`test_key_${i}`);
    }
    const readTime = Date.now() - readStart;

    wx.showModal({
      title: '缓存性能测试',
      content: `写入10条: ${writeTime}ms\n读取10条: ${readTime}ms\n平均写入: ${(writeTime/10).toFixed(2)}ms\n平均读取: ${(readTime/10).toFixed(2)}ms`,
      showCancel: false
    });

    this.loadCacheStats();
  },

  copyResults() {
    const text = this.data.testResults.map(r => 
      `${r.name}: ${r.status}\n${r.result}\n`
    ).join('\n');
    
    wx.setClipboardData({
      data: text,
      success: () => wx.showToast({ title: '已复制到剪贴板' })
    });
  }
});