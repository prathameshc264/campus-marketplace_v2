import ApiError from "../utils/ApiError.js";

const maxOffset = 10000;

function parsePositiveInteger(value, name, fallback, maxValue) {
  if (value === undefined) {
    return fallback;
  }

  if (typeof value !== "string" || value.trim() === "") {
    throw new ApiError(400, `${name} must be an integer between 1 and ${maxValue}.`);
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > maxValue) {
    throw new ApiError(400, `${name} must be an integer between 1 and ${maxValue}.`);
  }

  return parsed;
}

export function parsePaginationQuery(query) {
  const page = parsePositiveInteger(query.page, "page", 1, 1000000);
  const limit = parsePositiveInteger(query.limit, "limit", 20, 50);

  if ((page - 1) * limit > maxOffset) {
    throw new ApiError(400, "Requested page is too deep; narrow the results or use a smaller page.");
  }

  return { page, limit };
}
