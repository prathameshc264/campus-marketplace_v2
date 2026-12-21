const emailPattern = /^[^\s@]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;
const contactNumberPattern = /^\+?[0-9\s().-]+$/;

function isValidContactNumber(value) {
  if (value === undefined || value === "") return true;
  if (typeof value !== "string" || value.length > 20 || !contactNumberPattern.test(value.trim())) {
    return false;
  }

  const digitCount = value.replace(/\D/g, "").length;
  return digitCount >= 8 && digitCount <= 15;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function validateRegistration(body) {
  if (!isObject(body)) {
    return "A JSON object is required.";
  }

  const { name, email, password, contactNumber } = body;

  if (typeof name !== "string" || name.trim().length === 0 || name.trim().length > 80) {
    return "Name must be between 1 and 80 characters.";
  }

  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    return "A valid email address is required.";
  }

  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return "Password must be between 8 and 128 characters.";
  }

  if (!isValidContactNumber(contactNumber)) {
    return "Contact number must contain 8 to 15 digits and may start with +.";
  }

  return null;
}

export function validateLogin(body) {
  if (!isObject(body)) {
    return "A JSON object is required.";
  }

  const { email, password } = body;

  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    return "A valid email address is required.";
  }

  if (typeof password !== "string" || password.length === 0 || password.length > 128) {
    return "Password is required.";
  }

  return null;
}
