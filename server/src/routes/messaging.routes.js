import { Router } from "express";
import {
  listConversations,
  listMessages,
  sendMessage,
  startConversation,
} from "../controllers/messaging.controller.js";
import { requireAuthentication } from "../middleware/auth.middleware.js";
import ApiError from "../utils/ApiError.js";
import { validateMessageBody } from "../validators/messaging.validators.js";

const router = Router();

router.use(requireAuthentication);
router.get("/conversations", listConversations);
router.post("/items/:itemId", startConversation);
router.get("/conversations/:conversationId/messages", listMessages);
router.post("/conversations/:conversationId/messages", (request, _response, next) => {
  const error = validateMessageBody(request.body);
  return error ? next(new ApiError(400, error)) : next();
}, sendMessage);

export default router;
