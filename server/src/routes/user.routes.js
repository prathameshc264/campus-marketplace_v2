import { Router } from "express";
import {
  listMyFavorites,
  saveItem,
  unsaveItem,
} from "../controllers/favorite.controller.js";
import { requireAuthentication } from "../middleware/auth.middleware.js";

const router = Router();

router.use("/me/saved", requireAuthentication);
router.get("/me/saved", listMyFavorites);
router.put("/me/saved/:itemId", saveItem);
router.delete("/me/saved/:itemId", unsaveItem);

export default router;
