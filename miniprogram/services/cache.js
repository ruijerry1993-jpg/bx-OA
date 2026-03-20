/**
 * 本地缓存管理器
 * 提供统一的数据缓存接口，支持内存缓存和持久化存储
 */

const CACHE_PREFIX = 'bx_oa_cache_';
const DEFAULT_TTL = 5 * 60 * 1000; // 默认5分钟缓存
const MAX_CACHE_SIZE = 1024 * 1024 * 5; // 最大5MB缓存

class CacheManager {
  constructor() {
    this.memoryCache = new Map();
    this.stats = {
      hits: 0,
      misses: 0,
      stores: 0,
      evictions: 0
    };
  }

  /**
   * 设置缓存
   * @param {string} key - 缓存键
   * @param {any} data - 缓存数据
   * @param {number} ttl - 缓存时间（毫秒），默认5分钟
   * @returns {boolean} 是否设置成功
   */
  set(key, data, ttl = DEFAULT_TTL) {
    const cacheKey = CACHE_PREFIX + key;
    const cacheData = {
      data,
      expireAt: Date.now() + ttl,
      timestamp: Date.now(),
      size: this.estimateSize(data)
    };

    try {
      // 检查缓存大小，避免超过限制
      if (!this.checkStorageSize(cacheData.size)) {
        this.evictOldest();
      }

      // 内存缓存
      this.memoryCache.set(cacheKey, cacheData);
      
      // 持久化存储
      wx.setStorageSync(cacheKey, cacheData);
      
      this.stats.stores++;
      return true;
    } catch (error) {
      console.warn('[Cache] 缓存设置失败:', error);
      return false;
    }
  }

  /**
   * 获取缓存
   * @param {string} key - 缓存键
   * @returns {any|null} 缓存数据或null
   */
  get(key) {
    const cacheKey = CACHE_PREFIX + key;
    const now = Date.now();

    // 首先检查内存缓存
    if (this.memoryCache.has(cacheKey)) {
      const cached = this.memoryCache.get(cacheKey);
      if (cached.expireAt > now) {
        this.stats.hits++;
        return cached.data;
      } else {
        // 内存缓存过期，清理
        this.memoryCache.delete(cacheKey);
      }
    }

    // 检查持久化存储
    try {
      const cached = wx.getStorageSync(cacheKey);
      if (cached && cached.expireAt > now) {
        // 更新内存缓存
        this.memoryCache.set(cacheKey, cached);
        this.stats.hits++;
        return cached.data;
      } else {
        // 存储缓存过期，清理
        wx.removeStorageSync(cacheKey);
      }
    } catch (error) {
      console.warn('[Cache] 缓存读取失败:', error);
    }

    this.stats.misses++;
    return null;
  }

  /**
   * 删除缓存
   * @param {string} key - 缓存键
   * @returns {boolean} 是否删除成功
   */
  remove(key) {
    const cacheKey = CACHE_PREFIX + key;
    
    try {
      this.memoryCache.delete(cacheKey);
      wx.removeStorageSync(cacheKey);
      return true;
    } catch (error) {
      console.warn('[Cache] 缓存删除失败:', error);
      return false;
    }
  }

  /**
   * 清空所有缓存
   */
  clear() {
    try {
      this.memoryCache.clear();
      
      const keys = wx.getStorageInfoSync().keys || [];
      keys.forEach(key => {
        if (key.startsWith(CACHE_PREFIX)) {
          wx.removeStorageSync(key);
        }
      });
      
      this.stats = {
        hits: 0,
        misses: 0,
        stores: 0,
        evictions: 0
      };
      
      return true;
    } catch (error) {
      console.warn('[Cache] 缓存清空失败:', error);
      return false;
    }
  }

  /**
   * 获取缓存统计信息
   * @returns {object} 统计信息
   */
  getStats() {
    const memorySize = Array.from(this.memoryCache.values())
      .reduce((sum, item) => sum + (item.size || 0), 0);
    
    return {
      ...this.stats,
      memoryCacheSize: this.memoryCache.size,
      memorySizeBytes: memorySize,
      hitRate: this.stats.hits + this.stats.misses > 0 
        ? (this.stats.hits / (this.stats.hits + this.stats.misses)).toFixed(3) 
        : 0
    };
  }

  /**
   * 批量获取缓存
   * @param {string[]} keys - 缓存键数组
   * @returns {object} 缓存数据对象
   */
  mget(keys) {
    const result = {};
    keys.forEach(key => {
      result[key] = this.get(key);
    });
    return result;
  }

  /**
   * 设置带回调的缓存（缓存未命中时自动获取）
   * @param {string} key - 缓存键
   * @param {function} fetchFunc - 数据获取函数
   * @param {number} ttl - 缓存时间
   * @returns {Promise<any>} 数据
   */
  async getOrSet(key, fetchFunc, ttl = DEFAULT_TTL) {
    const cached = this.get(key);
    if (cached !== null) {
      return cached;
    }

    try {
      const data = await fetchFunc();
      this.set(key, data, ttl);
      return data;
    } catch (error) {
      console.warn(`[Cache] 获取数据失败 (${key}):`, error);
      throw error;
    }
  }

  // ========== 私有方法 ==========

  /**
   * 估算数据大小
   * @private
   */
  estimateSize(data) {
    try {
      const json = JSON.stringify(data);
      return json.length * 2; // UTF-16估算
    } catch {
      return 1024; // 默认1KB
    }
  }

  /**
   * 检查存储空间
   * @private
   */
  checkStorageSize(newSize) {
    try {
      const info = wx.getStorageInfoSync();
      const usedSize = info.currentSize || 0;
      return usedSize + newSize <= MAX_CACHE_SIZE;
    } catch {
      return true; // 无法检查时假设空间足够
    }
  }

  /**
   * 淘汰最旧的缓存
   * @private
   */
  evictOldest() {
    try {
      const keys = wx.getStorageInfoSync().keys || [];
      const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX));
      
      if (cacheKeys.length === 0) return;
      
      // 找到最旧的缓存
      let oldestKey = null;
      let oldestTime = Infinity;
      
      cacheKeys.forEach(key => {
        try {
          const cached = wx.getStorageSync(key);
          if (cached && cached.timestamp < oldestTime) {
            oldestTime = cached.timestamp;
            oldestKey = key;
          }
        } catch {
          // 忽略读取错误的缓存
        }
      });
      
      if (oldestKey) {
        wx.removeStorageSync(oldestKey);
        this.memoryCache.delete(oldestKey);
        this.stats.evictions++;
      }
    } catch (error) {
      console.warn('[Cache] 缓存淘汰失败:', error);
    }
  }
}

// 创建单例实例
const cacheManager = new CacheManager();

module.exports = cacheManager;