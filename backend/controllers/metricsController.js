const { Router } = require('express');
const router = Router({ mergeParams: true });
const metricsRepository = require('../repositories/metricsRepository');
const { validate } = require('../schemas/validator');
const { checkSchema, matchedData } = require('express-validator');
const { createMetricsSchema } = require('../schemas/metrics/createMetricsSchema');


router.get("/metrics/all", async (request, response) => {
    const data = await metricsRepository.getAllMetrics(request.params.module_id);
    response.send(data);
});

router.get("/metrics", async (request, response) => {
    const { page = 1, pageSize = 10 } = request.query; // vienen como string

    const data = await metricsRepository.getMetrics(
        request.params.module_id,
        parseInt(page, 10),
        parseInt(pageSize, 10)
    );

    response.send(data);
});

router.get("/metrics/:id", async (request, response) => {
    const data = await metricsRepository.getMetricsById(request.params.id);
    response.send(data);
});

router.put("/metrics/:id",
    checkSchema(createMetricsSchema),
    validate,
    async (request, response) => {
        const { name, format, formula, summary } = matchedData(request);
        const data = await metricsRepository.updateMetric(request.params.id, name, request.params.module_id, format, formula, summary);
        response.send(data);
    });

router.delete("/metrics/:id", async (request, response) => {
    const data = await metricsRepository.deleteMetric(request.params.id);
    response.send(data);
});

router.post("/metrics",
    checkSchema(createMetricsSchema),
    validate,
    async (request, response) => {
        const { name, format, formula, summary } = matchedData(request);
        const data = await metricsRepository.addMetric(name, request.params.module_id, format, formula, summary);
        response.send(data);
    });

module.exports = router;