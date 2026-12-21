import app from "./app.js";
import { config } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";

let server;

async function startServer() {
  await connectDatabase();

  server = app.listen(config.port, () => {
    console.info(`API listening on port ${config.port}.`);
  });
}

async function stopServer() {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }

  await disconnectDatabase();
}

process.once("SIGINT", () => {
  stopServer().catch((error) => {
    console.error("Failed to shut down cleanly:", error);
    process.exitCode = 1;
  });
});

process.once("SIGTERM", () => {
  stopServer().catch((error) => {
    console.error("Failed to shut down cleanly:", error);
    process.exitCode = 1;
  });
});

startServer().catch((error) => {
  console.error("Failed to start API:", error);
  process.exitCode = 1;
});
