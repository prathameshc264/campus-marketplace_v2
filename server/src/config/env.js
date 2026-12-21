import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const configDirectory = dirname(fileURLToPath(import.meta.url));
const serverDirectory = resolve(configDirectory, "../..");
const repositoryDirectory = resolve(serverDirectory, "..");

dotenv.config({
  path: [
    resolve(serverDirectory, ".env"),
    resolve(repositoryDirectory, ".env"),
  ],
});

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is required.");
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters long.");
}

export const config = {
  port,
  mongoUri: process.env.MONGO_URI,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  clientOrigins: new Set([
    process.env.CLIENT_ORIGIN || "http://localhost:5173",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
  ]),
  jwtSecret: process.env.JWT_SECRET,
};
