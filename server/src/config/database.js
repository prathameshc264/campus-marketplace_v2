import mongoose from "mongoose";
import { config } from "./env.js";

export async function connectDatabase() {
  await mongoose.connect(config.mongoUri);
  console.info("Connected to MongoDB.");
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
