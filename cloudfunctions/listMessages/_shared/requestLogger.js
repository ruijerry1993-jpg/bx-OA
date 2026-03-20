/**
 * 请求日志中间件
 * 记录云函数请求的开始、结束和错误信息
 */

const logger = require('./logger');

module.exports = function requestLogger(funcName, event) {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();
  
  // 安全处理用户信息
  const user = event.userInfo || {};
  const openid = user.openId ? '***' + (user.openId.slice(-4) || '') : 'anonymous';
  
  // 记录请求开始
  logger.info(`${funcName} 开始处理`, {
    timestamp,
    openid,
    eventType: event.$url ? 'HTTP' : '云函数',
    paramsSize: JSON.stringify(event).length
  });
  
  return {
    // 请求成功结束
    end: (result) => {
      const duration = Date.now() - startTime;
      const resultCode = result && result.code;
      const success = resultCode === 0;
      
      logger.info(`${funcName} 处理完成`, {
        duration: `${duration}ms`,
        resultCode,
        success,
        dataSize: result && result.data ? JSON.stringify(result.data).length : 0
      });
    },
    
    // 请求失败
    error: (error) => {
      const duration = Date.now() - startTime;
      const errorCode = error && error.errCode;
      const errorMessage = error && error.message;
      
      logger.error(`${funcName} 处理失败`, {
        duration: `${duration}ms`,
        errorCode,
        errorMessage: errorMessage || '未知错误',
        stack: error && error.stack ? error.stack.substring(0, 200) : '无堆栈信息'
      });
    },
    
    // 记录业务日志
    log: (action, data) => {
      logger.info(`${funcName}: ${action}`, {
        timestamp: new Date().toISOString(),
        data: typeof data === 'object' ? JSON.stringify(data).slice(0, 200) : String(data)
      });
    }
  };
};