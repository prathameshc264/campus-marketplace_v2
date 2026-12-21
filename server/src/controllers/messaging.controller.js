import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Item from "../models/Item.js";
import Message from "../models/Message.js";
import ApiError from "../utils/ApiError.js";
import { parsePaginationQuery } from "../validators/pagination.validators.js";
import { isConversationParticipant } from "../validators/messaging.validators.js";

const conversationPopulation = [
  { path: "itemId", select: "title images status" },
  { path: "buyerId", select: "name" },
  { path: "sellerId", select: "name" },
];

function assertValidObjectId(id, label) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, `Invalid ${label} ID.`);
  }
}

async function getParticipantConversation(conversationId, userId) {
  assertValidObjectId(conversationId, "conversation");
  const conversation = await Conversation.findById(conversationId);

  if (!conversation || !isConversationParticipant(conversation, userId)) {
    throw new ApiError(404, "Conversation not found.");
  }

  return conversation;
}

export async function listConversations(request, response) {
  const { page, limit } = parsePaginationQuery(request.query);
  const userId = request.user.id;
  const query = { $or: [{ buyerId: userId }, { sellerId: userId }] };
  const [conversations, totalItems] = await Promise.all([
    Conversation.find(query)
      .sort({ lastMessageAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(conversationPopulation),
    Conversation.countDocuments(query),
  ]);

  return response.json({
    conversations,
    pagination: { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) },
  });
}

export async function startConversation(request, response) {
  assertValidObjectId(request.params.itemId, "item");
  const item = await Item.findOne({ _id: request.params.itemId, status: "active" });

  if (!item) {
    throw new ApiError(404, "Active listing not found.");
  }

  if (item.sellerId.toString() === request.user.id) {
    throw new ApiError(400, "You cannot message yourself about your listing.");
  }

  let conversation = await Conversation.findOne({
    itemId: item._id,
    buyerId: request.user.id,
  });

  if (!conversation) {
    try {
      conversation = await Conversation.create({
        itemId: item._id,
        buyerId: request.user.id,
        sellerId: item.sellerId,
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      conversation = await Conversation.findOne({ itemId: item._id, buyerId: request.user.id });
    }
  }

  await conversation.populate(conversationPopulation);
  return response.status(201).json({ conversation });
}

export async function listMessages(request, response) {
  const conversation = await getParticipantConversation(request.params.conversationId, request.user.id);
  const { page, limit } = parsePaginationQuery(request.query);
  const query = { conversationId: conversation._id };
  const [messages, totalItems] = await Promise.all([
    Message.find(query)
      .sort({ createdAt: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("senderId", "name"),
    Message.countDocuments(query),
  ]);

  return response.json({
    messages,
    pagination: { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) },
  });
}

export async function sendMessage(request, response) {
  const conversation = await getParticipantConversation(request.params.conversationId, request.user.id);
  const message = await Message.create({
    conversationId: conversation._id,
    senderId: request.user.id,
    body: request.body.message.trim(),
  });

  conversation.lastMessage = message.body;
  conversation.lastMessageAt = message.createdAt;
  await conversation.save();
  await message.populate("senderId", "name");

  return response.status(201).json({ message });
}
