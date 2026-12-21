import mongoose from "mongoose";
import { config } from "../src/config/env.js";
import Item from "../src/models/Item.js";
import { itemIndexes, matchesIndex } from "../src/models/item-indexes.js";

async function ensureIndexes() {
  await mongoose.connect(config.mongoUri);

  const collectionName = Item.collection.collectionName;
  const collectionExists = await mongoose.connection.db
    .listCollections({ name: collectionName }, { nameOnly: true })
    .hasNext();

  if (!collectionExists) {
    await mongoose.connection.db.createCollection(collectionName);
  }

  const collection = mongoose.connection.db.collection(collectionName);
  const existingIndexes = await collection.indexes();

  for (const index of itemIndexes) {
    const existing = existingIndexes.find((candidate) => matchesIndex(candidate, index));

    if (existing) {
      console.info(`Index present: ${existing.name} ${JSON.stringify(existing.key)}`);
      continue;
    }

    const indexName = await collection.createIndex(index.key, index.options);
    console.info(`Index created: ${indexName} ${JSON.stringify(index.key)}`);
  }
}

try {
  await ensureIndexes();
} catch (error) {
  console.error("Could not verify or create listing indexes. Check MONGO_URI and Atlas network access.");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
