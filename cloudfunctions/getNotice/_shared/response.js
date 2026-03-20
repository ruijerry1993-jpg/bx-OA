const errorCodes = require('./errorCodes');

function base(code, message, data, requestId) {
  return {
    code,
    message: message || errorCodes.getErrorMessage(code),
    data: data || null,
    requestId: requestId || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    success: code === 0
  };
}

function ok(data, requestId) {
  return base(0, "操作成功", data, requestId);
}

function fail(code, message, requestId) {
  // 如果提供了错误码但没有消息，使用错误码对应的默认消息
  const errorMessage = message || errorCodes.getErrorMessage(code);
  return base(code, errorMessage, null, requestId);
}

// 快捷方法
function success(data, requestId) {
  return ok(data, requestId);
}

function unauthorized(message, requestId) {
  return fail(errorCodes.UNAUTHORIZED, message, requestId);
}

function forbidden(message, requestId) {
  return fail(errorCodes.FORBIDDEN, message, requestId);
}

function notFound(message, requestId) {
  return fail(errorCodes.NOT_FOUND, message, requestId);
}

function validationError(message, requestId) {
  return fail(errorCodes.VALIDATION_ERROR, message, requestId);
}

function internalError(message, requestId) {
  return fail(errorCodes.INTERNAL_ERROR, message, requestId);
}

function databaseError(message, requestId) {
  return fail(errorCodes.DATABASE_ERROR, message, requestId);
}

function serviceUnavailable(message, requestId) {
  return fail(errorCodes.SERVICE_UNAVAILABLE, message, requestId);
}

module.exports = {
  // 基础方法
  ok,
  fail,
  base,
  
  // 快捷方法
  success,
  unauthorized,
  forbidden,
  notFound,
  validationError,
  internalError,
  databaseError,
  serviceUnavailable,
  
  // 错误码常量
  errorCodes
};
