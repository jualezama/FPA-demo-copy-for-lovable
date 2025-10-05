const { Router } = require("express");
const router = Router({ mergeParams: true });
const timescalesRepository = require("../repositories/timescalesRepository");
const {
  createTimescalesSchema,
} = require("../schemas/timescales/createTimescalesSchema");
const { validate } = require("../schemas/validator");
const { checkSchema, matchedData } = require("express-validator");
const PeriodUnits = require("../enums/PeriodUnits");
const { parseISO, getISOWeek } = require("date-fns");
const { formatInTimeZone } = require("date-fns-tz");

router.get("/timescales", async (request, response) => {
  const { page = 1, pageSize = 10 } = request.query; // vienen como string
  const workspace_id = request.params.workspace_id;

  const data = await timescalesRepository.getTimescales(
    workspace_id,
    parseInt(page, 10),
    parseInt(pageSize, 10)
  );

  response.send(data);
});

router.get("/timescales/periodUnits", async (request, response) => {
  const data = Object.values(PeriodUnits);
  response.send(data);
});

router.get("/timescales/:id", async (request, response) => {
  const data = await timescalesRepository.getTimescalesById(request.params.id);
  response.send(data);
});

router.get("/timescales/:id/array", async (request, response) => {
  const data = await timescalesRepository.getTimescalesById(request.params.id);
  if (!data) {
    response.send(["value"]);
  }
  const arr = generateTimescale(data.start_date, data.end_date, data.step_type);
  response.send(arr);
});

router.put(
  "/timescales/:id",
  checkSchema(createTimescalesSchema),
  validate,
  async (request, response) => {
    const data = await timescalesRepository.updateTimescale(
      request.params.id,
      matchedData(request)
    );
    response.send(data);
  }
);

router.delete("/timescales/:id", async (request, response) => {
  const data = await timescalesRepository.deleteTimescale(request.params.id);
  response.send(data);
});

router.post(
  "/timescales",
  checkSchema(createTimescalesSchema),
  validate,
  async (request, response) => {
    const data = await timescalesRepository.addTimescale(
      request.params.workspace_id,
      matchedData(request)
    );
    response.send(data);
  }
);

// "daily" | "weekly" | "monthly" | "quarterly" | "yearly"
function generateTimescale(start, end, step) {
  const arr = [];
  let current = parseISO(start);
  end = parseISO(end);

  while (current <= end) {
    let label;

    switch (step) {
      case "daily":
        label = formatInTimeZone(current, "UTC", "yyyy-MM-dd");
        current.setUTCDate(current.getUTCDate() + 1);
        break;

      case "weekly":
        const week = getISOWeek(current);
        label = `W${week} ${formatInTimeZone(current, "UTC", "yyyy")}`;
        current.setUTCDate(current.getUTCDate() + 7);
        break;

      case "monthly":
        label = formatInTimeZone(current, "UTC", "MMM yyyy");
        current.setUTCMonth(current.getUTCMonth() + 1);
        break;

      case "quarterly":
        const quarter = Math.floor(current.getUTCMonth() / 3) + 1;
        label = `Q${quarter} ${formatInTimeZone(current, "UTC", "yyyy")}`;
        current.setUTCMonth(current.getUTCMonth() + 3);
        break;

      case "yearly":
        label = formatInTimeZone(current, "UTC", "yyyy");
        current.setUTCFullYear(current.getUTCFullYear() + 1);
        break;

      default:
        throw new Error(`Unknown step: ${step}`);
    }

    arr.push(label);
  }

  return arr;
}

module.exports = router;
