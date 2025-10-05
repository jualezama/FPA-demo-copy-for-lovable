const { body } = require("express-validator");

exports.createDataArrayValidators = [
  body().isArray({ min: 1 }).withMessage("Payload must be a non-empty array"),

  body("*.metricId")
    .isInt({ min: 1 })
    .withMessage("metricId must be a positive integer")
    .toInt(),

  body("*.listItemIds"),
    // .isArray({ min: 1 })
    // .withMessage("listItemIds must be a non-empty array"),

  body("*.listItemIds.*")
    .isInt({ min: 1 })
    .withMessage("Each listItemId must be a positive integer")
    .toInt(),

  body("*.period")
    .isString()
    .withMessage("period must be a string")
    .isLength({ min: 4, max: 10 })
    .withMessage("period must be between 4 and 10 characters"),

  body("*.value")
    .isInt()
    .withMessage("value must be an integer")
    .toInt(),
];
