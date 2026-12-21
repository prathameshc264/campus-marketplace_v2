import assert from "node:assert/strict";
import { unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";

process.env.MONGO_URI ||= "mongodb://127.0.0.1:27017/campus_marketplace_test";
process.env.JWT_SECRET ||= "test-only-secret-that-is-at-least-32-characters";

const app = (await import("../src/app.js")).default;
const { uploadDirectory } = await import("../src/middleware/listing-image-upload.js");
const { createAuthToken } = await import("../src/utils/token.js");

test("authenticated listing photo upload stores valid images and rejects invalid uploads", async () => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const token = createAuthToken("507f1f77bcf86cd799439011");
  const address = server.address();
  const endpoint = `http://127.0.0.1:${address.port}/api/items/images`;
  const uploadedPaths = [];

  try {
    const form = new FormData();
    form.append("images", new Blob([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]),
    ], { type: "image/png" }), "photo.png");
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });

    assert.equal(response.status, 201);
    const { images } = await response.json();
    assert.equal(images.length, 1);
    assert.match(images[0], /^\/uploads\/[0-9a-f-]+\.png$/i);
    uploadedPaths.push(resolve(uploadDirectory, images[0].slice("/uploads/".length)));

    const servedImage = await fetch(`http://127.0.0.1:${address.port}${images[0]}`);
    assert.equal(servedImage.status, 200);
    assert.equal(servedImage.headers.get("content-type"), "image/png");

    const invalidType = new FormData();
    invalidType.append("images", new Blob(["not an image"], { type: "text/plain" }), "text.txt");
    const invalidTypeResponse = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: invalidType,
    });
    assert.equal(invalidTypeResponse.status, 400);

    const invalidSignature = new FormData();
    invalidSignature.append("images", new Blob(["not really a png"], { type: "image/png" }), "fake.png");
    const invalidSignatureResponse = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: invalidSignature,
    });
    assert.equal(invalidSignatureResponse.status, 400);
  } finally {
    await Promise.all(uploadedPaths.map((path) => unlink(path)));
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
