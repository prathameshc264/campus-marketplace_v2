import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const saltLength = 16;
const keyLength = 64;

export async function hashPassword(password) {
  const salt = randomBytes(saltLength);
  const derivedKey = await scrypt(password, salt, keyLength);

  return `scrypt:${salt.toString("base64")}:${derivedKey.toString("base64")}`;
}

export async function verifyPassword(password, storedHash) {
  const [algorithm, saltValue, keyValue] = storedHash.split(":");

  if (algorithm !== "scrypt" || !saltValue || !keyValue) {
    return false;
  }

  const salt = Buffer.from(saltValue, "base64");
  const expectedKey = Buffer.from(keyValue, "base64");

  if (salt.length !== saltLength || expectedKey.length !== keyLength) {
    return false;
  }

  const actualKey = await scrypt(password, salt, keyLength);
  return timingSafeEqual(expectedKey, actualKey);
}
