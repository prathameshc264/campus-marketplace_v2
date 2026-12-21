import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getItemSort,
  parseItemQuery,
  validateItemUpdate,
  validateNewItem,
} from "../src/validators/item.validators.js";
import { parsePaginationQuery } from "../src/validators/pagination.validators.js";
import { hasValidImageSignature } from "../src/middleware/listing-image-upload.js";

const validItem = {
  title: "Used textbook",
  description: "An introductory textbook in good condition.",
  price: 25,
  category: "books",
  condition: "good",
};

test("item validation accepts a valid listing and optional secure image URLs", () => {
  assert.equal(validateNewItem(validItem), null);
  assert.equal(validateNewItem({ ...validItem, images: ["https://images.example.com/book.jpg"] }), null);
  assert.equal(validateNewItem({
    ...validItem,
    images: ["/uploads/123e4567-e89b-42d3-a456-426614174000.webp"],
  }), null);
});

test("item validation rejects invalid price, condition, and image URLs", () => {
  assert.match(validateNewItem({ ...validItem, price: -1 }), /Price/);
  assert.match(validateNewItem({ ...validItem, condition: "broken" }), /Condition/);
  assert.match(validateNewItem({ ...validItem, images: ["javascript:alert(1)"] }), /HTTPS/);
  assert.match(validateNewItem({ ...validItem, images: ["/uploads/not-a-generated-name.webp"] }), /uploaded listing images/);
});

test("uploaded image signatures must match the declared supported format", () => {
  assert.equal(
    hasValidImageSignature(Buffer.from([0xff, 0xd8, 0xff, 0x00]), "image/jpeg"),
    true,
  );
  assert.equal(
    hasValidImageSignature(Buffer.from("RIFF0000WEBP"), "image/webp"),
    true,
  );
  assert.equal(hasValidImageSignature(Buffer.from("not an image"), "image/png"), false);
  assert.equal(hasValidImageSignature(Buffer.from("image"), "image/svg+xml"), false);
});

test("item query parsing combines default status and price filters", () => {
  assert.deepEqual(
    parseItemQuery({ category: "Books", minPrice: "5", maxPrice: "50", page: "2", limit: "10" }),
    {
      search: undefined,
      category: "books",
      status: "active",
      sort: "newest",
      minPrice: 5,
      maxPrice: 50,
      page: 2,
      limit: 10,
    },
  );
});

test("item queries validate sort choices and map them to stable ordering", () => {
  assert.equal(parseItemQuery({}).sort, "newest");
  assert.deepEqual(getItemSort("newest"), { createdAt: -1, _id: -1 });
  assert.deepEqual(getItemSort("price_asc"), { price: 1, _id: 1 });
  assert.deepEqual(getItemSort("price_desc"), { price: -1, _id: -1 });
  assert.throws(() => parseItemQuery({ sort: "random" }), /sort must be/);
});

test("item query parsing rejects invalid price ranges and repeated parameters", () => {
  assert.throws(() => parseItemQuery({ minPrice: "100", maxPrice: "10" }), /minPrice/);
  assert.throws(() => parseItemQuery({ category: ["books", "electronics"] }), /single string/);
});

test("item updates accept editable fields but reject ownership and status fields", () => {
  assert.equal(validateItemUpdate({ price: 18, category: "books" }), null);
  assert.match(validateItemUpdate({ sellerId: "another-user" }), /Only title/);
  assert.match(validateItemUpdate({ status: "sold" }), /Only title/);
});

test("pagination parsing rejects oversized or repeated limit values", () => {
  assert.deepEqual(parsePaginationQuery({}), { page: 1, limit: 20 });
  assert.throws(() => parsePaginationQuery({ limit: "100" }), /between 1 and 50/);
  assert.throws(() => parsePaginationQuery({ page: ["1", "2"] }), /between 1 and 1000000/);
  assert.throws(() => parsePaginationQuery({ page: "1000000", limit: "50" }), /too deep/);
});
