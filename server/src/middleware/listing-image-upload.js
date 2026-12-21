import { mkdir } from "node:fs";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import multer from "multer";
import { fileURLToPath } from "node:url";
import ApiError from "../utils/ApiError.js";

const serverDirectory = resolve(fileURLToPath(new URL("../../", import.meta.url)));
export const uploadDirectory = resolve(serverDirectory, "uploads");

const extensionByMimeType = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const storage = multer.diskStorage({
  destination(_request, _file, callback) {
    mkdir(uploadDirectory, { recursive: true }, (error) => callback(error, uploadDirectory));
  },
  filename(_request, file, callback) {
    callback(null, `${randomUUID()}${extensionByMimeType.get(file.mimetype)}`);
  },
});

const imageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter(_request, file, callback) {
    if (!extensionByMimeType.has(file.mimetype)) {
      return callback(new ApiError(400, "Only JPEG, PNG, and WebP images are supported."));
    }

    return callback(null, true);
  },
});

export function parseListingImageUpload(request, response, next) {
  imageUpload.array("images", 5)(request, response, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      const message = error.code === "LIMIT_FILE_SIZE"
        ? "Each image must be 5 MB or smaller."
        : "Upload no more than five images at a time.";
      return next(new ApiError(400, message));
    }
    return next(error);
  });
}

export function hasValidImageSignature(buffer, mimeType) {
  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (mimeType === "image/webp") {
    return buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP";
  }
  return false;
}
