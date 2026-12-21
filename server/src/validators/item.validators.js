import ApiError from "../utils/ApiError.js";
import { parsePaginationQuery } from "./pagination.validators.js";

const allowedConditions = new Set(["new", "like-new", "good", "fair"]);
const allowedListStatuses = new Set(["active", "sold"]);
const itemSorts = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
};
const editableItemFields = new Set([
  "title",
  "description",
  "price",
  "category",
  "condition",
  "images",
]);

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isUploadedImagePath(value) {
  return /^\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/i.test(value);
}

function validateItemFields(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "A JSON object is required.";
  }

  if (partial && Object.keys(body).length === 0) {
    return "At least one editable field is required.";
  }

  if (partial && Object.keys(body).some((key) => !editableItemFields.has(key))) {
    return "Only title, description, price, category, condition, and images can be changed.";
  }

  if (
    (!partial || body.title !== undefined) &&
    (typeof body.title !== "string" ||
      body.title.trim().length === 0 ||
      body.title.trim().length > 120)
  ) {
    return "Title must be between 1 and 120 characters.";
  }

  if (
    (!partial || body.description !== undefined) &&
    (typeof body.description !== "string" ||
      body.description.trim().length === 0 ||
      body.description.trim().length > 2000)
  ) {
    return "Description must be between 1 and 2000 characters.";
  }

  if (
    (!partial || body.price !== undefined) &&
    (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price < 0)
  ) {
    return "Price must be a non-negative number.";
  }

  if (
    (!partial || body.category !== undefined) &&
    (typeof body.category !== "string" ||
      body.category.trim().length === 0 ||
      body.category.trim().length > 50)
  ) {
    return "Category must be between 1 and 50 characters.";
  }

  if ((!partial || body.condition !== undefined) && !allowedConditions.has(body.condition)) {
    return "Condition must be new, like-new, good, or fair.";
  }

  if (
    body.images !== undefined &&
    (!Array.isArray(body.images) ||
      body.images.length > 5 ||
    body.images.some((image) =>
      typeof image !== "string" || (!isHttpsUrl(image) && !isUploadedImagePath(image))))
  ) {
    return "Images must be up to 5 HTTPS URLs or uploaded listing images.";
  }

  return null;
}

export function validateNewItem(body) {
  return validateItemFields(body);
}

export function validateItemUpdate(body) {
  return validateItemFields(body, { partial: true });
}

function parseNonNegativeNumber(value, name) {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string" || value.trim() === "") {
    throw new ApiError(400, `${name} must be a non-negative number.`);
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new ApiError(400, `${name} must be a non-negative number.`);
  }

  return parsed;
}

export function parseItemQuery(query, { includeAllStatuses = false } = {}) {
  for (const key of ["search", "category", "status", "minPrice", "maxPrice", "sort"]) {
    if (query[key] !== undefined && typeof query[key] !== "string") {
      throw new ApiError(400, `${key} must be a single string value.`);
    }
  }

  const search = query.search?.trim();
  const category = query.category?.trim().toLowerCase();
  const status = query.status || (includeAllStatuses ? undefined : "active");
  const sort = query.sort || "newest";
  const minPrice = parseNonNegativeNumber(query.minPrice, "minPrice");
  const maxPrice = parseNonNegativeNumber(query.maxPrice, "maxPrice");

  if (search && search.length > 120) {
    throw new ApiError(400, "Search must be 120 characters or fewer.");
  }

  if (category && category.length > 50) {
    throw new ApiError(400, "Category must be 50 characters or fewer.");
  }

  if (status !== undefined && !allowedListStatuses.has(status)) {
    throw new ApiError(400, "Status must be active or sold.");
  }

  if (!Object.hasOwn(itemSorts, sort)) {
    throw new ApiError(400, "sort must be newest, price_asc, or price_desc.");
  }

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new ApiError(400, "minPrice cannot be greater than maxPrice.");
  }

  return {
    search,
    category,
    status,
    sort,
    minPrice,
    maxPrice,
    ...parsePaginationQuery(query),
  };
}

export function getItemSort(sort) {
  return itemSorts[sort];
}
