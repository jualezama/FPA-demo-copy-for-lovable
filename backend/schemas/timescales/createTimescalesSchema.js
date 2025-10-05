const PeriodUnits = require("../../enums/PeriodUnits");

exports.createTimescalesSchema = {
  name: {
    isString: {
      errorMessage: "Name must be a String",
    },
    notEmpty: {
      errorMessage: "Name must not be empty",
    },
    isLength: {
      options: {
        min: 3,
        max: 50,
      },
      errorMessage: "Name must be between 3 and 50 characters",
    },
  },
  code: {
    isString: {
      errorMessage: "Code must be a String",
    },
    notEmpty: {
      errorMessage: "Code must not be empty",
    },
    isLength: {
      options: {
        min: 3,
        max: 10,
      },
      errorMessage: "Code must be between 3 and 10 characters long",
    },
  },
  start_date: {
    isISO8601: {
      errorMessage: "start_date must be a valid ISO 8601 date (YYYY-MM-DD)",
    },
    toDate: true,
  },
  end_date: {
    isISO8601: {
      errorMessage: "end_date must be a valid ISO 8601 date (YYYY-MM-DD)",
    },
    toDate: true,
    custom: {
      options: (value, { req }) => {
        if (new Date(value) < new Date(req.body.start_date)) {
          throw new Error("end_date must be after start_date");
        }
        return true;
      },
    },
  },
  step_type: {
    isString: true,
    custom: {
      options: (value) => {
        const allowed = ["daily", "weekly", "monthly", "quarterly", "yearly"];
        if (!allowed.includes(value)) {
          throw new Error(`step_type must be one of: ${allowed.join(", ")}`);
        }
        return true;
      },
    },
  },
};
