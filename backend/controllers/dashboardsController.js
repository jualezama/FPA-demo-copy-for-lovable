const { Router } = require('express');
const router = Router({ mergeParams: true });
const modulesRepository = require('../repositories/modulesRepository');
const dashboardsRepository = require('../repositories/dashboardsRepository');
const { createDashboardsSchema } = require('../schemas/dashboards/createDashboardsSchema');
const { editDashboardsSchema } = require('../schemas/dashboards/editDashboardsSchema');
const { validate } = require('../schemas/validator');
const { checkSchema, matchedData } = require('express-validator');


router.get("/dashboards/all", async (request, response) => {

    const data = await dashboardsRepository.getAllDashboards(
        request.params.model_id
    );

    response.send(data);
});

router.get("/dashboards", async (request, response) => {
    const { page = 1, pageSize = 10 } = request.query; // vienen como string

    const data = await dashboardsRepository.getDashboards(
        request.params.model_id,
        parseInt(page, 10),
        parseInt(pageSize, 10)
    );

    response.send(data);
});

router.get("/dashboards/:id", async (request, response) => {
    const data = await dashboardsRepository.getDashboardsById(request.params.id);

    response.send(data);
});

router.put("/dashboards/:id",
    checkSchema(editDashboardsSchema),
    validate,
    async (request, response) => {
        const { name, description } = matchedData(request);
        const data = await dashboardsRepository.updateDashboard(request.params.id, name, description);

        response.send(data);
    });

router.delete("/dashboards/:id", async (request, response) => {
    const data = await dashboardsRepository.deleteDashboard(request.params.id);

    response.send(data);
});

router.post("/dashboards",
    checkSchema(createDashboardsSchema),
    validate,
    async (request, response) => {
        const { name, description, module_ids } = matchedData(request);
        const data = await dashboardsRepository.addDashboards(name, description, module_ids, request.params.model_id);

        response.send(data);
    });


module.exports = router;