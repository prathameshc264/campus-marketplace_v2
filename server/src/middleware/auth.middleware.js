import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import ApiError from "../utils/ApiError.js";

export function requireAuthentication(request, _response, next) {
  const authorization = request.get("authorization");

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(new ApiError(401, "Authentication is required."));
  }

  try {
    const payload = jwt.verify(authorization.slice(7), config.jwtSecret, {
      algorithms: ["HS256"],
    });

    if (typeof payload === "string" || typeof payload.sub !== "string") {
      return next(new ApiError(401, "Invalid authentication token."));
    }

    request.user = { id: payload.sub };
    return next();
  } catch {
    return next(new ApiError(401, "Invalid or expired authentication token."));
  }
}
