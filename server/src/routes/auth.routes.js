import { Router } from "express";
import { getCurrentUser, login, register } from "../controllers/auth.controller.js";
import { requireAuthentication } from "../middleware/auth.middleware.js";
import { authRateLimit } from "../middleware/auth-rate-limit.js";
import ApiError from "../utils/ApiError.js";
import { validateLogin, validateRegistration } from "../validators/auth.validators.js";

const router = Router();

router.post("/register", authRateLimit, (request, _response, next) => {
  const error = validateRegistration(request.body);
  return error ? next(new ApiError(400, error)) : next();
}, register);

router.post("/login", authRateLimit, (request, _response, next) => {
  const error = validateLogin(request.body);
  return error ? next(new ApiError(400, error)) : next();
}, login);

router.get("/me", requireAuthentication, getCurrentUser);

export default router;
