import assert from "node:assert/strict";
import { test } from "node:test";
import {
  parseItemQuery,
  validateItemUpdate,
  validateNewItem,
} from "../src/validators/item.validators.js";
import { parsePaginationQuery } from "../src/validators/pagination.validators.js";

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
});

test("item validation rejects invalid price, condition, and image URLs", () => {
  assert.match(validateNewItem({ ...validItem, price: -1 }), /Price/);
  assert.match(validateNewItem({ ...validItem, condition: "broken" }), /Condition/);
  assert.match(validateNewItem({ ...validItem, images: ["javascript:alert(1)"] }), /HTTPS/);
});

test("item query parsing combines default status and price filters", () => {
  assert.deepEqual(
    parseItemQuery({ category: "Books", minPrice: "5", maxPrice: "50", page: "2", limit: "10" }),
    {
      search: undefined,
      category: "books",
      status: "active",
      minPrice: 5,
      maxPrice: 50,
      page: 2,
      limit: 10,
    },
  );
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
