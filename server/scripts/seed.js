import mongoose from "mongoose";
import { config } from "../src/config/env.js";
import Item from "../src/models/Item.js";
import User from "../src/models/User.js";
import { demoListings, demoUsers } from "../src/seed/demo-data.js";
import { hashPassword } from "../src/utils/password.js";

if (!process.argv.includes("--confirm")) {
  console.error("Seeding cancelled. Review the target MONGO_URI, then rerun with --confirm.");
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(config.mongoUri);

    const passwordHashes = new Map(
      await Promise.all(
        demoUsers.map(async (user) => [user.id, await hashPassword(user.password)]),
      ),
    );

    for (const user of demoUsers) {
      await User.updateOne(
        { _id: new mongoose.Types.ObjectId(user.id) },
        {
          $set: {
            name: user.name,
            email: user.email,
            passwordHash: passwordHashes.get(user.id),
          },
        },
        { upsert: true, runValidators: true },
      );
    }

    for (const listing of demoListings) {
      const { id, sellerId, ...fields } = listing;

      await Item.updateOne(
        { _id: new mongoose.Types.ObjectId(id) },
        { $set: { ...fields, sellerId: new mongoose.Types.ObjectId(sellerId) } },
        { upsert: true, runValidators: true },
      );
    }

    console.info(`Seeded ${demoUsers.length} demo users and ${demoListings.length} demo listings.`);
  } catch {
    console.error("Could not seed demo data. Check MONGO_URI and database access.");
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
