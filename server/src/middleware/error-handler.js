export function errorHandler(error, _request, response, _next) {
  if (error.code === 11000) {
    return response.status(409).json({ error: "A conflicting record already exists." });
  }

  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    return response.status(error.status).json({ error: error.message });
  }

  console.error("Unhandled API error:", error);
  return response.status(500).json({ error: "Internal server error." });
}
