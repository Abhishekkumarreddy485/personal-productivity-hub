function parsePagination(query, options = {}) {
  const defaultLimit = options.defaultLimit || 20;
  const maxLimit = options.maxLimit || 100;
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    maxLimit,
    Math.max(1, Number.parseInt(query.limit, 10) || defaultLimit)
  );

  return { page, limit, skip: (page - 1) * limit };
}

exports.parsePagination = parsePagination;
exports.getPagination = (page = 1, limit = 20) =>
  parsePagination({ page, limit });
