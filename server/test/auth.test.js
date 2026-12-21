import assert from "node:assert/strict";
import { test } from "node:test";

process.env.MONGO_URI ||= "mongodb://127.0.0.1:27017/campus_marketplace_test";
process.env.JWT_SECRET ||= "test-only-secret-that-is-at-least-32-characters";

const { validateLogin, validateRegistration } = await import("../src/validators/auth.validators.js");
const { hashPassword, verifyPassword } = await import("../src/utils/password.js");
const { createAuthToken } = await import("../src/utils/token.js");
const { requireAuthentication } = await import("../src/middleware/auth.middleware.js");
const app = (await import("../src/app.js")).default;

test("registration validation accepts complete email addresses across domain suffixes", () => {
  assert.equal(
    validateRegistration({
      name: "Alex Student",
      email: "alex@example.com",
      password: "a-secure-password",
    }),
    null,
  );
  assert.equal(
    validateRegistration({
      name: "Alex Student",
      email: "alex@campus.example.co",
      password: "a-secure-password",
    }),
    null,
  );
  assert.match(
    validateRegistration({
      name: "Alex Student",
      email: "alex@example.",
      password: "a-secure-password",
    }),
    /valid email/i,
  );
  assert.match(
    validateRegistration({
      name: "Alex Student",
      email: "alex@example.c",
      password: "a-secure-password",
    }),
    /valid email/i,
  );
});

test("registration validation accepts optional international phone numbers", () => {
  const validRegistration = {
    name: "Alex Student",
    email: "alex@example.com",
    password: "a-secure-password",
  };

  assert.equal(validateRegistration(validRegistration), null);
  assert.equal(validateRegistration({ ...validRegistration, contactNumber: "+1 (555) 123-4567" }), null);
  assert.match(validateRegistration({ ...validRegistration, contactNumber: "12345" }), /Contact number/);
  assert.match(validateRegistration({ ...validRegistration, contactNumber: "12345678abc" }), /Contact number/);
});

test("registration validation rejects invalid fields", () => {
  assert.match(
    validateRegistration({ name: " ", email: "not-an-email", password: "short" }),
    /Name/,
  );
  assert.match(validateLogin({ email: "not-an-email", password: "password" }), /email/i);
});

test("password hashes are salted and verify only the original password", async () => {
  const firstHash = await hashPassword("a-secure-password");
  const secondHash = await hashPassword("a-secure-password");

  assert.notEqual(firstHash, "a-secure-password");
  assert.notEqual(firstHash, secondHash);
  assert.equal(await verifyPassword("a-secure-password", firstHash), true);
  assert.equal(await verifyPassword("incorrect-password", firstHash), false);
});

test("authentication middleware accepts a valid bearer token", async () => {
  const token = createAuthToken("507f1f77bcf86cd799439011");
  const request = { get: () => `Bearer ${token}` };

  await new Promise((resolve, reject) => {
    requireAuthentication(request, {}, (error) => (error ? reject(error) : resolve()));
  });

  assert.equal(request.user.id, "507f1f77bcf86cd799439011");
});

test("authentication middleware rejects a missing bearer token", async () => {
  const request = { get: () => undefined };

  await new Promise((resolve) => {
    requireAuthentication(request, {}, (error) => {
      assert.equal(error.status, 401);
      resolve();
    });
  });
});

test("authentication routes rate-limit repeated requests from the same IP", async () => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  test("local browser origins are allowed by CORS and unrelated origins are not", async () => {
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });

    try {
      const address = server.address();
      const localhostResponse = await fetch(`http://127.0.0.1:${address.port}/api/health`, {
        headers: { Origin: "http://localhost:5173" },
      });
      const loopbackResponse = await fetch(`http://127.0.0.1:${address.port}/api/health`, {
        headers: { Origin: "http://127.0.0.1:5173" },
      });
      const unrelatedResponse = await fetch(`http://127.0.0.1:${address.port}/api/health`, {
        headers: { Origin: "https://not-campus.example" },
      });

      assert.equal(localhostResponse.headers.get("access-control-allow-origin"), "http://localhost:5173");
      assert.equal(loopbackResponse.headers.get("access-control-allow-origin"), "http://127.0.0.1:5173");
      assert.equal(unrelatedResponse.headers.get("access-control-allow-origin"), null);
    } finally {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
  });

  try {
    const address = server.address();
    const responses = [];

    for (let attempt = 0; attempt < 11; attempt += 1) {
      responses.push(
        await fetch(`http://127.0.0.1:${address.port}/api/auth/login`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({}),
        }),
      );
    }

    assert.equal(responses[0].status, 400);
    assert.equal(responses[9].status, 400);
    assert.equal(responses[10].status, 429);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
