function required(value, name) {
  if (value === undefined || value === null || value === "") {
    throw new Error(`${name}不能为空`);
  }
}

function oneOf(value, enumValues, name) {
  if (!enumValues.includes(value)) {
    throw new Error(`${name}取值非法`);
  }
}

function pageLimit(pageSize) {
  if (pageSize > 50) {
    throw new Error("pageSize不能超过50");
  }
}

module.exports = {
  required,
  oneOf,
  pageLimit
};
