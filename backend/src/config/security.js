const parseAllowedOrigins = (value) => {
  if (!value) {
    return ["*"];
  }

  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const allowedOrigins = parseAllowedOrigins(process.env.FRONTEND_URL);
const allowAnyOrigin = allowedOrigins.includes("*");

const corsOptions = {
  origin(origin, callback) {
    if (allowAnyOrigin || !origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("CORS origin not allowed"));
  },
  credentials: !allowAnyOrigin,
};

module.exports = {
  allowedOrigins,
  allowAnyOrigin,
  corsOptions,
};
