export const itemIndexes = [
  {
    name: "item_text_search",
    key: { title: "text", description: "text" },
    options: { name: "item_text_search" },
  },
  {
    name: "item_status_category_price_created",
    key: { status: 1, category: 1, price: 1, createdAt: -1 },
    options: { name: "item_status_category_price_created" },
  },
];

export function matchesIndex(actual, expected) {
  if (expected.name === "item_text_search") {
    return (
      actual.key?._fts === "text" &&
      actual.key?._ftsx === 1 &&
      actual.weights?.title === 1 &&
      actual.weights?.description === 1 &&
      Object.keys(actual.weights).length === 2
    );
  }

  const actualEntries = Object.entries(actual.key || {});
  const expectedEntries = Object.entries(expected.key);

  return (
    actualEntries.length === expectedEntries.length &&
    expectedEntries.every(([field, direction], index) => {
      const actualEntry = actualEntries[index];
      return actualEntry?.[0] === field && actualEntry?.[1] === direction;
    })
  );
}
