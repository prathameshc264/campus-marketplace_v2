import { Router } from "express";
import {
  createItem,
  deleteMyItem,
  getItem,
  listItems,
  listMyItems,
  markMyItemSold,
  uploadListingImages,
  updateMyItem,
} from "../controllers/item.controller.js";
import { requireAuthentication } from "../middleware/auth.middleware.js";
import { parseListingImageUpload } from "../middleware/listing-image-upload.js";
import ApiError from "../utils/ApiError.js";
import { validateNewItem } from "../validators/item.validators.js";

const router = Router();

router.get("/", listItems);

router.get("/mine", requireAuthentication, listMyItems);

router.post("/images", requireAuthentication, parseListingImageUpload, uploadListingImages);

router.post("/", requireAuthentication, (request, _response, next) => {
  const error = validateNewItem(request.body);
  return error ? next(new ApiError(400, error)) : next();
}, createItem);

router.patch("/:id/sold", requireAuthentication, markMyItemSold);
router.patch("/:id", requireAuthentication, updateMyItem);
router.delete("/:id", requireAuthentication, deleteMyItem);
router.get("/:id", getItem);

export default router;
