import mongoose from "mongoose";
import { readFile, unlink } from "node:fs/promises";
import Favorite from "../models/Favorite.js";
import Item from "../models/Item.js";
import ApiError from "../utils/ApiError.js";
import { hasValidImageSignature } from "../middleware/listing-image-upload.js";
import {
  getItemSort,
  parseItemQuery,
  validateItemUpdate,
} from "../validators/item.validators.js";

function buildItemQuery(filters) {
  const query = filters.status ? { status: filters.status } : {};

  if (filters.search) {
    query.$text = { $search: filters.search };
  }

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    query.price = {};

    if (filters.minPrice !== undefined) {
      query.price.$gte = filters.minPrice;
    }

    if (filters.maxPrice !== undefined) {
      query.price.$lte = filters.maxPrice;
    }
  }

  return query;
}

function paginationResponse(page, limit, totalItems) {
  return {
    page,
    limit,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
}

export async function listItems(request, response) {
  const filters = parseItemQuery(request.query);
  const query = buildItemQuery(filters);
  const skip = (filters.page - 1) * filters.limit;
  const [items, totalItems] = await Promise.all([
    Item.find(query)
      .sort(getItemSort(filters.sort))
      .skip(skip)
      .limit(filters.limit)
      .populate("sellerId", "name"),
    Item.countDocuments(query),
  ]);

  return response.json({
    items,
    pagination: paginationResponse(filters.page, filters.limit, totalItems),
  });
}

export async function getItem(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    throw new ApiError(400, "Invalid item ID.");
  }

  const item = await Item.findById(request.params.id).populate("sellerId", "name");

  if (!item) {
    throw new ApiError(404, "Item not found.");
  }

  return response.json({ item });
}

export async function createItem(request, response) {
  const item = await Item.create({
    title: request.body.title.trim(),
    description: request.body.description.trim(),
    price: request.body.price,
    category: request.body.category.trim().toLowerCase(),
    condition: request.body.condition,
    images: request.body.images || [],
    sellerId: request.user.id,
  });

  return response.status(201).json({ item });
}

export async function uploadListingImages(request, response) {
  const files = request.files || [];
  if (files.length === 0) {
    throw new ApiError(400, "Choose at least one image to upload.");
  }

  const signatures = await Promise.all(files.map(async (file) => (
    hasValidImageSignature(await readFile(file.path), file.mimetype)
  )));

  if (signatures.some((valid) => !valid)) {
    await Promise.all(files.map((file) => unlink(file.path)));
    throw new ApiError(400, "One or more files are not valid JPEG, PNG, or WebP images.");
  }

  return response.status(201).json({
    images: files.map((file) => `/uploads/${file.filename}`),
  });
}

export async function listMyItems(request, response) {
  const filters = parseItemQuery(request.query, { includeAllStatuses: true });
  const query = { ...buildItemQuery(filters), sellerId: request.user.id };
  const skip = (filters.page - 1) * filters.limit;
  const [items, totalItems] = await Promise.all([
    Item.find(query)
      .sort(getItemSort(filters.sort))
      .skip(skip)
      .limit(filters.limit)
      .populate("sellerId", "name"),
    Item.countDocuments(query),
  ]);

  return response.json({
    items,
    pagination: paginationResponse(filters.page, filters.limit, totalItems),
  });
}

function assertValidItemId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid item ID.");
  }
}

export async function updateMyItem(request, response) {
  assertValidItemId(request.params.id);
  const validationError = validateItemUpdate(request.body);

  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const updates = { ...request.body };
  if (updates.title !== undefined) updates.title = updates.title.trim();
  if (updates.description !== undefined) updates.description = updates.description.trim();
  if (updates.category !== undefined) updates.category = updates.category.trim().toLowerCase();

  const item = await Item.findOneAndUpdate(
    { _id: request.params.id, sellerId: request.user.id },
    { $set: updates },
    { new: true, runValidators: true },
  ).populate("sellerId", "name");

  if (!item) {
    throw new ApiError(404, "Item not found.");
  }

  return response.json({ item });
}

export async function deleteMyItem(request, response) {
  assertValidItemId(request.params.id);
  const item = await Item.findOneAndDelete({
    _id: request.params.id,
    sellerId: request.user.id,
  });

  if (!item) {
    throw new ApiError(404, "Item not found.");
  }

  await Favorite.deleteMany({ itemId: item.id });
  return response.status(204).end();
}

export async function markMyItemSold(request, response) {
  assertValidItemId(request.params.id);
  const item = await Item.findOneAndUpdate(
    { _id: request.params.id, sellerId: request.user.id },
    { $set: { status: "sold" } },
    { new: true, runValidators: true },
  ).populate("sellerId", "name");

  if (!item) {
    throw new ApiError(404, "Item not found.");
  }

  return response.json({ item });
}
