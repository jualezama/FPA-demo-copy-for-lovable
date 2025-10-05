const { Router } = require("express");
const router = Router({ mergeParams: true });
const dataRepository = require("../repositories/dataRepository");
const timescalesRepository = require("../repositories/timescalesRepository");
const { generateTimescale } = require("./timescalesController");
const {
  checkSchema,
  matchedData,
  validationResult,
} = require("express-validator");
const {
  createDataSchema,
  createDataArraySchema,
  createDataArrayValidators,
} = require("../schemas/data/createDataSchema");
const { validate } = require("../schemas/validator");
const { parseISO, getISOWeek } = require("date-fns");
const { formatInTimeZone } = require("date-fns-tz");

router.get("/data", async (request, response) => {
  const { page = 1, pageSize = 10 } = request.query;
  const data = await dataRepository.getData(
    request.params.module_id,
    parseInt(page),
    parseInt(pageSize)
  );
  response.send(data);
});

router.get("/data/grouped", async (req, res) => {
  const groupedData = await dataRepository.getAllGroupedData(
    req.params.module_id
  );
  res.send(groupedData);
});

router.get("/data/all", async (request, response) => {
  const data = await dataRepository.getAllData(request.params.module_id);
  response.send(data);
});

router.get("/data/inputs", async (request, response) => {
  const data = await dataRepository.getModuleData(request.params.module_id);
  let arr;
  if (data.timescale != null) {
    const aux = await timescalesRepository.getTimescalesById(data.timescale);
    if (!aux) {
      arr = ["value"];
    }
    arr = generateDataTimescale(aux.start_date, aux.end_date, aux.step_type);
  } else {
    arr = ["value"];
  }
  data.timescale = arr;
  response.send(data);
});

router.post("/data", createDataArrayValidators, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const moduleId = parseInt(req.params.module_id, 10);
    const payload = req.body;

    const saved = await dataRepository.upsertData(moduleId, payload);
    res.send(saved);
  } catch (err) {
    throw err;
  }
});

router.get("/data/formatted", async (req, res) => {
  try {
    const allData = await dataRepository.getDataFormatted(req.params.module_id);
    res.send(allData);
  } catch (err) {
    throw err;
  }
});

// "daily" | "weekly" | "monthly" | "quarterly" | "yearly"
function generateDataTimescale(start, end, step) {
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
