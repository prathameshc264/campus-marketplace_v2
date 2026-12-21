export function validateMessageBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "A JSON object is required.";
  }

  if (typeof body.message !== "string" || body.message.trim().length === 0 || body.message.trim().length > 2000) {
    return "Message must be between 1 and 2000 characters.";
  }

  return null;
}

export function isConversationParticipant(conversation, userId) {
  const normalizedUserId = String(userId);
  return [conversation.buyerId, conversation.sellerId]
    .some((participant) => String(participant?._id || participant) === normalizedUserId);
}
