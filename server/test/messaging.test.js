import assert from "node:assert/strict";
import { test } from "node:test";
import { isConversationParticipant, validateMessageBody } from "../src/validators/messaging.validators.js";

test("message validation accepts bounded non-empty messages", () => {
  assert.equal(validateMessageBody({ message: "Is this still available?" }), null);
  assert.equal(validateMessageBody({ message: ` ${"a".repeat(2000)} ` }), null);
});

test("message validation rejects missing, blank, oversized, and non-object input", () => {
  assert.match(validateMessageBody(null), /JSON object/);
  assert.match(validateMessageBody({ message: "  " }), /1 and 2000/);
  assert.match(validateMessageBody({ message: "a".repeat(2001) }), /1 and 2000/);
});

test("conversation access is limited to buyer and seller", () => {
  const conversation = {
    buyerId: { _id: "buyer-id" },
    sellerId: "seller-id",
  };

  assert.equal(isConversationParticipant(conversation, "buyer-id"), true);
  assert.equal(isConversationParticipant(conversation, "seller-id"), true);
  assert.equal(isConversationParticipant(conversation, "other-id"), false);
});
