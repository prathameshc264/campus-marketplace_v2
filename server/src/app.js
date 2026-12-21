import cors from "cors";
import express from "express";
import { uploadDirectory } from "./middleware/listing-image-upload.js";
import { config } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import healthRoutes from "./routes/health.routes.js";
import itemRoutes from "./routes/item.routes.js";
import messagingRoutes from "./routes/messaging.routes.js";
import userRoutes from "./routes/user.routes.js";
import { errorHandler } from "./middleware/error-handler.js";

const app = express();

app.use(cors({
  origin(origin, callback) {
    if (!origin || config.clientOrigins.has(origin)) {
      return callback(null, true);
    }

    return callback(null, false);
  },
}));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(uploadDirectory, {
  dotfiles: "deny",
  index: false,
  maxAge: "1y",
  immutable: true,
}));
app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/messages", messagingRoutes);
app.use("/api/users", userRoutes);

app.use((_request, response) => {
  response.status(404).json({ error: "Route not found." });
});

app.use(errorHandler);

export default app;
