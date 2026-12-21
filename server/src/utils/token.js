import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

const tokenLifetime = "1d";

export function createAuthToken(userId) {
  return jwt.sign({}, config.jwtSecret, {
    subject: userId.toString(),
    expiresIn: tokenLifetime,
  });
}
