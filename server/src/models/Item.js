import mongoose from "mongoose";
import { itemIndexes } from "./item-indexes.js";

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 50,
    },
    condition: {
      type: String,
      required: true,
      enum: ["new", "like-new", "good", "fair"],
    },
    images: {
      type: [String],
      default: [],
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "sold"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true },
);

for (const index of itemIndexes) {
  itemSchema.index(index.key, index.options);
}

const Item = mongoose.model("Item", itemSchema);

export default Item;
