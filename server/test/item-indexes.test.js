import assert from "node:assert/strict";
import { test } from "node:test";
import { itemIndexes, matchesIndex } from "../src/models/item-indexes.js";

test("matches the MongoDB representation of the listing text index", () => {
  const textIndex = itemIndexes.find((index) => index.name === "item_text_search");

  assert.equal(
    matchesIndex(
      {
        name: "item_text_search",
        key: { _fts: "text", _ftsx: 1 },
        weights: { title: 1, description: 1 },
      },
      textIndex,
    ),
    true,
  );
  assert.equal(
    matchesIndex(
      {
        name: "other_text",
        key: { _fts: "text", _ftsx: 1 },
        weights: { title: 1 },
      },
      textIndex,
    ),
    false,
  );
});

test("matches the exact listing filter index key pattern", () => {
  const filterIndex = itemIndexes.find(
    (index) => index.name === "item_status_category_price_created",
  );

  assert.equal(matchesIndex({ key: filterIndex.key }, filterIndex), true);
  assert.equal(
    matchesIndex(
      { key: { status: 1, price: 1, category: 1, createdAt: -1 } },
      filterIndex,
    ),
    false,
  );
});
