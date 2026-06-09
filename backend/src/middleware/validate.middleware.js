const { validationResult } = require("express-validator");

/**
 * Express-validator result handler.
 * Call after express-validator middleware chains to return 422 on errors.
 */
module.exports = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  next();
};
