function info(action, payload) {
  console.log(`[INFO] ${action}`, payload || {});
}

function error(action, err) {
  console.error(`[ERROR] ${action}`, {
    message: err && err.message,
    stack: err && err.stack
  });
}

module.exports = {
  info,
  error
};
