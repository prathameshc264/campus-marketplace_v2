import assert from "node:assert/strict";
import { test } from "node:test";
import { demoListings, demoUsers } from "../src/seed/demo-data.js";
import { validateNewItem } from "../src/validators/item.validators.js";

test("demo fixtures contain five stable users and forty valid listings", () => {
  assert.equal(demoUsers.length, 5);
  assert.equal(demoListings.length, 40);
  assert.equal(new Set(demoUsers.map((user) => user.id)).size, demoUsers.length);
  assert.equal(new Set(demoListings.map((item) => item.id)).size, demoListings.length);
  assert.ok(demoUsers.every((user) => /^[a-f\d]{24}$/i.test(user.id)));
  assert.ok(demoListings.every((item) => /^[a-f\d]{24}$/i.test(item.id)));
  assert.ok(demoListings.every((item) => demoUsers.some((user) => user.id === item.sellerId)));
  assert.ok(demoListings.every((item) => validateNewItem(item) === null));
});

test("demo listings include eight items in each requested category", () => {
  const counts = demoListings.reduce((totals, item) => {
    totals[item.category] = (totals[item.category] || 0) + 1;
    return totals;
  }, {});

  assert.deepEqual(counts, {
    books: 8,
    cycles: 8,
    laptops: 8,
    electronics: 8,
    calculators: 8,
  });
});
