const cloud = require("wx-server-sdk");
const { ok, fail } = require("./_shared/response");
const logger = require("./_shared/logger");
const { listServicesForApi } = require("./_shared/serviceDocs");
const requestLogger = require("./_shared/requestLogger");

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const log = requestLogger("listServices", event);
  
  try {
    // 分页参数处理
    const page = Math.max(1, Number(event.page) || 1);
    const pageSize = Math.min(50, Math.max(10, Number(event.pageSize) || 20));
    const skip = (page - 1) * pageSize;
    
    // 查询启用状态的服务
    const query = db.collection("services")
      .where({ 
        status: db.command.in(["enabled", 1, true, "1", "true"]) 
      })
      .orderBy("sortNo", "asc");
    
    // 获取数据
    const [dataRes, countRes] = await Promise.all([
      query.skip(skip).limit(pageSize).get(),
      query.count()
    ]);
    
    // 数据处理
    const services = listServicesForApi(dataRes.data || []);
    
    const result = ok({
      list: services,
      total: countRes.total || 0,
      page,
      pageSize,
      totalPages: Math.ceil((countRes.total || 0) / pageSize)
    });
    
    log.end(result);
    return result;
    
  } catch (err) {
    logger.error("listServices", err);
    log.error(err);
    
    // 提供更具体的错误信息
    let errorCode = 50001;
    let errorMessage = "服务查询失败，请稍后重试";
    
    if (err.errCode === -502001) {
      errorCode = 50002;
      errorMessage = "数据库连接失败，请联系管理员";
    } else if (err.errCode === -502005) {
      errorCode = 50003;
      errorMessage = "查询超时，请稍后重试";
    }
    
    return fail(errorCode, errorMessage);
  }
};
