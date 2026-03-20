/**
 * 统一错误码规范
 * 
 * 错误码格式: XXYYY
 * - XX: 错误分类 (40: 客户端错误, 50: 服务器错误)
 * - YYY: 具体错误编号
 * 
 * 成功码: 0
 */

module.exports = {
  // ========== 成功 ==========
  SUCCESS: 0,
  
  // ========== 客户端错误 (40xxx) ==========
  
  // 认证错误 (401xx)
  UNAUTHORIZED: 40101,          // 未登录
  TOKEN_EXPIRED: 40102,         // Token过期
  INVALID_TOKEN: 40103,         // Token无效
  LOGIN_FAILED: 40104,          // 登录失败
  
  // 权限错误 (403xx)
  FORBIDDEN: 40301,             // 权限不足
  NO_PERMISSION: 40302,         // 无操作权限
  REGISTRATION_PENDING: 40303,  // 注册审核中
  REGISTRATION_REJECTED: 40304, // 注册被拒绝
  
  // 资源不存在 (404xx)
  NOT_FOUND: 40401,             // 资源不存在
  RESOURCE_GONE: 40402,         // 资源已删除
  USER_NOT_FOUND: 40403,        // 用户不存在
  SERVICE_NOT_FOUND: 40404,     // 服务不存在
  
  // 参数错误 (422xx)
  VALIDATION_ERROR: 42201,      // 参数验证失败
  MISSING_PARAM: 42202,         // 缺少必要参数
  INVALID_PARAM: 42203,         // 参数无效
  DUPLICATE_DATA: 42204,        // 数据重复
  
  // 请求限制 (429xx)
  TOO_MANY_REQUESTS: 42901,     // 请求过于频繁
  RATE_LIMIT_EXCEEDED: 42902,   // 频率限制
  
  // ========== 服务器错误 (50xxx) ==========
  
  // 内部错误 (500xx)
  INTERNAL_ERROR: 50001,        // 内部服务器错误
  DATABASE_ERROR: 50002,        // 数据库错误
  THIRD_PARTY_ERROR: 50003,     // 第三方服务错误
  CONFIG_ERROR: 50004,          // 配置错误
  
  // 服务不可用 (503xx)
  SERVICE_UNAVAILABLE: 50301,   // 服务暂时不可用
  MAINTENANCE: 50302,           // 系统维护中
  DATABASE_UNAVAILABLE: 50303,  // 数据库不可用
  
  // 超时错误 (504xx)
  TIMEOUT: 50401,               // 请求超时
  DATABASE_TIMEOUT: 50402,      // 数据库超时
  
  // ========== 业务错误 (60xxx) ==========
  
  // 用户相关 (601xx)
  USER_DISABLED: 60101,         // 用户被禁用
  USER_SUSPENDED: 60102,        // 用户被暂停
  
  // 服务相关 (602xx)
  SERVICE_DISABLED: 60201,      // 服务已禁用
  SERVICE_MAINTENANCE: 60202,   // 服务维护中
  
  // 订单相关 (603xx)
  ORDER_CREATE_FAILED: 60301,   // 订单创建失败
  ORDER_UPDATE_FAILED: 60302,   // 订单更新失败
  ORDER_NOT_PAID: 60303,        // 订单未支付
  
  // ========== 错误码映射 ==========
  getErrorMessage: function(code) {
    const messages = {
      0: "操作成功",
      
      // 401xx
      40101: "请先登录",
      40102: "登录已过期，请重新登录",
      40103: "登录信息无效",
      40104: "登录失败，请检查账号密码",
      
      // 403xx
      40301: "权限不足，无法访问",
      40302: "无操作权限",
      40303: "注册审核中，请耐心等待",
      40304: "注册申请被拒绝，请联系管理员",
      
      // 404xx
      40401: "请求的资源不存在",
      40402: "资源已被删除",
      40403: "用户不存在",
      40404: "服务不存在",
      
      // 422xx
      42201: "参数验证失败",
      42202: "缺少必要参数",
      42203: "参数无效",
      42204: "数据已存在，请勿重复提交",
      
      // 429xx
      42901: "请求过于频繁，请稍后再试",
      42902: "操作频率过高，请稍后再试",
      
      // 500xx
      50001: "服务器内部错误",
      50002: "数据库操作失败",
      50003: "第三方服务异常",
      50004: "系统配置错误",
      
      // 503xx
      50301: "服务暂时不可用",
      50302: "系统维护中，请稍后再试",
      50303: "数据库连接失败",
      
      // 504xx
      50401: "请求超时，请稍后重试",
      50402: "数据库操作超时",
      
      // 601xx
      60101: "用户账号已被禁用",
      60102: "用户账号已被暂停",
      
      // 602xx
      60201: "该服务已暂时关闭",
      60202: "服务维护中，请稍后再试",
      
      // 603xx
      60301: "订单创建失败",
      60302: "订单更新失败",
      60303: "订单尚未支付",
    };
    
    return messages[code] || `未知错误 (${code})`;
  },
  
  // 判断是否应该重试的错误码
  shouldRetry: function(code) {
    const retryCodes = [
      50001, 50002, 50003,  // 服务器内部错误
      50301, 50302, 50303,  // 服务不可用
      50401, 50402,         // 超时错误
    ];
    return retryCodes.includes(code);
  },
  
  // 判断是否需要重新登录的错误码
  shouldRelogin: function(code) {
    const reloginCodes = [
      40101, 40102, 40103,  // 认证错误
    ];
    return reloginCodes.includes(code);
  },
  
  // 判断是否权限错误的错误码
  isPermissionError: function(code) {
    return code >= 40301 && code < 40400;
  },
  
  // 判断是否客户端错误的错误码
  isClientError: function(code) {
    return code >= 40000 && code < 50000;
  },
  
  // 判断是否服务器错误的错误码
  isServerError: function(code) {
    return code >= 50000 && code < 60000;
  }
};