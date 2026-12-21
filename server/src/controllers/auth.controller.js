import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { createAuthToken } from "../utils/token.js";

function userResponse(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    ...(user.contactNumber ? { contactNumber: user.contactNumber } : {}),
  };
}

export async function register(request, response) {
  const { name, email, password, contactNumber } = request.body;
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const normalizedContactNumber = contactNumber?.trim().replace(/[\s().-]/g, "");

  try {
    await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      ...(normalizedContactNumber ? { contactNumber: normalizedContactNumber } : {}),
    });
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }
  }

  return response.json({ message: "You can now sign in with your email and password." });
}

export async function login(request, response) {
  const { email, password } = request.body;
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new ApiError(401, "Email or password is incorrect.");
  }

  return response.json({
    user: userResponse(user),
    token: createAuthToken(user.id),
  });
}

export async function getCurrentUser(request, response) {
  const user = await User.findById(request.user.id);

  if (!user) {
    throw new ApiError(401, "Account is no longer available.");
  }

  return response.json({ user: userResponse(user) });
}
