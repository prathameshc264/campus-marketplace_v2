import mongoose from "mongoose";
import Favorite from "../models/Favorite.js";
import Item from "../models/Item.js";
import ApiError from "../utils/ApiError.js";
import { parsePaginationQuery } from "../validators/pagination.validators.js";

export async function listMyFavorites(request, response) {
  const { page, limit } = parsePaginationQuery(request.query);
  const skip = (page - 1) * limit;
  const [favorites, totalItems] = await Promise.all([
    Favorite.find({ userId: request.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: "itemId",
        populate: { path: "sellerId", select: "name" },
      }),
    Favorite.countDocuments({ userId: request.user.id }),
  ]);

  return response.json({
    items: favorites
      .filter((favorite) => favorite.itemId)
      .map((favorite) => ({ savedAt: favorite.createdAt, item: favorite.itemId })),
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  });
}

export async function saveItem(request, response) {
  const { itemId } = request.params;

  if (!mongoose.isValidObjectId(itemId)) {
    throw new ApiError(400, "Invalid item ID.");
  }

  if (!(await Item.exists({ _id: itemId, status: "active" }))) {
    throw new ApiError(404, "Active item not found.");
  }

  try {
    await Favorite.updateOne(
      { userId: request.user.id, itemId },
      { $setOnInsert: { userId: request.user.id, itemId } },
      { upsert: true },
    );
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }
  }

  return response.json({ saved: true });
}

export async function unsaveItem(request, response) {
  const { itemId } = request.params;

  if (!mongoose.isValidObjectId(itemId)) {
    throw new ApiError(400, "Invalid item ID.");
  }

  await Favorite.deleteOne({ userId: request.user.id, itemId });
  return response.json({ saved: false });
}
